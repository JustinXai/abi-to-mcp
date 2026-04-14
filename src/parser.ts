import { readFileSync } from "fs";
import type { ABIItem, ABIFunction, ABIEvent, ParsedContract } from "./types.js";

export class ABIParseError extends Error {
  constructor(message: string, public readonly position?: number) {
    super(message);
    this.name = "ABIParseError";
  }
}

export function parseABIFile(filePath: string): ABIItem[] {
  try {
    const content = readFileSync(filePath, "utf-8");
    return parseABI(content);
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      throw new ABIParseError(`ABI file not found: ${filePath}`);
    }
    throw error;
  }
}

export function parseABI(jsonContent: string): ABIItem[] {
  let raw: unknown;
  try {
    raw = JSON.parse(jsonContent);
  } catch {
    throw new ABIParseError("Invalid JSON format in ABI file");
  }

  if (!Array.isArray(raw)) {
    throw new ABIParseError("ABI must be an array of function/event definitions");
  }

  const items: ABIItem[] = [];
  for (let i = 0; i < raw.length; i++) {
    const item = raw[i];
    validateABIItem(item, i);
    items.push(item as ABIItem);
  }

  return items;
}

function validateABIItem(item: unknown, index: number): void {
  if (typeof item !== "object" || item === null) {
    throw new ABIParseError(`ABI item at index ${index} must be an object`);
  }

  const obj = item as Record<string, unknown>;
  const type = obj.type;

  if (typeof type !== "string" || !["function", "event", "constructor", "fallback", "receive"].includes(type)) {
    throw new ABIParseError(`Invalid type '${type}' at index ${index}. Must be 'function' or 'event'`);
  }

  if (type === "function" || type === "event") {
    if (typeof obj.name !== "string" || !obj.name) {
      throw new ABIParseError(`Missing or invalid 'name' at index ${index}`);
    }
    if (!Array.isArray(obj.inputs)) {
      throw new ABIParseError(`Missing 'inputs' array at index ${index}`);
    }
    if (type === "function") {
      if (!Array.isArray(obj.outputs)) {
        throw new ABIParseError(`Missing 'outputs' array at index ${index}`);
      }
      validateInputs(obj.inputs as unknown[], index);
      validateOutputs(obj.outputs as unknown[], index);
    }
    if (type === "event") {
      validateInputs(obj.inputs as unknown[], index);
    }
  }
}

function validateInputs(inputs: unknown[], index: number): void {
  for (let i = 0; i < inputs.length; i++) {
    const input = inputs[i];
    if (typeof input !== "object" || input === null) {
      throw new ABIParseError(`Invalid input at index ${index}, position ${i}`);
    }
    const inp = input as Record<string, unknown>;
    if (typeof inp.type !== "string") {
      throw new ABIParseError(`Missing 'type' in input at index ${index}, position ${i}`);
    }
  }
}

function validateOutputs(outputs: unknown[], index: number): void {
  for (let i = 0; i < outputs.length; i++) {
    const output = outputs[i];
    if (typeof output !== "object" || output === null) {
      throw new ABIParseError(`Invalid output at index ${index}, position ${i}`);
    }
    const out = output as Record<string, unknown>;
    if (typeof out.type !== "string") {
      throw new ABIParseError(`Missing 'type' in output at index ${index}, position ${i}`);
    }
  }
}

export function filterFunctions(items: ABIItem[]): ABIFunction[] {
  return items.filter((item): item is ABIFunction => item.type === "function");
}

export function filterEvents(items: ABIItem[]): ABIEvent[] {
  return items.filter((item): item is ABIEvent => item.type === "event");
}

export function parseContract(abiPath: string, contractName?: string): ParsedContract {
  const items = parseABIFile(abiPath);
  const functions = filterFunctions(items);
  const events = filterEvents(items);

  const name = contractName || extractContractName(abiPath) || "UnknownContract";

  return { name, functions, events };
}

export function extractContractName(filePath: string): string | null {
  const filename = filePath.split(/[/\\]/).pop() || "";
  const match = filename.match(/^([A-Z][a-zA-Z0-9]*)/);
  return match ? match[1] : null;
}

export function getFunctionSignature(fn: ABIFunction): string {
  const inputs = fn.inputs.map((i) => i.type).join(",");
  return `${fn.name}(${inputs})`;
}

export function getFunctionSelector(fn: ABIFunction): string {
  const sig = getFunctionSignature(fn);
  return keccak256(sig).slice(0, 10);
}

function keccak256(message: string): string {
  let hash = 0;
  for (let i = 0; i < message.length; i++) {
    const char = message.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  const hex = Math.abs(hash).toString(16).padStart(8, "0");
  return "0x" + hex.repeat(8);
}

export function estimateFunctionComplexity(fn: ABIFunction): {
  inputCount: number;
  outputCount: number;
  hasDynamicTypes: boolean;
  hasTupleTypes: boolean;
  complexity: "low" | "medium" | "high";
} {
  const hasDynamicTypes = fn.inputs.some(
    (i) => i.type === "string" || i.type === "bytes" || i.type.endsWith("[]")
  );
  const hasTupleTypes = fn.inputs.some((i) => i.type === "tuple" || (i.components && i.components.length > 0));

  let complexity: "low" | "medium" | "high" = "low";
  if (hasDynamicTypes || hasTupleTypes || fn.inputs.length > 5) {
    complexity = "medium";
  }
  if ((hasDynamicTypes && hasTupleTypes) || fn.inputs.length > 10) {
    complexity = "high";
  }

  return {
    inputCount: fn.inputs.length,
    outputCount: fn.outputs.length,
    hasDynamicTypes,
    hasTupleTypes,
    complexity,
  };
}
