import { ethers } from "ethers";

const RPC_URL = process.env.RPC_URL || "YOUR_RPC_URL_HERE";
const PRIVATE_KEY = process.env.PRIVATE_KEY || "YOUR_PRIVATE_KEY_HERE";
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS || "";

const abi = [
  {
    "type": "function",
    "name": "name",
    "inputs": [],
    "outputs": [
      {
        "type": "string",
        "name": ""
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "symbol",
    "inputs": [],
    "outputs": [
      {
        "type": "string",
        "name": ""
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "decimals",
    "inputs": [],
    "outputs": [
      {
        "type": "uint8",
        "name": ""
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "totalSupply",
    "inputs": [],
    "outputs": [
      {
        "type": "uint256",
        "name": ""
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "balanceOf",
    "inputs": [
      {
        "type": "address",
        "name": "account"
      }
    ],
    "outputs": [
      {
        "type": "uint256",
        "name": ""
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "transfer",
    "inputs": [
      {
        "type": "address",
        "name": "to"
      },
      {
        "type": "uint256",
        "name": "amount"
      }
    ],
    "outputs": [
      {
        "type": "bool",
        "name": ""
      }
    ],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "approve",
    "inputs": [
      {
        "type": "address",
        "name": "spender"
      },
      {
        "type": "uint256",
        "name": "amount"
      }
    ],
    "outputs": [
      {
        "type": "bool",
        "name": ""
      }
    ],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "allowance",
    "inputs": [
      {
        "type": "address",
        "name": "owner"
      },
      {
        "type": "address",
        "name": "spender"
      }
    ],
    "outputs": [
      {
        "type": "uint256",
        "name": ""
      }
    ],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "transferFrom",
    "inputs": [
      {
        "type": "address",
        "name": "from"
      },
      {
        "type": "address",
        "name": "to"
      },
      {
        "type": "uint256",
        "name": "amount"
      }
    ],
    "outputs": [
      {
        "type": "bool",
        "name": ""
      }
    ],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "mint",
    "inputs": [
      {
        "type": "address",
        "name": "to"
      },
      {
        "type": "uint256",
        "name": "amount"
      }
    ],
    "outputs": [
      {
        "type": "bool",
        "name": ""
      }
    ],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "burn",
    "inputs": [
      {
        "type": "uint256",
        "name": "amount"
      }
    ],
    "outputs": [
      {
        "type": "bool",
        "name": ""
      }
    ],
    "stateMutability": "nonpayable"
  }
] as const;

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

export const tools = [
  {
    "name": "name",
    "description": "[V] name",
    "inputSchema": {
      "type": "object",
      "properties": {},
      "required": []
    }
  },
  {
    "name": "symbol",
    "description": "[V] symbol",
    "inputSchema": {
      "type": "object",
      "properties": {},
      "required": []
    }
  },
  {
    "name": "decimals",
    "description": "[V] decimals",
    "inputSchema": {
      "type": "object",
      "properties": {},
      "required": []
    }
  },
  {
    "name": "totalsupply",
    "description": "[V] totalSupply",
    "inputSchema": {
      "type": "object",
      "properties": {},
      "required": []
    }
  },
  {
    "name": "balanceof",
    "description": "[V] balanceOf",
    "inputSchema": {
      "type": "object",
      "properties": {
        "account": {
          "type": "string",
          "description": "account"
        }
      },
      "required": [
        "account"
      ]
    }
  },
  {
    "name": "transfer",
    "description": "[N] transfer",
    "inputSchema": {
      "type": "object",
      "properties": {
        "to": {
          "type": "string",
          "description": "to"
        },
        "amount": {
          "type": "string",
          "description": "amount"
        }
      },
      "required": [
        "to",
        "amount"
      ]
    }
  },
  {
    "name": "approve",
    "description": "[N] approve",
    "inputSchema": {
      "type": "object",
      "properties": {
        "spender": {
          "type": "string",
          "description": "spender"
        },
        "amount": {
          "type": "string",
          "description": "amount"
        }
      },
      "required": [
        "spender",
        "amount"
      ]
    }
  },
  {
    "name": "allowance",
    "description": "[V] allowance",
    "inputSchema": {
      "type": "object",
      "properties": {
        "owner": {
          "type": "string",
          "description": "owner"
        },
        "spender": {
          "type": "string",
          "description": "spender"
        }
      },
      "required": [
        "owner",
        "spender"
      ]
    }
  },
  {
    "name": "transferfrom",
    "description": "[N] transferFrom",
    "inputSchema": {
      "type": "object",
      "properties": {
        "from": {
          "type": "string",
          "description": "from"
        },
        "to": {
          "type": "string",
          "description": "to"
        },
        "amount": {
          "type": "string",
          "description": "amount"
        }
      },
      "required": [
        "from",
        "to",
        "amount"
      ]
    }
  },
  {
    "name": "mint",
    "description": "[N] mint",
    "inputSchema": {
      "type": "object",
      "properties": {
        "to": {
          "type": "string",
          "description": "to"
        },
        "amount": {
          "type": "string",
          "description": "amount"
        }
      },
      "required": [
        "to",
        "amount"
      ]
    }
  },
  {
    "name": "burn",
    "description": "[N] burn",
    "inputSchema": {
      "type": "object",
      "properties": {
        "amount": {
          "type": "string",
          "description": "amount"
        }
      },
      "required": [
        "amount"
      ]
    }
  }
];

export default { tools, callTool };
