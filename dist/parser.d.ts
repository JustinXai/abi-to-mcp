import type { ABIItem, ABIFunction, ABIEvent, ParsedContract } from "./types.js";
export declare class ABIParseError extends Error {
    readonly position?: number | undefined;
    constructor(message: string, position?: number | undefined);
}
export declare function parseABIFile(filePath: string): ABIItem[];
export declare function parseABI(jsonContent: string): ABIItem[];
export declare function filterFunctions(items: ABIItem[]): ABIFunction[];
export declare function filterEvents(items: ABIItem[]): ABIEvent[];
export declare function parseContract(abiPath: string, contractName?: string): ParsedContract;
export declare function extractContractName(filePath: string): string | null;
export declare function getFunctionSignature(fn: ABIFunction): string;
export declare function getFunctionSelector(fn: ABIFunction): string;
export declare function estimateFunctionComplexity(fn: ABIFunction): {
    inputCount: number;
    outputCount: number;
    hasDynamicTypes: boolean;
    hasTupleTypes: boolean;
    complexity: "low" | "medium" | "high";
};
//# sourceMappingURL=parser.d.ts.map