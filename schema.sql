-- Phase 1: Foundation Schema

-- Domains table
CREATE TABLE IF NOT EXISTS domains (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  url VARCHAR(2048) NOT NULL UNIQUE,
  crawl_status VARCHAR(50) DEFAULT 'pending',
  page_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Metrics table (for future phases)
CREATE TABLE IF NOT EXISTS metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_id UUID NOT NULL REFERENCES domains(id) ON DELETE CASCADE,
  metric_type VARCHAR(100),
  value INT,
  source VARCHAR(50),
  timestamp TIMESTAMP DEFAULT NOW()
);

-- Contents table (for future phases)
CREATE TABLE IF NOT EXISTS contents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_id UUID NOT NULL REFERENCES domains(id) ON DELETE CASCADE,
  url VARCHAR(2048),
  title VARCHAR(500),
  text TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Recommendations table (for future phases)
CREATE TABLE IF NOT EXISTS recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_id UUID NOT NULL REFERENCES domains(id) ON DELETE CASCADE,
  type VARCHAR(50),
  suggestion TEXT,
  priority INT DEFAULT 1,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Content drafts table (for future phases)
CREATE TABLE IF NOT EXISTS content_drafts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_id UUID NOT NULL REFERENCES domains(id) ON DELETE CASCADE,
  topic VARCHAR(500),
  draft_text TEXT,
  status VARCHAR(50) DEFAULT 'draft',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Agent jobs table (for future phases)
CREATE TABLE IF NOT EXISTS agent_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_type VARCHAR(50),
  domain_id UUID REFERENCES domains(id) ON DELETE CASCADE,
  status VARCHAR(50) DEFAULT 'queued',
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  error_message TEXT
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_domains_url ON domains(url);
CREATE INDEX IF NOT EXISTS idx_metrics_domain_id ON metrics(domain_id);
CREATE INDEX IF NOT EXISTS idx_metrics_timestamp ON metrics(timestamp);
CREATE INDEX IF NOT EXISTS idx_contents_domain_id ON contents(domain_id);
CREATE INDEX IF NOT EXISTS idx_recommendations_domain_id ON recommendations(domain_id);
CREATE INDEX IF NOT EXISTS idx_agent_jobs_domain_id ON agent_jobs(domain_id);

-- Phase 2: Cost Tracking Tables

CREATE TABLE IF NOT EXISTS cost_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_id UUID NOT NULL REFERENCES domains(id) ON DELETE CASCADE,
  query_type VARCHAR(50),
  model VARCHAR(100),
  input_tokens INT DEFAULT 0,
  output_tokens INT DEFAULT 0,
  total_tokens INT DEFAULT 0,
  cost_usd DECIMAL(10, 6),
  cost_source VARCHAR(50),
  response_time_ms INT,
  timestamp TIMESTAMP DEFAULT NOW(),
  query_id VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS cost_summary (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_id UUID REFERENCES domains(id) ON DELETE CASCADE,
  time_period VARCHAR(20),
  period_date DATE,
  total_cost_usd DECIMAL(10, 2),
  total_queries INT,
  avg_cost_per_query DECIMAL(10, 6),
  by_model JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for cost tracking
CREATE INDEX IF NOT EXISTS idx_cost_tracking_domain_id ON cost_tracking(domain_id);
CREATE INDEX IF NOT EXISTS idx_cost_tracking_timestamp ON cost_tracking(timestamp);
CREATE INDEX IF NOT EXISTS idx_cost_tracking_model ON cost_tracking(model);
CREATE INDEX IF NOT EXISTS idx_cost_summary_domain_id ON cost_summary(domain_id);
CREATE INDEX IF NOT EXISTS idx_cost_summary_period ON cost_summary(period_date);

