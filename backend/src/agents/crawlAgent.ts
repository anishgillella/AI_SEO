/**
 * Web Crawl Agent
 * Crawls domain content using Firecrawl (5 pages for testing)
 * Stores FULL PAGE CONTENT for each crawled URL
 */

import { startCrawl, waitForCrawlCompletion, extractInsights } from '../lib/firecrawl';
import { supabase } from '../lib/supabase';

export interface CrawlAgentState {
  domainId: string;
  domain: string;
  jobId?: string;
  pagesFound: number;
  keywords: string[];
  headings: string[];
  insights: any;
  error?: string;
  timestamp: Date;
}

export async function runCrawlAgent(
  domainId: string,
  domain: string
): Promise<CrawlAgentState> {
  console.log(`\n🕷️ Starting Web Crawl Agent for ${domain}`);

  let state: CrawlAgentState = {
    domainId,
    domain,
    pagesFound: 0,
    keywords: [],
    headings: [],
    insights: null,
    timestamp: new Date()
  };

  try {
    // Step 1: Start crawl job
    console.log(`[Step 1] Starting Firecrawl job...`);
    const { jobId } = await startCrawl(domain);
    state.jobId = jobId;

    // Step 2: Wait for crawl to complete
    console.log(`[Step 2] Waiting for crawl to complete (max 5 minutes)...`);
    const crawlResult = await waitForCrawlCompletion(jobId, 300000);

    if (!crawlResult.data || crawlResult.data.length === 0) {
      throw new Error('No pages found in crawl');
    }

    // Step 3: Extract insights
    console.log(`[Step 3] Extracting insights from ${crawlResult.data.length} pages...`);
    const insights = extractInsights(crawlResult.data);
    state.pagesFound = insights.totalPages;
    state.keywords = insights.topKeywords;
    state.headings = insights.headings;
    state.insights = insights;

    // Step 4: Store FULL PAGE CONTENT for each crawled page
    console.log(`[Step 4] Storing full page content (${crawlResult.data.length} pages)...`);
    
    const pageContents = crawlResult.data.map((page, index) => ({
      domain_id: domainId,
      url: page.url,
      title: page.title || `Page ${index + 1} - ${domain}`,
      text: page.markdown || ''
    }));

    if (pageContents.length > 0) {
      const { error: pagesError } = await supabase
        .from('contents')
        .insert(pageContents);

      if (pagesError) throw pagesError;
      console.log(`   ✓ Stored ${pageContents.length} pages with full content`);
    }

    // Step 5: Store crawl summary/metadata
    console.log(`[Step 5] Storing crawl summary metadata...`);
    
    const crawlSummary = {
      totalPages: insights.totalPages,
      topKeywords: insights.topKeywords,
      mainHeadings: insights.headings.slice(0, 10),
      contentLength: insights.contentLength,
      avgPageLength: insights.avgPageLength,
      crawlJob: jobId,
      crawlDate: state.timestamp.toISOString(),
      pages: crawlResult.data.map((page, index) => ({
        index: index + 1,
        url: page.url,
        title: page.title,
        contentLength: page.markdown?.length || 0
      }))
    };

    const { error: summaryError } = await supabase
      .from('contents')
      .insert({
        domain_id: domainId,
        url: `${domain}/crawl-summary`,
        title: `Crawl Summary - ${state.timestamp.toISOString()}`,
        text: JSON.stringify(crawlSummary)
      });

    if (summaryError) throw summaryError;
    console.log(`   ✓ Stored crawl summary`);

    // Step 6: Store metrics
    const metricsToStore = [
      {
        domain_id: domainId,
        metric_type: 'pages_crawled',
        value: insights.totalPages,
        source: 'firecrawl',
        timestamp: state.timestamp.toISOString()
      },
      {
        domain_id: domainId,
        metric_type: 'total_content_length',
        value: insights.contentLength,
        source: 'firecrawl',
        timestamp: state.timestamp.toISOString()
      },
      {
        domain_id: domainId,
        metric_type: 'avg_page_length',
        value: insights.avgPageLength,
        source: 'firecrawl',
        timestamp: state.timestamp.toISOString()
      },
      {
        domain_id: domainId,
        metric_type: 'unique_keywords',
        value: insights.topKeywords.length,
        source: 'firecrawl',
        timestamp: state.timestamp.toISOString()
      }
    ];

    const { error: metricsError } = await supabase
      .from('metrics')
      .insert(metricsToStore);

    if (metricsError) throw metricsError;

    console.log(`\n✅ Web Crawl Complete`);
    console.log(`   Pages Crawled: ${insights.totalPages}`);
    console.log(`   Total Content: ${(insights.contentLength / 1024).toFixed(2)}KB`);
    console.log(`   Avg Page Length: ${insights.avgPageLength} chars`);
    console.log(`   Top Keywords: ${insights.topKeywords.slice(0, 5).join(', ')}`);

    return state;
  } catch (error: any) {
    console.error('❌ Web Crawl Agent failed:', error.message);
    return {
      ...state,
      error: error.message
    };
  }
}

export default {
  runCrawlAgent
};
