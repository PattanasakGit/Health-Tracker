import { createClient } from '@supabase/supabase-js';

function getSupabase() {
  return createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function getHeartRate(days = 7) {
  const since = new Date(Date.now() - days * 86400000).toISOString();

  const { data, error } = await getSupabase()
    .from('health_data')
    .select('recorded_at, payload')
    .eq('type', 'heart_rate')
    .gte('recorded_at', since)
    .order('recorded_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data;
}
