import { Router, Request, Response } from 'express';
import { supabase } from '../../lib/supabase';
import { formatCost, projectMonthlyClost } from '../../lib/costCalculator';

const router = Router();

// GET - Overall cost summary (today, this week, this month)
router.get('/summary', async (req: Request, res: Response) => {
  try {
    const { period = 'today' } = req.query;

    let since = new Date();

    if (period === 'today') {
      since.setHours(0, 0, 0, 0);
    } else if (period === 'week') {
      since.setDate(since.getDate() - 7);
    } else if (period === 'month') {
      since.setDate(since.getDate() - 30);
    }

    const { data: costs, error } = await supabase
      .from('cost_tracking')
      .select('*')
      .gte('timestamp', since.toISOString());

    if (error) throw error;

    // Aggregate by model
    const byModel: Record<string, any> = {};
    let totalCost = 0;
    let totalTokens = 0;

    (costs || []).forEach(c => {
      totalCost += c.cost_usd;
      totalTokens += c.total_tokens || 0;

      if (!byModel[c.model]) {
        byModel[c.model] = { cost: 0, tokens: 0, calls: 0 };
      }
      byModel[c.model].cost += c.cost_usd;
      byModel[c.model].tokens += c.total_tokens || 0;
      byModel[c.model].calls += 1;
    });

    res.json({
      success: true,
      period,
      data: {
        totalCost: parseFloat(totalCost.toFixed(6)),
        formattedCost: formatCost(totalCost),
        totalTokens,
        callCount: costs?.length || 0,
        avgCostPerCall: parseFloat((totalCost / (costs?.length || 1)).toFixed(8)),
        byModel,
        projectedMonthly: period === 'today' ? projectMonthlyClost(totalCost) : null
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET - Cost breakdown by domain
router.get('/by-domain', async (req: Request, res: Response) => {
  try {
    const { period = 'month' } = req.query;

    let since = new Date();
    if (period === 'week') {
      since.setDate(since.getDate() - 7);
    } else if (period === 'month') {
      since.setDate(since.getDate() - 30);
    }

    const { data: costs, error: costsError } = await supabase
      .from('cost_tracking')
      .select('*')
      .gte('timestamp', since.toISOString());

    if (costsError) throw costsError;

    // Get domain names
    const { data: domains, error: domainsError } = await supabase
      .from('domains')
      .select('id, url');

    if (domainsError) throw domainsError;

    const domainMap = new Map(domains?.map(d => [d.id, d.url]) || []);
    const byDomain: Record<string, any> = {};

    (costs || []).forEach(c => {
      const domainUrl = domainMap.get(c.domain_id) || 'unknown';

      if (!byDomain[domainUrl]) {
        byDomain[domainUrl] = { cost: 0, tokens: 0, calls: 0, byModel: {} };
      }

      byDomain[domainUrl].cost += c.cost_usd;
      byDomain[domainUrl].tokens += c.total_tokens || 0;
      byDomain[domainUrl].calls += 1;

      if (!byDomain[domainUrl].byModel[c.model]) {
        byDomain[domainUrl].byModel[c.model] = 0;
      }
      byDomain[domainUrl].byModel[c.model] += c.cost_usd;
    });

    // Format for response
    const domainCosts = Object.entries(byDomain).map(([url, data]: [string, any]) => ({
      domain: url,
      cost: parseFloat(data.cost.toFixed(6)),
      formattedCost: formatCost(data.cost),
      tokens: data.tokens,
      calls: data.calls,
      avgCostPerCall: parseFloat((data.cost / data.calls).toFixed(8)),
      byModel: data.byModel
    }));

    res.json({
      success: true,
      period,
      data: domainCosts.sort((a, b) => b.cost - a.cost)
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET - Detailed costs for a specific domain
router.get('/domain/:domainId', async (req: Request, res: Response) => {
  try {
    const { domainId } = req.params;
    const { days = 30 } = req.query;

    const since = new Date();
    since.setDate(since.getDate() - parseInt(days as string));

    const { data: costs, error } = await supabase
      .from('cost_tracking')
      .select('*')
      .eq('domain_id', domainId)
      .gte('timestamp', since.toISOString())
      .order('timestamp', { ascending: true });

    if (error) throw error;

    // Aggregate
    let totalCost = 0;
    let totalTokens = 0;
    const byQueryType: Record<string, any> = {};
    const byModel: Record<string, any> = {};

    (costs || []).forEach(c => {
      totalCost += c.cost_usd;
      totalTokens += c.total_tokens || 0;

      if (!byQueryType[c.query_type]) {
        byQueryType[c.query_type] = { cost: 0, calls: 0 };
      }
      byQueryType[c.query_type].cost += c.cost_usd;
      byQueryType[c.query_type].calls += 1;

      if (!byModel[c.model]) {
        byModel[c.model] = { cost: 0, tokens: 0, calls: 0 };
      }
      byModel[c.model].cost += c.cost_usd;
      byModel[c.model].tokens += c.total_tokens || 0;
      byModel[c.model].calls += 1;
    });

    res.json({
      success: true,
      domainId,
      period: `${days} days`,
      summary: {
        totalCost: parseFloat(totalCost.toFixed(6)),
        formattedCost: formatCost(totalCost),
        totalTokens,
        callCount: costs?.length || 0,
        avgCostPerCall: parseFloat((totalCost / (costs?.length || 1)).toFixed(8))
      },
      byQueryType,
      byModel,
      details: costs || []
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST - Log a cost (called after API usage)
router.post('/log', async (req: Request, res: Response) => {
  try {
    const {
      domainId,
      queryType,
      model,
      inputTokens,
      outputTokens,
      costUsd,
      costSource,
      responseTimeMs,
      queryId
    } = req.body;

    const { error } = await supabase.from('cost_tracking').insert({
      domain_id: domainId,
      query_type: queryType,
      model,
      input_tokens: inputTokens,
      output_tokens: outputTokens,
      total_tokens: (inputTokens || 0) + (outputTokens || 0),
      cost_usd: costUsd,
      cost_source: costSource,
      response_time_ms: responseTimeMs,
      query_id: queryId,
      timestamp: new Date().toISOString()
    });

    if (error) throw error;

    res.json({ success: true, message: 'Cost logged' });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;

