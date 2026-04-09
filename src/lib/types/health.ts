export type HealthDataType = 'heart_rate' | 'sleep' | 'stress' | 'steps' | 'spo2';

export interface HealthDataRow {
  id: string;
  recorded_at: string;
  type: HealthDataType;
  payload: Record<string, unknown>;
  created_at: string;
}

export interface SleepPayload {
  score: number;
  startTime: string;
  endTime: string;
  deepMin: number;
  totalMin: number;
  remMin?: number;
  lightMin?: number;
}

export interface HeartRatePayload {
  bpm: number;
  resting?: number;
  max?: number;
  min?: number;
}

export interface StressPayload {
  level: number;
  category?: string;
}

export interface StepsPayload {
  count: number;
  distance?: number;
  calories?: number;
}

export interface Spo2Payload {
  percentage: number;
}

export interface SleepSummary {
  date: string;
  score: string | null;
  start_time: string | null;
  end_time: string | null;
  deep_min: string | null;
  total_min: string | null;
}
