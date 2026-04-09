import { createClient } from '@/lib/supabase/server';
import { SleepCard } from '@/components/health/sleep-card';
import type { SleepSummary } from '@/lib/types/health';
import Link from 'next/link';

export default async function DashboardPage() {
  const supabase = await createClient();

  const { data: sleepData } = await supabase
    .from('sleep_summary')
    .select('*')
    .limit(7);

  const { data: latestHR } = await supabase
    .from('health_data')
    .select('payload, recorded_at')
    .eq('type', 'heart_rate')
    .order('recorded_at', { ascending: false })
    .limit(1)
    .single();

  return (
    <main className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-2">Health Dashboard</h1>
      <p className="text-muted-foreground mb-6">Amazfit Bip 6 · Realtime sync</p>
      <nav className="flex gap-4 mb-8 text-sm">
        <Link href="/dashboard/sleep" className="text-blue-600 hover:underline">Sleep</Link>
        <Link href="/dashboard/heart-rate" className="text-blue-600 hover:underline">Heart Rate</Link>
        <Link href="/dashboard/stress" className="text-blue-600 hover:underline">Stress</Link>
      </nav>

      {latestHR && (
        <div className="mb-6 p-4 rounded-lg border bg-card">
          <p className="text-sm text-muted-foreground">Latest Heart Rate</p>
          <p className="text-4xl font-bold">
            {(latestHR.payload as { bpm: number }).bpm} <span className="text-lg font-normal text-muted-foreground">bpm</span>
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {new Date(latestHR.recorded_at).toLocaleString()}
          </p>
        </div>
      )}

      <h2 className="text-xl font-semibold mb-4">Recent Sleep</h2>
      {sleepData && sleepData.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(sleepData as SleepSummary[]).map((s) => (
            <SleepCard key={s.date} data={s} />
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground">No sleep data yet. Sync from your Amazfit Bip 6.</p>
      )}
    </main>
  );
}
