import axios from 'axios';
import { SourceReference, Logger } from '../types';
import { ConfigManager } from '../utils/config';
import { MetasoSearchService } from './metaso-search';

export class SearchTool {
  private config: ConfigManager;
  private logger: Logger;
  private metasoService?: MetasoSearchService;

  constructor(config: ConfigManager, logger: Logger) {
    this.config = config;
    this.logger = logger;
    
    // Initialize search service based on configuration
    this.initializeSearchService();
  }

  private initializeSearchService(): void {
    const searchConfig = this.config.getSearchConfig();
    
    if (searchConfig.provider === 'metaso' && searchConfig.metasoApiKey) {
      try {
        this.metasoService = new MetasoSearchService(searchConfig.metasoApiKey, this.logger);
        this.logger.debug('Metaso search service initialized');
      } catch (error: any) {
        this.logger.error(`Failed to initialize Metaso service: ${error.message}`);
      }
    }
  }

  async search(query: string, maxResults: number = 10): Promise<SourceReference[]> {
    this.logger.debug(`Searching for: ${query}`);

    try {
      const searchConfig = this.config.getSearchConfig();
      
      // Use Metaso API if available
      if (searchConfig.provider === 'metaso' && this.metasoService) {
        this.logger.debug('Using Metaso search API');
        return await this.metasoService.search(query, maxResults);
      }
      
      // Use Bing API if available
      if (searchConfig.provider === 'bing' && searchConfig.bingApiKey) {
        this.logger.debug('Using Bing search API');
        return await this.callBingSearchAPI(query, maxResults);
      }
      
      // Fallback to simulated search
      this.logger.warn('No valid search API configured, using simulated search');
      const results = await this.performSimulatedSearch(query, maxResults);
      
      this.logger.debug(`Found ${results.length} search results`);
      return results;
    } catch (error: any) {
      this.logger.error(`Search failed: ${error.message}`);
      
      // Fallback to simulated search on error
      this.logger.warn('Falling back to simulated search due to API error');
      return await this.performSimulatedSearch(query, maxResults);
    }
  }

  private async performSimulatedSearch(query: string, maxResults: number): Promise<SourceReference[]> {
    // This is a fallback placeholder implementation
    const simulatedResults: SourceReference[] = [
      {
        url: `https://example.com/search?q=${encodeURIComponent(query)}`,
        title: `Search results for: ${query}`,
        snippet: `This is a simulated search result for the query "${query}". In a real implementation, this would be replaced with actual search API integration.`,
        relevance: 0.9
      },
      {
        url: `https://wikipedia.org/wiki/${encodeURIComponent(query.replace(/\s+/g, '_'))}`,
        title: `Wikipedia - ${query}`,
        snippet: `Wikipedia article about ${query}. This contains comprehensive information about the topic.`,
        relevance: 0.8
      },
      {
        url: `https://scholarly.google.com/scholar?q=${encodeURIComponent(query)}`,
        title: `Academic papers on ${query}`,
        snippet: `Scholarly articles and research papers related to ${query} from academic sources.`,
        relevance: 0.7
      }
    ];

    // Return limited results based on maxResults
    return simulatedResults.slice(0, maxResults);
  }

  // Method to integrate with Bing Search API
  private async callBingSearchAPI(query: string, maxResults: number): Promise<SourceReference[]> {
    const searchConfig = this.config.getSearchConfig();
    
    if (!searchConfig.bingApiKey) {
      throw new Error('Bing API key not configured');
    }

    try {
      const response = await axios.get('https://api.bing.microsoft.com/v7.0/search', {
        headers: {
          'Ocp-Apim-Subscription-Key': searchConfig.bingApiKey
        },
        params: {
          q: query,
          count: maxResults,
          textFormat: 'HTML'
        }
      });

      const data = response.data as any;
      const webPages = data.webPages?.value || [];
      
      return webPages.map((page: any, index: number): SourceReference => ({
        url: page.url,
        title: page.name,
        snippet: page.snippet || '',
        relevance: Math.max(0.1, 1 - (index * 0.1))
      }));
    } catch (error: any) {
      this.logger.error(`Bing Search API error: ${error.message}`);
      throw error;
    }
  }

  // Method to check search service status
  async getSearchStatus(): Promise<{ provider: string; status: string; message: string }> {
    const searchConfig = this.config.getSearchConfig();
    
    if (searchConfig.provider === 'metaso' && this.metasoService) {
      const status = await this.metasoService.getApiStatus();
      return {
        provider: 'metaso',
        ...status
      };
    }
    
    if (searchConfig.provider === 'bing' && searchConfig.bingApiKey) {
      // For Bing, we don't have a direct status check, so we assume it's working if key is present
      return {
        provider: 'bing',
        status: 'configured',
        message: 'Bing API key is configured'
      };
    }
    
    return {
      provider: 'simulated',
      status: 'fallback',
      message: 'Using simulated search results. Configure Metaso or Bing API for real search.'
    };
  }
}