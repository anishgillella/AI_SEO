/**
 * Real World Visibility Agent
 * Uses industry questions to analyze domain visibility across LLMs
 */

import { analyzeRealWorldVisibility } from '../lib/realQueryAnalyzer';
import { getQueriesForDomain } from '../lib/industryQueries';
import { supabase } from '../lib/supabase';

export interface RealWorldVisibilityState {
  domainId: string;
  domain: string;
  queries: string[];
  metrics: any;
  costBreakdown: any;
  error?: string;
  timestamp: Date;
}

/**
 * Run real-world visibility analysis
 */
export async function runRealWorldVisibilityAgent(
  domainId: string,
  domain: string
): Promise<RealWorldVisibilityState> {
  console.log(`\n🚀 Starting Real-World Visibility Analysis for ${domain}`);

  let state: RealWorldVisibilityState = {
    domainId,
    domain,
    queries: [],
    metrics: null,
    costBreakdown: null,
    timestamp: new Date()
  };

  try {
    // Step 1: Get industry-specific queries
    console.log(`[Step 1] Loading industry queries for ${domain}...`);
    const queries = getQueriesForDomain(domain);
    state.queries = queries;
    console.log(`   Found ${queries.length} queries`);

    // Step 2: Analyze with all 3 models
    console.log(`[Step 2] Querying 3 LLMs (GPT-4o Mini, Claude 3.5 Haiku, Perplexity) with ${queries.length} industry questions...`);
    const metrics = await analyzeRealWorldVisibility(domain, queries);
    state.metrics = metrics;
    console.log(`   ✅ Analysis complete`);

    // Step 3: Store model-specific metrics
    console.log(`[Step 3] Storing model-specific metrics in database...`);

    const metricsToStore: any[] = [];
    
    for (const [modelKey, modelMetrics] of Object.entries(metrics.by_model)) {
      const m = modelMetrics as any;
      metricsToStore.push(
        { domain_id: domainId, metric_type: 'visibility_score', value: m.visibility_score, source: m.source, timestamp: state.timestamp.toISOString() },
        { domain_id: domainId, metric_type: 'engagement_score', value: m.engagement_score, source: m.source, timestamp: state.timestamp.toISOString() },
        { domain_id: domainId, metric_type: 'avg_ranking_position', value: Math.round(m.avg_ranking_position * 10), source: m.source, timestamp: state.timestamp.toISOString() },
        { domain_id: domainId, metric_type: 'coverage_percent', value: m.coverage_percent, source: m.source, timestamp: state.timestamp.toISOString() },
        { domain_id: domainId, metric_type: 'sentiment_positive_percent', value: m.sentiment_positive_percent, source: m.source, timestamp: state.timestamp.toISOString() },
        { domain_id: domainId, metric_type: 'mention_frequency', value: m.mention_frequency, source: m.source, timestamp: state.timestamp.toISOString() }
      );
    }

    const { error: metricsError } = await supabase
      .from('metrics')
      .insert(metricsToStore);

    if (metricsError) throw metricsError;

    // Step 4: Log costs from the detailed results
    console.log(`[Step 4] Logging API costs from OpenRouter...`);
    
    let totalCost = 0;
    const costByModel: Record<string, number> = {};

    for (const result of metrics.detailed_results) {
      const cost = result.cost;
      const model = result.model;
      totalCost += cost;
      costByModel[model] = (costByModel[model] || 0) + cost;

      // Log individual cost in cost_tracking table
      await supabase.from('cost_tracking').insert({
        domain_id: domainId,
        query_type: 'real_world_visibility_check',
        model: model,
        input_tokens: result.tokens.input,
        output_tokens: result.tokens.output,
        total_tokens: result.tokens.total,
        cost_usd: cost,
        cost_source: 'openrouter',
        timestamp: state.timestamp.toISOString()
      });
    }

    state.costBreakdown = {
      totalCost: parseFloat(totalCost.toFixed(6)),
      byModel: costByModel,
      totalQueries: metrics.queries_analyzed
    };

    console.log(`\n✅ Real-World Visibility Analysis Complete`);
    console.log(`   Total Queries Analyzed: ${metrics.queries_analyzed}`);
    console.log(`   Total Appearances: ${metrics.total_appearances}`);
    console.log(`   Overall Coverage: ${metrics.overall_coverage_percent}%`);
    console.log(`   Overall Avg Position: ${metrics.overall_avg_position}`);
    console.log(`\n📊 Per-Model Metrics:`);
    for (const [model, metricsData] of Object.entries(metrics.by_model)) {
      const m = metricsData as any;
      console.log(`   ${m.source}:`);
      console.log(`      Visibility Score: ${m.visibility_score}%`);
      console.log(`      Engagement Score: ${m.engagement_score}`);
      console.log(`      Avg Ranking Position: ${m.avg_ranking_position}`);
      console.log(`      Coverage: ${m.coverage_percent}%`);
      console.log(`      Sentiment (Positive): ${m.sentiment_positive_percent}%`);
      console.log(`      Mention Frequency: ${m.mention_frequency}`);
      console.log(`      Cost: $${m.total_cost.toFixed(6)}`);
    }
    console.log(`\n💰 Total Cost: $${totalCost.toFixed(6)}`);
    console.log(`   Total Tokens: ${metrics.detailed_results.reduce((sum: number, r: any) => sum + r.tokens.total, 0)}`);

    return state;
  } catch (error: any) {
    console.error('❌ Real-World Visibility Analysis failed:', error.message);
    return {
      ...state,
      error: error.message
    };
  }
}

export default {
  runRealWorldVisibilityAgent
};
