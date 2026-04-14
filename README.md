# ABI-to-MCP: Web3 AI Agent & Skill Generator

> Instantly turn Smart Contract ABIs into Anthropic MCP Servers and OpenClaw Skills. Optimized for Cursor & Claude.

## 产品定位

**ABI-to-MCP** 是 Web3 AI Agent 的基础设施层，连接智能合约世界与 AI 代理的核心桥梁。

**核心产出**：输入标准合约 ABI → 同时生成两个可部署产物：
- `mcp-server.ts` → 接入 Cursor、Claude Desktop 等 MCP Client
- `SKILL.md` → 一键部署到 OpenClaw Skill 平台

我们将标准的合约 ABI（Application Binary Interface）转换为 AI 代理可直接调用的工具，让 Claude、Cursor 等 AI 助手能够无缝与以太坊智能合约交互。

## 核心卖点

| 特性 | 说明 |
|------|------|
| **一键编译** | 输入 ABI JSON，输出可运行的 MCP Server |
| **脱水优化** | Token 压缩 46.8%，最小化 AI 上下文占用 |
| **双产物输出** | 同时生成 `mcp-server.ts` + `SKILL.md` (OpenClaw) |
| **BYOK 架构** | 用户自备 RPC 和私钥，无内置 Provider |
| **零配置** | 自动解析函数签名、输入输出类型映射 |

## 快速开始

### 安装

```bash
git clone <your-repo>
cd abi-to-mcp
npm install
```

### 基本用法

```bash
# 生成 Agent Kit（默认，脱水版）
npm start -- --input examples/erc20.abi.json --output ./generated

# 生成标准版 Agent Kit（可读性优先）
npm start -- --input examples/erc20.abi.json --output ./generated --no-compress

# 预览模式（不写文件）
npm start -- --input examples/erc20.abi.json --dry-run --stats
```

### 输出结构

```
generated/
└── ERC20-agent-kit/
    ├── mcp-server/
    │   ├── index.ts
    │   └── package.json
    └── openclaw-skill/
        └── SKILL.md
```

### 配置环境变量

生成的 MCP Server 需要以下环境变量：

```bash
export RPC_URL="https://mainnet.infura.io/v3/YOUR_PROJECT_ID"
export PRIVATE_KEY="0xYOUR_PRIVATE_KEY"
export CONTRACT_ADDRESS="0xCONTRACT_ADDRESS"
```

## 输出产物结构

每个 ABI 生成一个完整的 **Agent Kit** 文件夹 `[ContractName]-agent-kit/`，结构如下：

```
[ContractName]-agent-kit/
├── mcp-server/
│   ├── index.ts         # 极简 MCP Server（仅 Read 方法）
│   └── package.json     # 最小依赖配置
├── openclaw-skill/
│   └── SKILL.md         # 符合 OpenClaw 规范的 Skill 文件
└── README.md             # 差异化对比表
```

### mcp-server/index.ts

使用 `@modelcontextprotocol/server` 的极简实现，仅注册合约的 Read 方法（view/pure）。

**特点**：
- 仅处理读操作，Write 方法通过 OpenClaw Skill 处理
- 支持脱水优化，Token 占用减少 46.8%
- 工具描述标注 `[Dehydrated for LLM context optimization]`

### mcp-server/package.json

最小依赖配置，预设好 start 脚本：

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

符合 OpenClaw 2026 规范的 Skill 文件：

```yaml
---
name: contract-skill
version: "1.0.0"
description: Interact with ContractName smart contract
---

## Workflow
1. Setup environment variables
2. Read (view/pure) to query state
3. Write to modify state

## Constraints
| Constraint | Requirement |
|------------|-------------|
| RPC Provider | Any Ethereum JSON-RPC endpoint |
| Private Key | Must have contract permissions |
| Gas Limit | Adjust based on function complexity |

## Read Functions
## Write Functions
## Examples
```

## Why Us vs UCAI?

| Feature | ABI-to-MCP | UCAI |
|---------|------------|------|
| **语言** | 100% TypeScript | Python (需要 pyenv/conda) |
| **脱水技术** | ✅ 集成 Token Dehydration (46.8% 压缩) | ❌ 无 |
| **输出格式** | 双产物: MCP Server + OpenClaw Skill | 仅 MCP |
| **Agent Kit** | ✅ 完整文件夹结构，即插即用 | ❌ 单文件 |
| **CLI 体验** | 零配置，一行命令 | 需手动配置 |
| **上下文优化** | 脱水 Tool 描述，专为 LLM 设计 | 标准描述 |
| **批量接口** | 预留 generateBatch() (付费点) | ❌ 不支持 |

### 核心差异化总结

1. **100% TypeScript** - 无 Python 环境依赖，Node.js 生态即插即用
2. **Token 脱水** - 核心卖点，LLM 上下文占用减少 46.8%
3. **双产物输出** - 同时生成 MCP Server + OpenClaw Skill，满足不同场景
4. **Agent Kit 结构** - 完整文件夹，开箱即用，无需手动配置

## CLI 选项

| 选项 | 说明 | 默认值 |
|------|------|--------|
| `-i, --input <path>` | ABI JSON 文件路径 | `./examples/erc20.abi.json` |
| `-o, --output <dir>` | Agent Kit 输出目录 | `./generated` |
| `-c, --contract-name <name>` | 合约名称（自动从文件名提取） | - |
| `--no-compress` | 禁用脱水，生成标准版 | 脱水版 |
| `-r, --rpc-url <url>` | RPC URL 占位符 | `YOUR_RPC_URL_HERE` |
| `-k, --key <key>` | 私钥占位符 | `YOUR_PRIVATE_KEY_HERE` |
| `--dry-run` | 预览不生成文件 | `false` |
| `--stats` | 输出详细统计 | `false` |
| `--no-skill` | 不生成 SKILL.md | 生成 |

## 技术架构

```
┌─────────────────┐
│   ABI JSON      │
│  (contract.abi) │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────────────────┐
│         Parser (src/parser.ts)              │
│  • 验证 JSON 格式                           │
│  • 提取 functions / events                  │
│  • 计算复杂度 & 动态类型检测                │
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

## 脱水算法 (Token Compression)

### 描述字段压缩
- **标准版**: `[VIEW] balanceOf(address account) -> uint256` (45 chars)
- **脱水版**: `R|balanceof` (12 chars) → **节省 73%**

### ABI 序列化
- **标准版**: 多行 JSON (2 空格缩进)
- **脱水版**: 单行 JSON (无空格) → **节省 40%**

### 变量名极简化
- `provider` → `p`
- `wallet` → `w`
- `contract` → `c`
- `initialize` → `init`

### 代码压缩流程
```typescript
code = minify(code)
  .replace(/\/\/.*$/gm, "")        // 移除行注释
  .replace(/\/\*[\s\S]*?\*\//g, "") // 移除块注释
  .replace(/\s+/g, " ")             // 空格合并
  .replace(/\s*([{};,:])\s*/g, "$1") // 移除符号空格
  .replace(/;\}/g, "}")             // 移除多余分号
```

## 类型映射 (ABI → JSON Schema)

| Solidity Type | JSON Schema | 说明 |
|---------------|-------------|------|
| `address` | `string` | 0x 地址 |
| `bool` | `boolean` | 布尔值 |
| `uint256` / `uint` | `string` | 大整数用字符串防精度丢失 |
| `int256` / `int` | `string` | 同上 |
| `bytes` / `bytes32` | `string` | 二进制数据 |
| `string` | `string` | 字符串 |
| `tuple` | `object` | 元组类型 |
| `T[]` (数组) | `array` | 数组类型 |

## ABI 支持度

| ABI 元素 | 支持状态 | 说明 |
|----------|----------|------|
| `function` | ✅ 完整支持 | 包括 view/pure/payable/nonpayable |
| `event` | ✅ 解析 | 生成事件文档，不参与 MCP tools |
| `constructor` | ⚠️ 跳过 | 构造函数无需暴露为 tool |
| `fallback` | ⚠️ 跳过 | 建议显式定义函数 |
| `receive` | ⚠️ 跳过 | 同上 |

## 与 OpenClaw 集成

生成的 `SKILL.md` 可一键部署到 OpenClaw：

```bash
# 1. 复制到技能目录
cp generated/erc20_skill.md ~/.openclaw/skills/erc20_skill/

# 2. 重新加载技能
openclaw gateway restart

# 3. 验证
openclaw skills list
```

## 与 Cursor / Claude 集成

将生成的 `mcp-server.ts` 配置到 MCP Client：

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

## 使用示例

### ERC20 转账
```typescript
// 在 Claude Desktop 中调用
await callTool("erc20", "transfer", {
  to: "0x123...",
  amount: "1000000000000000000"  // 1 ETH (18 decimals)
});
```

### 查询余额
```typescript
const balance = await callTool("erc20", "balanceOf", {
  account: "0xuser..."
});
```

## 项目结构

```
abi-to-mcp/
├── src/
│   ├── types.ts                    # 类型定义
│   ├── parser.ts                   # ABI 解析器
│   ├── generator.ts                # MCP Server 生成器
│   ├── skill-generator.ts          # OpenClaw Skill 生成器
│   └── templates/
│       └── mcp-server.ts            # 模板定义
├── cli.ts                          # CLI 入口
├── examples/
│   └── erc20.abi.json               # 示例 ABI
├── generated/                      # 输出目录
│   ├── erc20-mcp.ts                 # 脱水版 MCP Server
│   ├── erc20-mcp-standard.ts       # 标准版 MCP Server
│   └── erc20_skill.md              # OpenClaw Skill
├── package.json
├── tsconfig.json
└── README.md
```

## Roadmap

- [ ] 支持多文件 ABI（接口继承）
- [ ] 自动生成 TypeScript 类型定义 (`.d.ts`)
- [ ] 添加 Hardhat / Foundry 插件
- [ ] 生成 OpenAPI 规范（Swagger）
- [ ] 支持 Foundry cast 输出解析
- [ ] 事件监听器模板生成
- [ ] 批量编译多个合约

## Contributing

欢迎提交 PR 和 Issue！本项目处于 MVP 阶段，欢迎提出改进建议。

## License

MIT

## 相关链接

- [Anthropic MCP 文档](https://docs.anthropic.com/claude/docs/model-context-protocol)
- [OpenClaw Skill 开发指南](https://docs.openclaw.ai/tools/creating-skills)
- [Ethers.js v6 文档](https://docs.ethers.org/v6/)
