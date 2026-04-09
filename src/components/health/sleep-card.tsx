import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { SleepSummary } from '@/lib/types/health';

interface SleepCardProps {
  data: SleepSummary;
}

export function SleepCard({ data }: SleepCardProps) {
  const totalHours = data.total_min
    ? (parseInt(data.total_min) / 60).toFixed(1)
    : '—';
  const deepHours = data.deep_min
    ? (parseInt(data.deep_min) / 60).toFixed(1)
    : '—';

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Sleep — {data.date}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-4xl font-bold">{data.score ?? '—'}</p>
        <p className="text-xs text-muted-foreground mt-1">Sleep Score</p>
        <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
          <div>
            <p className="font-medium">{totalHours}h</p>
            <p className="text-xs text-muted-foreground">Total</p>
          </div>
          <div>
            <p className="font-medium">{deepHours}h</p>
            <p className="text-xs text-muted-foreground">Deep</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
