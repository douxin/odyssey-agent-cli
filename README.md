# Odyssey Multi-Agent Research System

奥德赛多智能体研究系统是一个基于命令行的自动化研究工具，通过协调多个 AI 智能体并行工作，快速生成高质量的研究报告。

## 🚀 Features

- **多智能体架构**: 采用协调器-工作单元模式，支持并行研究任务执行
- **智能研究规划**: 自动将复杂查询分解为具体的子任务  
- **语言适配**: 智能识别用户查询语言，生成对应语言的研究报告
- **详细日志**: 实时显示研究计划、任务执行进度和结果统计
- **引文核查**: 专门的引文智能体确保所有关键论点都有可靠来源支持
- **Markdown 报告**: 生成结构化的 Markdown 研究报告
- **灵活配置**: 支持多种大模型配置和搜索工具集成

## 🏗️ Architecture

### Core Components

1. **Orchestrator Agent (GPT-5)**: 总指挥，负责研究规划和报告综合
2. **Worker Agents (GPT-4o)**: 并行执行具体研究任务的工作单元  
3. **Citation Agent (GPT-4o)**: 事实核查和引文管理
4. **Search Tools**: 网络搜索工具集成
5. **Report Generator**: Markdown 报告生成器

### System Flow Diagrams

本系统包含三个详细的流程图，完整展示了从用户输入到最终报告生成的整个执行过程：

1. **[主执行流程](#workflow)** - 展示 5 个主要阶段的顺序执行流程
2. **[智能体架构图](#agent-architecture--interaction)** - 展示各组件之间的关系和交互
3. **[时序图](#detailed-execution-flow)** - 展示各智能体之间的详细时序交互过程

### Workflow

```mermaid
graph TD
    A[👤 User Input] --> B[🚀 CLI Interface]
    B --> C[⚙️ System Initialization]
    C --> D[📝 Environment Validation]
    D --> E[🔍 Phase 1: Research Planning]
    
    E --> F[🧠 Orchestrator Agent<br/>GPT-5]
    F --> G[📋 Create Research Plan]
    G --> H[🎯 Generate 4-6 Tasks]
    H --> I[⏱️ Estimate Time]
    
    I --> J[⚡ Phase 2: Parallel Task Execution]
    J --> K1[🤖 Worker Agent 1<br/>GPT-4o]
    J --> K2[🤖 Worker Agent 2<br/>GPT-4o]
    J --> K3[🤖 Worker Agent 3<br/>GPT-4o]
    J --> K4[🤖 Worker Agent N<br/>GPT-4o]
    
    K1 --> L1[🔎 Generate Search Queries]
    K2 --> L2[🔎 Generate Search Queries]
    K3 --> L3[🔎 Generate Search Queries]
    K4 --> L4[🔎 Generate Search Queries]
    
    L1 --> M1[🌐 Web Search Tool]
    L2 --> M2[🌐 Web Search Tool]
    L3 --> M3[🌐 Web Search Tool]
    L4 --> M4[🌐 Web Search Tool]
    
    M1 --> N1[📊 Collect Sources]
    M2 --> N2[📊 Collect Sources]
    M3 --> N3[📊 Collect Sources]
    M4 --> N4[📊 Collect Sources]
    
    N1 --> O1[📝 Synthesize Findings]
    N2 --> O2[📝 Synthesize Findings]
    N3 --> O3[📝 Synthesize Findings]
    N4 --> O4[📝 Synthesize Findings]
    
    O1 --> P[🧠 Phase 3: Report Synthesis]
    O2 --> P
    O3 --> P
    O4 --> P
    
    P --> Q[🔄 Orchestrator Agent<br/>Combines Results]
    Q --> R[📄 Generate Report Draft]
    R --> S[🔍 Language Consistency Check]
    
    S --> T[📚 Phase 4: Citation Processing]
    T --> U[🔍 Citation Agent<br/>GPT-4o]
    U --> V[🔗 Match Sources to Claims]
    V --> W[📌 Add Reference Markers]
    W --> X[📋 Generate References Section]
    
    X --> Y[💾 Phase 5: Report Generation]
    Y --> Z[📁 Report Generator]
    Z --> AA[✍️ Format Markdown]
    AA --> BB[💾 Save to File]
    
    BB --> CC[📊 Generate Statistics]
    CC --> DD[✅ Display Summary]
    DD --> EE[🎉 Complete!]
    
    style A fill:#e1f5fe
    style F fill:#f3e5f5
    style K1 fill:#e8f5e8
    style K2 fill:#e8f5e8
    style K3 fill:#e8f5e8
    style K4 fill:#e8f5e8
    style U fill:#fff3e0
    style Z fill:#fce4ec
    style EE fill:#e0f2f1
```

### Agent Architecture & Interaction

```mermaid
graph LR
    subgraph "🎯 用户层"
        CLI[📱 CLI Interface]
    end
    
    subgraph "🔧 系统层"
        SYS[🚀 Odyssey System]
        CONFIG[⚙️ Config Manager]
        CLIENT[🔗 Azure OpenAI Client]
        SEARCH[🔍 Search Tool]
        REPORT[📄 Report Generator]
        LOGGER[📝 Logger]
    end
    
    subgraph "🧠 智能体层"
        ORCH[🎭 Orchestrator Agent<br/>GPT-5<br/>研究规划 & 报告综合]
        
        subgraph "👥 Worker Agents (GPT-4o)"
            W1[🤖 Worker 1<br/>并行任务执行]
            W2[🤖 Worker 2<br/>并行任务执行]
            W3[🤖 Worker 3<br/>并行任务执行]
            WN[🤖 Worker N<br/>并行任务执行]
        end
        
        CITE[📚 Citation Agent<br/>GPT-4o<br/>引文核查 & 添加]
    end
    
    subgraph "🌐 外部服务"
        AZURE[☁️ Azure OpenAI<br/>GPT-4o & GPT-5]
        WEB[🌍 Web Search APIs<br/>Bing / Google]
    end
    
    CLI --> SYS
    SYS --> CONFIG
    SYS --> LOGGER
    
    SYS --> ORCH
    ORCH --> CLIENT
    CLIENT --> AZURE
    
    ORCH -.->|创建任务| W1
    ORCH -.->|创建任务| W2
    ORCH -.->|创建任务| W3
    ORCH -.->|创建任务| WN
    
    W1 --> SEARCH
    W2 --> SEARCH
    W3 --> SEARCH
    WN --> SEARCH
    SEARCH --> WEB
    
    W1 --> CLIENT
    W2 --> CLIENT
    W3 --> CLIENT
    WN --> CLIENT
    
    W1 -.->|返回结果| ORCH
    W2 -.->|返回结果| ORCH
    W3 -.->|返回结果| ORCH
    WN -.->|返回结果| ORCH
    
    ORCH --> CITE
    CITE --> CLIENT
    CITE --> REPORT
    REPORT -.->|保存文件| CLI
    
    style CLI fill:#e3f2fd
    style ORCH fill:#f3e5f5
    style W1 fill:#e8f5e8
    style W2 fill:#e8f5e8
    style W3 fill:#e8f5e8
    style WN fill:#e8f5e8
    style CITE fill:#fff3e0
    style AZURE fill:#e1f5fe
    style WEB fill:#f1f8e9
```

### Detailed Execution Flow

```mermaid
sequenceDiagram
    participant User
    participant CLI
    participant OdysseySystem as Odyssey System
    participant Orchestrator as Orchestrator Agent (GPT-5)
    participant Worker1 as Worker Agent 1 (GPT-4o)
    participant Worker2 as Worker Agent 2 (GPT-4o)
    participant WorkerN as Worker Agent N (GPT-4o)
    participant SearchTool as Search Tool
    participant CitationAgent as Citation Agent (GPT-4o)
    participant ReportGen as Report Generator
    
    User->>CLI: odyssey-agent --query "research question" --output report.md
    CLI->>OdysseySystem: Initialize system
    OdysseySystem->>OdysseySystem: Load configuration & validate environment
    
    Note over OdysseySystem: 🔍 Phase 1: Research Planning
    OdysseySystem->>Orchestrator: Create research plan for query
    Orchestrator->>Orchestrator: Analyze query & generate tasks
    Orchestrator-->>OdysseySystem: Return research plan with 4-6 tasks
    
    Note over OdysseySystem: ⚡ Phase 2: Parallel Task Execution
    par Task 1
        OdysseySystem->>Worker1: Execute task 1
        Worker1->>Worker1: Generate search queries
        Worker1->>SearchTool: Search for information
        SearchTool-->>Worker1: Return sources
        Worker1->>Worker1: Synthesize findings
        Worker1-->>OdysseySystem: Return task result
    and Task 2
        OdysseySystem->>Worker2: Execute task 2  
        Worker2->>Worker2: Generate search queries
        Worker2->>SearchTool: Search for information
        SearchTool-->>Worker2: Return sources
        Worker2->>Worker2: Synthesize findings
        Worker2-->>OdysseySystem: Return task result
    and Task N
        OdysseySystem->>WorkerN: Execute task N
        WorkerN->>WorkerN: Generate search queries
        WorkerN->>SearchTool: Search for information
        SearchTool-->>WorkerN: Return sources
        WorkerN->>WorkerN: Synthesize findings
        WorkerN-->>OdysseySystem: Return task result
    end
    
    Note over OdysseySystem: 🧠 Phase 3: Report Synthesis
    OdysseySystem->>Orchestrator: Synthesize all results into report
    Orchestrator->>Orchestrator: Combine & analyze all findings
    Orchestrator-->>OdysseySystem: Return report draft
    
    Note over OdysseySystem: 📚 Phase 4: Citation Processing
    OdysseySystem->>CitationAgent: Add citations to report
    CitationAgent->>CitationAgent: Match sources to claims
    CitationAgent-->>OdysseySystem: Return report with citations
    
    Note over OdysseySystem: 💾 Phase 5: Report Generation
    OdysseySystem->>ReportGen: Generate final markdown report
    ReportGen->>ReportGen: Format & save report
    ReportGen-->>OdysseySystem: Confirm save completion
    
    OdysseySystem-->>CLI: Research completed successfully
    CLI-->>User: Display summary & report location
```

## 📦 Installation

1. 克隆项目:
```bash
git clone <repository-url>
cd odyssey-agent-cli
```

2. 安装依赖:
```bash
npm install
```

3. 构建项目:
```bash
npm run build
```

4. 配置环境变量:
```bash
cp .env.example .env
# 编辑 .env 文件，填入你的 Azure OpenAI 配置
```

## ⚙️ Configuration

创建 `.env` 文件并配置以下必需的环境变量:

```bash
# Azure OpenAI Configuration (必需)
AZURE_OPENAI_API_KEY=your_azure_openai_api_key_here
AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com/
AZURE_OPENAI_GPT4O_DEPLOYMENT=gpt-4o
AZURE_OPENAI_GPT5_DEPLOYMENT=gpt-5

# Search Configuration (可选，推荐使用 Metaso)
SEARCH_PROVIDER=metaso
METASO_API_KEY=your_metaso_api_key_here

# Alternative search providers
BING_API_KEY=your_bing_search_api_key_here
```

### 🔍 搜索服务配置

系统支持多种搜索服务，按推荐程度排序：

1. **Metaso API (推荐)** - 支持中文搜索，质量高
   - 设置 `SEARCH_PROVIDER=metaso`
   - 配置 `METASO_API_KEY` 
   - 获取 API Key: [Metaso 官网](https://metaso.cn)

2. **Bing Search API** - 微软官方搜索API  
   - 设置 `SEARCH_PROVIDER=bing`
   - 配置 `BING_API_KEY`

3. **模拟搜索** - 无需配置，用于测试
   - 系统会自动降级到模拟搜索
   - 仅用于功能测试，不产生真实搜索结果

## 🖥️ Usage

### 基本用法

```bash
# 开发模式
npm run dev -- --query "人工智能发展趋势 2024" --output ./report.md

# 生产模式  
npm run build
node dist/index.js --query "区块链技术在医疗领域的应用" --output ./blockchain-health.md

# 启用详细日志
node dist/index.js --query "气候变化解决方案" --output ./climate-report.md --verbose
```

### 命令行参数

- `-q, --query <string>`: 研究查询 (必需)
- `-o, --output <filepath>`: 输出文件路径，必须是 .md 格式 (必需)
- `--verbose`: 启用详细日志输出 (可选)
- `-h, --help`: 显示帮助信息

### 使用示例

```bash
# 1. 中文技术研究（系统会自动生成中文报告）
odyssey-agent -q "Large Language Models的最新发展" -o ./llm-research.md

# 2. 英文市场分析（系统会自动生成英文报告）  
odyssey-agent --query "Electric vehicle market competition landscape 2024" --output ./ev-market.md --verbose

# 3. 详细日志模式（显示完整的执行过程）
odyssey-agent -q "量子计算在密码学中的应用" -o ./quantum-crypto.md --verbose
```

### 日志输出示例

使用 `--verbose` 标志可以查看详细的执行过程：

```bash
🚀 Starting Odyssey Multi-Agent Research System
📝 Query: 人工智能发展趋势 2024
📁 Output: ./ai-report.md

🔍 Phase 1: Research Planning
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📋 Research Plan Generated:
📖 Overview: 针对人工智能在2024年的发展趋势进行全面调研...
⏱️  Estimated Time: 5 minutes
📝 Tasks (4):
   1. 研究2024年人工智能技术的最新突破和创新
   2. 分析人工智能在各个行业的应用趋势
   3. 调查人工智能领域的投资和市场动态
   4. 探讨人工智能发展面临的挑战和机遇

⚡ Phase 2: Parallel Task Execution  
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🚀 Starting parallel worker agent execution...
   🤖 worker-1 assigned: 研究2024年人工智能技术的最新突破...
   🤖 worker-2 assigned: 分析人工智能在各个行业的应用趋势...
   ...
```

### 🧪 搜索服务测试

在正式使用前，建议测试搜索服务是否正常工作：

```bash
# 1. 测试 Metaso API 连接（需要先配置 METASO_API_KEY）
node test-metaso.js

# 2. 测试内置搜索系统状态
node test-search-status.js

# 3. 简单搜索测试（使用系统默认配置）
npm run build
node dist/index.js --query "测试搜索" --output ./test-report.md --verbose
```

## 📋 Output Format

生成的报告包含以下结构:

```markdown
---
title: "Research Report"
query: "用户查询"
generated: "2024-01-01T00:00:00.000Z"
generator: "Odyssey Multi-Agent Research System"  
---

# Research Report: 用户查询

## Summary
执行摘要...

## Detailed Findings  
### 主题 1
详细分析...

### 主题 2  
详细分析...

## References
[^1]: 来源标题. URL
[^2]: 来源标题. URL
```

## 🔧 Development

### 开发脚本

```bash
npm run dev       # 开发模式运行
npm run build     # 构建项目
npm run start     # 运行构建后的项目
npm test          # 运行测试 (待实现)
```

### 项目结构

```
src/
├── agents/           # 智能体实现
│   ├── base-agent.ts
│   ├── orchestrator-agent.ts
│   ├── worker-agent.ts
│   └── citation-agent.ts
├── tools/           # 工具集成
│   └── search-tool.ts
├── utils/           # 工具函数
│   ├── config.ts
│   ├── logger.ts
│   ├── openai-client.ts
│   └── report-generator.ts
├── types/           # TypeScript 类型定义
│   └── index.ts
├── cli.ts           # 命令行界面
├── index.ts         # 主入口点
└── odyssey-system.ts # 系统协调器
```

## 🚦 System Requirements

- Node.js 18+
- TypeScript 5+
- 有效的 Azure OpenAI 订阅
- 稳定的互联网连接

## 🔒 Security Notes

- 所有敏感信息通过 `.env` 文件管理
- `.env` 文件已被 `.gitignore` 排除，不会被提交到版本控制
- API 密钥不会在日志中显示

## 🤝 Contributing

欢迎提交问题报告和功能请求！

## 📄 License

ISC License

## 🙏 Acknowledgments

- 基于 Anthropic 的多智能体架构设计理念
- 使用 Azure OpenAI 服务提供 AI 能力
- TypeScript 和 Node.js 生态系统支持