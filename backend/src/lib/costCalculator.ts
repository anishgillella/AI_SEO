/**
 * Cost Calculator for tracking API usage and expenses
 */

export interface ApiUsage {
  model: string;
  inputTokens: number;
  outputTokens: number;
  timestamp: Date;
  responseTimeMs: number;
}

export interface CostBreakdown {
  model: string;
  inputCost: number;
  outputCost: number;
  totalCost: number;
  totalTokens: number;
}

// Token costs per 1K tokens (as of 2025)
const MODEL_COSTS = {
  'gpt-4o-mini': {
    input: 0.00015,    // $0.00015 per 1K input tokens
    output: 0.0006     // $0.0006 per 1K output tokens
  },
  'claude-3.5-haiku': {
    input: 0.00080,    // $0.00080 per 1K input tokens
    output: 0.0016     // $0.0016 per 1K output tokens
  },
  'perplexity': {
    fixed: 0.005       // $0.005 per call
  }
};

/**
 * Calculate cost for a single API call
 */
export function calculateCallCost(usage: ApiUsage): CostBreakdown {
  const modelCosts = MODEL_COSTS[usage.model as keyof typeof MODEL_COSTS];
  
  if (!modelCosts) {
    return {
      model: usage.model,
      inputCost: 0,
      outputCost: 0,
      totalCost: 0,
      totalTokens: usage.inputTokens + usage.outputTokens
    };
  }

  if ('fixed' in modelCosts) {
    // Perplexity fixed cost
    return {
      model: usage.model,
      inputCost: modelCosts.fixed,
      outputCost: 0,
      totalCost: modelCosts.fixed,
      totalTokens: 0
    };
  }

  const inputCost = (usage.inputTokens / 1000) * modelCosts.input;
  const outputCost = (usage.outputTokens / 1000) * modelCosts.output;
  
  return {
    model: usage.model,
    inputCost: parseFloat(inputCost.toFixed(8)),
    outputCost: parseFloat(outputCost.toFixed(8)),
    totalCost: parseFloat((inputCost + outputCost).toFixed(8)),
    totalTokens: usage.inputTokens + usage.outputTokens
  };
}

/**
 * Calculate aggregate cost for multiple calls
 */
export function calculateAggregateCost(usages: ApiUsage[]): {
  totalCost: number;
  byModel: Record<string, CostBreakdown>;
  totalTokens: number;
  callCount: number;
  avgCostPerCall: number;
} {
  const byModel: Record<string, CostBreakdown> = {};
  let totalCost = 0;
  let totalTokens = 0;

  for (const usage of usages) {
    const breakdown = calculateCallCost(usage);
    totalCost += breakdown.totalCost;
    totalTokens += breakdown.totalTokens;

    if (!byModel[usage.model]) {
      byModel[usage.model] = { ...breakdown };
    } else {
      byModel[usage.model].inputCost += breakdown.inputCost;
      byModel[usage.model].outputCost += breakdown.outputCost;
      byModel[usage.model].totalCost += breakdown.totalCost;
      byModel[usage.model].totalTokens += breakdown.totalTokens;
    }
  }

  return {
    totalCost: parseFloat(totalCost.toFixed(6)),
    byModel,
    totalTokens,
    callCount: usages.length,
    avgCostPerCall: parseFloat((totalCost / usages.length).toFixed(8))
  };
}

/**
 * Format cost in USD with proper decimals
 */
export function formatCost(cost: number): string {
  if (cost < 0.001) {
    return `$${(cost * 1000).toFixed(2)}m`; // millicents
  }
  return `$${cost.toFixed(4)}`;
}

/**
 * Get cost estimate for a query
 */
export function estimateCost(model: string, estimatedTokens: number = 800): number {
  const modelCosts = MODEL_COSTS[model as keyof typeof MODEL_COSTS];
  
  if (!modelCosts) return 0;
  
  if ('fixed' in modelCosts) {
    return modelCosts.fixed;
  }

  // Estimate: 60% output, 40% input
  const inputTokens = estimatedTokens * 0.4;
  const outputTokens = estimatedTokens * 0.6;
  
  const inputCost = (inputTokens / 1000) * modelCosts.input;
  const outputCost = (outputTokens / 1000) * modelCosts.output;
  
  return parseFloat((inputCost + outputCost).toFixed(8));
}

/**
 * Get monthly projection
 */
export function projectMonthlyClost(dailyCost: number): number {
  return parseFloat((dailyCost * 30).toFixed(2));
}

export default {
  calculateCallCost,
  calculateAggregateCost,
  formatCost,
  estimateCost,
  projectMonthlyClost
};

