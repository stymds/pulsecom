-- Enable realtime for notifications table
-- This allows Supabase Realtime to broadcast changes to subscribed clients
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
