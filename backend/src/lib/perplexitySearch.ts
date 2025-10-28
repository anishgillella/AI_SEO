/**
 * Perplexity Search API Integration
 * Returns ranked web search results for visibility analysis
 */

import Perplexity from '@perplexity-ai/perplexity_ai';

const PERPLEXITY_API_KEY = process.env.PERPLEXITY_API_KEY;

export interface SearchResult {
  title: string;
  url: string;
  snippet: string;
}

export interface SearchResponse {
  results: SearchResult[];
  total_results: number;
  query: string;
}

let perplexityClient: any = null;

/**
 * Initialize Perplexity client
 */
function getPerplexityClient() {
  if (!perplexityClient) {
    perplexityClient = new Perplexity({
      apiKey: PERPLEXITY_API_KEY
    });
  }
  return perplexityClient;
}

/**
 * Search using Perplexity's Search API
 */
export async function searchPerplexity(query: string, maxResults: number = 5): Promise<SearchResponse> {
  try {
    console.log(`   Querying Perplexity Search: "${query}"`);
    const client = getPerplexityClient();

    const search = await client.search.create({
      query: query,
      maxResults: maxResults,
      maxTokensPerPage: 1024
    });

    const results: SearchResult[] = (search.results || []).map((result: any) => ({
      title: result.title || '',
      url: result.url || '',
      snippet: result.snippet || ''
    }));

    console.log(`   ✓ Found ${results.length} results for "${query}"`);

    return {
      results,
      total_results: results.length,
      query
    };
  } catch (error: any) {
    console.error(`❌ Error searching Perplexity:`, error.message);
    throw error;
  }
}

/**
 * Check if domain appears in search results
 */
export function checkDomainInResults(domain: string, results: SearchResult[]): {
  found: boolean;
  position: number;
  count: number;
  context: string;
} {
  const domainName = domain
    .replace('https://', '')
    .replace('http://', '')
    .replace('www.', '')
    .split('.')[0];

  const domainNameLower = domainName.toLowerCase();
  let position = 0;
  let count = 0;
  let context = '';

  for (let i = 0; i < results.length; i++) {
    const result = results[i];
    const titleLower = result.title.toLowerCase();
    const urlLower = result.url.toLowerCase();
    const snippetLower = result.snippet.toLowerCase();

    if (
      titleLower.includes(domainNameLower) ||
      urlLower.includes(domainNameLower) ||
      snippetLower.includes(domainNameLower)
    ) {
      if (position === 0) {
        position = i + 1; // 1-indexed position
        context = result.title;
      }
      count++;
    }
  }

  return {
    found: position > 0,
    position,
    count,
    context
  };
}

export default {
  searchPerplexity,
  checkDomainInResults
};
