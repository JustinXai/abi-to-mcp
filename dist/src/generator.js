import { estimateFunctionComplexity } from "./parser.js";
export class CodeGenerator {
    options;
    warnings = [];
    constructor(options) {
        this.options = {
            useTokenCompression: options.useTokenCompression ?? true,
            rpcUrlPlaceholder: options.rpcUrlPlaceholder || "YOUR_RPC_URL_HERE",
            privateKeyPlaceholder: options.privateKeyPlaceholder || "YOUR_PRIVATE_KEY_HERE",
            contractName: options.contractName,
            abiFile: options.abiFile,
            outputFile: options.outputFile,
        };
    }
    generate(contract) {
        if (this.options.useTokenCompression) {
            return this.generateDehydrated(contract);
        }
        return this.generateStandard(contract);
    }
    generateDehydrated(contract) {
        const abiJson = JSON.stringify(contract.functions, null, 0);
        const tools = this.generateToolsCompressed(contract.functions);
        const toolsJson = JSON.stringify(tools, null, 0);
        const code = `import{ethers}from"ethers";
const RPC="${this.options.rpcUrlPlaceholder}",PK="${this.options.privateKeyPlaceholder}",CA=process.env.CONTRACT_ADDRESS||"";
const ABI=${abiJson};
let p,w,c;
const init=()=>(p=new ethers.JsonRpcProvider(RPC),w=new ethers.Wallet(PK,p),c=new ethers.Contract(CA,ABI,w));
const call=async(n,a)=>{if(!c)init();try{const f=c.getFunction(n),r=await f(...Object.values(a));return{content:[{type:"text",text:JSON.stringify(r)}]}}catch(e){return{content:[{type:"text",text:String(e)}],isError:true}}};
export const tools=${toolsJson};
export default{tools,call};
`;
        const estimatedTokens = this.estimateTokens(code);
        const originalTokens = this.estimateTokens(this.generateStandard(contract).code);
        const compressionRatio = originalTokens > 0 ? (1 - estimatedTokens / originalTokens) * 100 : 0;
        return {
            code: this.minify(code),
            stats: {
                functionCount: contract.functions.length,
                eventCount: contract.events.length,
                estimatedTokens,
                compressionRatio,
            },
            warnings: this.warnings,
        };
    }
    generateStandard(contract) {
        const abiJson = JSON.stringify(contract.functions, null, 2);
        const tools = this.generateTools(contract.functions);
        const toolsJson = JSON.stringify(tools, null, 2);
        const code = `import { ethers } from "ethers";

const RPC_URL = process.env.RPC_URL || "${this.options.rpcUrlPlaceholder}";
const PRIVATE_KEY = process.env.PRIVATE_KEY || "${this.options.privateKeyPlaceholder}";
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS || "";

const abi = ${abiJson} as const;

let provider: ethers.JsonRpcProvider;
let wallet: ethers.Wallet;
let contract: ethers.Contract;

function init() {
  provider = new ethers.JsonRpcProvider(RPC_URL);
  wallet = new ethers.Wallet(PRIVATE_KEY, provider);
  contract = new ethers.Contract(CONTRACT_ADDRESS, abi, wallet);
}

async function callTool(name: string, args: Record<string, unknown>) {
  if (!contract) init();
  try {
    const fn = contract.getFunction(name);
    const result = await fn(...Object.values(args));
    return { content: [{ type: "text", text: JSON.stringify(result) }] };
  } catch (e) {
    return { content: [{ type: "text", text: String(e) }], isError: true };
  }
}

export const tools = ${toolsJson};

export default { tools, callTool };
`;
        return {
            code,
            stats: {
                functionCount: contract.functions.length,
                eventCount: contract.events.length,
                estimatedTokens: this.estimateTokens(code),
                compressionRatio: 0,
            },
            warnings: this.warnings,
        };
    }
    generateTools(functions) {
        return functions.map((fn) => {
            const complexity = estimateFunctionComplexity(fn);
            if (complexity.hasTupleTypes) {
                this.warnings.push(`Function '${fn.name}' contains tuple types which may require special handling.`);
            }
            const props = {};
            const required = [];
            for (const input of fn.inputs) {
                props[input.name] = {
                    type: this.mapAbiTypeToJsonSchema(input.type),
                    description: input.name,
                };
                required.push(input.name);
            }
            return {
                name: fn.name.toLowerCase().replace(/_/g, "-"),
                description: `[${fn.stateMutability[0].toUpperCase()}] ${fn.name}`,
                inputSchema: {
                    type: "object",
                    properties: props,
                    required,
                },
            };
        });
    }
    generateToolsCompressed(functions) {
        return functions.map((fn) => {
            const complexity = estimateFunctionComplexity(fn);
            if (complexity.hasTupleTypes) {
                this.warnings.push(`'${fn.name}' has tuples`);
            }
            const props = {};
            const required = [];
            for (const input of fn.inputs) {
                props[input.name] = {
                    type: this.mapAbiTypeToJsonSchema(input.type),
                };
                required.push(input.name);
            }
            return {
                name: fn.name.toLowerCase().replace(/_/g, "-"),
                description: `${fn.stateMutability === "view" ? "R" : "W"}|${fn.name}`,
                inputSchema: {
                    type: "object",
                    properties: props,
                    required,
                },
            };
        });
    }
    mapAbiTypeToJsonSchema(abiType) {
        if (abiType === "address")
            return "string";
        if (abiType === "bool")
            return "boolean";
        if (abiType === "string")
            return "string";
        if (abiType === "bytes")
            return "string";
        if (abiType.startsWith("uint") || abiType.startsWith("int"))
            return "string";
        if (abiType.endsWith("[]"))
            return "array";
        if (abiType === "tuple")
            return "object";
        return "string";
    }
    estimateTokens(code) {
        return Math.ceil(code.length / 4);
    }
    minify(code) {
        return code
            .replace(/\/\/.*$/gm, "")
            .replace(/\/\*[\s\S]*?\*\//g, "")
            .replace(/\s+/g, " ")
            .replace(/\s*([{};,:])\s*/g, "$1")
            .replace(/;\}/g, "}")
            .trim();
    }
}
export function generateMCPServer(contract, options) {
    const generator = new CodeGenerator(options);
    return generator.generate(contract);
}
//# sourceMappingURL=generator.js.map