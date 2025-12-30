-- ShareRoom Database Schema for Supabase
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Rooms table
CREATE TABLE IF NOT EXISTS rooms (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  code VARCHAR(6) UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '24 hours')
);

-- Messages table with auto-expiration
CREATE TABLE IF NOT EXISTS messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  room_code VARCHAR(6) NOT NULL REFERENCES rooms(code) ON DELETE CASCADE,
  sender_id VARCHAR(20) NOT NULL,
  sender_name VARCHAR(50) DEFAULT 'Anonymous',
  type VARCHAR(20) NOT NULL DEFAULT 'text', -- text, image, video, file
  content TEXT,
  file_url TEXT,
  file_name VARCHAR(255),
  file_size VARCHAR(50),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '2 minutes')
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_messages_room_code ON messages(room_code);
CREATE INDEX IF NOT EXISTS idx_messages_expires_at ON messages(expires_at);
CREATE INDEX IF NOT EXISTS idx_rooms_code ON rooms(code);

-- Enable Row Level Security
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Policies for public access (since no auth)
CREATE POLICY "Allow public read rooms" ON rooms FOR SELECT USING (true);
CREATE POLICY "Allow public insert rooms" ON rooms FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public read messages" ON messages FOR SELECT USING (true);
CREATE POLICY "Allow public insert messages" ON messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete expired messages" ON messages FOR DELETE USING (expires_at < NOW());

-- Enable Realtime for messages table
ALTER PUBLICATION supabase_realtime ADD TABLE messages;

-- Function to clean up expired messages (run periodically)
CREATE OR REPLACE FUNCTION cleanup_expired_messages()
RETURNS void AS $$
BEGIN
  DELETE FROM messages WHERE expires_at < NOW();
  DELETE FROM rooms WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- Create a cron job to run cleanup every minute (requires pg_cron extension)
-- Note: Enable pg_cron in Supabase Dashboard > Database > Extensions
-- SELECT cron.schedule('cleanup-expired', '* * * * *', 'SELECT cleanup_expired_messages()');

-- STORAGE SETUP
-- 1. Create the bucket (Run this in SQL editor)
INSERT INTO storage.buckets (id, name, public) 
VALUES ('shareroom-files', 'shareroom-files', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Storage Policies (Allow public access for this demo)
CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING ( bucket_id = 'shareroom-files' );
CREATE POLICY "Public Upload" ON storage.objects FOR INSERT WITH CHECK ( bucket_id = 'shareroom-files' );

