export type ProjectCategory = 'AI Systems' | 'Research' | 'Cloud';

export type IslandLandmark =
  | 'beacon'
  | 'dome'
  | 'tower'
  | 'radar'
  | 'portal'
  | 'lighthouse'
  | 'windmill'
  | 'compass'
  | 'holocube';

export interface ProjectItem {
  id: string;
  code: string;
  title: string;
  shortLabel: string;
  category: ProjectCategory;
  summary: string;
  architectureHighlights: string[];
  techStack: string[];
  githubUrl: string;
  position: [number, number, number];
  landmark: IslandLandmark;
  accentHex: string;
  connections: string[];
}

export interface ExperienceItem {
  period: string;
  role: string;
  organization: string;
  location: string;
  description: string;
  highlights: string[];
}

export interface SkillGroup {
  title: string;
  skills: string[];
}

export interface FactItem {
  index: string;
  title: string;
  subtitle: string;
}

export const THEME_PALETTE = {
  light: {
    bg: '#FFF7F9',
    bgSoft: '#FDEEF3',
    surface: '#FFFFFF',
    surface2: '#FCE1EC',
    text: '#402530',
    textDim: '#8C6B79',
    pink: '#F2A6C4',
    pinkStrong: '#E8759F',
    pinkDeep: '#7A1E3C',
    lilac: '#C9AFDA',
    gold: '#F0C48A',
  },
  dark: {
    bg: '#2B1620',
    bgSoft: '#351C29',
    surface: '#3B1F2E',
    surface2: '#452536',
    text: '#FBE9F0',
    textDim: '#D3A8BC',
    pink: '#F2A6C4',
    pinkStrong: '#F08FB2',
    pinkDeep: '#7A1E3C',
    lilac: '#C9AFDA',
    gold: '#F0C48A',
  },
} as const;

export const PROFILE = {
  name: 'Trishita Acharjee',
  shortName: 'Trishita',
  roleTitle: 'Software & AI Engineer',
  rotatingRoles: [
    'Software Engineer',
    'Data Analyst',
    'AI/ML Developer',
    'Computer Science Postgraduate',
  ],
  statusBadge: 'open to opportunities',
  location: 'Bengaluru, India',
  email: 'trishitaacharjee2@gmail.com',
  githubUrl: 'https://github.com/trishitaacharjee',
  liveUrl: 'https://trishitaacharjee.github.io/Trish-Portfolio/',
  lede: 'M.Tech Computer Science student with a strong foundation in Python, SQL, and API-based systems — building practical tools with AI, cloud platforms, and data.',
  bioParagraphs: [
    "I'm a Computer Science postgraduate with a strong interest in Python, AI, Machine Learning, data, and software development. I like turning ideas into practical applications and exploring how technology can solve real problems.",
    "My experience spans AI agent development, cloud cost analysis, data-driven applications, and interactive software. Through internships and personal projects, I've worked hands-on with debugging technical issues, integrating APIs, and building end-to-end systems.",
    "Right now I'm focused on strengthening my skills in software engineering, LLM systems, computer vision research, and cloud infrastructure — building projects that balance technical rigor with real-world usability.",
  ],
  facts: [
    {
      index: '01',
      title: 'M.Tech, Computer Science',
      subtitle: 'Ramaiah Institute of Technology, Bengaluru · 2024–2026',
    },
    {
      index: '02',
      title: 'M.Tech Thesis Research',
      subtitle: 'Zero-shot medical image segmentation using foundation models',
    },
    {
      index: '03',
      title: 'B.Tech, Computer Science',
      subtitle: 'University of Engineering and Management, Kolkata · 2020–2024',
    },
    {
      index: '04',
      title: 'AI Systems & Agent Engineering',
      subtitle: 'RAG pipelines, LLM evaluation, MCP tool calling & AI gateways',
    },
    {
      index: '05',
      title: 'Multi-Cloud & FinOps',
      subtitle: 'AWS, Azure & GCP pricing diagnostics and API integration',
    },
  ] satisfies FactItem[],
  givingBack: {
    quote: '"A ship in port is safe, but that\'s not what ships are built for."',
    attribution: '— Grace Hopper',
    heading: 'Technology Should Leave Something Behind',
    paragraphs: [
      'I believe the best work is not only about what we build, but what it makes possible for someone else.',
      'It can be as simple as sharing knowledge, creating useful resources, contributing to open-source projects, helping another learner through a difficult concept, or building technology that makes a task a little easier.',
      'As I continue growing as an engineer, I want to use what I learn to create opportunities for others too — one useful tool, shared idea, or solved problem at a time.',
    ],
  },
};

export const CORE_STACK: string[] = [
  'Python',
  'SQL',
  'PyTorch',
  'OpenCV',
  'APIs',
  'Cloud Platforms',
  'Git',
  'GitHub',
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    title: 'AI / LLM & Vision Systems',
    skills: [
      'PyTorch',
      'OpenCV',
      'Anthropic Claude API',
      'Function Calling',
      'Hugging Face Transformers',
      'FAISS & RAG',
    ],
  },
  {
    title: 'Programming & Scripting',
    skills: ['Python', 'SQL', 'Java', 'JavaScript', 'TypeScript'],
  },
  {
    title: 'Cloud & Platforms',
    skills: ['AWS', 'Azure', 'GCP', 'Git', 'GitHub', 'Postman', 'REST APIs'],
  },
  {
    title: 'Data & Databases',
    skills: ['Pandas', 'NumPy', 'Scikit-Learn', 'Oracle SQL', 'SQLite', 'MongoDB'],
  },
  {
    title: 'Troubleshooting & Support',
    skills: [
      'API Integration & Debugging',
      'Root-Cause Analysis',
      'Log & Data Analysis',
      'Error Diagnostics',
      'Workflow Automation',
    ],
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    period: 'Oct 2025 – Jan 2026',
    role: 'Software Engineering Intern',
    organization: 'Caze Labs',
    location: 'Bengaluru, India',
    description:
      'Built Cloud CostSense, a Python-based diagnostic tool comparing infrastructure pricing across AWS, Azure, and GCP, turning raw pricing data into actionable cost insights.',
    highlights: [
      'Integrated and troubleshot multiple third-party cloud pricing APIs, resolving authentication failures, rate-limit errors, and inconsistent response schemas.',
      'Generated automated cost-analysis reports used by stakeholders for pre-deployment infrastructure decisions.',
    ],
  },
  {
    period: 'May 2024 – Oct 2024',
    role: 'Data Analytics Intern',
    organization: 'Majestic Infotech Solutions',
    location: 'Kolkata, India',
    description:
      'Built a loan prediction model using Python and Scikit-Learn, diagnosing and resolving data quality issues during preprocessing.',
    highlights: [
      'Improved model accuracy by 15% through iterative testing, debugging, and hyperparameter tuning.',
      'Delivered analytical insights and reports to non-technical stakeholders, supporting data-driven decisions.',
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'ai-evaluation-pipeline',
    code: 'EV',
    title: 'AI Evaluation Pipeline',
    shortLabel: 'AI Eval Pipeline',
    category: 'AI Systems',
    summary:
      'Automated LLM & RAG quality assurance pipeline using LLM-as-a-Judge grading and deterministic checks to measure faithfulness, relevance, and hallucination rates across golden datasets with CI/CD pass/fail gates.',
    architectureHighlights: [
      'Dual-stage evaluation combining deterministic schema/citation checks with LLM-as-a-Judge rubrics',
      'Golden dataset regression suite integrated into automated CI/CD pass/fail quality gates',
      'Real-time metric breakdown across groundedness, context recall, and hallucination drift',
    ],
    techStack: ['Python', 'Pytest', 'LLM-as-a-Judge', 'RAG Eval', 'Streamlit'],
    githubUrl: 'https://github.com/trishitaacharjee/AI-Eva_Pipine',
    position: [6.3, 0, -6.8],
    landmark: 'beacon',
    accentHex: '#E8759F',
    connections: ['aegisvault-ai', 'local-ai-support-rag', 'stratagate-ai-gateway'],
  },
  {
    id: 'local-ai-support-rag',
    code: 'LR',
    title: 'Local AI Support RAG Agent',
    shortLabel: 'Local RAG Agent',
    category: 'AI Systems',
    summary:
      'Zero-API-key, air-gapped customer support RAG assistant running 100% locally with Ollama embeddings, FAISS vector indexing, and deterministic extractive fallback to answer queries privately from company docs.',
    architectureHighlights: [
      'Completely offline inference pipeline powered by local embeddings and FAISS similarity search',
      'Deterministic extractive fallback guarantees grounded answers even under resource constraints',
      'Inline source chunk citations for verifiable customer support responses',
    ],
    techStack: ['Python', 'FAISS', 'Ollama', 'Local Embeddings', 'Streamlit'],
    githubUrl: 'https://github.com/trishitaacharjee/LocalPulse-Offline-Rag',
    position: [9.8, 0, -1.5],
    landmark: 'dome',
    accentHex: '#F2A6C4',
    connections: ['ai-evaluation-pipeline', 'aegisvault-ai', 'athena-agent'],
  },
  {
    id: 'aegisvault-ai',
    code: 'AV',
    title: 'AegisVault AI',
    shortLabel: 'AegisVault AI',
    category: 'AI Systems',
    summary:
      'Role- and tier-aware enterprise RAG engine that enforces metadata-level RBAC permissions before retrieval, flags stale documents via freshness checks, cites verified sources, and scores faithfulness live.',
    architectureHighlights: [
      'Pre-retrieval metadata RBAC filtering ensures zero cross-tier document leakage',
      'Automated staleness and freshness verification flags outdated knowledge artifacts',
      'Live faithfulness scoring and granular source attribution per generated answer',
    ],
    techStack: ['Python', 'FAISS', 'RBAC Security', 'RAG', 'Streamlit'],
    githubUrl: 'https://github.com/trishitaacharjee/AegisVault-AI',
    position: [8.4, 0, 5.4],
    landmark: 'tower',
    accentHex: '#EC4899',
    connections: [
      'ai-evaluation-pipeline',
      'local-ai-support-rag',
      'stratagate-ai-gateway',
      'insightsql-agent',
    ],
  },
  {
    id: 'sentinelops-autopilot',
    code: 'SO',
    title: 'SentinelOps Autopilot',
    shortLabel: 'SentinelOps',
    category: 'AI Systems',
    summary:
      'Autonomous SRE incident-response agent that correlates microservice logs and latency spikes to diagnose root causes, selects troubleshooting runbooks, and enforces a Human-in-the-Loop approval gate with audit logging.',
    architectureHighlights: [
      'Automated correlation across microservice error logs, telemetry, and latency anomalies',
      'Deterministic runbook matcher paired with Human-in-the-Loop execution approval gates',
      'Immutable audit trail recording every diagnostic step, hypothesis, and remediation action',
    ],
    techStack: ['Python', 'SRE Automation', 'Runbook Engine', 'Audit Logging', 'Streamlit'],
    githubUrl: 'https://github.com/trishitaacharjee/SentinelOps-Autopilot',
    position: [3.2, 0, 9.6],
    landmark: 'radar',
    accentHex: '#C9AFDA',
    connections: ['stratagate-ai-gateway', 'cloud-cost-comparison'],
  },
  {
    id: 'stratagate-ai-gateway',
    code: 'SG',
    title: 'StrataGate AI Gateway',
    shortLabel: 'StrataGate',
    category: 'AI Systems',
    summary:
      'Unified LLM routing and policy gateway implementing request validation, provider failover, rate-limit protection, cost telemetry, and safety guardrails across model backends.',
    architectureHighlights: [
      'Multi-provider routing layer with automatic fallback and latency/cost-aware model selection',
      'Centralized API policy enforcement for token budgets, rate limits, and prompt safety',
      'Structured request/response observability with per-route usage and error diagnostics',
    ],
    techStack: ['Python', 'FastAPI', 'REST APIs', 'LLM Routing', 'Observability'],
    githubUrl: 'https://github.com/trishitaacharjee/StrataGate-AI-Gateway',
    position: [-3.5, 0, 9.4],
    landmark: 'portal',
    accentHex: '#F0C48A',
    connections: [
      'ai-evaluation-pipeline',
      'aegisvault-ai',
      'sentinelops-autopilot',
      'athena-agent',
    ],
  },
  {
    id: 'medical-image-segmentation',
    code: 'MS',
    title: 'Medical Image Segmentation',
    shortLabel: 'MedSeg Research',
    category: 'Research',
    summary:
      'M.Tech thesis research exploring zero-shot medical image segmentation using vision foundation models (SAM) and evidence-based mask selection without task-specific retraining.',
    architectureHighlights: [
      'Zero-shot segmentation pipeline built on vision foundation models with PyTorch and OpenCV',
      'Evidence-based mask scoring and refinement strategy to suppress noisy boundary proposals',
      'Evaluated across heterogeneous medical imaging benchmarks for generalization robustness',
    ],
    techStack: ['Python', 'PyTorch', 'OpenCV', 'Vision Foundation Models', 'Medical Imaging'],
    githubUrl: 'https://github.com/trishitaacharjee/Automedseg',
    position: [0.0, 0, -9.2],
    landmark: 'lighthouse',
    accentHex: '#F472B6',
    connections: ['local-ai-support-rag', 'aegisvault-ai'],
  },
  {
    id: 'cloud-cost-comparison',
    code: 'CC',
    title: 'Cloud Cost Comparison',
    shortLabel: 'Cloud CostSense',
    category: 'Cloud',
    summary:
      'Python-based FinOps diagnostic tool (Cloud CostSense) built during the Caze Labs internship to normalize and compare infrastructure pricing across AWS, Azure, and GCP into actionable reports.',
    architectureHighlights: [
      'Unified normalization layer reconciling inconsistent AWS, Azure, and GCP pricing schemas',
      'Resilient API ingestion handling auth rotation, pagination, and upstream rate limits',
      'Automated stakeholder-ready cost comparison exports backed by SQLite caching',
    ],
    techStack: ['Python', 'AWS', 'Azure', 'GCP', 'SQLite', 'Cloud APIs'],
    githubUrl: 'https://github.com/trishitaacharjee/TA',
    position: [-9.6, 0, -2.0],
    landmark: 'windmill',
    accentHex: '#F0C48A',
    connections: ['sentinelops-autopilot', 'insightsql-agent'],
  },
  {
    id: 'athena-agent',
    code: 'AT',
    title: 'Athena — Multi-Tool AI Assistant',
    shortLabel: 'Athena Agent',
    category: 'AI Systems',
    summary:
      'Autonomous multi-tool AI assistant using Anthropic Claude function calling to orchestrate live weather lookups, web search, and persistent SQLite memory with a transparent live execution trace.',
    architectureHighlights: [
      'Dynamic tool selection loop powered by Anthropic Claude function-calling schemas',
      'Persistent SQLite conversation memory across sessions with live activity logging',
      'Traceable tool call inputs and outputs exposed directly in the UI',
    ],
    techStack: ['Python', 'Anthropic Claude API', 'Function Calling', 'SQLite', 'Streamlit'],
    githubUrl: 'https://github.com/trishitaacharjee/Athena-agent',
    position: [-6.0, 0, -7.2],
    landmark: 'compass',
    accentHex: '#F2A6C4',
    connections: ['local-ai-support-rag', 'stratagate-ai-gateway', 'insightsql-agent'],
  },
  {
    id: 'insightsql-agent',
    code: 'SQ',
    title: 'InsightSQL',
    shortLabel: 'InsightSQL',
    category: 'AI Systems',
    summary:
      'Natural language-to-SQL analytics agent converting plain-English questions into safe database queries, protected by a 3-layer defense against SQL injection and destructive mutations.',
    architectureHighlights: [
      '3-layer SQL safety architecture: query allowlisting, keyword blocklisting, and read-only DB mode',
      'Automated adversarial validation tested against common SQL injection payloads',
      'Plain-English result synthesis paired with transparent generated SQL queries',
    ],
    techStack: ['Python', 'Anthropic Claude API', 'SQL', 'SQLite', 'Streamlit'],
    githubUrl: 'https://github.com/trishitaacharjee/InsightSQL-agent',
    position: [-8.6, 0, 5.0],
    landmark: 'holocube',
    accentHex: '#E8759F',
    connections: ['aegisvault-ai', 'cloud-cost-comparison', 'athena-agent'],
  },
];
