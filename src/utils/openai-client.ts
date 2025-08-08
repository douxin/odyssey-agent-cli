import axios from 'axios';
import { AgentMessage, Logger } from '../types';
import { ConfigManager } from './config';

export class AzureOpenAIClient {
  private client: any;
  private config: ConfigManager;
  private logger: Logger;

  constructor(config: ConfigManager, logger: Logger) {
    this.config = config;
    this.logger = logger;
    
    const azureConfig = config.getAzureOpenAIConfig();
    this.client = axios.create({
      baseURL: azureConfig.endpoint,
      headers: {
        'api-key': azureConfig.apiKey,
        'Content-Type': 'application/json',
      },
    });
  }

  async generateCompletion(
    messages: AgentMessage[],
    model: 'gpt-4o' | 'gpt-5',
    maxTokens: number = 4000,
    temperature: number = 0.7
  ): Promise<string> {
    const azureConfig = this.config.getAzureOpenAIConfig();
    const deployment = model === 'gpt-5' ? azureConfig.gpt5Deployment : azureConfig.gpt4oDeployment;
    
    this.logger.debug(`Generating completion with ${model} model`);
    
    try {
      const response = await this.client.post(
        `/openai/deployments/${deployment}/chat/completions?api-version=2024-02-15-preview`,
        {
          messages,
          max_tokens: maxTokens,
          temperature,
          stream: false,
        }
      );

      const content = response.data.choices[0]?.message?.content;
      
      if (!content) {
        throw new Error('No content received from OpenAI API');
      }

      this.logger.debug(`Received completion: ${content.substring(0, 100)}...`);
      return content;
    } catch (error: any) {
      this.logger.error(`OpenAI API error: ${error.message}`);
      
      if (error.response) {
        this.logger.error(`API response error: ${JSON.stringify(error.response.data)}`);
      }
      
      throw new Error(`Failed to generate completion: ${error.message}`);
    }
  }

  async generateCompletionWithRetry(
    messages: AgentMessage[],
    model: 'gpt-4o' | 'gpt-5',
    maxRetries: number = 3,
    maxTokens: number = 4000,
    temperature: number = 0.7
  ): Promise<string> {
    let lastError: Error;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        this.logger.debug(`Attempt ${attempt}/${maxRetries} for ${model} completion`);
        return await this.generateCompletion(messages, model, maxTokens, temperature);
      } catch (error: any) {
        lastError = error;
        this.logger.warn(`Attempt ${attempt} failed: ${error.message}`);
        
        if (attempt < maxRetries) {
          const delay = Math.pow(2, attempt) * 1000; // Exponential backoff
          this.logger.debug(`Waiting ${delay}ms before retry`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }

    throw lastError!;
  }
}