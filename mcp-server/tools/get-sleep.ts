import { createClient } from '@supabase/supabase-js';

function getSupabase() {
  return createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function getSleepData(days = 7) {
  const since = new Date(Date.now() - days * 86400000)
    .toISOString()
    .substring(0, 10);

  const { data, error } = await getSupabase()
    .from('sleep_summary')
    .select('*')
    .gte('date', since)
    .order('date', { ascending: false });

  if (error) throw new Error(error.message);
  return data;
}
