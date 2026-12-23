-- The first version of ShareRoom kept plain-text messages here and only hid them after 5 minutes.
-- This deletes them for good. The old `shareroom-files` storage bucket has to be deleted in the dashboard:
-- Supabase does not allow deleting stored files from SQL.
drop table if exists public.messages cascade;
drop table if exists public.rooms cascade;
