import * as fs from 'fs/promises';
import * as path from 'path';
import { ResearchReport, SourceReference, Logger } from '../types';

export class ReportGenerator {
  private logger: Logger;

  constructor(logger: Logger) {
    this.logger = logger;
  }

  async generateMarkdownReport(
    query: string,
    reportContent: string,
    sources: SourceReference[],
    outputPath: string
  ): Promise<void> {
    this.logger.info(`Generating Markdown report to: ${outputPath}`);

    try {
      // Ensure output directory exists
      const outputDir = path.dirname(outputPath);
      await fs.mkdir(outputDir, { recursive: true });

      // Create the complete report with metadata
      const fullReport = this.createCompleteReport(query, reportContent, sources);

      // Write to file
      await fs.writeFile(outputPath, fullReport, 'utf-8');

      this.logger.info(`Report generated successfully: ${outputPath}`);
    } catch (error: any) {
      this.logger.error(`Failed to generate report: ${error.message}`);
      throw error;
    }
  }

  private createCompleteReport(
    query: string,
    reportContent: string,
    sources: SourceReference[]
  ): string {
    const timestamp = new Date().toISOString();
    const header = this.createReportHeader(query, timestamp);
    
    // Ensure the report has proper structure if it doesn't already
    const structuredContent = this.ensureReportStructure(reportContent);
    
    return `${header}\n\n${structuredContent}`;
  }

  private createReportHeader(query: string, timestamp: string): string {
    return `---
title: "Research Report"
query: "${query}"
generated: "${timestamp}"
generator: "Odyssey Multi-Agent Research System"
---

# Research Report: ${query}

*Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}*`;
  }

  private ensureReportStructure(content: string): string {
    // Check if content already has the required sections
    const hasSummary = content.includes('# Summary') || content.includes('## Summary');
    const hasDetailedFindings = content.includes('# Detailed Findings') || content.includes('## Detailed Findings');
    const hasSources = content.includes('# Sources') || content.includes('## Sources') || content.includes('# References') || content.includes('## References');

    if (hasSummary && hasDetailedFindings && hasSources) {
      return content;
    }

    // If structure is missing, try to organize the content
    this.logger.warn('Report structure incomplete, attempting to organize content');
    
    return content;
  }

  async validateOutputPath(outputPath: string): Promise<void> {
    try {
      // Check if path has .md extension
      if (!outputPath.endsWith('.md')) {
        throw new Error('Output file must have .md extension');
      }

      // Check if directory is writable
      const dir = path.dirname(outputPath);
      await fs.access(dir, fs.constants.W_OK).catch(async () => {
        // If directory doesn't exist or isn't writable, try to create it
        await fs.mkdir(dir, { recursive: true });
      });

      // Check if file already exists and warn
      try {
        await fs.access(outputPath);
        this.logger.warn(`Output file ${outputPath} already exists and will be overwritten`);
      } catch {
        // File doesn't exist, which is fine
      }

    } catch (error: any) {
      throw new Error(`Invalid output path: ${error.message}`);
    }
  }

  async readExistingReport(filePath: string): Promise<string | null> {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      this.logger.debug(`Read existing report: ${filePath}`);
      return content;
    } catch (error) {
      this.logger.debug(`No existing report found at: ${filePath}`);
      return null;
    }
  }

  extractMetadataFromReport(content: string): {
    query?: string;
    generated?: string;
    generator?: string;
  } {
    const metadata: any = {};
    
    // Try to extract YAML frontmatter
    const yamlMatch = content.match(/^---\n([\s\S]*?)\n---/);
    if (yamlMatch) {
      const yamlContent = yamlMatch[1];
      const lines = yamlContent.split('\n');
      
      for (const line of lines) {
        const [key, ...valueParts] = line.split(':');
        if (key && valueParts.length > 0) {
          const value = valueParts.join(':').trim().replace(/^"(.*)"$/, '$1');
          metadata[key.trim()] = value;
        }
      }
    }

    return metadata;
  }

  async appendToReport(
    filePath: string,
    additionalContent: string,
    sectionTitle?: string
  ): Promise<void> {
    try {
      let existingContent = await this.readExistingReport(filePath) || '';
      
      const appendContent = sectionTitle 
        ? `\n\n## ${sectionTitle}\n\n${additionalContent}`
        : `\n\n${additionalContent}`;
      
      const updatedContent = existingContent + appendContent;
      
      await fs.writeFile(filePath, updatedContent, 'utf-8');
      
      this.logger.info(`Appended content to report: ${filePath}`);
    } catch (error: any) {
      this.logger.error(`Failed to append to report: ${error.message}`);
      throw error;
    }
  }
}