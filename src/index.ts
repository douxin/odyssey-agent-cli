#!/usr/bin/env node

import { createCLI, printUsageExamples } from './cli';

async function main(): Promise<void> {
  try {
    const program = await createCLI();
    
    // Check if help was requested or no arguments provided
    if (process.argv.length <= 2 || process.argv.includes('--help') || process.argv.includes('-h')) {
      program.help();
      printUsageExamples();
      return;
    }

    // Parse command line arguments
    await program.parseAsync(process.argv);
  } catch (error: any) {
    console.error('❌ CLI Error:', error.message);
    process.exit(1);
  }
}

// Handle unhandled promises
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

// Run the CLI
main().catch((error) => {
  console.error('❌ Fatal error:', error.message);
  process.exit(1);
});