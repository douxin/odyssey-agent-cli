import { AgentMessage, Logger, SourceReference } from '../types';
import { AzureOpenAIClient } from '../utils/openai-client';

export abstract class BaseAgent {
  protected id: string;
  protected name: string;
  protected model: 'gpt-4o' | 'gpt-5';
  protected client: AzureOpenAIClient;
  protected logger: Logger;
  protected systemPrompt: string;

  constructor(
    id: string,
    name: string,
    model: 'gpt-4o' | 'gpt-5',
    client: AzureOpenAIClient,
    logger: Logger,
    systemPrompt: string
  ) {
    this.id = id;
    this.name = name;
    this.model = model;
    this.client = client;
    this.logger = logger;
    this.systemPrompt = systemPrompt;
  }

  protected async generateResponse(
    userMessage: string,
    context: string = '',
    maxTokens: number = 4000,
    temperature: number = 0.7
  ): Promise<string> {
    const messages: AgentMessage[] = [
      {
        role: 'system',
        content: this.systemPrompt + (context ? `\n\nContext: ${context}` : '')
      },
      {
        role: 'user',
        content: userMessage
      }
    ];

    this.logger.debug(`${this.name} generating response for: ${userMessage.substring(0, 100)}...`);

    try {
      const response = await this.client.generateCompletionWithRetry(
        messages,
        this.model,
        3,
        maxTokens,
        temperature
      );

      this.logger.debug(`${this.name} generated response: ${response.substring(0, 100)}...`);
      return response;
    } catch (error: any) {
      this.logger.error(`${this.name} failed to generate response: ${error.message}`);
      throw error;
    }
  }

  public getId(): string {
    return this.id;
  }

  public getName(): string {
    return this.name;
  }

  public getModel(): string {
    return this.model;
  }

  abstract execute(...args: any[]): Promise<any>;
}