-- CampusTrack Database Schema
-- For Supabase (PostgreSQL)

-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Create Roles Enum
CREATE TYPE user_role AS ENUM ('student', 'parent', 'admin', 'driver');
CREATE TYPE bus_status AS ENUM ('active', 'idle', 'maintenance');
CREATE TYPE trip_status AS ENUM ('scheduled', 'ongoing', 'completed', 'cancelled');
CREATE TYPE rating_value AS ENUM ('smooth', 'aggressive', 'dangerous');
CREATE TYPE incident_type AS ENUM ('harsh_brake', 'sudden_stop', 'overspeeding', 'phone_usage');

-- 2. Institutions Table
CREATE TABLE institutions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 3. Users Table (extends Supabase auth.users)
CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    role user_role NOT NULL DEFAULT 'student',
    institution_id UUID REFERENCES institutions(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 4. Routes Table
CREATE TABLE routes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    institution_id UUID REFERENCES institutions(id) ON DELETE CASCADE,
    stops JSONB NOT NULL, -- Array of objects: [{ "name": "Stop A", "lat": 18.5204, "lng": 73.8567, "sequence": 1 }]
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 5. Buses Table
CREATE TABLE buses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bus_number VARCHAR(50) UNIQUE NOT NULL,
    driver_id UUID REFERENCES users(id) ON DELETE SET NULL,
    route_id UUID REFERENCES routes(id) ON DELETE SET NULL,
    institution_id UUID REFERENCES institutions(id) ON DELETE CASCADE,
    current_status bus_status NOT NULL DEFAULT 'idle',
    current_occupancy INTEGER DEFAULT 0 NOT NULL,
    capacity INTEGER DEFAULT 50 NOT NULL,
    latitude DOUBLE PRECISION DEFAULT 18.5204 NOT NULL,
    longitude DOUBLE PRECISION DEFAULT 73.8567 NOT NULL,
    heading DOUBLE PRECISION DEFAULT 0.0 NOT NULL,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 6. Students Table
CREATE TABLE students (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    roll_number VARCHAR(100) UNIQUE,
    parent_id UUID, -- Will reference parents(user_id) but circular, handle via foreign key later or leave loose
    current_stop VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 7. Parents Table
CREATE TABLE parents (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Alter students to add FK to parents
ALTER TABLE students ADD CONSTRAINT fk_student_parent FOREIGN KEY (parent_id) REFERENCES parents(user_id) ON DELETE SET NULL;

-- 8. Trips Table
CREATE TABLE trips (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bus_id UUID REFERENCES buses(id) ON DELETE CASCADE,
    route_id UUID REFERENCES routes(id) ON DELETE SET NULL,
    date DATE DEFAULT CURRENT_DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME,
    status trip_status NOT NULL DEFAULT 'scheduled',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 9. Check-ins Table
CREATE TABLE check_ins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES students(user_id) ON DELETE CASCADE,
    trip_id UUID REFERENCES trips(id) ON DELETE SET NULL,
    bus_id UUID REFERENCES buses(id) ON DELETE CASCADE,
    stop_name VARCHAR(255) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 10. Ratings Table
CREATE TABLE ratings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES students(user_id) ON DELETE SET NULL,
    driver_id UUID REFERENCES users(id) ON DELETE CASCADE,
    trip_id UUID REFERENCES trips(id) ON DELETE SET NULL,
    rating rating_value NOT NULL,
    comment TEXT,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 11. SOS Alerts Table
CREATE TABLE sos_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES users(id) ON DELETE CASCADE,
    bus_id UUID REFERENCES buses(id) ON DELETE CASCADE,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    status VARCHAR(50) DEFAULT 'active' NOT NULL, -- active, resolved
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 12. Notifications Table
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL, -- check_in, sos, delay, weather, exam
    read BOOLEAN DEFAULT FALSE NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 13. Incidents Table
CREATE TABLE incidents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bus_id UUID REFERENCES buses(id) ON DELETE CASCADE,
    type incident_type NOT NULL,
    speed DOUBLE PRECISION NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    video_clip_url TEXT,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Indexes for performance
CREATE INDEX idx_buses_institution ON buses(institution_id);
CREATE INDEX idx_users_institution ON users(institution_id);
CREATE INDEX idx_check_ins_student ON check_ins(student_id);
CREATE INDEX idx_check_ins_trip ON check_ins(trip_id);
CREATE INDEX idx_ratings_driver ON ratings(driver_id);
CREATE INDEX idx_sos_alerts_status ON sos_alerts(status);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, read);

-- Row Level Security (RLS) Configuration Example
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE buses ENABLE ROW LEVEL SECURITY;
ALTER TABLE routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE check_ins ENABLE ROW LEVEL SECURITY;
ALTER TABLE ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE sos_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Simple policies (Admins can do everything, users read public, etc.)
CREATE POLICY "Allow public read for buses" ON buses FOR SELECT USING (true);
CREATE POLICY "Allow authenticated read for routes" ON routes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Allow users to read their own profile" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Allow users to read their own notifications" ON notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Allow students to insert check-ins" ON check_ins FOR INSERT WITH CHECK (auth.uid() = student_id);
CREATE POLICY "Allow students to insert ratings" ON ratings FOR INSERT WITH CHECK (auth.uid() = student_id);
CREATE POLICY "Allow anyone to insert SOS alerts" ON sos_alerts FOR INSERT WITH CHECK (true);
