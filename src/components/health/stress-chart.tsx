'use client';

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { HealthDataRow, StressPayload } from '@/lib/types/health';

interface StressChartProps {
  data: HealthDataRow[] | null;
}

export function StressChart({ data }: StressChartProps) {
  const chartData = (data ?? []).map((row) => ({
    time: new Date(row.recorded_at).toLocaleDateString(),
    level: (row.payload as unknown as StressPayload).level,
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="time" />
        <YAxis domain={[0, 100]} />
        <Tooltip />
        <Area
          type="monotone"
          dataKey="level"
          stroke="#f59e0b"
          fill="#fef3c7"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
