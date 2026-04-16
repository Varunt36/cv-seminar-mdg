-- Attendance table for Samanvay seminar
-- Run this in the Supabase SQL Editor (hp-registration project)

CREATE TABLE IF NOT EXISTS attendance (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  course TEXT,
  is_present BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Allow public read/write (no auth)
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read" ON attendance
  FOR SELECT USING (true);

CREATE POLICY "Allow public insert" ON attendance
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public update" ON attendance
  FOR UPDATE USING (true);

CREATE POLICY "Allow public delete" ON attendance
  FOR DELETE USING (true);
