# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a TypeScript-based Node.js CLI application called "Odyssey Agent CLI" (奥德赛) - a multi-agent research system designed to conduct comprehensive research using orchestrated AI agents. The project uses a sophisticated orchestrator-worker pattern with different LLM models for different complexity levels.

## Development Commands

```bash
# Development workflow
npm run dev      # Run TypeScript directly with tsx (development mode)
npm run build    # Compile TypeScript to JavaScript (tsc)
npm run start    # Run compiled JavaScript from dist/
npm test         # Test command (not yet implemented)

# CLI Usage (after build)
odyssey-agent --query "research question" --output report.md [--verbose]

# Environment setup required in .env file:
# AZURE_OPENAI_API_KEY, AZURE_OPENAI_ENDPOINT, 
# AZURE_OPENAI_GPT4O_DEPLOYMENT, AZURE_OPENAI_GPT5_DEPLOYMENT
# SEARCH_PROVIDER (metaso/bing), METASO_API_KEY, BING_API_KEY
```

## Architecture Overview

### Multi-Agent System Design
- **Orchestrator Pattern**: Main coordinator agent (GPT-5) manages parallel worker agents (GPT-4o)
- **CLI Entry Point**: Single `odyssey-agent` command with structured arguments
- **Agent Hierarchy**: 
  - Main Agent: Planning, coordination, and final report synthesis
  - Worker Agents: Parallel research task execution  
  - Citation Agent: Fact-checking and source attribution

### Planned CLI Interface
```bash
odyssey-agent --query "research question" --output report.md [--verbose]
```

### Technology Stack
- **Runtime**: Node.js with CommonJS, TypeScript targeting ES2022
- **Module System**: NodeNext with modern module resolution
- **Development**: tsx for direct TypeScript execution
- **LLM Integration**: Azure OpenAI (multiple models)
- **Output Format**: Structured Markdown reports with citations

## Project Structure

- `src/` - TypeScript source files (main implementation)
- `dist/` - Compiled JavaScript output (production build)
- `odyssey-prd.md` - Product Requirements Document with detailed specifications
- Environment variables expected in `.env` for Azure OpenAI configuration

## Development Context

The project is currently in initial setup phase with configuration established but implementation pending. The codebase follows strict TypeScript practices with comprehensive type checking enabled. The architecture is designed for scalability with clear separation between coordination, execution, and output generation phases.

## Implementation Status

✅ **Completed Components:**
1. ✅ CLI interface with commander.js (`src/cli.ts`, `src/index.ts`)
2. ✅ Configuration management with environment variables (`src/utils/config.ts`)
3. ✅ Azure OpenAI client with retry logic (`src/utils/openai-client.ts`)
4. ✅ Base agent architecture (`src/agents/base-agent.ts`)
5. ✅ Orchestrator Agent using GPT-5 (`src/agents/orchestrator-agent.ts`)
6. ✅ Worker Agents using GPT-4o (`src/agents/worker-agent.ts`)
7. ✅ Citation Agent using GPT-4o (`src/agents/citation-agent.ts`)
8. ✅ Search tool with Metaso API integration (`src/tools/search-tool.ts`, `src/tools/metaso-search.ts`)
9. ✅ Markdown report generator (`src/utils/report-generator.ts`)
10. ✅ Main system orchestrator (`src/odyssey-system.ts`)
11. ✅ Comprehensive logging system (`src/utils/logger.ts`)
12. ✅ Error handling and retry mechanisms throughout

## Current State

The Odyssey multi-agent research system is fully implemented and ready for use. All core functionality is working:
- Multi-agent coordination with proper model allocation (GPT-5 for orchestration, GPT-4o for workers)
- Parallel task execution with timeout handling
- Real web search integration with Metaso API (Chinese-optimized) and Bing API fallback
- Comprehensive error handling and retry logic
- Language-aware report generation (matches user query language)
- Structured Markdown report generation with citations
- CLI interface with detailed logging support

The system requires Azure OpenAI configuration in `.env` file before use. Metaso API key is recommended for high-quality search results.