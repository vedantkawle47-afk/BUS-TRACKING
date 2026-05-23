-- Run after schema.sql — extra tables for real GPS logs & bus condition reports

CREATE TABLE IF NOT EXISTS bus_gps_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bus_id UUID REFERENCES buses(id) ON DELETE CASCADE,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  heading DOUBLE PRECISION DEFAULT 0,
  speed DOUBLE PRECISION,
  recorded_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE TABLE IF NOT EXISTS bus_condition_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bus_id UUID REFERENCES buses(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL,
  student_name TEXT,
  category VARCHAR(50) NOT NULL,
  description TEXT NOT NULL,
  status VARCHAR(50) DEFAULT 'open' NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_bus_gps_logs_bus ON bus_gps_logs(bus_id);
ALTER TABLE bus_gps_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE bus_condition_reports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_read_gps_logs" ON bus_gps_logs;
CREATE POLICY "anon_read_gps_logs" ON bus_gps_logs FOR SELECT TO anon USING (true);
DROP POLICY IF EXISTS "anon_insert_gps_logs" ON bus_gps_logs;
CREATE POLICY "anon_insert_gps_logs" ON bus_gps_logs FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "anon_all_conditions" ON bus_condition_reports;
CREATE POLICY "anon_all_conditions" ON bus_condition_reports FOR ALL TO anon USING (true) WITH CHECK (true);
