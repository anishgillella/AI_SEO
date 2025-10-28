import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

async function check() {
  const { data, error } = await supabase
    .from('contents')
    .select('*')
    .eq('domain_id', '749da3d5-edfb-4850-abfe-62b2eb9b1be4')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error:', error);
  } else {
    console.log(`\n✅ Found ${data?.length} records:\n`);
    data?.forEach((r: any, i: number) => {
      const preview = r.text?.substring(0, 80).replace(/\n/g, ' ') || 'N/A';
      console.log(`${i + 1}. ${r.title}`);
      console.log(`   URL: ${r.url}`);
      console.log(`   Content: ${preview}...`);
    });
  }
}

check();
