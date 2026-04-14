import type { ABIFunction, ABIEvent, ParsedContract } from "./types.js";
import { estimateFunctionComplexity } from "./parser.js";

export interface SkillMetadata {
  name: string;
  description: string;
  functions: SkillFunction[];
  events: SkillEvent[];
}

export interface SkillFunction {
  name: string;
  description: string;
  inputs: string[];
  outputs: string[];
  stateMutability: string;
  isRead: boolean;
  complexity: "low" | "medium" | "high";
}

export interface SkillEvent {
  name: string;
  inputs: Array<{ name: string; type: string; indexed: boolean }>;
}

export function generateSkillMetadata(contract: ParsedContract): SkillMetadata {
  return {
    name: contract.name.toLowerCase().replace(/[^a-z0-9_]/g, "_"),
    description: `Interact with ${contract.name} smart contract on Ethereum`,
    functions: contract.functions.map(fnToSkillFn),
    events: contract.events.map(eventToSkillEvent),
  };
}

function fnToSkillFn(fn: ABIFunction): SkillFunction {
  const complexity = estimateFunctionComplexity(fn);
  const isRead = fn.stateMutability === "view" || fn.stateMutability === "pure";

  return {
    name: fn.name,
    description: generateFunctionDescription(fn, isRead),
    inputs: fn.inputs.map((i) => `${i.type} ${i.name}`),
    outputs: fn.outputs.map((o) => o.type),
    stateMutability: fn.stateMutability,
    isRead,
    complexity: complexity.complexity,
  };
}

function eventToSkillEvent(event: ABIEvent): SkillEvent {
  return {
    name: event.name,
    inputs: event.inputs.map((i) => ({
      name: i.name,
      type: i.type,
      indexed: i.indexed || false,
    })),
  };
}

function generateFunctionDescription(fn: ABIFunction, isRead: boolean): string {
  const prefix = isRead ? "Read" : "Write";
  const inputStr = fn.inputs.length > 0
    ? fn.inputs.map((i) => `${i.type} ${i.name}`).join(", ")
    : "none";

  return `${prefix} ${fn.name}(${inputStr}) => ${fn.outputs.map((o) => o.type).join(",") || "void"}`;
}

export function generateSkillMarkdown(contract: ParsedContract): string {
  const metadata = generateSkillMetadata(contract);

  const lines: string[] = [];

  lines.push("---");
  lines.push(`name: ${metadata.name}`);
  lines.push(`description: ${metadata.description}`);
  lines.push("---");
  lines.push("");
  lines.push(`# ${contract.name} Skill`);
  lines.push("");
  lines.push("## Overview");
  lines.push("");
  lines.push(`This skill enables AI agents to interact with the **${contract.name}** smart contract.`);
  lines.push("");
  lines.push(`## Environment Setup`);
  lines.push("");
  lines.push("Before using this skill, ensure the following environment variables are configured:");
  lines.push("");
  lines.push("```bash");
  lines.push(`export RPC_URL="https://mainnet.infura.io/v3/YOUR_PROJECT_ID"`);
  lines.push(`export PRIVATE_KEY="0x..."`);
  lines.push(`export CONTRACT_ADDRESS="0x..."`);
  lines.push("```");
  lines.push("");
  lines.push("## Read Functions (View)");
  lines.push("");

  const readFunctions = metadata.functions.filter((f) => f.isRead);
  if (readFunctions.length > 0) {
    for (const fn of readFunctions) {
      lines.push(`### ${fn.name}`);
      lines.push("");
      lines.push(`**Signature:** \`${fn.name}(${fn.inputs.join(", ")})\``);
      lines.push("");
      lines.push(`**Returns:** ${fn.outputs.join(", ") || "void"}`);
      lines.push("");
      lines.push(`**Description:** ${fn.description}`);
      lines.push("");
      if (fn.inputs.length > 0) {
        lines.push("**Parameters:**");
        for (const input of fn.inputs) {
          const [type, name] = input.split(" ");
          lines.push(`- \`${name}\` (${type})`);
        }
        lines.push("");
      }
    }
  } else {
    lines.push("No read functions available.");
    lines.push("");
  }

  lines.push("## Write Functions (State Changing)");
  lines.push("");

  const writeFunctions = metadata.functions.filter((f) => !f.isRead);
  if (writeFunctions.length > 0) {
    for (const fn of writeFunctions) {
      lines.push(`### ${fn.name}`);
      lines.push("");
      lines.push(`**Signature:** \`${fn.name}(${fn.inputs.join(", ")})\``);
      lines.push("");
      lines.push(`**Returns:** ${fn.outputs.join(", ") || "void"}`);
      lines.push("");
      lines.push(`**Description:** ${fn.description}`);
      lines.push("");
      lines.push(`**Warning:** This function modifies contract state and requires gas.`);
      lines.push("");
      if (fn.inputs.length > 0) {
        lines.push("**Parameters:**");
        for (const input of fn.inputs) {
          const [type, name] = input.split(" ");
          lines.push(`- \`${name}\` (${type})`);
        }
        lines.push("");
      }
    }
  } else {
    lines.push("No write functions available.");
    lines.push("");
  }

  if (metadata.events.length > 0) {
    lines.push("## Events");
    lines.push("");
    lines.push("Monitor these events for real-time contract activity:");
    lines.push("");
    for (const event of metadata.events) {
      lines.push(`### ${event.name}`);
      lines.push("");
      lines.push(`**Inputs:** ${event.inputs.map((i) => `${i.indexed ? "[indexed] " : ""}${i.type} ${i.name}`).join(", ")}`);
      lines.push("");
    }
  }

  lines.push("## Usage Example");
  lines.push("");
  lines.push("```typescript");
  lines.push(`import { tools, call } from './${metadata.name}-mcp-server.ts';`);
  lines.push("");
  lines.push("// Read function example");
  lines.push(`const result = await call('balanceOf', { account: '0x...' });`);
  lines.push("");
  lines.push("// Write function example");
  lines.push(`const tx = await call('transfer', { to: '0x...', amount: '1000000' });`);
  lines.push("```");
  lines.push("");
  lines.push("## Notes");
  lines.push("");
  lines.push("- All numeric values (uint256, etc.) are handled as strings to avoid precision loss");
  lines.push("- Addresses must be valid Ethereum addresses (0x...)");
  lines.push("- Transaction results include both the transaction hash and events");

  return lines.join("\n");
}

export function generateCompressedSkillMarkdown(contract: ParsedContract): string {
  const metadata = generateSkillMetadata(contract);

  const lines: string[] = [];

  lines.push("---");
  lines.push(`name: ${metadata.name}`);
  lines.push(`description: ${contract.name} contract interactions`);
  lines.push("---");
  lines.push("");
  lines.push(`# ${contract.name}`);
  lines.push("");
  lines.push("**Setup:** `RPC_URL`, `PRIVATE_KEY`, `CONTRACT_ADDRESS`");
  lines.push("");

  lines.push("## R (Read)");
  lines.push("```");
  for (const fn of metadata.functions.filter((f) => f.isRead)) {
    const params = fn.inputs.map((i) => i.split(" ")[1]).join(",");
    lines.push(`${fn.name}(${params})->${fn.outputs.join(",")}`);
  }
  lines.push("```");
  lines.push("");

  lines.push("## W (Write)");
  lines.push("```");
  for (const fn of metadata.functions.filter((f) => !f.isRead)) {
    const params = fn.inputs.map((i) => i.split(" ")[1]).join(",");
    lines.push(`${fn.name}(${params})->${fn.outputs.join(",")}`);
  }
  lines.push("```");
  lines.push("");

  if (metadata.events.length > 0) {
    lines.push("## Events");
    for (const event of metadata.events) {
      const inputs = event.inputs.map((i) => i.name).join(",");
      lines.push(`${event.name}(${inputs})`);
    }
  }

  return lines.join("\n");
}
