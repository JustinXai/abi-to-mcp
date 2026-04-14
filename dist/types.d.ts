export interface ABIInput {
    name: string;
    type: string;
    indexed?: boolean;
    components?: ABIInput[];
}
export interface ABIOutput {
    name: string;
    type: string;
    components?: ABIOutput[];
}
export interface ABIFunction {
    type: "function";
    name: string;
    inputs: ABIInput[];
    outputs: ABIOutput[];
    stateMutability: "pure" | "view" | "nonpayable" | "payable";
    constant?: boolean;
}
export interface ABIEvent {
    type: "event";
    name: string;
    inputs: ABIInput[];
    anonymous?: boolean;
}
export type ABIItem = ABIFunction | ABIEvent;
export interface ParsedContract {
    name: string;
    functions: ABIFunction[];
    events: ABIEvent[];
}
export interface CompiledMCPOptions {
    contractName: string;
    abiFile: string;
    outputFile: string;
    useTokenCompression: boolean;
    rpcUrlPlaceholder: string;
    privateKeyPlaceholder: string;
}
export interface TokenEstimate {
    functionName: string;
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
}
export interface CompressionStats {
    originalSize: number;
    compressedSize: number;
    savings: number;
    savingsPercent: number;
}
export declare const SOLICITY_BASE_TYPES: readonly ["address", "bool", "string", "bytes", "int", "uint", "fixed", "ufixed"];
export declare const KNOWN_OPTIMIZATIONS: {
    readonly removeComments: true;
    readonly minifyVariableNames: true;
    readonly inlineConstants: true;
    readonly removeUnusedImports: true;
    readonly compressToolDescriptions: true;
    readonly useShortCircuit: true;
};
//# sourceMappingURL=types.d.ts.map