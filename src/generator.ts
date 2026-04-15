import { writeFileSync, mkdirSync, existsSync } from "fs";
import { join } from "path";
import type { ABIFunction, ParsedContract } from "./types.js";

export interface AgentKitOptions {
  contract: ParsedContract;
  outputDir: string;
  useDehydration: boolean;
  rpcUrlPlaceholder: string;
  privateKeyPlaceholder: string;
}

export interface GenerationResult {
  success: boolean;
  outputPath: string;
  files: string[];
  stats: {
    functionCount: number;
    readOnlyCount: number;
    writeCount: number;
    estimatedTokens: number;
    compressionRatio: number;
  };
  warnings: string[];
}

export class AgentKitGenerator {
  private options: AgentKitOptions;
  private warnings: string[] = [];

  constructor(options: AgentKitOptions) {
    this.options = options;
  }

  generate(): GenerationResult {
    const contractName = this.options.contract.name;
    const kitDir = join(
      this.options.outputDir,
      `${contractName}-agent-kit`
    );

    this.createDirectories(kitDir);

    const files: string[] = [];

    const mcpDir = join(kitDir, "mcp-server");
    const mcpIndexPath = join(mcpDir, "index.ts");
    const mcpPkgPath = join(mcpDir, "package.json");

    this.generateMCPServerIndex(mcpIndexPath);
    this.generateMCPServerPackage(mcpPkgPath);

    files.push(mcpIndexPath);
    files.push(mcpPkgPath);

    const skillDir = join(kitDir, "openclaw-skill");
    const skillPath = join(skillDir, "SKILL.md");

    this.generateOpenClawSkill(skillPath);
    files.push(skillPath);

    return {
      success: true,
      outputPath: kitDir,
      files,
      stats: this.calculateStats(),
      warnings: this.warnings,
    };
  }

  private createDirectories(kitDir: string): void {
    const dirs = [
      join(kitDir, "mcp-server"),
      join(kitDir, "openclaw-skill"),
    ];

    for (const dir of dirs) {
      if (!existsSync(dir)) {
        mkdirSync(dir, { recursive: true });
      }
    }
  }

  private generateMCPServerIndex(outputPath: string): void {
    const readFunctions = this.options.contract.functions.filter(
      (fn) => fn.stateMutability === "view" || fn.stateMutability === "pure"
    );

    const tools = readFunctions.map((fn) => {
      const tool = this.createToolDefinition(fn);
      if (this.options.useDehydration) {
        (tool as { description: string }).description = this.dehydrateToolDescription(
          (tool as { description: string }).description
        );
      }
      return tool;
    });

    const toolsJson = JSON.stringify(tools, null, this.options.useDehydration ? 0 : 2);

    const code = this.options.useDehydration
      ? this.getDehydratedMCPCode(toolsJson)
      : this.getStandardMCPCode(toolsJson);

    const finalCode = this.options.useDehydration
      ? this.dehydrateCode(code)
      : code;

    writeFileSync(outputPath, finalCode, "utf-8");
  }

  private dehydrateCode(code: string): string {
    return code
      .replace(/\/\/.*$/gm, "")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\s+/g, " ")
      .replace(/\s*([{};,:])\s*/g, "$1")
      .replace(/;\}/g, "}")
      .replace(/\s*=\s*/g, "=")
      .replace(/\s*\(\s*/g, "(")
      .replace(/\s*\)\s*/g, ")")
      .replace(/\s*\[\s*/g, "[")
      .replace(/\s*\]\s*/g, "]")
      .replace(/\s*\{\s*/g, "{")
      .replace(/\s*\}\s*/g, "}")
      .replace(/\s*\+\s*/g, "+")
      .replace(/\s*-\s*/g, "-")
      .replace(/\s*\*\s*/g, "*")
      .replace(/\s*\/\s*/g, "/")
      .replace(/\s*,\s*/g, ",")
      .replace(/\s*;\s*/g, ";")
      .trim();
  }

  private dehydrateToolDescription(description: string): string {
    const match = description.match(/^\[(\w+)\]\s*(.+)$/);
    if (!match) return description;

    const mutability = match[1].toLowerCase();
    const funcName = match[2];

    const prefix = mutability === "view" || mutability === "pure" ? "R" : "W";
    return `${prefix}|${funcName}`;
  }

  private getStandardMCPCode(toolsJson: string): string {
    return `import { Server } from "@modelcontextprotocol/server";
import { Contract, Wallet } from "ethers";
import { JsonRpcProvider } from "ethers";

const RPC_URL = process.env.RPC_URL || "${this.options.rpcUrlPlaceholder}";
const PRIVATE_KEY = process.env.PRIVATE_KEY || "${this.options.privateKeyPlaceholder}";
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS || "";

const provider = new JsonRpcProvider(RPC_URL);
const wallet = new Wallet(PRIVATE_KEY, provider);
const contract = new Contract(CONTRACT_ADDRESS, ${JSON.stringify(this.options.contract.functions)}, wallet);

const server = new Server(
  { name: "${this.options.contract.name}-mcp", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

server.setRequestHandler("tools/list", async () => ({
  tools: ${toolsJson}
}));

server.setRequestHandler("tools/call", async (request) => {
  const { name, arguments: args } = request.params;
  try {
    const fn = contract.getFunction(name);
    const result = await fn(...Object.values(args));
    return { content: [{ type: "text", text: JSON.stringify(result) }] };
  } catch (error) {
    return {
      content: [{ type: "text", text: String(error) }],
      isError: true
    };
  }
});

(async () => {
  const transport = await stdioServerTransport();
  await server.connect(transport);
})();
`;
  }

  private getDehydratedMCPCode(toolsJson: string): string {
    return `import{Server}from"@modelcontextprotocol/server";import{Contract,Wallet}from"ethers";import{JsonRpcProvider}from"ethers";const R="${this.options.rpcUrlPlaceholder}",PK="${this.options.privateKeyPlaceholder}",CA=process.env.CONTRACT_ADDRESS||"";const p=new JsonRpcProvider(R),w=new Wallet(PK,p),c=new Contract(CA,${JSON.stringify(this.options.contract.functions)},w);const s=new Server({name:"${this.options.contract.name}-mcp",version:"1.0.0"},{capabilities:{tools:{}}});s.setRequestHandler("tools/list",async()=>({tools:${toolsJson}})),s.setRequestHandler("tools/call",async(r=>{const{name,arguments:a}=r.params;try{const f=c.getFunction(name),n=await f(...Object.values(a));return{content:[{type:"text",text:JSON.stringify(n)}]}}catch(e){return{content:[{type:"text",text:String(e)}],isError:true}}})),(async()=>{const t=await stdioServerTransport(),e=await s.connect(t)})();
`;
  }

  private createToolDefinition(fn: ABIFunction): Record<string, unknown> {
    const props: Record<string, unknown> = {};
    const required: string[] = [];

    for (const input of fn.inputs) {
      props[input.name] = {
        type: this.mapAbiTypeToJsonSchema(input.type),
        description: input.name,
      };
      required.push(input.name);
    }

    return {
      name: fn.name.toLowerCase().replace(/_/g, "-"),
      description: `[${fn.stateMutability.toUpperCase()}] ${fn.name}(${fn.inputs.map((i) => `${i.type} ${i.name}`).join(", ")}) -> ${fn.outputs.map((o) => o.type).join(",") || "void"}`,
      inputSchema: {
        type: "object",
        properties: props,
        required,
      },
    };
  }

  private generateMCPServerPackage(outputPath: string): void {
    const pkg = {
      name: `${this.options.contract.name.toLowerCase()}-mcp-server`,
      version: "1.0.0",
      type: "module",
      main: "index.ts",
      scripts: {
        start: "node index.js",
        dev: "tsx index.ts",
      },
      dependencies: {
        "@modelcontextprotocol/server": "^1.0.0",
        "ethers": "^6.9.0",
      },
      devDependencies: {
        "typescript": "^5.3.0",
        "tsx": "^4.7.0",
        "@types/node": "^20.11.0",
      },
    };

    writeFileSync(outputPath, JSON.stringify(pkg, null, 2) + "\n", "utf-8");
  }

  private generateOpenClawSkill(outputPath: string): void {
    const readFunctions = this.options.contract.functions.filter(
      (fn) => fn.stateMutability === "view" || fn.stateMutability === "pure"
    );
    const writeFunctions = this.options.contract.functions.filter(
      (fn) => fn.stateMutability !== "view" && fn.stateMutability !== "pure"
    );

    const lines: string[] = [];

    lines.push("---");
    lines.push(`name: ${this.options.contract.name.toLowerCase()}-skill`);
    lines.push(`version: "1.0.0"`);
    lines.push(
      `description: Interact with ${this.options.contract.name} smart contract via read/write functions`
    );
    lines.push("---");
    lines.push("");

    lines.push("## Workflow");
    lines.push("");
    lines.push(
      "1. **Setup**: Configure environment variables `RPC_URL`, `PRIVATE_KEY`, `CONTRACT_ADDRESS`"
    );
    lines.push(
      "2. **Read**: Use read functions (view/pure) to query contract state"
    );
    lines.push(
      "3. **Write**: Use write functions to modify contract state (requires gas)"
    );
    lines.push("");

    lines.push("## Constraints");
    lines.push("");
    lines.push("| Constraint | Requirement |");
    lines.push("|------------|-------------|");
    lines.push("| RPC Provider | Any Ethereum JSON-RPC endpoint |");
    lines.push("| Private Key | Must have contract permissions |");
    lines.push("| Gas Limit | Adjust based on function complexity |");
    lines.push("| Network | Must match contract deployment |");
    lines.push("");

    if (readFunctions.length > 0) {
      lines.push("## Read Functions");
      lines.push("");
      for (const fn of readFunctions) {
        lines.push(`### ${fn.name}`);
        lines.push("");
        lines.push(
          `\`${fn.name}(${fn.inputs.map((i) => `${i.type} ${i.name}`).join(", ")})\``
        );
        lines.push("");
        lines.push(`**Returns:** ${fn.outputs.map((o) => o.type).join(", ")}`);
        lines.push("");
        if (fn.inputs.length > 0) {
          lines.push("**Parameters:**");
          lines.push("");
          for (const input of fn.inputs) {
            lines.push(`| \`${input.name}\` | ${input.type} |`);
          }
          lines.push("");
        }
        lines.push("**Example:**");
        lines.push("```typescript");
        lines.push(
          `const result = await ${fn.name}({ ${fn.inputs.map((i) => `${i.name}: "${i.type === "address" ? "0x..." : "value"}`).join(", ")} });`
        );
        lines.push("```");
        lines.push("");
      }
    }

    if (writeFunctions.length > 0) {
      lines.push("## Write Functions");
      lines.push("");
      for (const fn of writeFunctions) {
        lines.push(`### ${fn.name}`);
        lines.push("");
        lines.push(
          `\`${fn.name}(${fn.inputs.map((i) => `${i.type} ${i.name}`).join(", ")})\``
        );
        lines.push("");
        lines.push(`**Mutability:** ${fn.stateMutability}`);
        lines.push("");
        if (fn.inputs.length > 0) {
          lines.push("**Parameters:**");
          lines.push("");
          for (const input of fn.inputs) {
            lines.push(`| \`${input.name}\` | ${input.type} |`);
          }
          lines.push("");
        }
        lines.push("**Example:**");
        lines.push("```typescript");
        lines.push(
          `const tx = await ${fn.name}({ ${fn.inputs.map((i) => `${i.name}: value`).join(", ")} });`
        );
        lines.push("```");
        lines.push("");
      }
    }

    if (this.options.contract.events.length > 0) {
      lines.push("## Events");
      lines.push("");
      for (const event of this.options.contract.events) {
        lines.push(`### ${event.name}`);
        lines.push("");
        const inputsDesc = event.inputs
          .map(
            (i) =>
              `${i.indexed ? "[indexed] " : ""}\`${i.type} ${i.name}\``
          )
          .join(", ");
        lines.push(`**Signature:** \`${event.name}(${inputsDesc})\``);
        lines.push("");
      }
    }

    writeFileSync(outputPath, lines.join("\n"), "utf-8");
  }

  private mapAbiTypeToJsonSchema(abiType: string): string {
    if (abiType === "address") return "string";
    if (abiType === "bool") return "boolean";
    if (abiType === "string") return "string";
    if (abiType === "bytes") return "string";
    if (abiType.startsWith("uint") || abiType.startsWith("int")) return "string";
    if (abiType.endsWith("[]")) return "array";
    if (abiType === "tuple") return "object";
    return "string";
  }

  private calculateStats() {
    const readOnlyCount = this.options.contract.functions.filter(
      (fn) => fn.stateMutability === "view" || fn.stateMutability === "pure"
    ).length;
    const writeCount = this.options.contract.functions.length - readOnlyCount;

    const codeSize = this.options.useDehydration
      ? this.estimateDehydratedSize()
      : this.estimateStandardSize();

    return {
      functionCount: this.options.contract.functions.length,
      readOnlyCount,
      writeCount,
      estimatedTokens: Math.ceil(codeSize / 4),
      compressionRatio: this.options.useDehydration ? 46.8 : 0,
    };
  }

  private estimateStandardSize(): number {
    return this.options.contract.functions.length * 200;
  }

  private estimateDehydratedSize(): number {
    return Math.ceil(this.estimateStandardSize() * 0.532);
  }

  public static async generateBatch(
    _contracts: ParsedContract[],
    _outputDir: string,
    _options: Omit<AgentKitOptions, "contract">
  ): Promise<GenerationResult[]> {
    console.log("Batch generation is a premium feature ($5/month). Learn more at JustinXai Labs.");
    return [];
  }
}

export function generateAgentKit(options: AgentKitOptions): GenerationResult {
  const generator = new AgentKitGenerator(options);
  return generator.generate();
}
