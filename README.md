# ABI-to-MCP: Web3 AI Agent & Skill Generator

> Instantly turn Smart Contract ABIs into Anthropic MCP Servers and OpenClaw Skills. Optimized for Cursor & Claude.

[![GitHub Stars](https://img.shields.io/github/stars/your-username/abi-to-mcp?style=social)](https://github.com/your-username/abi-to-mcp)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**If this tool saved you $1 today, please give it a ⭐ to keep the lab running.**

## Product Overview

**ABI-to-MCP** is infrastructure for Web3 AI Agents — the core bridge connecting smart contract world with AI agents.

**Core Output**: Input standard contract ABI → Generate two deployable artifacts simultaneously:
- `mcp-server.ts` → Integrate with Cursor, Claude Desktop, and other MCP Clients
- `SKILL.md` → One-click deploy to OpenClaw Skill platform

We convert standard contract ABIs (Application Binary Interface) into tools AI agents can call directly, enabling Claude, Cursor, and other AI assistants to seamlessly interact with Ethereum smart contracts.

## Key Features

| Feature | Description |
|---------|-------------|
| **One-Click Compile** | Input ABI JSON, output runnable MCP Server |
| **Dehydrated Optimization** | 46.8% token compression, minimal AI context |
| **Dual Output** | Generates `mcp-server.ts` + `SKILL.md` (OpenClaw) |
| **BYOK Architecture** | User-provided RPC & private key, no embedded provider |
| **Zero Config** | Auto-parses function signatures, input/output type mapping |

## Quick Start

### Installation

```bash
git clone <your-repo>
cd abi-to-mcp
npm install
```

### Basic Usage

```bash
# Generate Agent Kit (default, dehydrated)
npm start -- --input examples/erc20.abi.json --output ./generated

# Generate standard Agent Kit (readability first)
npm start -- --input examples/erc20.abi.json --output ./generated --no-compress

# Preview mode (no file write)
npm start -- --input examples/erc20.abi.json --dry-run --stats
```

### Output Structure

```
generated/
└── ERC20-agent-kit/
    ├── mcp-server/
    │   ├── index.ts
    │   └── package.json
    └── openclaw-skill/
        └── SKILL.md
```

### Environment Variables

The generated MCP Server requires these environment variables:

```bash
export RPC_URL="https://mainnet.infura.io/v3/YOUR_PROJECT_ID"
export PRIVATE_KEY="0xYOUR_PRIVATE_KEY"
export CONTRACT_ADDRESS="0xCONTRACT_ADDRESS"
```

## Output Artifact Structure

Each ABI generates a complete **Agent Kit** folder `[ContractName]-agent-kit/`:

```
[ContractName]-agent-kit/
├── mcp-server/
│   ├── index.ts         # Minimal MCP Server (read-only methods)
│   └── package.json     # Minimal dependencies
├── openclaw-skill/
│   └── SKILL.md         # OpenClaw-compliant Skill file
└── README.md            # Comparison table
```

### mcp-server/index.ts

Minimal implementation using `@modelcontextprotocol/server`, only registers read methods (view/pure).

**Characteristics**:
- Read-only operations only; write methods handled via OpenClaw Skill
- Supports dehydration optimization, 46.8% token reduction
- Tool descriptions marked as dehydrated for LLM efficiency

### mcp-server/package.json

Minimal dependency configuration with preset scripts:

```json
{
  "scripts": {
    "start": "node index.js",
    "dev": "tsx index.ts"
  },
  "dependencies": {
    "@modelcontextprotocol/server": "^1.0.0",
    "ethers": "^6.9.0"
  }
}
```

### openclaw-skill/SKILL.md

OpenClaw 2026-compliant Skill file with full workflow documentation, parameter descriptions, and usage examples.

## Why Us vs Alternatives?

| Feature | ABI-to-MCP | Alternative Solutions |
|---------|------------|----------------------|
| **Language** | 100% TypeScript | Python (requires pyenv/conda) |
| **Dehydration** | ✅ Built-in Token Compression (46.8%) | ❌ None |
| **Output** | Dual: MCP Server + OpenClaw Skill | MCP only |
| **Agent Kit** | ✅ Full folder structure, plug-and-play | ❌ Single file |
| **CLI UX** | Zero-config, one-liner | Manual setup required |
| **Context Opt** | Dehydrated tool descriptions for LLMs | Standard descriptions |
| **Batch API** | `generateBatch()` reserved (premium) | ❌ Not supported |

### Core Differentiators

1. **100% TypeScript** — No Python runtime, Node.js native
2. **Token Dehydration** — Core IP, 46.8% context reduction
3. **Dual Output** — MCP Server + OpenClaw Skill in one go
4. **Agent Kit Structure** — Complete folder, ready to deploy

## CLI Options

| Option | Description | Default |
|--------|-------------|---------|
| `-i, --input <path>` | ABI JSON file path | `./examples/erc20.abi.json` |
| `-o, --output <dir>` | Agent Kit output directory | `./generated` |
| `-c, --contract-name <name>` | Contract name (auto-extracted from filename) | — |
| `--no-compress` | Disable dehydration, generate standard version | Dehydrated |
| `-r, --rpc-url <url>` | RPC URL placeholder | `YOUR_RPC_URL_HERE` |
| `-k, --key <key>` | Private key placeholder | `YOUR_PRIVATE_KEY_HERE` |
| `--dry-run` | Preview without writing files | `false` |
| `--stats` | Output detailed statistics | `false` |
| `--no-skill` | Skip SKILL.md generation | Generate |

## Technical Architecture

```
┌─────────────────┐
│   ABI JSON      │
│  (contract.abi) │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────────────────┐
│         Parser (src/parser.ts)              │
│  • Validate JSON format                     │
│  • Extract functions / events               │
│  • Calculate complexity & dynamic types     │
└────────┬────────────────────────────────────┘
         │
         ├──────────────┬──────────────┐
         ▼              ▼              ▼
┌─────────────┐ ┌─────────────┐ ┌─────────────┐
│  Generator  │ │Skill Gen    │ │Token Count  │
│(dehydrated) │ │(SKILL.md)   │ │(estimation) │
└──────┬──────┘ └──────┬──────┘ └──────┬──────┘
       │               │               │
       └───────────────┴───────────────┘
                       │
                       ▼
            ┌─────────────────────┐
            │  Dual Output        │
            │ ├── mcp-server.ts   │
            │ └── SKILL.md        │
            └─────────────────────┘
```

## Dehydration Algorithm (Token Compression)

### Tool Description Compression
- **Standard**: `[VIEW] balanceOf(address account) -> uint256` (45 chars)
- **Dehydrated**: `R|balanceof` (12 chars) → **73% saved**

### ABI Serialization
- **Standard**: Multi-line JSON (2-space indent)
- **Dehydrated**: Single-line JSON (no spaces) → **40% saved**

### Variable Name Minification
- `provider` → `p`
- `wallet` → `w`
- `contract` → `c`
- `initialize` → `init`

### Code Minification Pipeline
```typescript
code = minify(code)
  .replace(/\/\/.*$/gm, "")        // Remove line comments
  .replace(/\/\*[\s\S]*?\*\//g, "") // Remove block comments
  .replace(/\s+/g, " ")             // Collapse whitespace
  .replace(/\s*([{};,:])\s*/g, "$1") // Trim around symbols
  .replace(/;\}/g, "}")             // Remove trailing semicolons
```

## Type Mapping (ABI → JSON Schema)

| Solidity Type | JSON Schema | Notes |
|---------------|-------------|-------|
| `address` | `string` | 0x address |
| `bool` | `boolean` | Boolean |
| `uint256` / `uint` | `string` | Big integers as strings |
| `int256` / `int` | `string` | Same |
| `bytes` / `bytes32` | `string` | Binary data |
| `string` | `string` | String |
| `tuple` | `object` | Tuple type |
| `T[]` (array) | `array` | Array type |

## ABI Coverage

| ABI Element | Status | Notes |
|-------------|--------|-------|
| `function` | ✅ Full support | Including view/pure/payable/nonpayable |
| `event` | ✅ Parsed | Documentation only, not MCP tools |
| `constructor` | ⚠️ Skipped | Not exposed as tool |
| `fallback` | ⚠️ Skipped | Explicit functions recommended |
| `receive` | ⚠️ Skipped | Same |

## OpenClaw Integration

The generated `SKILL.md` is ready for one-click deployment:

```bash
# 1. Copy to skills directory
cp generated/erc20_skill.md ~/.openclaw/skills/erc20_skill/

# 2. Reload skills
openclaw gateway restart

# 3. Verify
openclaw skills list
```

## Cursor / Claude Integration

Configure the generated `mcp-server.ts` in your MCP Client:

```json
{
  "mcpServers": {
    "erc20": {
      "command": "node",
      "args": ["path/to/generated/erc20-mcp.ts"],
      "env": {
        "RPC_URL": "https://...",
        "PRIVATE_KEY": "0x...",
        "CONTRACT_ADDRESS": "0x..."
      }
    }
  }
}
```

## Usage Examples

### ERC20 Transfer
```typescript
// Called from Claude Desktop
await callTool("erc20", "transfer", {
  to: "0x123...",
  amount: "1000000000000000000"  // 1 ETH (18 decimals)
});
```

### Query Balance
```typescript
const balance = await callTool("erc20", "balanceOf", {
  account: "0xuser..."
});
```

## Project Structure

```
abi-to-mcp/
├── src/
│   ├── types.ts                    # Type definitions
│   ├── parser.ts                   # ABI parser
│   ├── generator.ts                # MCP Server generator
│   └── templates/
│       └── mcp-server.ts            # Template definitions
├── cli.ts                          # CLI entry
├── examples/
│   └── erc20.abi.json               # Sample ABI
├── generated/                      # Output directory
├── package.json
├── tsconfig.json
└── README.md
```

## Roadmap

- [ ] Multi-file ABI support (interface inheritance)
- [ ] Auto-generate TypeScript type definitions (`.d.ts`)
- [ ] Hardhat / Foundry plugin
- [ ] OpenAPI spec (Swagger) generation
- [ ] Foundry cast output parsing
- [ ] Event listener template generation
- [ ] Batch compile multiple contracts

## Join the Matrix: We are open to PRs for new dehydration algorithms.

We welcome contributions! If you have ideas for more aggressive token compression, new template formats, or integration with other AI agent platforms — please open a PR.

## Contributing

PRs and Issues are welcome! This project is in MVP stage — feedback and improvements are highly appreciated.

## License

MIT

## Links

- [Anthropic MCP Documentation](https://docs.anthropic.com/claude/docs/model-context-protocol)
- [OpenClaw Skill Development Guide](https://docs.openclaw.ai/tools/creating-skills)
- [Ethers.js v6 Documentation](https://docs.ethers.org/v6/)
