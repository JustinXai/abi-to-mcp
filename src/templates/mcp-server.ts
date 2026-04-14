export interface MCPToolTemplate {
  name: string;
  description: string;
  inputSchema: {
    type: "object";
    properties: Record<string, unknown>;
    required: string[];
  };
}

export interface MCPFunctionTemplate {
  name: string;
  selector: string;
  inputs: Array<{ name: string; type: string }>;
  outputs: Array<{ name: string; type: string }>;
  stateMutability: string;
}

export interface ServerBoilerplate {
  imports: string;
  configSection: string;
  providerSetup: string;
  toolDefinitions: string;
  handlerFunction: string;
  mainExport: string;
}

export function generateToolTemplate(fn: MCPFunctionTemplate): MCPToolTemplate {
  const inputSchema: Record<string, unknown> = { type: "object", properties: {}, required: [] };

  for (const input of fn.inputs) {
    (inputSchema.properties as Record<string, unknown>)[input.name] = {
      type: mapAbiTypeToJsonSchema(input.type),
      description: input.name,
    };
  }
  inputSchema.required = fn.inputs.map((i) => i.name);

  const mutabilityNote = fn.stateMutability === "view" ? "[READ]" : "[WRITE]";
  const outputTypes = fn.outputs.map((o) => o.type).join(",") || "void";

  return {
    name: fn.name.toLowerCase().replace(/_/g, "-"),
    description: `${mutabilityNote} ${fn.name}(${fn.inputs.map((i) => `${i.type} ${i.name}`).join(", ")}) => ${outputTypes}`,
    inputSchema: inputSchema as MCPToolTemplate["inputSchema"],
  };
}

export function generateToolTemplateCompressed(fn: MCPFunctionTemplate): MCPToolTemplate {
  const inputSchema: Record<string, unknown> = { type: "object", properties: {}, required: [] };

  for (const input of fn.inputs) {
    (inputSchema.properties as Record<string, unknown>)[input.name] = {
      type: mapAbiTypeToJsonSchema(input.type),
    };
  }
  inputSchema.required = fn.inputs.map((i) => i.name);

  return {
    name: fn.name.toLowerCase().replace(/_/g, "-"),
    description: `${fn.stateMutability === "view" ? "R" : "W"}|${fn.name}`,
    inputSchema: inputSchema as MCPToolTemplate["inputSchema"],
  };
}

function mapAbiTypeToJsonSchema(abiType: string): string {
  if (abiType === "address") return "string";
  if (abiType === "bool") return "boolean";
  if (abiType === "string") return "string";
  if (abiType === "bytes") return "string";
  if (abiType === "uint256" || abiType === "uint128" || abiType === "uint64" || abiType === "uint32" || abiType === "uint16" || abiType === "uint8") return "string";
  if (abiType === "int256" || abiType === "int128" || abiType === "int64" || abiType === "int32" || abiType === "int16" || abiType === "int8") return "string";
  if (abiType === "address[]") return "array";
  if (abiType === "bytes32" || abiType === "bytes16" || abiType === "bytes8") return "string";
  if (abiType.endsWith("[]")) return "array";
  if (abiType.startsWith("uint") || abiType.startsWith("int")) return "string";
  if (abiType === "tuple") return "object";
  return "string";
}

export const TEMPLATE_HEADER = `import { ethers } from "ethers";

const RPC_URL = process.env.RPC_URL || "{{RPC_URL}}";
const PRIVATE_KEY = process.env.PRIVATE_KEY || "{{PRIVATE_KEY}}";
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS || "{{CONTRACT_ADDRESS}}";

const abi = {{ABI}} as const;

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

export const tools = {{TOOLS}};
`;

export const TEMPLATE_DEHYDRATED = `import{ethers}from"ethers";
const RPC=process.env.RPC_URL||"{{RPC_URL}}",PK=process.env.PRIVATE_KEY||"{{PRIVATE_KEY}}",CA=process.env.CONTRACT_ADDRESS||"{{CONTRACT_ADDRESS}}";
const ABI={{ABI}};
let p,w,c;
const init=()=>(p=new ethers.JsonRpcProvider(RPC),w=new ethers.Wallet(PK,p),c=new ethers.Contract(CA,ABI,w));
const call=async(n,a)=>{if(!c)init();try{const f=c.getFunction(n),r=await f(...Object.values(a));return{content:[{type:"text",text:JSON.stringify(r)}]}}catch(e){return{content:[{type:"text",text:String(e)}],isError:true}}};
export const tools={{TOOLS}};
export default{toolDefinitions:tools,handleCall:call};
`;

export function getDehydratedBoilerplate(): string {
  return TEMPLATE_DEHYDRATED;
}

export function getStandardBoilerplate(): string {
  return TEMPLATE_HEADER;
}
