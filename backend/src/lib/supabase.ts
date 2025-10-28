import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing Supabase credentials in environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Type definitions for Phase 1
export interface Domain {
  id: string;
  name: string;
  url: string;
  created_at: string;
  crawl_status?: string;
  page_count?: number;
}
