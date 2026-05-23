-- CampusTrack demo seed (run after schema.sql in Supabase SQL Editor)
-- Uses fixed UUIDs so the app can match records when syncing

INSERT INTO institutions (id, name, code)
VALUES ('a0000001-0001-4000-8000-000000000001', 'YCCE Nagpur', 'YCCE')
ON CONFLICT (code) DO NOTHING;

INSERT INTO routes (id, name, institution_id, stops) VALUES
(
  'a0000002-0001-4000-8000-000000000001',
  'Route 1: Hingna Road Express',
  'a0000001-0001-4000-8000-000000000001',
  '[
    {"name":"Sardi Stop, Hingna","lat":21.1189,"lng":78.961,"sequence":1},
    {"name":"Lata Mangeshkar Hospital","lat":21.107,"lng":78.973,"sequence":2},
    {"name":"Lokmanya Nagar Metro","lat":21.115,"lng":79.002,"sequence":3},
    {"name":"Subhash Nagar","lat":21.122,"lng":79.03,"sequence":4},
    {"name":"Pratap Nagar Square","lat":21.117,"lng":79.048,"sequence":5},
    {"name":"YCCE College Campus","lat":21.1,"lng":78.9785,"sequence":6}
  ]'::jsonb
),
(
  'a0000002-0001-4000-8000-000000000002',
  'Route 2: Sadar - Dharampeth Route',
  'a0000001-0001-4000-8000-000000000001',
  '[
    {"name":"Kamptee Road (LIC)","lat":21.168,"lng":79.092,"sequence":1},
    {"name":"Sadar Bazar","lat":21.159,"lng":79.082,"sequence":2},
    {"name":"Dharampeth College","lat":21.14,"lng":79.055,"sequence":3},
    {"name":"Trimurti Nagar","lat":21.112,"lng":79.038,"sequence":4},
    {"name":"MIDC T-Point","lat":21.095,"lng":79.008,"sequence":5},
    {"name":"YCCE College Campus","lat":21.1,"lng":78.9785,"sequence":6}
  ]'::jsonb
),
(
  'a0000002-0001-4000-8000-000000000003',
  'Route 3: Wardha Road Corridor',
  'a0000001-0001-4000-8000-000000000001',
  '[
    {"name":"Manish Nagar","lat":21.098,"lng":79.078,"sequence":1},
    {"name":"Chhatrapati Square","lat":21.111,"lng":79.072,"sequence":2},
    {"name":"Narendra Nagar","lat":21.105,"lng":79.076,"sequence":3},
    {"name":"Sonegaon Airport Area","lat":21.092,"lng":79.062,"sequence":4},
    {"name":"YCCE College Campus","lat":21.1,"lng":78.9785,"sequence":5}
  ]'::jsonb
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO buses (id, bus_number, driver_id, route_id, institution_id, current_status, current_occupancy, capacity, latitude, longitude, heading)
VALUES
('a0000003-0001-4000-8000-000000000001', 'MH-31-CQ-1082 (Bus 1)', NULL, 'a0000002-0001-4000-8000-000000000001', 'a0000001-0001-4000-8000-000000000001', 'active', 38, 50, 21.1189, 78.961, 45),
('a0000003-0001-4000-8000-000000000002', 'MH-31-CQ-2544 (Bus 2)', NULL, 'a0000002-0001-4000-8000-000000000002', 'a0000001-0001-4000-8000-000000000001', 'active', 46, 50, 21.159, 79.082, 180),
('a0000003-0001-4000-8000-000000000003', 'MH-31-CQ-0941 (Bus 3)', NULL, 'a0000002-0001-4000-8000-000000000003', 'a0000001-0001-4000-8000-000000000001', 'active', 12, 50, 21.105, 79.076, 270)
ON CONFLICT (bus_number) DO NOTHING;
