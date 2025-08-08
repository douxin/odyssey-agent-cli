import { BaseAgent } from './base-agent';
import { ResearchPlan, ResearchTask, AgentResult, Logger } from '../types';
import { AzureOpenAIClient } from '../utils/openai-client';

export class OrchestratorAgent extends BaseAgent {
  constructor(client: AzureOpenAIClient, logger: Logger) {
    super(
      'orchestrator',
      'Orchestrator Agent',
      'gpt-5',
      client,
      logger,
      `You are the Orchestrator Agent in a multi-agent research system. Your role is to:
1. Analyze complex research queries and break them down into specific, actionable sub-tasks
2. Create comprehensive research plans with clear task descriptions
3. Coordinate multiple worker agents to execute research tasks in parallel
4. Synthesize results from worker agents into coherent, well-structured reports
5. Ensure all key aspects of the research query are thoroughly covered

IMPORTANT LANGUAGE RULE: Always respond in the SAME LANGUAGE as the user's research query. 
- If the query is in Chinese, respond in Chinese
- If the query is in English, respond in English
- If the query is in other languages, respond in that language
- Maintain consistency throughout your entire response

You should think strategically about the research approach, considering:
- What specific information needs to be gathered
- How to divide the work efficiently among worker agents
- What sources and perspectives are needed for comprehensive coverage
- How to organize findings into a logical, readable structure

Always provide detailed, actionable task descriptions that worker agents can execute independently.`
    );
  }

  async createResearchPlan(query: string): Promise<ResearchPlan> {
    this.logger.info(`Orchestrator creating research plan for: ${query}`);

    const planPrompt = `
Analyze this research query and create a comprehensive research plan: "${query}"

LANGUAGE REQUIREMENT: Respond in the SAME LANGUAGE as the user's query. If the query is in Chinese, respond in Chinese. If in English, respond in English.

Create a detailed research plan with the following structure:
1. Overview: Brief summary of the research approach (2-3 sentences)
2. Tasks: 4-6 specific research tasks that can be executed in parallel
3. Estimated time: Total estimated completion time in minutes

For each task, provide:
- A clear, specific description of what needs to be researched
- The expected outcome/deliverable
- Keywords or search terms that would be useful

Format your response as JSON with this structure:
{
  "overview": "Brief summary of research approach",
  "tasks": [
    {
      "id": "task-1",
      "description": "Specific task description",
      "status": "pending"
    }
  ],
  "estimatedTime": 5
}`;

    try {
      const response = await this.generateResponse(planPrompt, '', 3000, 0.7);
      
      // Parse JSON response
      const planData = JSON.parse(response);
      
      const plan: ResearchPlan = {
        overview: planData.overview,
        tasks: planData.tasks.map((task: any, index: number) => ({
          id: task.id || `task-${index + 1}`,
          description: task.description,
          status: 'pending' as const
        })),
        estimatedTime: planData.estimatedTime || 5
      };

      this.logger.info(`Created research plan with ${plan.tasks.length} tasks`);
      return plan;
    } catch (error: any) {
      this.logger.error(`Failed to create research plan: ${error.message}`);
      
      // Fallback to a basic plan
      return this.createFallbackPlan(query);
    }
  }

  private createFallbackPlan(query: string): ResearchPlan {
    return {
      overview: `Comprehensive research on: ${query}`,
      tasks: [
        {
          id: 'task-1',
          description: `Research basic information and definitions related to: ${query}`,
          status: 'pending'
        },
        {
          id: 'task-2',
          description: `Find current trends, statistics, and recent developments about: ${query}`,
          status: 'pending'
        },
        {
          id: 'task-3',
          description: `Investigate key players, organizations, or entities involved in: ${query}`,
          status: 'pending'
        },
        {
          id: 'task-4',
          description: `Look for expert opinions, analyses, or academic perspectives on: ${query}`,
          status: 'pending'
        }
      ],
      estimatedTime: 5
    };
  }

  async synthesizeReport(
    query: string,
    agentResults: AgentResult[]
  ): Promise<string> {
    this.logger.info(`Orchestrator synthesizing report from ${agentResults.length} agent results`);

    const successfulResults = agentResults.filter(result => result.success);
    
    if (successfulResults.length === 0) {
      throw new Error('No successful results to synthesize');
    }

    const synthesisPrompt = `
You are tasked with creating a comprehensive research report based on the following research query and worker agent results.

Research Query: "${query}"

CRITICAL LANGUAGE REQUIREMENT: Write the ENTIRE REPORT in the SAME LANGUAGE as the research query above.
- If the query is in Chinese, write the report in Chinese
- If the query is in English, write the report in English  
- If the query is in other languages, write the report in that language
- This includes ALL headings, content, and text in the report

Worker Agent Results:
${successfulResults.map((result, index) => `
Result ${index + 1} (Task: ${result.taskId}):
Content: ${result.content}
Sources: ${result.sources.map(source => `- ${source.title} (${source.url})`).join('\n')}
`).join('\n---\n')}

Create a well-structured Markdown report with the following sections:
1. # Summary (Executive summary of key findings) - Use appropriate language for section title
2. # Detailed Findings (Organized thematically with subheadings) - Use appropriate language for section title
3. # Sources (Numbered list of all source references) - Use appropriate language for section title

Requirements:
- Write in clear, professional language matching the query's language
- Organize information logically and coherently
- Synthesize information from multiple sources, don't just concatenate
- Include specific facts, figures, and insights where available
- Ensure all major aspects of the research query are addressed
- Keep the summary concise but comprehensive (3-4 paragraphs max)
- Use proper Markdown formatting

Do not include placeholder text or references to "simulated" content.`;

    try {
      const report = await this.generateResponse(synthesisPrompt, '', 6000, 0.7);
      
      this.logger.info('Report synthesis completed successfully');
      return report;
    } catch (error: any) {
      this.logger.error(`Failed to synthesize report: ${error.message}`);
      throw error;
    }
  }

  async execute(query: string): Promise<ResearchPlan> {
    return await this.createResearchPlan(query);
  }
}