#!/usr/bin/env node
import { Command } from "commander";
import { existsSync, mkdirSync } from "fs";
import { parseContract } from "./src/parser.js";
import { generateAgentKit } from "./src/generator.js";

const program = new Command();

program
  .name("abi-to-mcp")
  .description(
    "将 ABI 编译为 Web3 AI Agent Kit - 同时生成 MCP Server + OpenClaw Skill"
  )
  .version("0.2.0")
  .option(
    "-i, --input <path>",
    "ABI JSON 文件路径",
    "./examples/erc20.abi.json"
  )
  .option(
    "-o, --output <dir>",
    "Agent Kit 输出目录",
    "./generated"
  )
  .option(
    "-c, --contract-name <name>",
    "合约名称 (可选，默认从文件名提取)"
  )
  .option(
    "--no-compress",
    "禁用 Token 压缩，生成标准版本",
    false
  )
  .option(
    "-r, --rpc-url <url>",
    "RPC URL 占位符",
    "YOUR_RPC_URL_HERE"
  )
  .option(
    "-k, --key <key>",
    "私钥占位符",
    "YOUR_PRIVATE_KEY_HERE"
  )
  .option(
    "--dry-run",
    "只预览不生成文件",
    false
  )
  .option(
    "--stats",
    "输出编译统计信息",
    false
  )
  .option(
    "--no-skill",
    "不生成 OpenClaw SKILL.md",
    false
  );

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

    // Ensure output directory exists
    if (!existsSync(options.output)) {
      mkdirSync(options.output, { recursive: true });
    }

    console.log(`⚙️  正在生成 Agent Kit...`);
    console.log(`  模式: ${options.compress ? "脱水版 (Dehydrated)" : "标准版 (Standard)"}`);

    const result = generateAgentKit({
      contract,
      outputDir: options.output,
      useDehydration: options.compress,
      rpcUrlPlaceholder: options.rpcUrl,
      privateKeyPlaceholder: options.key,
    });

    if (options.dryRun) {
      console.log("\n📝 预览模式 - 不生成文件");
      console.log("=".repeat(60));
      for (const file of result.files) {
        console.log(`✓ 将生成: ${file}`);
      }
      console.log("=".repeat(60));
    } else {
      console.log(`✅ Agent Kit 生成成功!`);
      console.log(`📁 输出目录: ${result.outputPath}`);
      for (const file of result.files) {
        console.log(`   ${file}`);
      }
    }

    console.log("\n📊 编译统计:");
    console.log(`  总函数数: ${result.stats.functionCount}`);
    console.log(`  Read-only: ${result.stats.readOnlyCount}`);
    console.log(`  Write: ${result.stats.writeCount}`);
    console.log(`  预计 Token 数: ${result.stats.estimatedTokens}`);
    if (result.stats.compressionRatio > 0) {
      console.log(`  压缩比例: ${result.stats.compressionRatio.toFixed(1)}%`);
    }

    if (result.warnings.length > 0) {
      console.log("\n⚠️  警告:");
      for (const w of result.warnings) {
        console.log(`  - ${w}`);
      }
    }

    if (options.stats) {
      console.log("\n📋 函数列表:");
      for (const fn of contract.functions) {
        const sig = `${fn.name}(${fn.inputs.map((i) => i.type).join(",")})`;
        console.log(
          `  [${fn.stateMutability}] ${sig} -> ${fn.outputs.map((o) => o.type).join(",")}`
        );
      }
    }

  } catch (error) {
    if (error instanceof Error) {
      console.error(`❌ 错误: ${error.message}`);
    } else {
      console.error("❌ 未知错误");
    }
    process.exit(1);
  }
}

main();
