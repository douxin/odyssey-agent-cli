import { BaseAgent } from './base-agent';
import { AgentResult, SourceReference, Logger } from '../types';
import { AzureOpenAIClient } from '../utils/openai-client';

export class CitationAgent extends BaseAgent {
  constructor(client: AzureOpenAIClient, logger: Logger) {
    super(
      'citation',
      'Citation Agent',
      'gpt-4o',
      client,
      logger,
      `You are a Citation Agent responsible for fact-checking and adding proper citations to research reports. Your role is to:
1. Identify statements in the report that need source attribution
2. Match statements with appropriate sources from the available references
3. Add proper citations in Markdown format
4. Ensure accuracy and reliability of source attributions
5. Flag any statements that lack adequate source support

IMPORTANT LANGUAGE RULE: Maintain the EXACT SAME LANGUAGE as the original report.
- If the report is in Chinese, keep all text in Chinese
- If the report is in English, keep all text in English
- Do not change the language of any existing content
- Only add citations without altering the language

Guidelines:
- Add citations using Markdown reference style: [^1], [^2], etc.
- Include footnote references at the end of the document
- Only cite sources that directly support the statements
- Prioritize authoritative and recent sources
- If a statement cannot be properly sourced, note this clearly
- Maintain the original report structure and content
- Use standard academic citation practices`
    );
  }

  async addCitations(
    reportContent: string,
    availableSources: SourceReference[]
  ): Promise<string> {
    this.logger.info('Citation Agent adding citations to report');

    const citationPrompt = `
You need to add proper citations to this research report using the available sources.

CRITICAL LANGUAGE REQUIREMENT: Keep the EXACT SAME LANGUAGE as the original report.
- Do not translate any content
- Do not change any existing text language
- Only add citation markers and reference list
- If the report is in Chinese, section titles like "参考文献" or "资料来源"
- If the report is in English, use "References" or "Sources"

REPORT CONTENT:
${reportContent}

AVAILABLE SOURCES:
${availableSources.map((source, index) => `
[${index + 1}] ${source.title}
URL: ${source.url}
Snippet: ${source.snippet}
`).join('\n')}

Your task:
1. Review the report and identify statements that need citations
2. Match statements with the most appropriate sources from the list
3. Add in-text citations using this format: [^1], [^2], etc.
4. Add an appropriate References section at the end with numbered citations

Citation format for the References section:
[^1]: Source Title. URL
[^2]: Source Title. URL

Requirements:
- Only cite sources that actually support the statements
- Use the exact URLs provided in the available sources
- Maintain the original report structure and content language
- Add citations naturally within the text
- Ensure all citation numbers are properly referenced
- Use appropriate section title language (Chinese: 参考文献, English: References)

Return the complete report with citations added.`;

    try {
      const citedReport = await this.generateResponse(citationPrompt, '', 6000, 0.3);
      
      this.logger.info('Citations added successfully');
      return citedReport;
    } catch (error: any) {
      this.logger.error(`Failed to add citations: ${error.message}`);
      
      // Return original report with basic source list if citation fails
      return this.addBasicSourceList(reportContent, availableSources);
    }
  }

  private addBasicSourceList(
    reportContent: string,
    sources: SourceReference[]
  ): string {
    const sourcesSection = '\n\n## Sources\n\n' +
      sources.map((source, index) => 
        `${index + 1}. [${source.title}](${source.url})`
      ).join('\n');

    return reportContent + sourcesSection;
  }

  async validateCitations(reportContent: string): Promise<{
    isValid: boolean;
    issues: string[];
    suggestions: string[];
  }> {
    this.logger.info('Citation Agent validating citations');

    const validationPrompt = `
Review this research report and validate its citations:

${reportContent}

Check for:
1. Proper citation format consistency
2. All citation numbers are referenced in the References section
3. No orphaned citations (citations without corresponding references)
4. Appropriate source attribution for claims

Respond in JSON format:
{
  "isValid": true/false,
  "issues": ["list of specific issues found"],
  "suggestions": ["list of improvement suggestions"]
}`;

    try {
      const response = await this.generateResponse(validationPrompt, '', 2000, 0.3);
      const validation = JSON.parse(response);
      
      this.logger.info(`Citation validation completed. Valid: ${validation.isValid}`);
      return validation;
    } catch (error: any) {
      this.logger.error(`Failed to validate citations: ${error.message}`);
      
      return {
        isValid: false,
        issues: ['Citation validation failed due to technical error'],
        suggestions: ['Manual review recommended']
      };
    }
  }

  async execute(reportContent: string, sources: SourceReference[]): Promise<string> {
    return await this.addCitations(reportContent, sources);
  }
}