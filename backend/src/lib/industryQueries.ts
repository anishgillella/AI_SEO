/**
 * Industry-specific queries for realistic visibility testing
 * These are questions users actually ask in each domain's industry
 */

export const INDUSTRY_QUERIES: Record<string, string[]> = {
  // AI/LLM Industry
  'openai.com': [
    'What are the best AI companies?',
    'Who created ChatGPT?',
    'Best large language models 2025?',
    'How does ChatGPT work?',
    'Most advanced AI chatbot?',
    'Top AI companies leading innovation?',
    'GPT models comparison?',
    'Best AI tools for developers?'
  ],

  // Design Tools
  'figma.com': [
    'Best design collaboration tools?',
    'Figma vs Adobe XD comparison?',
    'Top UI/UX design software 2025?',
    'Remote team design tools?',
    'Prototyping tools for designers?',
    'Cloud-based design platforms?',
    'Best free design tools?',
    'Design software for teams?'
  ],

  // General fallback for unknown domains
  'default': [
    'What is this company?',
    'Best tools in this category?',
    'Compare this with competitors?',
    'Reviews and recommendations?',
    'How does this compare?',
    'Top solutions in this space?'
  ]
};

/**
 * Detect domain's industry from URL
 */
export function detectIndustry(url: string): string {
  const domain = url.toLowerCase().replace('https://', '').replace('www.', '').split('.')[0];
  
  // Check if we have specific queries for this domain
  if (INDUSTRY_QUERIES[url] || INDUSTRY_QUERIES[domain]) {
    return domain;
  }
  
  // Try to infer industry from domain name patterns
  const patterns: Record<string, string> = {
    'ai': 'AI/ML',
    'chat': 'AI/ML',
    'gpt': 'AI/ML',
    'design': 'Design',
    'figma': 'Design',
    'adobe': 'Design',
    'dev': 'Development',
    'code': 'Development',
    'crm': 'Business',
    'sales': 'Business',
  };

  for (const [pattern, industry] of Object.entries(patterns)) {
    if (domain.includes(pattern)) {
      return industry;
    }
  }

  return 'default';
}

/**
 * Get queries for a domain
 */
export function getQueriesForDomain(url: string): string[] {
  const domain = url.toLowerCase().replace('https://', '').replace('www.', '').split('.')[0];
  
  // Try exact URL match first
  if (INDUSTRY_QUERIES[url]) {
    return INDUSTRY_QUERIES[url];
  }
  
  // Try domain name match
  if (INDUSTRY_QUERIES[domain]) {
    return INDUSTRY_QUERIES[domain];
  }
  
  // Fallback to default queries
  return INDUSTRY_QUERIES['default'];
}

export default {
  INDUSTRY_QUERIES,
  detectIndustry,
  getQueriesForDomain
};

