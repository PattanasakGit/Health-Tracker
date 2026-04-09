import { createClient } from '@/lib/supabase/server';
import { StressChart } from '@/components/health/stress-chart';
import type { HealthDataRow } from '@/lib/types/health';
import Link from 'next/link';

export default async function StressPage() {
  const supabase = await createClient();
  const sevenDaysAgo = new Date(Date.now() - 7 * 86400000).toISOString();

  const { data } = await supabase
    .from('health_data')
    .select('id, recorded_at, type, payload, created_at')
    .eq('type', 'stress')
    .gte('recorded_at', sevenDaysAgo)
    .order('recorded_at', { ascending: true });

  return (
    <main className="container mx-auto p-6">
      <Link href="/dashboard" className="text-sm text-blue-600 hover:underline mb-4 block">← Back</Link>
      <h1 className="text-2xl font-bold mb-6">Stress (7 days)</h1>
      <StressChart data={data as HealthDataRow[]} />
    </main>
  );
}
