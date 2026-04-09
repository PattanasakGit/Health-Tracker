CREATE TABLE health_data (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  recorded_at TIMESTAMPTZ NOT NULL,
  type        TEXT NOT NULL CHECK (type IN ('heart_rate','sleep','stress','steps','spo2')),
  payload     JSONB NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_health_data_type_recorded ON health_data (type, recorded_at DESC);
CREATE INDEX idx_health_data_recorded ON health_data (recorded_at DESC);

CREATE VIEW sleep_summary AS
SELECT
  DATE(recorded_at)         AS date,
  payload->>'score'         AS score,
  payload->>'startTime'     AS start_time,
  payload->>'endTime'       AS end_time,
  payload->>'deepMin'       AS deep_min,
  payload->>'totalMin'      AS total_min
FROM health_data
WHERE type = 'sleep'
ORDER BY date DESC;
