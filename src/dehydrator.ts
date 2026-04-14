import type { ABIFunction, ParsedContract } from "./types.js";

export interface DehydratedOptions {
  level?: "minimal" | "balanced" | "aggressive";
  includeComments?: boolean;
}

export function dehydrateCode(
  code: string,
  options: DehydratedOptions = {}
): string {
  const { level = "balanced", includeComments = false } = options;

  let result = code;

  // Step 1: Remove comments
  if (!includeComments) {
    result = result
      .replace(/\/\/.*$/gm, "")
      .replace(/\/\*[\s\S]*?\*\//g, "");
  }

  // Step 2: Whitespace minification
  result = result.replace(/\s+/g, " ");

  // Step 3: Symbol spacing removal
  result = result.replace(/\s*([{};,:])\s*/g, "$1");

  // Step 4: Remove trailing semicolons before braces
  result = result.replace(/;\}/g, "}");

  // Level-specific optimizations
  if (level === "minimal") {
    // Only basic minification
  } else if (level === "balanced") {
    // Also compress multi-line strings
    result = result.replace(/\n/g, "");
  } else if (level === "aggressive") {
    // Aggressive: shorten variable names in generated code
    result = result
      .replace(/\bprovider\b/gi, "p")
      .replace(/\bwallet\b/gi, "w")
      .replace(/\bcontract\b/gi, "c")
      .replace(/\binitialize\b/gi, "init")
      .replace(/\bRPC_URL\b/gi, "RPC")
      .replace(/\bPRIVATE_KEY\b/gi, "PK")
      .replace(/\bCONTRACT_ADDRESS\b/gi, "CA");
  }

  return result.trim();
}

export function dehydrateToolDescription(
  description: string,
  contractName: string
): string {
  // Extract function name and mutability from description
  // e.g. "[VIEW] balanceOf(address) -> uint256" -> "R|balanceof"
  const match = description.match(/\[(\w+)\]\s+(\w+)/);
  if (!match) return description;

  const mutability = match[1];
  const funcName = match[2].toLowerCase();

  const prefix = mutability === "VIEW" || mutability === "PURE" ? "R" : "W";

  return `${prefix}|${funcName} [Dehydrated for LLM context optimization]`;
}

export function estimateTokenCount(code: string): number {
  return Math.ceil(code.length / 4);
}

export function calculateCompressionRatio(
  original: string,
  compressed: string
): number {
  return original.length > 0
    ? ((original.length - compressed.length) / original.length) * 100
    : 0;
}
