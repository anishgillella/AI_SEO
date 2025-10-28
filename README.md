# 🚀 AI Visibility Platform - MVP

**Telepathic Clone:** Track and improve your brand's visibility in AI search engines (ChatGPT, Perplexity, Claude) with automated insights, content generation, and analytics.

---

## 📋 Table of Contents

1. [Product Overview](#product-overview)
2. [Tech Stack](#tech-stack)
3. [Architecture](#architecture)
4. [MVP Features](#mvp-features)
5. [Database Schema](#database-schema)
6. [Project Structure](#project-structure)
7. [Setup & Installation](#setup--installation)
8. [Development Phases](#development-phases)
9. [Deployment](#deployment)
10. [Key APIs & Integrations](#key-apis--integrations)

---

## 🎯 Product Overview

### What It Does

**AI Visibility Platform** helps brands and businesses understand and optimize how they appear in AI-powered search results. Instead of traditional SEO, this focuses on **AI search visibility**.

### Core Problems Solved

- 🔍 **Track visibility** — How often does your brand appear in AI search results?
- 💡 **Get recommendations** — What content should you create to increase visibility?
- ✍️ **Auto-generate content** — Intelligently create blog posts optimized for AI search
- 📊 **Measure impact** — See trends, ROI, and which content drives AI visibility

### Target Users

- Marketing teams at tech companies
- Content creators
- SEO professionals pivoting to AI search optimization
- Brands wanting to be discoverable in ChatGPT/Perplexity/Claude

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | Next.js + TypeScript + React Query | Dashboard, analytics, UI |
| **Backend** | Express.js + TypeScript (on Railway) | REST API, business logic |
| **Database** | Supabase (PostgreSQL) | User data, metrics, domains, content |
| **Vector Store** | Pinecone | Semantic search, content similarity |
| **Web Crawling** | Firecrawl API | Extract 100 pages per domain |
| **Embeddings** | OpenAI (text-embedding-3-small) | Generate vectors for Pinecone |
| **Agent Orchestration** | LangGraph-TS | Multi-step AI workflows |
| **Job Queue** | BullMQ + Redis | Background job processing |
| **Hosting** | Railway | Deploy backend + workers + Redis |
| **AI Models** | GPT-4o Mini, Claude 3.5 Haiku, Perplexity | Content generation, analysis |
| **Search Engines** | Perplexity API, OpenRouter | Track visibility mentions |

---

## 🏗️ Architecture Overview

```
┌──────────────────────────────────────────────────────────┐
│         Frontend (Next.js + TypeScript)                  │
│  Dashboard | Analytics | Domain Manager | Settings      │
└──────────────────────────────────────────────────────────┘
                        ↕️ (REST API)
┌──────────────────────────────────────────────────────────┐
│      Backend API (Express on Railway)                    │
│  Auth | Domains | Agents | Analytics | Integrations     │
└──────────────────────────────────────────────────────────┘
    ↓          ↓           ↓           ↓
┌────────┐ ┌─────────┐ ┌──────────┐ ┌──────────┐
│Supabase│ │Pinecone │ │  OpenAI  │ │Perplexity│
│(DB)    │ │(Vectors)│ │(Models)  │ │(Search)  │
└────────┘ └─────────┘ └──────────┘ └──────────┘
    ↓
┌──────────────────────────────────────────────────────────┐
│    Agent Workers (Railway Background Services)           │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐    │
│  │  Visibility  │ │   Content    │ │  Generation  │    │
│  │    Agent     │ │   Insights   │ │    Agent     │    │
│  │(LangGraph)   │ │ (LangGraph)  │ │ (LangGraph)  │    │
│  └──────────────┘ └──────────────┘ └──────────────┘    │
│       (Orchestrated via BullMQ Queue)                    │
└──────────────────────────────────────────────────────────┘
    ↓
┌──────────────────────────────────────────────────────────┐
│     Firecrawl | Perplexity | OpenAI | ChatGPT APIs      │
└──────────────────────────────────────────────────────────┘
```

---

## 💰 Cost-Optimized 3-LLM Strategy

### **Why 3 LLMs?**

Instead of querying multiple AI engines directly (expensive), we use 3 LLMs via **OpenRouter** to simulate how each engine would rate your domain. This gives us multi-perspective visibility at minimal cost.

### **The 3 Models (Minimum Cost)**

| Model | Provider | Cost/1K Tokens | Response Time | Best For |
|-------|----------|----------------|---------------|----------|
| **GPT-4o Mini** | OpenAI | $0.00015 | Fast | General analysis, quick insights |
| **Claude 3.5 Haiku** | Anthropic | $0.00080 | Fastest | Reasoning, nuanced analysis |
| **Perplexity (Online)** | Perplexity | ~$0.005/call | Medium | Web-aware search results |

### **Cost Per Domain Check**

```
Analysis: Query 5-10 industry questions across 3 LLMs

Tokens per query: ~800
Total queries: 3 LLMs × 1 question = 3 calls

GPT-4o Mini:  800 tokens × $0.00015 = $0.00012
Claude Haiku: 800 tokens × $0.00080 = $0.00064
Perplexity:   Fixed cost = $0.005
─────────────────────────────────────────────
Total per domain: ~$0.0057 (~0.6 cents)

Monthly (10 domains, 2 checks/day):
$0.0057 × 10 domains × 2 checks × 30 days = $3.42/month
```

### **Real-World Visibility You Get**

```
Query: "Best AI companies?"

GPT-4o Mini perspective:
├─ Domain found: Yes
├─ Position: 1st
├─ Context: "leading in innovation"
└─ Sentiment: Positive

Claude Haiku perspective:
├─ Domain found: Yes
├─ Position: 1st
├─ Context: "market leader"
└─ Sentiment: Positive

Perplexity perspective:
├─ Domain found: Yes
├─ Position: 1st  
├─ Context: "trusted by millions"
└─ Sentiment: Positive

Aggregate Result:
├─ Coverage: 3/3 engines mention you
├─ Avg Position: 1.0
├─ Sentiment: 100% positive
└─ Visibility Score: 95/100
```

---

## ✨ MVP Features

### Phase 1: Foundation (Week 1-2)
- [x] Basic frontend UI shell
- [x] Domain management (add, list, view)
- [x] Supabase database schema
- [x] Simple dashboard layout

### Phase 2: Visibility Tracking Agent (Week 3-4)
- [ ] Query Perplexity API for domain mentions
- [ ] Count AI search results mentioning domain
- [ ] Store metrics over time
- [ ] Calculate trends (% change)
- [ ] Display metrics on dashboard with charts
- [ ] Manual "Check Visibility" button

### Phase 3: Basic Web Crawling (Week 5)
- [ ] Firecrawl integration
- [ ] Crawl domains (max 100 pages)
- [ ] Store page content in Supabase
- [ ] Generate embeddings → store in Pinecone
- [ ] Display crawled pages in dashboard

### Phase 4: Content Insights Agent (Week 6)
- [ ] Analyze crawled content via Pinecone similarity
- [ ] Identify content gaps (missing topics)
- [ ] Generate recommendations ("Create content about X")
- [ ] Surface recommendations in dashboard

### Phase 5: Content Generation Agent (Week 7-8)
- [ ] Research topics (via Perplexity)
- [ ] Generate blog post drafts (GPT-4)
- [ ] Optimize for AI search (extract keywords)
- [ ] Store drafts in Supabase
- [ ] Show drafts for user review/editing

### Phase 6: Job Orchestration (Week 9)
- [ ] Set up BullMQ + Redis on Railway
- [ ] Convert agents to BullMQ workers
- [ ] Railway Cron for scheduled runs
- [ ] Manual trigger via API
- [ ] Retry logic and error handling

### Phase 7: Analytics & Dashboard (Week 10)
- [ ] Aggregate metrics endpoints
- [ ] Time-series trending
- [ ] Content performance analysis
- [ ] Agent history/logs
- [ ] Real-time updates via Supabase subscriptions
- [ ] Charts (Recharts): line, bar, KPI cards

### Phase 8: Polish & Optimization
- [ ] Mobile responsive dashboard
- [ ] Error handling & user feedback
- [ ] Performance optimization
- [ ] Documentation

---

## 📊 Database Schema

### Core Tables (Supabase PostgreSQL)

```sql
-- Domains
CREATE TABLE domains (
  id UUID PRIMARY KEY,
  name VARCHAR(255),
  url VARCHAR(2048),
  created_at TIMESTAMP,
  crawl_status VARCHAR(50), -- 'pending', 'crawling', 'completed'
  page_count INT
);

-- Crawled Content
CREATE TABLE contents (
  id UUID PRIMARY KEY,
  domain_id UUID REFERENCES domains(id),
  url VARCHAR(2048),
  title VARCHAR(500),
  text TEXT,
  created_at TIMESTAMP
);

-- AI Visibility Metrics
CREATE TABLE metrics (
  id UUID PRIMARY KEY,
  domain_id UUID REFERENCES domains(id),
  metric_type VARCHAR(100), -- 'ai_mentions', 'pages_indexed', etc.
  value INT,
  source VARCHAR(50), -- 'perplexity', 'chatgpt', 'claude'
  timestamp TIMESTAMP
);

-- Recommendations
CREATE TABLE recommendations (
  id UUID PRIMARY KEY,
  domain_id UUID REFERENCES domains(id),
  type VARCHAR(50), -- 'content_gap', 'backlink', etc.
  suggestion TEXT,
  priority INT, -- 1-5
  created_at TIMESTAMP
);

-- Content Drafts
CREATE TABLE content_drafts (
  id UUID PRIMARY KEY,
  domain_id UUID REFERENCES domains(id),
  topic VARCHAR(500),
  draft_text TEXT,
  status VARCHAR(50), -- 'draft', 'approved', 'published'
  created_at TIMESTAMP
);

-- Agent Job History
CREATE TABLE agent_jobs (
  id UUID PRIMARY KEY,
  agent_type VARCHAR(50), -- 'visibility', 'content', 'generation'
  domain_id UUID REFERENCES domains(id),
  status VARCHAR(50), -- 'queued', 'running', 'completed', 'failed'
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  error_message TEXT
);
```

### Pinecone Vector Store

**Index:** `telepathic-content`  
**Dimension:** 1536 (OpenAI embeddings)  
**Metric:** Cosine similarity

**Namespaces:** One per domain (`domain_1`, `domain_2`, etc.)

**Vector metadata:**
```json
{
  "domain_id": "uuid",
  "content_id": "uuid",
  "url": "https://...",
  "title": "Page Title",
  "created_at": "2025-01-01T00:00:00Z"
}
```

---

## 📁 Project Structure

```
/
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── index.tsx           # Homepage
│   │   │   ├── dashboard.tsx       # Main dashboard
│   │   │   ├── domains/
│   │   │   │   ├── [id].tsx        # Domain detail
│   │   │   │   └── add.tsx         # Add domain
│   │   │   ├── analytics/
│   │   │   │   └── index.tsx       # Analytics dashboard
│   │   │   ├── recommendations/
│   │   │   │   └── index.tsx       # Recommendations
│   │   │   ├── content/
│   │   │   │   ├── drafts.tsx      # Content drafts
│   │   │   │   └── [id].tsx        # Draft editor
│   │   │   └── agent-history.tsx   # Agent logs
│   │   ├── components/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── MetricsChart.tsx
│   │   │   ├── DomainCard.tsx
│   │   │   └── ...
│   │   ├── lib/
│   │   │   ├── supabase.ts         # Supabase client
│   │   │   ├── api.ts              # API client
│   │   │   └── hooks/
│   │   │       └── useMetrics.ts   # Metrics fetching hook
│   │   └── styles/
│   │       └── globals.css
│   ├── package.json
│   └── tsconfig.json
│
├── backend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── routes/
│   │   │   │   ├── domains.ts      # Domain CRUD
│   │   │   │   ├── metrics.ts      # Metrics endpoints
│   │   │   │   ├── analytics.ts    # Analytics aggregation
│   │   │   │   ├── agents/
│   │   │   │   │   ├── trigger.ts  # Manual agent trigger
│   │   │   │   │   └── history.ts  # Agent logs
│   │   │   │   └── health.ts       # Health checks
│   │   │   └── middleware/
│   │   │       ├── auth.ts         # JWT verification
│   │   │       └── errorHandler.ts
│   │   ├── agents/
│   │   │   ├── visibilityAgent.ts  # Tracking mentions
│   │   │   ├── contentInsightsAgent.ts  # Gap analysis
│   │   │   ├── generationAgent.ts  # Draft creation
│   │   │   └── base/
│   │   │       └── LangGraphAgent.ts  # Base class
│   │   ├── workers/
│   │   │   ├── bullmqWorker.ts     # BullMQ consumer
│   │   │   ├── scheduler.ts        # Job enqueuer
│   │   │   └── jobs/
│   │   │       ├── visibilityJob.ts
│   │   │       ├── contentJob.ts
│   │   │       └── generationJob.ts
│   │   ├── lib/
│   │   │   ├── supabase.ts         # Supabase client
│   │   │   ├── pinecone.ts         # Pinecone client
│   │   │   ├── openai.ts           # OpenAI client
│   │   │   ├── firecrawl.ts        # Firecrawl integration
│   │   │   ├── perplexity.ts       # Perplexity API
│   │   │   └── bullmq.ts           # BullMQ queue
│   │   └── index.ts                # App entry
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
└── README.md
```

---

## 🚀 Setup & Installation

### Prerequisites

- Node.js 18+ and npm
- Supabase account (free tier works)
- Pinecone account (free tier: 100k vectors)
- OpenAI API key
- Firecrawl API key
- Perplexity API key (optional, for advanced queries)
- Railway account (for deployment)
- Redis (managed via Railway add-on)

### Local Development Setup

#### 1. Clone & Install Dependencies

```bash
# Frontend
cd frontend
npm install

# Backend
cd ../backend
npm install
```

#### 2. Environment Variables

**Backend `.env`:**
```
# Supabase (REQUIRED for Phase 1)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-key

# Node Environment
NODE_ENV=development
PORT=3001

# Future phases (add when needed):
# OPENROUTER_API_KEY=sk-or-...
# FIRECRAWL_API_KEY=your-key
# PERPLEXTY_API_KEY=your-key
```

**Frontend `.env.local`:**
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_API_URL=http://localhost:3001
```

#### 3. Set Up Supabase Database

```bash
# Create tables (run SQL via Supabase dashboard)
psql -h your-db.supabase.co -U postgres -d postgres < schema.sql
```

#### 4. Run Development Servers

**Backend:**
```bash
cd backend
npm run dev
# Runs on http://localhost:3001
```

**Frontend:**
```bash
cd frontend
npm run dev
# Runs on http://localhost:3000
```

**BullMQ Worker (in separate terminal):**
```bash
cd backend
npm run worker
```

---

## 📅 Development Phases

### Phase 1: Foundation (Week 1-2)

**Goals:**
- Basic UI setup
- Database schema
- Domain management
- Simple navigation

**Deliverables:**
- Users can sign up (basic form)
- Add domains to track
- See list of domains
- Placeholder metrics section

**Key Files to Create:**
- `frontend/src/pages/dashboard.tsx`
- `frontend/src/components/DomainCard.tsx`
- `backend/src/api/routes/domains.ts`
- `schema.sql` (Supabase migrations)

---

### Phase 2: Visibility Tracking Agent (Week 3-4)

**Why This is Phase 2:**
This is the core MVP value prop. Get to market fast with working visibility tracking before adding crawling complexity.

**Goals:**
- Query Perplexity/ChatGPT for domain mentions
- Count results
- Store metrics over time
- Calculate trends

**How It Works:**
1. User adds domain: "acme.com"
2. Agent queries Perplexity: `"How often is acme.com mentioned in AI search?"`
3. Parses response to count mentions → e.g., 47
4. Stores: `{domain_id, value: 47, timestamp, source: "perplexity"}`
5. Scheduled every 12 hours
6. Next run (12h later): Gets 52 mentions
7. Calculates: change +5 (+10.6%), trend ✅ Increasing

**Deliverables:**
- Scheduled job (every 12 hours via Railway Cron)
- Manual "Check Visibility" button (triggers immediately)
- Metrics chart on dashboard
- Trend indicators (↑ ↓ →)
- Last updated timestamp

**Key Files to Create:**
- `backend/src/agents/visibilityAgent.ts` (LangGraph)
- `backend/src/lib/perplexity.ts` (API integration)
- `backend/src/api/routes/agents/visibility.ts` (manual trigger)
- `frontend/src/components/MetricsChart.tsx` (charts)
- `frontend/src/pages/analytics/index.tsx` (dashboard)

**Data Stored:**
```
metrics table:
- domain_id: UUID
- value: 47 (mention count)
- metric_type: "ai_mentions"
- source: "perplexity"
- timestamp: 2025-01-01T12:00:00Z
```

**MVP Value:**
Users see: "Your brand is mentioned 47 times in AI search. Trend: +10.6% ↑"
This proves the concept without any crawling.

---

### Phase 3: Basic Web Crawling (Week 5)

**Why This is Phase 3:**
Only start crawling AFTER you've proven visibility tracking works. Crawling enables content insights and generation (Phase 4-5).

**Goals:**
- Integrate Firecrawl API
- Crawl domains (100 page limit)
- Store pages in Supabase
- Generate embeddings → store in Pinecone

**How It Works:**
1. User clicks "Crawl Domain" on domain detail page
2. Backend calls Firecrawl API with maxPages: 100
3. Firecrawl extracts: URL, title, content from each page
4. Backend stores each page in Supabase `contents` table
5. For each page, generate embedding via OpenAI
6. Store embedding in Pinecone namespace: `domain_{id}`
7. Show crawl progress in dashboard
8. Once complete, show list of crawled pages

**Deliverables:**
- Click "Crawl Domain" button
- System crawls up to 100 pages
- Shows crawled pages in dashboard
- Progress indicator (X of 100 pages)
- Pages indexed in Pinecone

**Key Files to Create:**
- `backend/src/lib/firecrawl.ts` (API client)
- `backend/src/agents/crawlAgent.ts` (LangGraph)
- `backend/src/api/routes/crawl.ts` (trigger endpoint)
- `backend/src/lib/pinecone.ts` (vector store client)
- `frontend/src/pages/domains/[id].tsx` (show pages + crawl button)
- `frontend/src/components/CrawlProgress.tsx` (progress indicator)

**Data Stored:**
```
contents table:
- domain_id: UUID
- url: "https://acme.com/page1"
- title: "Page Title"
- text: "Full page content..."
- created_at: timestamp

Pinecone:
- namespace: "domain_123"
- vector: [embeddings...]
- metadata: {domain_id, content_id, url, title}
```

---

### Phase 4: Content Insights Agent (Week 6)

**Goals:**
- Analyze crawled content from Pinecone
- Find content gaps
- Generate recommendations

**How It Works:**
1. Query Pinecone for all pages in domain
2. Get trending topics from AI search (query Perplexity: "What are trending topics in [industry]?")
3. Use LLM to compare: which topics NOT covered in user's content?
4. Generate recommendations: "Create content about X (priority: High)"

**Deliverables:**
- "Recommendations" page
- List of suggested content topics
- Priority scoring (High/Medium/Low)
- "View similar content" link (Pinecone similarity search)

**Key Files to Create:**
- `backend/src/agents/contentInsightsAgent.ts`
- `backend/src/api/routes/analytics/recommendations.ts`
- `frontend/src/pages/recommendations/index.tsx`

---

### Phase 5: Content Generation Agent (Week 7-8)

**Goals:**
- Auto-generate blog posts
- Optimize for AI search
- Store drafts for review

**How It Works:**
1. Take recommendation from Phase 4
2. Research topic (query Perplexity for current info)
3. Generate outline (GPT-4)
4. Write full post (GPT-4)
5. Extract keywords, meta descriptions
6. Store draft for user review

**Deliverables:**
- "Generate Content" button on recommendations
- Content draft editor
- AI-generated keywords
- Preview section

**Key Files to Create:**
- `backend/src/agents/generationAgent.ts`
- `frontend/src/pages/content/drafts.tsx`
- `frontend/src/pages/content/[id].tsx` (editor)

---

### Phase 6: BullMQ & Workers (Week 9)

**Goals:**
- Implement job queue
- Make agents scalable
- Add retry logic

**How It Works:**
1. API endpoint enqueues job to BullMQ
2. Railway Cron triggers scheduled jobs
3. Workers process jobs in parallel
4. Automatic retries on failure
5. Logs stored in Supabase

**Deliverables:**
- Job history page
- Retry buttons
- Error logs visible in dashboard

**Key Files to Create:**
- `backend/src/lib/bullmq.ts`
- `backend/src/workers/bullmqWorker.ts`
- `backend/src/workers/scheduler.ts`
- `frontend/src/pages/agent-history.tsx`

---

### Phase 7: Analytics & Dashboard (Week 10)

**Goals:**
- Aggregate metrics
- Create dashboards
- Real-time updates

**How It Works:**
1. `/api/analytics/dashboard` aggregates recent metrics
2. `/api/analytics/trends` returns time-series data
3. Frontend subscribes to Supabase for live updates
4. Charts update in real-time

**Deliverables:**
- Main dashboard with KPI cards
- Metrics trending page
- Content performance page
- Agent history page

**Key Files to Create:**
- `backend/src/api/routes/analytics.ts`
- `frontend/src/pages/analytics/index.tsx`
- `frontend/src/components/TrendChart.tsx`
- `frontend/src/hooks/useMetrics.ts`

---

### Phase 8: Polish & Optimization

**Goals:**
- Mobile responsive
- Error handling
- Performance
- Documentation

**Deliverables:**
- Responsive design
- Error boundaries
- Loading states
- API documentation

---

## 🌐 Deployment

### Railway Deployment

**1. Backend API:**
```bash
cd backend
railway link  # Link to Railway project
railway up    # Deploy
```

**2. BullMQ Worker:**
```bash
# Create separate Railway service for worker
railway service create --name worker
# Configure to run: npm run worker
```

**3. Cron Job Trigger:**
```bash
# In Railway dashboard:
# Add cron trigger → every 12 hours
# POST to: https://api.yourapp.com/api/agents/schedule
```

**4. Redis:**
```bash
# In Railway dashboard:
# Add Redis add-on (Redis storage)
```

---

## 🔌 Key APIs & Integrations

| Service | Purpose | Free Tier | Docs |
|---------|---------|-----------|------|
| **Supabase** | Database + Auth | 500MB storage | https://supabase.io/docs |
| **Pinecone** | Vector search | 100k vectors | https://docs.pinecone.io |
| **OpenAI** | Embeddings + GPT | Pay per use | https://platform.openai.com/docs |
| **Firecrawl** | Web crawling | ~1000 pages/mo | https://docs.firecrawl.dev |
| **Perplexity** | Search API | Free trial | https://docs.perplexity.ai |
| **Railway** | Hosting | $5 credit/mo | https://docs.railway.app |

---

## 📊 Key Metrics to Track

1. **Visibility Metrics**
   - Current AI mentions
   - Trend % (compared to last run)
   - Pages indexed

2. **Content Metrics**
   - Total pages crawled
   - Content drafts generated
   - Content published

3. **Agent Metrics**
   - Job success rate
   - Average execution time
   - Error counts

---

## 🎯 Phase Order Rationale

**Original Suggestion:** Foundation → Crawling → Visibility → Insights → Generation

**Optimized Order:** Foundation → Visibility → Crawling → Insights → Generation

**Why We Reordered:**
- ✅ Get working MVP **faster** (visibility tracking ships in Week 3)
- ✅ **Prove concept** before adding crawling complexity
- ✅ Easier to **demonstrate value** to stakeholders early
- ✅ Crawling is **infrastructure for recommendations**, not core to MVP
- ✅ Users get **immediate value** (see AI visibility trends) without waiting for crawl data
- ✅ Can always **add crawling later** when recommended features are ready

**Key Insight:** You don't need to crawl a domain to track its visibility. Crawling only becomes essential when you want to provide content gap recommendations and auto-generate posts. By that point, you've already proven the visibility tracking works.

---

## 🐛 Troubleshooting

### Common Issues

**BullMQ jobs not processing:**
- Check Redis is running: `redis-cli ping`
- Verify worker is running: `npm run worker`
- Check job queue: `redis-cli KEYS "bull:*"`

**Embeddings not storing in Pinecone:**
- Verify API key is correct
- Check index name matches
- Verify namespace format: `domain_{id}`

**Metrics not updating on dashboard:**
- Check Supabase subscription is active
- Verify real-time policies are enabled
- Check browser console for errors

---

## 📚 Additional Resources

- [Supabase Guide](https://supabase.io/docs)
- [LangGraph Documentation](https://langchain-ai.github.io/langgraph/)
- [Pinecone Quick Start](https://docs.pinecone.io/guides/get-started)
- [Railway Deployment Guide](https://docs.railway.app/deploy/deployments)
- [BullMQ Documentation](https://docs.bullmq.io/)

---

## 📝 Contributing

When implementing phases:
1. Create feature branch: `git checkout -b feature/phase-X`
2. Follow TypeScript/ESLint standards
3. Write meaningful commits
4. Submit PR with phase checklist

---

## 📄 License

MIT

---

## 👥 Team

Built for interview assignment: Implementing a **Telepathic clone** using **Railway + Supabase + TypeScript + Pinecone + Firecrawl**.

---

**Last Updated:** January 2025  
**Current Phase:** Phase 1 (Foundation)
**Status:** Ready to implement Phase 2 (Visibility Tracking Agent)
