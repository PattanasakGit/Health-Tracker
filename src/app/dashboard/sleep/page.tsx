import { createClient } from '@/lib/supabase/server';
import { SleepCard } from '@/components/health/sleep-card';
import type { SleepSummary } from '@/lib/types/health';
import Link from 'next/link';

export default async function SleepPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('sleep_summary')
    .select('*')
    .limit(30);

  return (
    <main className="container mx-auto p-6">
      <Link href="/dashboard" className="text-sm text-blue-600 hover:underline mb-4 block">← Back</Link>
      <h1 className="text-2xl font-bold mb-6">Sleep History (30 days)</h1>
      {data && data.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(data as SleepSummary[]).map((entry) => (
            <SleepCard key={entry.date} data={entry} />
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground">No sleep data yet.</p>
      )}
    </main>
  );
}
