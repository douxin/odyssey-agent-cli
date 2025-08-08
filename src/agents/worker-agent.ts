import { BaseAgent } from './base-agent';
import { ResearchTask, AgentResult, SourceReference, Logger } from '../types';
import { AzureOpenAIClient } from '../utils/openai-client';
import { SearchTool } from '../tools/search-tool';

export class WorkerAgent extends BaseAgent {
  private searchTool: SearchTool;
  private taskId: string;

  constructor(
    id: string,
    taskId: string,
    client: AzureOpenAIClient,
    logger: Logger,
    searchTool: SearchTool
  ) {
    super(
      id,
      `Worker Agent ${id}`,
      'gpt-4o',
      client,
      logger,
      `You are a Worker Agent in a multi-agent research system. Your role is to:
1. Execute specific research tasks assigned by the Orchestrator
2. Use web search tools to gather relevant information
3. Analyze and synthesize information from multiple sources
4. Provide concise, well-structured summaries of your findings
5. Identify and include relevant source references

LANGUAGE RULE: Always respond in the SAME LANGUAGE as the task description.
- If the task is in Chinese, respond in Chinese
- If the task is in English, respond in English
- Match the language of the research context

Guidelines:
- Focus on the specific task assigned to you
- Search for multiple perspectives and sources
- Prioritize recent, authoritative, and relevant information
- Summarize findings clearly and concisely
- Always include source references for key information
- If information is conflicting, note the differences
- Be objective and factual in your analysis`
    );
    
    this.searchTool = searchTool;
    this.taskId = taskId;
  }

  async executeTask(task: ResearchTask): Promise<AgentResult> {
    this.logger.info(`${this.name} starting task: ${task.description}`);
    
    // Verbose logging for task start
    const { ConsoleLogger } = await import('../utils/logger.js');
    if (this.logger instanceof ConsoleLogger && (this.logger as any).verbose) {
      console.log(`\n🔍 ${this.name} Task Details:`);
      console.log(`   📋 Task: ${task.description}`);
      console.log(`   🆔 ID: ${task.id}`);
    }

    try {
      // Generate search queries based on the task description
      this.logger.debug(`${this.name} generating search queries...`);
      const searchQueries = await this.generateSearchQueries(task.description);
      
      if (this.logger instanceof ConsoleLogger && (this.logger as any).verbose) {
        console.log(`   🔎 Generated search queries: ${searchQueries.join(', ')}`);
      }
      
      // Perform searches for each query
      const allSources: SourceReference[] = [];
      
      this.logger.debug(`${this.name} executing ${searchQueries.length} searches...`);
      for (const query of searchQueries) {
        this.logger.debug(`Searching for: ${query}`);
        const sources = await this.searchTool.search(query, 5);
        allSources.push(...sources);
        
        if (this.logger instanceof ConsoleLogger && (this.logger as any).verbose) {
          console.log(`   📊 "${query}" → ${sources.length} sources found`);
        }
      }

      // Remove duplicates and sort by relevance
      const uniqueSources = this.deduplicateSources(allSources);
      this.logger.debug(`${this.name} found ${uniqueSources.length} unique sources`);
      
      if (this.logger instanceof ConsoleLogger && (this.logger as any).verbose) {
        console.log(`   📚 Total unique sources: ${uniqueSources.length}`);
        uniqueSources.slice(0, 3).forEach((source, index) => {
          console.log(`     ${index + 1}. ${source.title}`);
        });
        if (uniqueSources.length > 3) {
          console.log(`     ... and ${uniqueSources.length - 3} more`);
        }
      }
      
      // Analyze and synthesize the information
      this.logger.debug(`${this.name} synthesizing findings...`);
      const content = await this.synthesizeFindings(task.description, uniqueSources);

      const result: AgentResult = {
        agentId: this.id,
        taskId: task.id,
        content,
        sources: uniqueSources,
        success: true
      };

      this.logger.info(`${this.name} completed task successfully`);
      return result;
    } catch (error: any) {
      this.logger.error(`${this.name} failed to complete task: ${error.message}`);
      
      return {
        agentId: this.id,
        taskId: task.id,
        content: '',
        sources: [],
        success: false,
        error: error.message
      };
    }
  }

  private async generateSearchQueries(taskDescription: string): Promise<string[]> {
    const queryPrompt = `
Based on this research task: "${taskDescription}"

Generate 2-3 specific search queries that would help gather comprehensive information for this task.
Each query should be concise (3-8 words) and focused on different aspects of the topic.

Format your response as a simple list, one query per line:
Query 1
Query 2  
Query 3`;

    try {
      const response = await this.generateResponse(queryPrompt, '', 500, 0.7);
      
      const queries = response
        .split('\n')
        .map(line => line.trim())
        .filter(line => line && !line.toLowerCase().includes('query'))
        .slice(0, 3);

      return queries.length > 0 ? queries : [taskDescription];
    } catch (error: any) {
      this.logger.warn(`Failed to generate search queries, using task description: ${error.message}`);
      return [taskDescription];
    }
  }

  private deduplicateSources(sources: SourceReference[]): SourceReference[] {
    const seen = new Set<string>();
    const unique: SourceReference[] = [];

    for (const source of sources) {
      const key = source.url.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(source);
      }
    }

    // Sort by relevance (descending)
    return unique.sort((a, b) => b.relevance - a.relevance).slice(0, 10);
  }

  private async synthesizeFindings(
    taskDescription: string,
    sources: SourceReference[]
  ): Promise<string> {
    const synthesisPrompt = `
Task: ${taskDescription}

LANGUAGE REQUIREMENT: Respond in the SAME LANGUAGE as the task description above. 
- If the task is in Chinese, write your analysis in Chinese
- If the task is in English, write your analysis in English
- Match the language completely

Available information from sources:
${sources.map((source, index) => `
Source ${index + 1}: ${source.title}
URL: ${source.url}
Content: ${source.snippet}
`).join('\n')}

Based on the available information, provide a comprehensive analysis for this specific task.

Requirements:
- Write 2-4 well-structured paragraphs in the same language as the task
- Focus specifically on answering the research task
- Include specific facts, figures, or key insights when available
- Synthesize information from multiple sources where possible
- Note any important limitations or gaps in the available information
- Write in clear, professional language
- Do not reference "simulated" content or placeholder information

If the available information is limited, acknowledge this and provide what analysis is possible.`;

    try {
      const analysis = await this.generateResponse(synthesisPrompt, '', 2000, 0.7);
      return analysis;
    } catch (error: any) {
      this.logger.error(`Failed to synthesize findings: ${error.message}`);
      return `Unable to complete analysis for task: ${taskDescription}. Error: ${error.message}`;
    }
  }

  async execute(task: ResearchTask): Promise<AgentResult> {
    return await this.executeTask(task);
  }
}