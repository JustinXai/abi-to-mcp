import type { ParsedContract, CompiledMCPOptions } from "./types.js";
export interface GenerationResult {
    code: string;
    stats: {
        functionCount: number;
        eventCount: number;
        estimatedTokens: number;
        compressionRatio: number;
    };
    warnings: string[];
}
export declare class CodeGenerator {
    private options;
    private warnings;
    constructor(options: CompiledMCPOptions);
    generate(contract: ParsedContract): GenerationResult;
    private generateDehydrated;
    private generateStandard;
    private generateTools;
    private generateToolsCompressed;
    private mapAbiTypeToJsonSchema;
    private estimateTokens;
    private minify;
}
export declare function generateMCPServer(contract: ParsedContract, options: CompiledMCPOptions): GenerationResult;
//# sourceMappingURL=generator.d.ts.map