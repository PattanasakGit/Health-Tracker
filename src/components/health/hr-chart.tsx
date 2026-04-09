'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { HealthDataRow, HeartRatePayload } from '@/lib/types/health';

interface HrChartProps {
  data: HealthDataRow[] | null;
}

export function HrChart({ data }: HrChartProps) {
  const chartData = (data ?? []).map((row) => ({
    time: new Date(row.recorded_at).toLocaleDateString(),
    bpm: (row.payload as unknown as HeartRatePayload).bpm,
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="time" />
        <YAxis domain={['auto', 'auto']} unit=" bpm" />
        <Tooltip />
        <Line type="monotone" dataKey="bpm" stroke="#ef4444" dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
