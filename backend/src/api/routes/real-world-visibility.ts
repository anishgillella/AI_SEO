import { Router, Request, Response } from 'express';
import { runRealWorldVisibilityAgent } from '../../agents/realWorldVisibilityAgent';
import { supabase } from '../../lib/supabase';

const router = Router();

// POST - Trigger real-world visibility check for a specific domain
router.post('/check/:domainId', async (req: Request, res: Response) => {
  try {
    const { domainId } = req.params;

    // Fetch domain details
    const { data: domain, error: domainError } = await supabase
      .from('domains')
      .select('*')
      .eq('id', domainId)
      .single();

    if (domainError || !domain) {
      return res.status(404).json({
        success: false,
        error: 'Domain not found'
      });
    }

    // Run real-world visibility agent
    const result = await runRealWorldVisibilityAgent(domain.id, domain.url);

    if (result.error) {
      return res.status(500).json({
        success: false,
        error: result.error
      });
    }

    res.json({
      success: true,
      data: {
        domain: domain.url,
        analysis: {
          queries_analyzed: result.metrics.queries_analyzed,
          total_appearances: result.metrics.total_appearances,
          overall_coverage_percent: result.metrics.overall_coverage_percent,
          overall_avg_position: result.metrics.overall_avg_position,
          sentiment_breakdown: result.metrics.sentiment_breakdown,
          by_model: result.metrics.by_model,
          detailed_results: result.metrics.detailed_results,
          total_cost: result.metrics.total_cost
        },
        costBreakdown: result.costBreakdown,
        timestamp: result.timestamp
      }
    });
  } catch (error: any) {
    console.error('Real-world visibility check error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST - Trigger real-world visibility checks for ALL domains
router.post('/check-all', async (req: Request, res: Response) => {
  try {
    // Fetch all domains
    const { data: domains, error } = await supabase
      .from('domains')
      .select('*');

    if (error) throw error;

    if (!domains || domains.length === 0) {
      return res.json({
        success: true,
        message: 'No domains to check',
        results: []
      });
    }

    // Run visibility agent for each domain
    const results = await Promise.all(
      domains.map(domain => runRealWorldVisibilityAgent(domain.id, domain.url))
    );

    const successResults = results.filter(r => !r.error);
    const failedResults = results.filter(r => r.error);

    // Calculate aggregate costs
    const totalCost = successResults.reduce((sum, r) => sum + (r.metrics?.total_cost || 0), 0);
    const totalQueries = successResults.reduce((sum, r) => sum + (r.metrics?.queries_analyzed || 0), 0);

    res.json({
      success: true,
      message: `Analyzed ${domains.length} domains`,
      summary: {
        successful: successResults.length,
        failed: failedResults.length,
        total_cost: parseFloat(totalCost.toFixed(6)),
        total_queries_analyzed: totalQueries,
        avg_cost_per_domain: parseFloat((totalCost / successResults.length).toFixed(6))
      },
      results: successResults.map(r => ({
        domain: r.domain,
        coverage_percent: r.metrics?.overall_coverage_percent,
        avg_position: r.metrics?.overall_avg_position,
        total_appearances: r.metrics?.total_appearances,
        cost: r.costBreakdown?.totalCost
      }))
    });
  } catch (error: any) {
    console.error('Bulk real-world visibility check error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET - Get cost breakdown for real-world visibility checks
router.get('/costs/:domainId', async (req: Request, res: Response) => {
  try {
    const { domainId } = req.params;
    const { days = 30 } = req.query;

    const since = new Date();
    since.setDate(since.getDate() - parseInt(days as string));

    // Get all visibility check costs
    const { data: costs, error } = await supabase
      .from('cost_tracking')
      .select('*')
      .eq('domain_id', domainId)
      .eq('query_type', 'real_world_visibility_check')
      .gte('timestamp', since.toISOString())
      .order('timestamp', { ascending: false });

    if (error) throw error;

    // Aggregate by model
    const byModel: Record<string, any> = {};
    let totalCost = 0;
    let totalTokens = 0;
    let totalQueries = 0;

    (costs || []).forEach(c => {
      totalCost += c.cost_usd;
      totalTokens += c.total_tokens || 0;
      totalQueries += 1;

      if (!byModel[c.model]) {
        byModel[c.model] = { cost: 0, tokens: 0, calls: 0 };
      }
      byModel[c.model].cost += c.cost_usd;
      byModel[c.model].tokens += c.total_tokens || 0;
      byModel[c.model].calls += 1;
    });

    res.json({
      success: true,
      domain_id: domainId,
      period: `${days} days`,
      summary: {
        total_cost: parseFloat(totalCost.toFixed(6)),
        total_tokens: totalTokens,
        total_queries: totalQueries,
        avg_cost_per_query: parseFloat((totalCost / (totalQueries || 1)).toFixed(8))
      },
      by_model: byModel,
      detailed_costs: costs || []
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;
