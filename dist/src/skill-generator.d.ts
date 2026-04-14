import type { ParsedContract } from "./types.js";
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
    inputs: Array<{
        name: string;
        type: string;
        indexed: boolean;
    }>;
}
export declare function generateSkillMetadata(contract: ParsedContract): SkillMetadata;
export declare function generateSkillMarkdown(contract: ParsedContract): string;
export declare function generateCompressedSkillMarkdown(contract: ParsedContract): string;
//# sourceMappingURL=skill-generator.d.ts.map