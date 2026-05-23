# CampusTrack — Real Data, GPS, QR & Authentication

## Where is data stored?

| Data | Demo (no Supabase) | Production (Supabase) |
|------|-------------------|------------------------|
| Bus live GPS | `buses` in React state (simulated movement) | **`buses.latitude`, `buses.longitude`** in PostgreSQL |
| GPS history | — | **`bus_gps_logs`** table (after `schema-extensions.sql`) |
| QR attendance | **`localStorage`** key `campustrack_check_ins` | **`check_ins`** table |
| Bus condition reports | **`localStorage`** `campustrack_bus_conditions` | **`bus_condition_reports`** table |
| Notifications, SOS | React memory | **`notifications`**, **`sos_alerts`** tables |
| Routes & stops | `src/mockData.ts` | **`routes.stops`** JSON column |

Open browser DevTools → Application → Local Storage to see demo attendance when Supabase is empty.

---

## QR codes — what gets generated?

### 1. Personal student QR (ID card)
- **Format:** `campustrack://student?studentId=...&roll=...&name=...`
- **Where:** Student dashboard → **My QR ID** tab
- **Use:** Print on ID card. Conductor/admin scans with **Admin → Scan Student QR**.

### 2. Bus door QR
- **Format:** `campustrack://bus?busId=bus-1`
- **Where:** Admin → **Bus QR Codes** (stick inside bus)
- **Use:** Student opens app → **Scan Bus QR** with camera → picks stop → attendance saved.

### 3. Combined sticker (optional)
- **Format:** `campustrack://checkin?busId=bus-1&stop=Wakad+Bridge`
- Pre-encoded bus + stop for a specific boarding point.

---

## Upload real bus GPS

1. Run Supabase SQL: `schema.sql`, `demo-policies.sql`, `seed.sql`, **`schema-extensions.sql`**
2. In app: **Admin → Real GPS Upload**
3. Select bus, enter latitude/longitude (from Google Maps or your GPS device), click **Push to Supabase**
4. Map updates via Realtime on `buses` table

**From a GPS hardware device (production):**  
POST to Supabase REST API or use an Edge Function:

```http
PATCH /rest/v1/buses?id=eq.<bus-uuid>
{ "latitude": 18.5912, "longitude": 73.7389, "last_updated": "2026-05-22T08:00:00Z" }
```

Insert history row into `bus_gps_logs` for analytics.

---

## Switch from dummy data to real data

### You need:
1. Supabase project URL + anon key in `.env.local`
2. SQL scripts run in Supabase SQL Editor
3. (Recommended) **Supabase Auth** users matching student/parent/admin emails

### Steps:
1. Copy `.env.example` → `.env.local`:
   ```env
   VITE_SUPABASE_URL=https://vmwaxpeaswgzasczfkyd.supabase.co
   VITE_SUPABASE_ANON_KEY=your_anon_or_publishable_key
   ```
2. Run all SQL files in `supabase/` folder
3. Restart `npm run dev` — navbar shows **Supabase Connected**
4. Use **Admin → Real GPS Upload** for live coordinates
5. QR check-ins sync to `check_ins` (needs RLS policies + optional auth users for FK)

### Still using demo login?
Demo accounts in `src/lib/auth.ts` work without Supabase Auth. For production, enable Supabase Auth (below).

---

## Authentication for dashboards

| Current | Production |
|---------|------------|
| Demo email/password in `auth.ts` | **Supabase Auth** (`signInWithPassword`) |
| Session in `localStorage` | Supabase session + JWT |
| Role from mock user record | `users` table linked to `auth.users` |

### Enable Supabase Auth:
1. Dashboard → Authentication → Users → Add users with same emails as demo
2. In SQL, insert into `public.users` with `id` = auth user UUID
3. Replace `loginWithCredentials` in `auth.ts` with:
   ```ts
   await supabase.auth.signInWithPassword({ email, password })
   ```
4. Row Level Security then uses `auth.uid()` for check-ins

---

## Pune routes

After update, routes include **Hinjewadi, Wakad, Kothrud, Pimpri, Hadapsar** around Pune.  
College base: **MIT Academy area (Alandi Road corridor)**.  
Edit coordinates in `src/mockData.ts` or Supabase `routes` table.
