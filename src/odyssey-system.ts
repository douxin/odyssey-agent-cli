import { OrchestratorAgent } from './agents/orchestrator-agent';
import { WorkerAgent } from './agents/worker-agent';
import { CitationAgent } from './agents/citation-agent';
import { SearchTool } from './tools/search-tool';
import { ReportGenerator } from './utils/report-generator';
import { AzureOpenAIClient } from './utils/openai-client';
import { ConfigManager } from './utils/config';
import { ConsoleLogger } from './utils/logger';
import { ResearchPlan, ResearchTask, AgentResult, SourceReference, Logger } from './types';

export class OdysseySystem {
  private config: ConfigManager;
  private logger: Logger;
  private openAIClient: AzureOpenAIClient;
  private searchTool: SearchTool;
  private orchestrator: OrchestratorAgent;
  private citationAgent: CitationAgent;
  private reportGenerator: ReportGenerator;

  constructor(verbose: boolean = false) {
    this.logger = new ConsoleLogger(verbose);
    this.config = new ConfigManager();
    this.openAIClient = new AzureOpenAIClient(this.config, this.logger);
    this.searchTool = new SearchTool(this.config, this.logger);
    this.orchestrator = new OrchestratorAgent(this.openAIClient, this.logger);
    this.citationAgent = new CitationAgent(this.openAIClient, this.logger);
    this.reportGenerator = new ReportGenerator(this.logger);
  }

  async executeResearch(query: string, outputPath: string): Promise<void> {
    this.logger.info(`Starting Odyssey research for: "${query}"`);
    
    try {
      // Validate output path
      await this.reportGenerator.validateOutputPath(outputPath);

      // Check search service status
      const searchStatus = await this.searchTool.getSearchStatus();
      this.logger.info(`Search provider: ${searchStatus.provider} (${searchStatus.status})`);
      
      if (searchStatus.status === 'error') {
        this.logger.warn(`Search service error: ${searchStatus.message}`);
      } else if (searchStatus.status === 'fallback') {
        this.logger.warn(`Using fallback search: ${searchStatus.message}`);
      }

      // Phase 1: Create research plan
      this.logger.info('Phase 1: Creating research plan...');
      console.log('\n🔍 Phase 1: Research Planning');
      console.log('━'.repeat(50));
      
      const researchPlan = await this.orchestrator.createResearchPlan(query);
      this.logger.info(`Research plan created with ${researchPlan.tasks.length} tasks`);
      
      // Always show the research plan (not just in verbose mode)
      console.log('\n📋 Research Plan Generated:');
      console.log(`📖 Overview: ${researchPlan.overview}`);
      console.log(`⏱️  Estimated Time: ${researchPlan.estimatedTime} minutes`);
      console.log(`📝 Tasks (${researchPlan.tasks.length}):`);
      researchPlan.tasks.forEach((task, index) => {
        console.log(`   ${index + 1}. ${task.description}`);
      });
      console.log('');

      // Phase 2: Execute tasks in parallel
      console.log('⚡ Phase 2: Parallel Task Execution');
      console.log('━'.repeat(50));
      this.logger.info('Phase 2: Executing research tasks...');
      
      const agentResults = await this.executeTasksInParallel(researchPlan.tasks);
      
      const successfulResults = agentResults.filter(result => result.success);
      const failedResults = agentResults.filter(result => !result.success);

      // Display detailed results
      console.log('\n📊 Task Execution Results:');
      agentResults.forEach((result, index) => {
        const status = result.success ? '✅' : '❌';
        const taskDesc = researchPlan.tasks[index].description.substring(0, 60) + '...';
        console.log(`   ${status} Task ${index + 1}: ${taskDesc}`);
        
        if (result.success) {
          console.log(`      📄 Content: ${result.content.substring(0, 100)}...`);
          console.log(`      🔗 Sources: ${result.sources.length} found`);
          if (this.logger instanceof ConsoleLogger && (this.logger as any).verbose) {
            result.sources.forEach((source, srcIndex) => {
              console.log(`         ${srcIndex + 1}. ${source.title} (${source.url})`);
            });
          }
        } else {
          console.log(`      ❌ Error: ${result.error}`);
        }
        console.log('');
      });

      if (failedResults.length > 0) {
        console.log(`⚠️  ${failedResults.length} tasks failed`);
        this.logger.warn(`${failedResults.length} tasks failed`);
        failedResults.forEach(result => {
          this.logger.warn(`Failed task ${result.taskId}: ${result.error}`);
        });
      }

      if (successfulResults.length === 0) {
        throw new Error('All research tasks failed. Cannot generate report.');
      }

      console.log(`✅ ${successfulResults.length} tasks completed successfully`);
      this.logger.info(`${successfulResults.length} tasks completed successfully`);

      // Phase 3: Synthesize report
      console.log('\n🧠 Phase 3: Report Synthesis');
      console.log('━'.repeat(50));
      this.logger.info('Phase 3: Synthesizing research report...');
      console.log('📝 Orchestrator Agent is analyzing and synthesizing all findings...');
      
      const reportDraft = await this.orchestrator.synthesizeReport(query, successfulResults);
      
      console.log(`✅ Report draft completed (${reportDraft.length} characters)`);
      if (this.logger instanceof ConsoleLogger && (this.logger as any).verbose) {
        console.log('\n📄 Report Draft Preview:');
        console.log(reportDraft.substring(0, 300) + '...');
      }

      // Phase 4: Add citations
      console.log('\n📚 Phase 4: Citation Processing');
      console.log('━'.repeat(50));
      this.logger.info('Phase 4: Adding citations...');
      
      const allSources = this.collectAllSources(successfulResults);
      console.log(`🔗 Processing ${allSources.length} unique sources for citations...`);
      
      const finalReport = await this.citationAgent.addCitations(reportDraft, allSources);
      console.log('✅ Citations added to report');

      // Phase 5: Generate and save final report
      console.log('\n💾 Phase 5: Report Generation');
      console.log('━'.repeat(50));
      this.logger.info('Phase 5: Generating final report...');
      console.log(`📁 Saving report to: ${outputPath}`);
      
      await this.reportGenerator.generateMarkdownReport(query, finalReport, allSources, outputPath);

      this.logger.info(`Research completed successfully! Report saved to: ${outputPath}`);
      
      // Print summary statistics
      this.printResearchSummary(researchPlan, agentResults, allSources, outputPath);

    } catch (error: any) {
      this.logger.error(`Research failed: ${error.message}`);
      throw error;
    }
  }

  private async executeTasksInParallel(tasks: ResearchTask[]): Promise<AgentResult[]> {
    this.logger.info(`Executing ${tasks.length} tasks in parallel`);

    console.log('🚀 Starting parallel worker agent execution...');
    
    const workerPromises = tasks.map((task, index) => {
      const workerId = `worker-${index + 1}`;
      console.log(`   🤖 ${workerId} assigned: ${task.description.substring(0, 50)}...`);
      
      const worker = new WorkerAgent(
        workerId,
        task.id,
        this.openAIClient,
        this.logger,
        this.searchTool
      );

      return this.executeTaskWithTimeout(worker, task, 300000); // 5 minute timeout
    });

    try {
      console.log('\n⏳ Waiting for all agents to complete their tasks...');
      const results = await Promise.allSettled(workerPromises);
      
      return results.map((result, index) => {
        if (result.status === 'fulfilled') {
          console.log(`✅ ${`worker-${index + 1}`} completed successfully`);
          return result.value;
        } else {
          console.log(`❌ ${`worker-${index + 1}`} failed: ${result.reason.message}`);
          this.logger.error(`Task ${tasks[index].id} failed: ${result.reason}`);
          return {
            agentId: `worker-${index + 1}`,
            taskId: tasks[index].id,
            content: '',
            sources: [],
            success: false,
            error: result.reason.message || 'Unknown error'
          };
        }
      });
    } catch (error: any) {
      this.logger.error(`Parallel task execution failed: ${error.message}`);
      throw error;
    }
  }

  private async executeTaskWithTimeout(
    worker: WorkerAgent,
    task: ResearchTask,
    timeoutMs: number
  ): Promise<AgentResult> {
    return new Promise(async (resolve, reject) => {
      const timeoutId = setTimeout(() => {
        reject(new Error(`Task ${task.id} timed out after ${timeoutMs}ms`));
      }, timeoutMs);

      try {
        const result = await worker.executeTask(task);
        clearTimeout(timeoutId);
        resolve(result);
      } catch (error) {
        clearTimeout(timeoutId);
        reject(error);
      }
    });
  }

  private collectAllSources(results: AgentResult[]): SourceReference[] {
    const allSources: SourceReference[] = [];
    const seenUrls = new Set<string>();

    for (const result of results) {
      for (const source of result.sources) {
        if (!seenUrls.has(source.url)) {
          seenUrls.add(source.url);
          allSources.push(source);
        }
      }
    }

    // Sort by relevance
    return allSources.sort((a, b) => b.relevance - a.relevance);
  }

  private printResearchSummary(
    plan: ResearchPlan,
    results: AgentResult[],
    sources: SourceReference[],
    outputPath: string
  ): void {
    const successful = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;
    const totalContent = results
      .filter(r => r.success)
      .reduce((total, r) => total + r.content.length, 0);

    console.log('\n' + '🎉 RESEARCH COMPLETED SUCCESSFULLY!');
    console.log('━'.repeat(60));
    console.log(`📋 Research Overview: ${plan.overview}`);
    console.log(`⏱️  Estimated Time: ${plan.estimatedTime} minutes`);
    console.log('');
    console.log(`📊 Execution Statistics:`);
    console.log(`   📝 Tasks Planned: ${plan.tasks.length}`);
    console.log(`   ✅ Tasks Completed: ${successful}`);
    console.log(`   ❌ Tasks Failed: ${failed}`);
    console.log(`   📚 Unique Sources: ${sources.length}`);
    console.log(`   📄 Total Content: ${totalContent.toLocaleString()} characters`);
    console.log('');
    console.log(`💾 Output:`);
    console.log(`   📁 Report saved to: ${outputPath}`);
    console.log(`   📏 File size: Processing complete`);
    console.log('');
    
    // Show top sources in summary
    if (sources.length > 0) {
      console.log(`🔗 Top Sources Used:`);
      sources.slice(0, 3).forEach((source, index) => {
        console.log(`   ${index + 1}. ${source.title}`);
        console.log(`      ${source.url}`);
      });
      if (sources.length > 3) {
        console.log(`   ... and ${sources.length - 3} more sources`);
      }
    }
    
    console.log('━'.repeat(60));
  }

  // Method to handle interruptions and cleanup
  async cleanup(): Promise<void> {
    this.logger.info('Performing cleanup...');
    // Add any necessary cleanup logic here
  }
}