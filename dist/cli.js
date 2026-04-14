#!/usr/bin/env node
import { Command } from "commander";
import { existsSync, mkdirSync, writeFileSync } from "fs";
import { parseContract } from "./src/parser.js";
import { generateMCPServer } from "./src/generator.js";
import { generateSkillMarkdown } from "./src/skill-generator.js";
const program = new Command();
program
    .name("abi-to-mcp")
    .description("将 ABI 编译为 Anthropic MCP Server - 脱水版")
    .version("0.1.0")
    .option("-i, --input <path>", "ABI JSON 文件路径", "./abi.json")
    .option("-o, --output <path>", "生成的 MCP Server 文件路径", "./generated/mcp-server.ts")
    .option("-c, --contract-name <name>", "合约名称 (可选，默认从文件名提取)")
    .option("--no-compress", "禁用 Token 压缩，生成标准版本")
    .option("-r, --rpc-url <url>", "RPC URL 占位符", "YOUR_RPC_URL_HERE")
    .option("-k, --key <key>", "私钥占位符", "YOUR_PRIVATE_KEY_HERE")
    .option("--dry-run", "只预览不生成文件", false)
    .option("--stats", "输出编译统计信息", false)
    .option("--no-skill", "不生成 OpenClaw SKILL.md")
    .option("-s, --skill-dir <path>", "SKILL.md 输出目录", "");
program.parse(process.argv);
const options = program.opts();
async function main() {
    try {
        console.log(`🔧 正在解析 ABI: ${options.input}`);
        if (!existsSync(options.input)) {
            console.error(`❌ 错误: 文件不存在 ${options.input}`);
            process.exit(1);
        }
        const contract = parseContract(options.input, options.contractName);
        console.log(`📄 合约: ${contract.name}`);
        console.log(`  函数: ${contract.functions.length} 个`);
        console.log(`  事件: ${contract.events.length} 个`);
        const outputDir = options.output.split(/[/\\]/).slice(0, -1).join("/");
        if (!existsSync(outputDir)) {
            mkdirSync(outputDir, { recursive: true });
        }
        console.log(`⚙️  正在生成 MCP Server...`);
        const result = generateMCPServer(contract, {
            contractName: contract.name,
            abiFile: options.input,
            outputFile: options.output,
            useTokenCompression: options.compress,
            rpcUrlPlaceholder: options.rpcUrl,
            privateKeyPlaceholder: options.key,
        });
        if (options.dryRun) {
            console.log("\n📝 生成的代码预览:");
            console.log("=".repeat(60));
            console.log(result.code);
            console.log("=".repeat(60));
        }
        else {
            writeFileSync(options.output, result.code);
            console.log(`✅ 生成成功: ${options.output}`);
        }
        console.log("\n📊 编译统计:");
        console.log(`  预计 Token 数: ${result.stats.estimatedTokens}`);
        console.log(`  压缩比例: ${result.stats.compressionRatio.toFixed(1)}%`);
        if (result.warnings.length > 0) {
            console.log("\n⚠️  警告:");
            for (const w of result.warnings) {
                console.log(`  - ${w}`);
            }
        }
        if (options.stats) {
            console.log("\n📈 详细信息:");
            console.log(`  原始大小: ${result.code.length} bytes`);
            for (const fn of contract.functions) {
                const sig = `${fn.name}(${fn.inputs.map((i) => i.type).join(",")})`;
                console.log(`    [${fn.stateMutability}] ${sig} -> ${fn.outputs.map((o) => o.type).join(",")}`);
            }
        }
        if (!options.noSkill) {
            const skillDir = options.skillDir || outputDir;
            if (!existsSync(skillDir)) {
                mkdirSync(skillDir, { recursive: true });
            }
            const skillPath = `${skillDir}/${contract.name.toLowerCase()}_skill.md`;
            const skillContent = generateSkillMarkdown(contract);
            writeFileSync(skillPath, skillContent);
            console.log(`✅ OpenClaw Skill 已生成: ${skillPath}`);
        }
    }
    catch (error) {
        if (error instanceof Error) {
            console.error(`❌ 错误: ${error.message}`);
        }
        else {
            console.error("❌ 未知错误");
        }
        process.exit(1);
    }
}
main();
//# sourceMappingURL=cli.js.map