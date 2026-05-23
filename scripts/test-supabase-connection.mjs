import { createClient } from '@supabase/supabase-js';
import { loadServerEnv } from './load-server-env.mjs';

const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = loadServerEnv();

const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data: buses, error } = await admin.from('buses').select('id, bus_number').limit(5);

if (error) {
  console.error('Connection failed:', error.message);
  console.error('Run schema.sql + demo-policies.sql + seed.sql in Supabase SQL Editor first.');
  process.exit(1);
}

console.log('Supabase connected (service role). Buses:', buses?.length ?? 0);
if (buses?.length) console.table(buses);
else console.log('No buses yet — run supabase/seed.sql in SQL Editor.');
