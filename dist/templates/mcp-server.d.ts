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
    inputs: Array<{
        name: string;
        type: string;
    }>;
    outputs: Array<{
        name: string;
        type: string;
    }>;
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
export declare function generateToolTemplate(fn: MCPFunctionTemplate): MCPToolTemplate;
export declare function generateToolTemplateCompressed(fn: MCPFunctionTemplate): MCPToolTemplate;
export declare const TEMPLATE_HEADER = "import { ethers } from \"ethers\";\n\nconst RPC_URL = process.env.RPC_URL || \"{{RPC_URL}}\";\nconst PRIVATE_KEY = process.env.PRIVATE_KEY || \"{{PRIVATE_KEY}}\";\nconst CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS || \"{{CONTRACT_ADDRESS}}\";\n\nconst abi = {{ABI}} as const;\n\nlet provider: ethers.JsonRpcProvider;\nlet wallet: ethers.Wallet;\nlet contract: ethers.Contract;\n\nfunction init() {\n  provider = new ethers.JsonRpcProvider(RPC_URL);\n  wallet = new ethers.Wallet(PRIVATE_KEY, provider);\n  contract = new ethers.Contract(CONTRACT_ADDRESS, abi, wallet);\n}\n\nasync function callTool(name: string, args: Record<string, unknown>) {\n  if (!contract) init();\n  try {\n    const fn = contract.getFunction(name);\n    const result = await fn(...Object.values(args));\n    return { content: [{ type: \"text\", text: JSON.stringify(result) }] };\n  } catch (e) {\n    return { content: [{ type: \"text\", text: String(e) }], isError: true };\n  }\n}\n\nexport const tools = {{TOOLS}};\n";
export declare const TEMPLATE_DEHYDRATED = "import{ethers}from\"ethers\";\nconst RPC=process.env.RPC_URL||\"{{RPC_URL}}\",PK=process.env.PRIVATE_KEY||\"{{PRIVATE_KEY}}\",CA=process.env.CONTRACT_ADDRESS||\"{{CONTRACT_ADDRESS}}\";\nconst ABI={{ABI}};\nlet p,w,c;\nconst init=()=>(p=new ethers.JsonRpcProvider(RPC),w=new ethers.Wallet(PK,p),c=new ethers.Contract(CA,ABI,w));\nconst call=async(n,a)=>{if(!c)init();try{const f=c.getFunction(n),r=await f(...Object.values(a));return{content:[{type:\"text\",text:JSON.stringify(r)}]}}catch(e){return{content:[{type:\"text\",text:String(e)}],isError:true}}};\nexport const tools={{TOOLS}};\nexport default{toolDefinitions:tools,handleCall:call};\n";
export declare function getDehydratedBoilerplate(): string;
export declare function getStandardBoilerplate(): string;
//# sourceMappingURL=mcp-server.d.ts.map