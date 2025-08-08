import { Command } from 'commander';
import { OdysseySystem } from './odyssey-system';

export async function createCLI(): Promise<Command> {
  const program = new Command();

  program
    .name('odyssey-agent')
    .description('Odyssey Multi-Agent Research System')
    .version('1.0.0');

  program
    .requiredOption('-q, --query <string>', 'Research query to investigate')
    .requiredOption('-o, --output <filepath>', 'Output file path (must be .md)')
    .option('--verbose', 'Enable verbose logging', false)
    .action(async (options) => {
      const { query, output, verbose } = options;

      console.log('🚀 Starting Odyssey Multi-Agent Research System');
      console.log(`📝 Query: ${query}`);
      console.log(`📁 Output: ${output}`);
      
      if (verbose) {
        console.log('🔍 Verbose mode enabled');
      }

      try {
        const odyssey = new OdysseySystem(verbose);
        await odyssey.executeResearch(query, output);
        
        console.log('\n✅ Research completed successfully!');
        process.exit(0);
      } catch (error: any) {
        console.error('\n❌ Research failed:', error.message);
        
        if (verbose && error.stack) {
          console.error('\nStack trace:', error.stack);
        }
        
        process.exit(1);
      }
    });

  // Handle graceful shutdown
  process.on('SIGINT', async () => {
    console.log('\n⏹️  Received interrupt signal. Cleaning up...');
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    console.log('\n⏹️  Received termination signal. Cleaning up...');
    process.exit(0);
  });

  return program;
}

// Help with common usage examples
export function printUsageExamples(): void {
  console.log(`
Usage Examples:

1. Basic research query:
   odyssey-agent --query "artificial intelligence trends 2024" --output ./report.md

2. With verbose output:
   odyssey-agent --query "blockchain technology in healthcare" --output ./research/blockchain-health.md --verbose

3. Short form:
   odyssey-agent -q "climate change solutions" -o ./climate-report.md

Environment Setup:
Make sure you have these environment variables set in your .env file:
- AZURE_OPENAI_API_KEY=your_api_key_here
- AZURE_OPENAI_ENDPOINT=your_endpoint_here  
- AZURE_OPENAI_GPT4O_DEPLOYMENT=your_gpt4o_deployment_name
- AZURE_OPENAI_GPT5_DEPLOYMENT=your_gpt5_deployment_name

Optional:
- SEARCH_PROVIDER=bing (default)
- SEARCH_API_KEY=your_search_api_key (for real search integration)
`);
}