import { createClient } from '@supabase/supabase-js';

function getSupabase() {
  return createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function getWeeklySummary() {
  const since = new Date(Date.now() - 7 * 86400000).toISOString();

  const { data, error } = await getSupabase()
    .from('health_data')
    .select('type, recorded_at, payload')
    .gte('recorded_at', since)
    .order('recorded_at', { ascending: false });

  if (error) throw new Error(error.message);

  const grouped = (data ?? []).reduce(
    (acc, row) => {
      if (!acc[row.type]) acc[row.type] = [];
      acc[row.type].push({ recorded_at: row.recorded_at, payload: row.payload });
      return acc;
    },
    {} as Record<string, { recorded_at: string; payload: unknown }[]>
  );

  return grouped;
}
