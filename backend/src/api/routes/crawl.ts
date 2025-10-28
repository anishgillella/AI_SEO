import { Router, Request, Response } from 'express';
import { runCrawlAgent } from '../../agents/crawlAgent';
import { supabase } from '../../lib/supabase';

const router = Router();

// POST - Trigger crawl for a specific domain
router.post('/crawl/:domainId', async (req: Request, res: Response) => {
  try {
    const { domainId } = req.params;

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

    const result = await runCrawlAgent(domain.id, domain.url);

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
        jobId: result.jobId,
        pagesFound: result.pagesFound,
        keywords: result.keywords.slice(0, 20),
        headings: result.headings.slice(0, 10),
        timestamp: result.timestamp
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET - Get all crawled content for a domain (all pages + summary)
router.get('/content/:domainId', async (req: Request, res: Response) => {
  try {
    const { domainId } = req.params;

    // Fetch all crawled content for this domain
    const { data: contents, error } = await supabase
      .from('contents')
      .select('*')
      .eq('domain_id', domainId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    if (!contents || contents.length === 0) {
      return res.json({
        success: true,
        data: null,
        message: 'No crawl data found'
      });
    }

    // Separate summary from page content
    const summaryRecord = contents.find(c => c.url?.includes('crawl-summary'));
    const pageRecords = contents.filter(c => !c.url?.includes('crawl-summary'));

    let summary = null;
    if (summaryRecord && summaryRecord.text) {
      summary = typeof summaryRecord.text === 'string' 
        ? JSON.parse(summaryRecord.text) 
        : summaryRecord.text;
    }

    const pages = pageRecords.map(record => ({
      url: record.url,
      title: record.title,
      content: record.text,
      createdAt: record.created_at,
      contentLength: record.text?.length || 0
    }));

    res.json({
      success: true,
      data: {
        domain_id: domainId,
        summary: summary,
        pages: pages,
        totalPages: pages.length,
        message: `Found ${pages.length} crawled pages`
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET - Get specific page content by URL
router.get('/content/:domainId/:pageIndex', async (req: Request, res: Response) => {
  try {
    const { domainId, pageIndex } = req.params;

    const { data: contents, error } = await supabase
      .from('contents')
      .select('*')
      .eq('domain_id', domainId)
      .not('url', 'like', '%crawl-summary%')
      .order('created_at', { ascending: false });

    if (error) throw error;

    if (!contents || contents.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No pages found'
      });
    }

    const index = parseInt(pageIndex);
    if (index < 0 || index >= contents.length) {
      return res.status(404).json({
        success: false,
        message: `Page index ${pageIndex} out of range`
      });
    }

    const page = contents[index];
    res.json({
      success: true,
      data: {
        index: index,
        url: page.url,
        title: page.title,
        content: page.text,
        contentLength: page.text?.length || 0,
        createdAt: page.created_at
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
