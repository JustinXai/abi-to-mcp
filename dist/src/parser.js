import { readFileSync } from "fs";
export class ABIParseError extends Error {
    position;
    constructor(message, position) {
        super(message);
        this.position = position;
        this.name = "ABIParseError";
    }
}
export function parseABIFile(filePath) {
    try {
        const content = readFileSync(filePath, "utf-8");
        return parseABI(content);
    }
    catch (error) {
        if (error instanceof Error && "code" in error && error.code === "ENOENT") {
            throw new ABIParseError(`ABI file not found: ${filePath}`);
        }
        throw error;
    }
}
export function parseABI(jsonContent) {
    let raw;
    try {
        raw = JSON.parse(jsonContent);
    }
    catch {
        throw new ABIParseError("Invalid JSON format in ABI file");
    }
    if (!Array.isArray(raw)) {
        throw new ABIParseError("ABI must be an array of function/event definitions");
    }
    const items = [];
    for (let i = 0; i < raw.length; i++) {
        const item = raw[i];
        validateABIItem(item, i);
        items.push(item);
    }
    return items;
}
function validateABIItem(item, index) {
    if (typeof item !== "object" || item === null) {
        throw new ABIParseError(`ABI item at index ${index} must be an object`);
    }
    const obj = item;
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
            validateInputs(obj.inputs, index);
            validateOutputs(obj.outputs, index);
        }
        if (type === "event") {
            validateInputs(obj.inputs, index);
        }
    }
}
function validateInputs(inputs, index) {
    for (let i = 0; i < inputs.length; i++) {
        const input = inputs[i];
        if (typeof input !== "object" || input === null) {
            throw new ABIParseError(`Invalid input at index ${index}, position ${i}`);
        }
        const inp = input;
        if (typeof inp.type !== "string") {
            throw new ABIParseError(`Missing 'type' in input at index ${index}, position ${i}`);
        }
    }
}
function validateOutputs(outputs, index) {
    for (let i = 0; i < outputs.length; i++) {
        const output = outputs[i];
        if (typeof output !== "object" || output === null) {
            throw new ABIParseError(`Invalid output at index ${index}, position ${i}`);
        }
        const out = output;
        if (typeof out.type !== "string") {
            throw new ABIParseError(`Missing 'type' in output at index ${index}, position ${i}`);
        }
    }
}
export function filterFunctions(items) {
    return items.filter((item) => item.type === "function");
}
export function filterEvents(items) {
    return items.filter((item) => item.type === "event");
}
export function parseContract(abiPath, contractName) {
    const items = parseABIFile(abiPath);
    const functions = filterFunctions(items);
    const events = filterEvents(items);
    const name = contractName || extractContractName(abiPath) || "UnknownContract";
    return { name, functions, events };
}
export function extractContractName(filePath) {
    const filename = filePath.split(/[/\\]/).pop() || "";
    const match = filename.match(/^([A-Z][a-zA-Z0-9]*)/);
    return match ? match[1] : null;
}
export function getFunctionSignature(fn) {
    const inputs = fn.inputs.map((i) => i.type).join(",");
    return `${fn.name}(${inputs})`;
}
export function getFunctionSelector(fn) {
    const sig = getFunctionSignature(fn);
    return keccak256(sig).slice(0, 10);
}
function keccak256(message) {
    let hash = 0;
    for (let i = 0; i < message.length; i++) {
        const char = message.charCodeAt(i);
        hash = (hash << 5) - hash + char;
        hash = hash & hash;
    }
    const hex = Math.abs(hash).toString(16).padStart(8, "0");
    return "0x" + hex.repeat(8);
}
export function estimateFunctionComplexity(fn) {
    const hasDynamicTypes = fn.inputs.some((i) => i.type === "string" || i.type === "bytes" || i.type.endsWith("[]"));
    const hasTupleTypes = fn.inputs.some((i) => i.type === "tuple" || (i.components && i.components.length > 0));
    let complexity = "low";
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
//# sourceMappingURL=parser.js.map