-- Development/demo RLS policies (run after schema.sql in Supabase SQL Editor)
-- Allows the Vite frontend (anon key) to read fleet data and sync without Supabase Auth

DROP POLICY IF EXISTS "anon_read_routes" ON routes;
CREATE POLICY "anon_read_routes" ON routes FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "anon_all_buses_select" ON buses;
CREATE POLICY "anon_all_buses_select" ON buses FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "anon_all_buses_update" ON buses;
CREATE POLICY "anon_all_buses_update" ON buses FOR UPDATE TO anon USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_insert_check_ins" ON check_ins;
CREATE POLICY "anon_insert_check_ins" ON check_ins FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "anon_read_check_ins" ON check_ins;
CREATE POLICY "anon_read_check_ins" ON check_ins FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "anon_insert_sos" ON sos_alerts;
CREATE POLICY "anon_insert_sos" ON sos_alerts FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_sos" ON sos_alerts;
CREATE POLICY "anon_update_sos" ON sos_alerts FOR UPDATE TO anon USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_read_sos" ON sos_alerts;
CREATE POLICY "anon_read_sos" ON sos_alerts FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "anon_insert_ratings" ON ratings;
CREATE POLICY "anon_insert_ratings" ON ratings FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "anon_insert_notifications" ON notifications;
CREATE POLICY "anon_insert_notifications" ON notifications FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "anon_read_notifications" ON notifications;
CREATE POLICY "anon_read_notifications" ON notifications FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "anon_insert_incidents" ON incidents;
CREATE POLICY "anon_insert_incidents" ON incidents FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "anon_read_incidents" ON incidents;
CREATE POLICY "anon_read_incidents" ON incidents FOR SELECT TO anon USING (true);
