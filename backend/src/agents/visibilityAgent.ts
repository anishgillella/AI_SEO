import { searchDomainMentions, searchMultipleMetrics } from '../lib/perplexity';
import { supabase } from '../lib/supabase';

export interface MetricData {
  type: string;
  value: number;
  source: string;
}

export interface VisibilityAgentState {
  domainId: string;
  domain: string;
  metrics: MetricData[];
  changes: Map<string, { current: number; previous: number; changePercent: number; trend: 'up' | 'down' | 'flat' }>;
  error?: string;
  timestamp: Date;
}

/**
 * Step 1: Fetch multiple metrics from Perplexity in ONE call
 */
async function fetchMultipleMetrics(state: VisibilityAgentState): Promise<VisibilityAgentState> {
  try {
    console.log(`[Step 1] Fetching multiple metrics for ${state.domain}...`);
    
    const result = await searchMultipleMetrics(state.domain);
    
    return {
      ...state,
      metrics: result.metrics
    };
  } catch (error: any) {
    return {
      ...state,
      error: `Failed to fetch metrics: ${error.message}`
    };
  }
}

/**
 * Step 2: Fetch previous metrics from database
 */
async function fetchPreviousMetrics(state: VisibilityAgentState): Promise<VisibilityAgentState> {
  try {
    console.log(`[Step 2] Fetching previous metrics for domain ${state.domainId}...`);
    
    const changes = new Map();

    for (const metric of state.metrics) {
      const { data, error } = await supabase
        .from('metrics')
        .select('value')
        .eq('domain_id', state.domainId)
        .eq('metric_type', metric.type)
        .order('timestamp', { ascending: false })
        .limit(1)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.warn(`Could not fetch previous metric ${metric.type}:`, error.message);
      }

      const previousValue = data?.value || null;

      changes.set(metric.type, {
        current: metric.value,
        previous: previousValue || 0,
        changePercent: 0,
        trend: 'flat' as const
      });
    }

    return {
      ...state,
      changes
    };
  } catch (error: any) {
    console.warn('Could not fetch previous metrics:', error.message);
    return state;
  }
}

/**
 * Step 3: Calculate trends for all metrics
 */
function calculateTrends(state: VisibilityAgentState): VisibilityAgentState {
  console.log(`[Step 3] Calculating trends...`);
  
  const updatedChanges = new Map(state.changes);

  for (const [metricType, data] of updatedChanges.entries()) {
    if (data.previous === null || data.previous === 0) {
      updatedChanges.set(metricType, {
        ...data,
        changePercent: 0,
        trend: 'flat' as const
      });
      continue;
    }

    const change = data.current - data.previous;
    const changePercent = Math.round((change / data.previous) * 100);

    let trend: 'up' | 'down' | 'flat' = 'flat';
    if (change > 0) trend = 'up';
    if (change < 0) trend = 'down';

    updatedChanges.set(metricType, {
      current: data.current,
      previous: data.previous,
      changePercent,
      trend
    });
  }

  return {
    ...state,
    changes: updatedChanges
  };
}

/**
 * Step 4: Store all metrics in database
 */
async function storeMetrics(state: VisibilityAgentState): Promise<VisibilityAgentState> {
  try {
    console.log(`[Step 4] Storing ${state.metrics.length} metrics in database...`);
    
    const metricsToInsert = state.metrics.map(metric => ({
      domain_id: state.domainId,
      metric_type: metric.type,
      value: metric.value,
      source: metric.source,
      timestamp: state.timestamp.toISOString()
    }));

    const { error } = await supabase
      .from('metrics')
      .insert(metricsToInsert);

    if (error) throw error;

    console.log(`✅ ${metricsToInsert.length} metrics stored successfully`);
    return state;
  } catch (error: any) {
    return {
      ...state,
      error: `Failed to store metrics: ${error.message}`
    };
  }
}

/**
 * Execute the full multi-metric visibility check workflow
 */
export async function runVisibilityAgent(domainId: string, domain: string): Promise<VisibilityAgentState> {
  console.log(`\n🚀 Starting Multi-Metric Visibility Agent for ${domain}`);
  
  let state: VisibilityAgentState = {
    domainId,
    domain,
    metrics: [],
    changes: new Map(),
    timestamp: new Date()
  };

  // Execute workflow steps
  state = await fetchMultipleMetrics(state);
  if (state.error) {
    console.error('❌ Agent failed:', state.error);
    return state;
  }

  state = await fetchPreviousMetrics(state);
  state = calculateTrends(state);
  state = await storeMetrics(state);

  // Log results
  if (!state.error) {
    console.log(`\n✅ Multi-Metric Visibility Check Complete for ${domain}`);
    console.log(`   Metrics collected: ${state.metrics.length}`);
    
    for (const [metricType, data] of state.changes.entries()) {
      const trendIcon = data.trend === 'up' ? '↑' : data.trend === 'down' ? '↓' : '→';
      console.log(`   • ${metricType}: ${data.current} ${trendIcon} ${data.changePercent}%`);
    }
  }

  return state;
}
