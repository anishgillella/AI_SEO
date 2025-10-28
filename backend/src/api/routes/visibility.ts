import { Router, Request, Response } from 'express';
import { runVisibilityAgent } from '../../agents/visibilityAgent';
import { supabase } from '../../lib/supabase';

const router = Router();

// POST - Trigger visibility check for a specific domain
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

    // Run visibility agent
    const result = await runVisibilityAgent(domain.id, domain.url);

    if (result.error) {
      return res.status(500).json({
        success: false,
        error: result.error
      });
    }

    const metricsData = Array.from(result.changes.entries()).map(([type, data]) => ({
      type,
      current: data.current,
      previous: data.previous,
      changePercent: data.changePercent,
      trend: data.trend
    }));

    res.json({
      success: true,
      data: {
        domain: domain.url,
        metricsCount: result.metrics.length,
        metrics: metricsData,
        timestamp: result.timestamp
      }
    });
  } catch (error: any) {
    console.error('Visibility check error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// POST - Trigger visibility checks for ALL domains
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
      domains.map(domain => runVisibilityAgent(domain.id, domain.url))
    );

    const successResults = results.filter(r => !r.error);
    const failedResults = results.filter(r => r.error);

    res.json({
      success: true,
      message: `Checked ${domains.length} domains`,
      successful: successResults.length,
      failed: failedResults.length,
      results: successResults.map(r => ({
        domain: r.domain,
        metricsCount: r.metrics.length,
        topMetrics: Array.from(r.changes.entries())
          .slice(0, 3)
          .map(([type, data]) => ({
            type,
            value: data.current,
            trend: data.trend
          }))
      }))
    });
  } catch (error: any) {
    console.error('Bulk visibility check error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET - Fetch metrics for a domain
router.get('/metrics/:domainId', async (req: Request, res: Response) => {
  try {
    const { domainId } = req.params;
    const { days = 30 } = req.query;

    const since = new Date();
    since.setDate(since.getDate() - parseInt(days as string));

    const { data: metrics, error } = await supabase
      .from('metrics')
      .select('*')
      .eq('domain_id', domainId)
      .gte('timestamp', since.toISOString())
      .order('timestamp', { ascending: true });

    if (error) throw error;

    // Group by metric type
    const grouped: Record<string, any[]> = {};
    (metrics || []).forEach(m => {
      if (!grouped[m.metric_type]) {
        grouped[m.metric_type] = [];
      }
      grouped[m.metric_type].push(m);
    });

    res.json({
      success: true,
      data: {
        total: metrics?.length || 0,
        byMetricType: grouped
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;
