import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';
import type { HealthDataType } from '@/lib/types/health';

const VALID_TYPES: HealthDataType[] = ['heart_rate', 'sleep', 'stress', 'steps', 'spo2'];

export async function POST(request: NextRequest) {
  const secret = request.headers.get('x-api-secret');
  if (secret !== process.env.API_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  if (
    typeof body !== 'object' ||
    body === null ||
    !('type' in body) ||
    !('recorded_at' in body) ||
    !('payload' in body)
  ) {
    return NextResponse.json(
      { error: 'Missing required fields: type, recorded_at, payload' },
      { status: 400 }
    );
  }

  const { type, recorded_at, payload } = body as Record<string, unknown>;

  if (!VALID_TYPES.includes(type as HealthDataType)) {
    return NextResponse.json(
      { error: `Invalid type. Must be one of: ${VALID_TYPES.join(', ')}` },
      { status: 400 }
    );
  }

  const supabase = createServiceClient();
  const { error } = await supabase
    .from('health_data')
    .insert({ type, recorded_at, payload });

  if (error) {
    console.error('Supabase insert error:', error);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }

  return NextResponse.json({ success: true }, { status: 201 });
}
