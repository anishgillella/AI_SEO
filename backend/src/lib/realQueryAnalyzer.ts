/**
 * Real Query Analyzer
 * Analyzes domain visibility across:
 * - GPT-4o Mini (via OpenRouter)
 * - Claude 3.5 Haiku (via OpenRouter)
 * - Perplexity Search API (ranked web results)
 */

import axios from 'axios';
import { searchPerplexity, checkDomainInResults } from './perplexitySearch';

export interface MentionAnalysis {
  found: boolean;
  position: number;
  context: string;
  frequency: number;
  sentiment: 'positive' | 'negative' | 'neutral';
  ranking_position?: number;
}

export interface QueryResult {
  query: string;
  model: string;
  response: string;
  analysis: MentionAnalysis;
  tokens: {
    input: number;
    output: number;
    total: number;
  };
  cost: number;
}

export interface ModelMetrics {
  model: string;
  source: string;
  visibility_score: number;
  avg_ranking_position: number;
  mention_frequency: number;
  coverage_percent: number;
  sentiment_positive_percent: number;
  engagement_score: number;
  total_queries: number;
  total_cost: number;
  total_tokens: number;
}

export interface RealWorldMetrics {
  domain: string;
  queries_analyzed: number;
  total_appearances: number;
  overall_coverage_percent: number;
  overall_avg_position: number;
  sentiment_breakdown: {
    positive: number;
    neutral: number;
    negative: number;
  };
  by_model: {
    [key: string]: ModelMetrics;
  };
  detailed_results: QueryResult[];
  total_cost: number;
}

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

// Model costs (per 1M tokens)
const MODEL_COSTS: Record<string, { input: number; output: number }> = {
  'openai/gpt-4o-mini': { input: 0.075, output: 0.3 },
  'anthropic/claude-3.5-haiku': { input: 0.5, output: 1.5 },
  'perplexity': { input: 0.0, output: 0.0 }  // Perplexity Search API billing separate
};

/**
 * Calculate cost for OpenRouter calls
 */
function calculateCost(model: string, inputTokens: number, outputTokens: number): number {
  const costs = MODEL_COSTS[model];
  if (!costs) return 0;
  
  const inputCost = (inputTokens / 1_000_000) * costs.input;
  const outputCost = (outputTokens / 1_000_000) * costs.output;
  
  return inputCost + outputCost;
}

/**
 * Query OpenRouter (GPT or Claude)
 */
async function queryOpenRouter(
  model: string,
  question: string
): Promise<{ response: string; tokens: { input: number; output: number; total: number }; cost: number }> {
  try {
    console.log(`   Querying ${model.split('/')[1]}...`);
    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: model,
        messages: [{ role: 'user', content: question }],
        max_tokens: 1000,
        temperature: 0.5
      },
      {
        headers: {
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://ai-seo-mvp.local',
          'X-Title': 'AI SEO MVP'
        }
      }
    );

    const inputTokens = response.data.usage?.prompt_tokens || 0;
    const outputTokens = response.data.usage?.completion_tokens || 0;
    const totalTokens = inputTokens + outputTokens;
    const cost = calculateCost(model, inputTokens, outputTokens);

    console.log(`   ✓ ${model.split('/')[1]}: ${totalTokens} tokens, $${cost.toFixed(6)}`);

    return {
      response: response.data.choices?.[0]?.message?.content || '',
      tokens: { input: inputTokens, output: outputTokens, total: totalTokens },
      cost
    };
  } catch (error: any) {
    console.error(`❌ Error querying ${model}:`, error.response?.data || error.message);
    throw error;
  }
}

/**
 * Query LLM with a real question (via OpenRouter)
 */
export async function queryLLMWithQuestion(
  model: string,
  question: string
): Promise<{ response: string; tokens: { input: number; output: number; total: number }; cost: number }> {
  return queryOpenRouter(model, question);
}

/**
 * Analyze response for domain mentions
 */
export function analyzeMentions(response: string, domain: string): MentionAnalysis {
  const domainName = domain
    .replace('https://', '')
    .replace('http://', '')
    .replace('www.', '')
    .split('.')[0];

  const domainNameLower = domainName.toLowerCase();
  const responseLower = response.toLowerCase();

  const found = responseLower.includes(domainNameLower);

  if (!found) {
    return {
      found: false,
      position: 0,
      context: '',
      frequency: 0,
      sentiment: 'neutral'
    };
  }

  const mentions = response.match(new RegExp(domainNameLower, 'gi'));
  const frequency = mentions?.length || 0;

  const firstMentionIndex = responseLower.indexOf(domainNameLower);
  const textBefore = response.substring(0, firstMentionIndex);
  const position = (textBefore.match(/[.!?]/g) || []).length + 1;

  const contextStart = Math.max(0, firstMentionIndex - 200);
  const contextEnd = Math.min(response.length, firstMentionIndex + 200);
  const context = response.substring(contextStart, contextEnd).trim();

  const sentimentScore = analyzeSentiment(context);

  return {
    found: true,
    position,
    context,
    frequency,
    sentiment: sentimentScore,
    ranking_position: position
  };
}

/**
 * Simple sentiment analysis
 */
function analyzeSentiment(text: string): 'positive' | 'negative' | 'neutral' {
  const positiveLowerWords = [
    'best', 'great', 'excellent', 'leading', 'innovative', 'powerful',
    'trusted', 'popular', 'advanced', 'revolutionary', 'market leader', 'top-rated'
  ];

  const negativeLowerWords = [
    'worst', 'bad', 'poor', 'limited', 'outdated', 'weak',
    'problematic', 'failing', 'inferior', 'concerns', 'issues'
  ];

  const textLower = text.toLowerCase();
  const positiveCount = positiveLowerWords.filter(w => textLower.includes(w)).length;
  const negativeCount = negativeLowerWords.filter(w => textLower.includes(w)).length;

  if (positiveCount > negativeCount) return 'positive';
  if (negativeCount > positiveCount) return 'negative';
  return 'neutral';
}

/**
 * Run full analysis with LLMs + Perplexity Search
 */
export async function analyzeRealWorldVisibility(
  domain: string,
  queries: string[]
): Promise<RealWorldMetrics> {
  const llmModels = ['openai/gpt-4o-mini', 'anthropic/claude-3.5-haiku'];
  const allResults: QueryResult[] = [];
  const perplexityData: { [key: string]: { appearances: number; positions: number[]; queriesAnalyzed: number } } = {};

  console.log(`\n📊 Analyzing ${domain} across 3 sources: GPT, Claude, Perplexity Search...`);

  // Analyze with LLMs
  for (let i = 0; i < queries.length; i++) {
    const query = queries[i];
    console.log(`\n[Query ${i + 1}/${queries.length}] "${query.substring(0, 60)}..."`);
    
    for (const model of llmModels) {
      try {
        const { response, tokens, cost } = await queryLLMWithQuestion(model, query);
        const analysis = analyzeMentions(response, domain);

        allResults.push({
          query,
          model,
          response,
          analysis,
          tokens,
          cost
        });
      } catch (error) {
        console.error(`   ⚠️ Failed to query ${model}`);
      }
    }

    // Also search with Perplexity
    try {
      console.log(`   Querying Perplexity Search...`);
      const searchResponse = await searchPerplexity(query, 10);
      const domainCheck = checkDomainInResults(domain, searchResponse.results);

      if (domainCheck.found) {
        console.log(`   ✓ perplexity: Found "${domain}" at position ${domainCheck.position}`);
      } else {
        console.log(`   ✓ perplexity: No mentions of "${domain}"`);
      }

      perplexityData['perplexity'] = perplexityData['perplexity'] || { appearances: 0, positions: [], queriesAnalyzed: 0 };
      if (domainCheck.found) {
        perplexityData['perplexity'].appearances++;
        perplexityData['perplexity'].positions.push(domainCheck.position);
      }
      perplexityData['perplexity'].queriesAnalyzed++;
    } catch (error) {
      console.error(`   ⚠️ Failed Perplexity search`);
    }
  }

  // Calculate aggregate metrics
  const appearances = allResults.filter(r => r.analysis.found).length;
  const total = allResults.length;
  const coverage = total > 0 ? Math.round((appearances / total) * 100) : 0;

  const positions = allResults
    .filter(r => r.analysis.found && r.analysis.position > 0)
    .map(r => r.analysis.position);
  const avgPosition = positions.length > 0
    ? Math.round((positions.reduce((a, b) => a + b, 0) / positions.length) * 10) / 10
    : 0;

  const sentiments = allResults.map(r => r.analysis.sentiment);
  const sentimentBreakdown = {
    positive: sentiments.filter(s => s === 'positive').length,
    neutral: sentiments.filter(s => s === 'neutral').length,
    negative: sentiments.filter(s => s === 'negative').length
  };

  // Build model metrics
  const byModel: Record<string, ModelMetrics> = {};
  let totalCost = 0;

  for (const model of llmModels) {
    const modelResults = allResults.filter(r => r.model === model);
    const modelMentions = modelResults.filter(r => r.analysis.found);
    const modelSentiments = modelMentions.map(r => r.analysis.sentiment);
    const modelTotalCost = modelResults.reduce((sum, r) => sum + r.cost, 0);
    const modelTotalTokens = modelResults.reduce((sum, r) => sum + r.tokens.total, 0);
    
    const visibilityScore = modelResults.length > 0 ? Math.round((modelMentions.length / modelResults.length) * 100) : 0;
    const avgRanking = modelMentions.length > 0
      ? Math.round((modelMentions.reduce((sum, r) => sum + r.analysis.position, 0) / modelMentions.length) * 10) / 10
      : 0;
    
    const totalFrequency = modelMentions.reduce((sum, r) => sum + r.analysis.frequency, 0);
    const positivePercent = modelSentiments.length > 0
      ? Math.round((modelSentiments.filter(s => s === 'positive').length / modelSentiments.length) * 100)
      : 0;
    
    const engagementScore = Math.round(
      (visibilityScore * 0.4) +
      (Math.min(totalFrequency * 10, 100) * 0.3) +
      (positivePercent * 0.3)
    );

    const sourceMap: Record<string, string> = {
      'openai/gpt-4o-mini': 'gpt-4o-mini',
      'anthropic/claude-3.5-haiku': 'claude-3.5-haiku'
    };

    byModel[model] = {
      model,
      source: sourceMap[model] || model,
      visibility_score: visibilityScore,
      avg_ranking_position: avgRanking,
      mention_frequency: totalFrequency,
      coverage_percent: Math.round((modelMentions.length / modelResults.length) * 100),
      sentiment_positive_percent: positivePercent,
      engagement_score: engagementScore,
      total_queries: modelResults.length,
      total_cost: parseFloat(modelTotalCost.toFixed(6)),
      total_tokens: modelTotalTokens
    };

    totalCost += modelTotalCost;
  }

  // Add Perplexity Search metrics
  if (perplexityData['perplexity']) {
    const pplx = perplexityData['perplexity'];
    const avgPplxPosition = pplx.positions.length > 0
      ? Math.round((pplx.positions.reduce((a, b) => a + b, 0) / pplx.positions.length) * 10) / 10
      : 0;

    byModel['perplexity'] = {
      model: 'perplexity',
      source: 'perplexity',
      visibility_score: Math.round((pplx.appearances / pplx.queriesAnalyzed) * 100),
      avg_ranking_position: avgPplxPosition,
      mention_frequency: pplx.appearances,
      coverage_percent: Math.round((pplx.appearances / pplx.queriesAnalyzed) * 100),
      sentiment_positive_percent: 0,  // Search results don't have sentiment
      engagement_score: Math.round((pplx.appearances / pplx.queriesAnalyzed) * 100),
      total_queries: pplx.queriesAnalyzed,
      total_cost: 0,  // Perplexity billing separate
      total_tokens: 0
    };
  }

  return {
    domain,
    queries_analyzed: total + (perplexityData['perplexity']?.queriesAnalyzed || 0),
    total_appearances: appearances + (perplexityData['perplexity']?.appearances || 0),
    overall_coverage_percent: coverage,
    overall_avg_position: avgPosition,
    sentiment_breakdown: sentimentBreakdown,
    by_model: byModel,
    detailed_results: allResults,
    total_cost: parseFloat(totalCost.toFixed(6))
  };
}

export default {
  queryLLMWithQuestion,
  analyzeMentions,
  analyzeRealWorldVisibility
};
