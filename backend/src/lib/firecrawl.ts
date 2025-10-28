/**
 * Firecrawl API Integration (v1)
 * Web crawling with 4 page limit and rate limiting
 */

import axios from 'axios';

const FIRECRAWL_API_KEY = process.env.FIRECRAWL_API_KEY;
const FIRECRAWL_API_URL = 'https://api.firecrawl.dev/v1';

export interface CrawlPage {
  url: string;
  title: string;
  description: string;
  markdown: string;
}

export interface CrawlJob {
  id: string;
  status: 'scraping' | 'completed' | 'failed';
  data?: CrawlPage[];
  total?: number;
  completed?: number;
}

export async function startCrawl(url: string): Promise<{ jobId: string }> {
  try {
    console.log(`   Starting Firecrawl for ${url} (4 pages max)...`);
    
    const response = await axios.post(
      `${FIRECRAWL_API_URL}/crawl`,
      {
        url: url,
        limit: 4  // Reduced to 4 pages
      },
      {
        headers: {
          'Authorization': `Bearer ${FIRECRAWL_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const jobId = response.data.id;
    console.log(`   ✓ Crawl job started: ${jobId}`);
    return { jobId };
  } catch (error: any) {
    console.error(`❌ Error starting Firecrawl:`, error.response?.data || error.message);
    throw error;
  }
}

export async function getCrawlStatus(jobId: string): Promise<CrawlJob> {
  try {
    const response = await axios.get(
      `${FIRECRAWL_API_URL}/crawl/${jobId}`,
      {
        headers: {
          'Authorization': `Bearer ${FIRECRAWL_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const data = response.data.data || [];
    const pages: CrawlPage[] = data.map((item: any) => ({
      url: item.metadata?.sourceURL || '',
      title: item.metadata?.title || '',
      description: item.metadata?.description || '',
      markdown: item.markdown || ''
    }));

    return {
      id: jobId,
      status: response.data.status,
      data: pages,
      total: response.data.total,
      completed: response.data.completed
    };
  } catch (error: any) {
    console.error(`❌ Error getting crawl status:`, error.response?.data || error.message);
    throw error;
  }
}

export async function waitForCrawlCompletion(jobId: string, maxWaitMs: number = 300000): Promise<CrawlJob> {
  const startTime = Date.now();
  const pollInterval = 8000; // Increased to 8 seconds to avoid rate limits
  
  console.log(`   Waiting for crawl to complete...`);

  while (Date.now() - startTime < maxWaitMs) {
    try {
      const status = await getCrawlStatus(jobId);

      if (status.status === 'completed') {
        console.log(`   ✓ Crawl completed: ${status.data?.length || 0} pages`);
        return status;
      }

      if (status.status === 'failed') {
        throw new Error('Crawl failed');
      }

      console.log(`   ⏳ Still crawling (${status.completed}/${status.total})...`);
      await new Promise(resolve => setTimeout(resolve, pollInterval));
    } catch (error) {
      throw error;
    }
  }

  throw new Error(`Crawl timeout`);
}

export function extractInsights(pages: CrawlPage[]): {
  totalPages: number;
  topKeywords: string[];
  headings: string[];
  contentLength: number;
  avgPageLength: number;
} {
  const allText = pages.map(p => p.markdown).join('\n');
  
  const headingRegex = /^#+\s(.+)$/gm;
  const headings: string[] = [];
  let match;
  while ((match = headingRegex.exec(allText)) !== null) {
    headings.push(match[1]);
  }

  const words = allText.toLowerCase().match(/\b\w{4,}\b/g) || [];
  const wordFreq: Record<string, number> = {};
  words.forEach(word => {
    wordFreq[word] = (wordFreq[word] || 0) + 1;
  });

  const topKeywords = Object.entries(wordFreq)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 20)
    .map(([word]) => word);

  return {
    totalPages: pages.length,
    topKeywords,
    headings: [...new Set(headings)].slice(0, 50),
    contentLength: allText.length,
    avgPageLength: Math.round(allText.length / pages.length)
  };
}

export default {
  startCrawl,
  getCrawlStatus,
  waitForCrawlCompletion,
  extractInsights
};
