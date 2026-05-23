# CampusTrack 🚌 - Smart College Bus Safety Hub

CampusTrack is a high-fidelity college bus tracking and safety management system built for Indian engineering colleges. It solves major transportation problems for students, parents, administration, and drivers.

This project was built for the **Design Thinking Innovation Lab (DTIL)** presentation, featuring a fully functional real-time simulator, custom maps, QR boarding code simulators, parent journey logs, and admin analytical scorecards.

---

## 🚀 Key Features

1. **Live GPS Bus Mapping**: Full interactive Leaflet maps with custom directional SVG bus markers color-coded by passenger occupancy (Green <70%, Yellow 70-90%, Red >90%).
2. **Student QR Boarding Check-in**: Simulated QR scanner that checks in students, logs boarding time, awards reward points, and instantly notifies parents.
3. **Safety SOS Panic Button**: Pulsing emergency button for students that notifies administrators and parents with live location coordinates and timestamps.
4. **Parent Journey Timeline**: A real-time timeline for parents showing exactly when their child boarded, arrived at college, or when the bus is delayed.
5. **Admin Console & Recharts Analytics**: High-performance control dashboard demonstrating passenger distributions, delays, driver scorecards, weather alerts, and exam schedules.
6. **Smart Exam Mode**: Admin configuration that shifts bus schedules 30 minutes earlier and alerts all students/drivers the night before.

---

## 🛠️ Technology Stack

- **Frontend**: React 18 + TypeScript (strict mode) + Vite
- **Styling**: Tailwind CSS v4 (using the `@tailwindcss/vite` compiler)
- **Maps**: Leaflet + React-Leaflet + OpenStreetMap
- **Charts**: Recharts (fully responsive canvas charts)
- **Visuals & Icons**: Lucide React + Canvas Confetti (boarding celebration)
- **Backend / Database (Ready-to-Connect)**: Supabase PostgreSQL & Realtime (SQL Schema included in `schema.sql`)

---

## 💻 Local Setup & Running

Follow these steps to run the application locally:

### 1. Install Dependencies
Ensure you have Node.js installed, then run:
```bash
npm install --legacy-peer-deps
```

### 2. Run Development Server
Start the local server using Vite:
```bash
npm run dev
```
Open your browser and navigate to the address shown in the terminal (usually `http://localhost:5173`).

---

## 🔌 Connecting to Supabase (Production)

This app is **Vite + React** (not Next.js). Use `VITE_` env vars and `src/lib/supabase.ts`.

1. In **Supabase Dashboard → SQL Editor**, run in order:
   - `schema.sql` — tables and base RLS
   - `supabase/demo-policies.sql` — allows anon read/write for the demo frontend
   - `supabase/seed.sql` — sample routes and buses for YCCE Nagpur
2. Copy `.env.example` to `.env.local` (already gitignored) and set:
   ```env
   VITE_SUPABASE_URL=https://vmwaxpeaswgzasczfkyd.supabase.co
   VITE_SUPABASE_ANON_KEY=your_publishable_or_anon_key
   ```
3. Run `npm install` then `npm run dev`. The top bar shows **Supabase Connected** when fleet data loads from the database; otherwise it uses local mock data.
4. **QR check-in**: Select bus + stop, click **Start Camera Scan**, or scan the generated demo QR. Payload format: `campustrack://checkin?busId=...&stop=...`
