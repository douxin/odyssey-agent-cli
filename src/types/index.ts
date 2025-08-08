export interface OdysseyConfig {
  azureOpenAI: {
    apiKey: string;
    endpoint: string;
    gpt4oDeployment: string;
    gpt5Deployment: string;
  };
  search: {
    provider: string;
    metasoApiKey?: string;
    bingApiKey?: string;
  };
}

export interface AgentMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface ResearchTask {
  id: string;
  description: string;
  assignedTo?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  result?: string;
  sources?: SourceReference[];
}

export interface SourceReference {
  url: string;
  title: string;
  snippet: string;
  relevance: number;
}

export interface ResearchPlan {
  overview: string;
  tasks: ResearchTask[];
  estimatedTime: number;
}

export interface AgentResult {
  agentId: string;
  taskId: string;
  content: string;
  sources: SourceReference[];
  success: boolean;
  error?: string;
}

export interface ReportSection {
  title: string;
  content: string;
  sources: SourceReference[];
}

export interface ResearchReport {
  query: string;
  summary: string;
  sections: ReportSection[];
  sources: SourceReference[];
  generatedAt: Date;
}

export interface Logger {
  info(message: string, ...args: any[]): void;
  warn(message: string, ...args: any[]): void;
  error(message: string, ...args: any[]): void;
  debug(message: string, ...args: any[]): void;
}

export interface MetasoSearchResult {
  title: string;
  link: string;
  score: string;
  snippet: string;
  position: number;
  authors?: string[];
  date?: string;
  content?: string;
}

export interface MetasoSearchResponse {
  credits: number;
  searchParameters: {
    q: string;
    scope: string;
    size: number;
    includeSummary: boolean;
    includeRawContent: boolean;
    conciseSnippet: boolean;
    format: string;
  };
  webpages: MetasoSearchResult[];
  total: number;
}