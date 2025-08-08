import * as dotenv from 'dotenv';
import { OdysseyConfig } from '../types';

dotenv.config();

export class ConfigManager {
  private config: OdysseyConfig;

  constructor() {
    this.validateEnvironment();
    this.config = this.loadConfig();
  }

  private validateEnvironment(): void {
    const required = [
      'AZURE_OPENAI_API_KEY',
      'AZURE_OPENAI_ENDPOINT',
      'AZURE_OPENAI_GPT4O_DEPLOYMENT',
      'AZURE_OPENAI_GPT5_DEPLOYMENT'
    ];

    const missing = required.filter(key => !process.env[key]);
    
    if (missing.length > 0) {
      throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }
  }

  private loadConfig(): OdysseyConfig {
    return {
      azureOpenAI: {
        apiKey: process.env.AZURE_OPENAI_API_KEY!,
        endpoint: process.env.AZURE_OPENAI_ENDPOINT!,
        gpt4oDeployment: process.env.AZURE_OPENAI_GPT4O_DEPLOYMENT!,
        gpt5Deployment: process.env.AZURE_OPENAI_GPT5_DEPLOYMENT!,
      },
      search: {
        provider: process.env.SEARCH_PROVIDER || 'metaso',
        metasoApiKey: process.env.METASO_API_KEY,
        bingApiKey: process.env.BING_API_KEY,
      },
    };
  }

  public getConfig(): OdysseyConfig {
    return this.config;
  }

  public getAzureOpenAIConfig() {
    return this.config.azureOpenAI;
  }

  public getSearchConfig() {
    return this.config.search;
  }
}