#!/usr/bin/env node
import { Command } from "commander";
import { existsSync, mkdirSync } from "fs";
import { parseContract } from "./src/parser.js";
import { generateAgentKit } from "./src/generator.js";

const program = new Command();

program
  .name("abi-to-mcp")
  .description("Compile ABI to Anthropic MCP Server - Dehydrated Edition")
  .version("0.1.0")
  .option(
    "-i, --input <path>",
    "Path to ABI JSON file",
    "./abi.json"
  )
  .option(
    "-o, --output <path>",
    "Path to generated MCP Server file",
    "./generated/mcp-server.ts"
  )
  .option(
    "-c, --contract-name <name>",
    "Contract name (optional, extracted from filename if not provided)"
  )
  .option(
    "--no-compress",
    "Disable token compression, generate standard version"
  )
  .option(
    "-r, --rpc-url <url>",
    "RPC URL placeholder",
    "YOUR_RPC_URL_HERE"
  )
  .option(
    "-k, --key <key>",
    "Private key placeholder",
    "YOUR_PRIVATE_KEY_HERE"
  )
  .option(
    "--dry-run",
    "Preview without generating files",
    false
  )
  .option(
    "--stats",
    "Output compilation statistics",
    false
  );

program.parse(process.argv);
const options = program.opts();

async function main() {
  try {
    console.log(`🔧 Parsing ABI: ${options.input}`);

    if (!existsSync(options.input)) {
      console.error(`❌ Error: File not found ${options.input}`);
      process.exit(1);
    }

    const contract = parseContract(options.input, options.contractName);
    console.log(`📄 Contract: ${contract.name}`);
    console.log(`  Functions: ${contract.functions.length}`);
    console.log(`  Events: ${contract.events.length}`);

    const outputDir = options.output.split(/[/\\]/).slice(0, -1).join("/");
    if (!existsSync(outputDir)) {
      mkdirSync(outputDir, { recursive: true });
    }

    console.log(`⚙️  Generating Agent Kit...`);
    console.log(`  Mode: ${options.compress ? "Dehydrated" : "Standard"}`);

    const result = generateAgentKit({
      contract,
      outputDir: options.output.split(/[/\\]/).slice(0, -1).join("/"),
      useDehydration: options.compress,
      rpcUrlPlaceholder: options.rpcUrl,
      privateKeyPlaceholder: options.key,
    });

    if (options.dryRun) {
      console.log("\n📝 Dry-run preview - no files will be created");
      console.log("=".repeat(60));
      for (const file of result.files) {
        console.log(`✓ Will create: ${file}`);
      }
      console.log("=".repeat(60));
    } else {
      console.log(`✅ Agent Kit generated successfully!`);
      console.log(`📁 Output directory: ${result.outputPath}`);
      for (const file of result.files) {
        console.log(`   ${file}`);
      }
    }

    console.log("\n📊 Compilation stats:");
    console.log(`  Total functions: ${result.stats.functionCount}`);
    console.log(`  Read-only: ${result.stats.readOnlyCount}`);
    console.log(`  Write: ${result.stats.writeCount}`);
    console.log(`  Estimated tokens: ${result.stats.estimatedTokens}`);
    if (result.stats.compressionRatio > 0) {
      console.log(`  Compression ratio: ${result.stats.compressionRatio.toFixed(1)}%`);
    }

    if (result.warnings.length > 0) {
      console.log("\n⚠️  Warnings:");
      for (const w of result.warnings) {
        console.log(`  - ${w}`);
      }
    }

    if (options.stats) {
      console.log("\n📋 Function signatures:");
      const stats = {
        functionCount: contract.functions.length,
        eventCount: contract.events.length,
        estimatedTokens: result.stats.estimatedTokens,
      };
      console.log(`  Raw size: ${JSON.stringify(stats).length} bytes`);
      for (const fn of contract.functions) {
        const sig = `${fn.name}(${fn.inputs.map((i) => i.type).join(",")})`;
        console.log(`    [${fn.stateMutability}] ${sig} -> ${fn.outputs.map((o) => o.type).join(",")}`);
      }
    }

  } catch (error) {
    if (error instanceof Error) {
      console.error(`❌ Error: ${error.message}`);
    } else {
      console.error("❌ Unknown error");
    }
    process.exit(1);
  }
}

main();
