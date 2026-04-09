import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createServiceClient();
  const { count, error } = await supabase
    .from('health_data')
    .select('*', { count: 'exact', head: true })
    .gte('recorded_at', new Date(Date.now() - 86400000).toISOString());

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  console.log(`[cron] Daily health check: ${count} records in last 24h`);
  return NextResponse.json({ success: true, recordsLast24h: count });
}
