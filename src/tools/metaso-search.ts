import axios from 'axios';
import { SourceReference, Logger, MetasoSearchResponse, MetasoSearchResult } from '../types';

export class MetasoSearchService {
  private apiKey: string;
  private logger: Logger;
  private baseUrl = 'https://metaso.cn/api/v1/search';

  constructor(apiKey: string, logger: Logger) {
    if (!apiKey) {
      throw new Error('Metaso API key is required');
    }
    this.apiKey = apiKey;
    this.logger = logger;
  }

  async search(query: string, maxResults: number = 10): Promise<SourceReference[]> {
    this.logger.debug(`Metaso search for: ${query}`);

    try {
      const response = await axios.post<MetasoSearchResponse>(
        this.baseUrl,
        {
          q: query,
          scope: 'webpage',
          includeSummary: false,
          size: Math.min(maxResults, 20).toString(), // Metaso API limit
          includeRawContent: true,
          conciseSnippet: false
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          },
        }
      );

      const { webpages, credits, total } = response.data;
      
      this.logger.debug(`Metaso search returned ${webpages.length} results, credits used: ${credits}, total available: ${total}`);

      return this.convertToSourceReferences(webpages);
    } catch (error: any) {
      this.logger.error(`Metaso search failed: ${error.message}`);
      
      if (error.response) {
        this.logger.error(`Metaso API error: ${JSON.stringify(error.response.data)}`);
        
        // Handle specific API errors
        if (error.response.status === 401) {
          throw new Error('Invalid Metaso API key. Please check your METASO_API_KEY in .env file');
        } else if (error.response.status === 403) {
          throw new Error('Metaso API access forbidden. Please check your API key permissions');
        } else if (error.response.status === 429) {
          throw new Error('Metaso API rate limit exceeded. Please try again later');
        }
      }
      
      throw new Error(`Metaso search failed: ${error.message}`);
    }
  }

  private convertToSourceReferences(webpages: MetasoSearchResult[]): SourceReference[] {
    return webpages.map((page, index) => {
      // Calculate relevance based on position and score
      let relevance = Math.max(0.1, 1 - (page.position - 1) * 0.1);
      
      // Boost relevance for high-score results
      if (page.score === 'high') {
        relevance = Math.min(1, relevance + 0.2);
      } else if (page.score === 'medium') {
        relevance = Math.min(1, relevance + 0.1);
      }

      return {
        url: page.link,
        title: page.title,
        snippet: page.snippet,
        relevance: relevance
      };
    });
  }

  // Method to get API status and remaining credits
  async getApiStatus(): Promise<{ status: string; message: string }> {
    try {
      // Try a minimal search to test API connectivity
      const response = await axios.post<MetasoSearchResponse>(
        this.baseUrl,
        {
          q: 'test',
          scope: 'webpage',
          size: '1',
          includeSummary: false,
          includeRawContent: false,
          conciseSnippet: true
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          },
        }
      );

      return {
        status: 'active',
        message: `Metaso API is active. Credits remaining: ${response.data.credits}`
      };
    } catch (error: any) {
      this.logger.error(`Metaso API status check failed: ${error.message}`);
      
      return {
        status: 'error',
        message: error.response?.data?.message || error.message
      };
    }
  }
}