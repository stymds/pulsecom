-- Migration: Activity Logs Visibility Update
-- Purpose: Implement role-based visibility for activity logs
--
-- Visibility Rules:
--   Owner: sees all logs
--   Admin: sees self + staff logs
--   Staff: sees only self logs
--   Viewer: no access (enforced at frontend)

DROP POLICY IF EXISTS "Activity logs viewable" ON activity_logs;

CREATE POLICY "Activity logs viewable"
  ON activity_logs FOR SELECT
  TO authenticated
  USING (
    get_user_role() = 'owner'
    OR user_id = auth.uid()
    OR (
        get_user_role() = 'admin'
        AND EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = activity_logs.user_id
            AND profiles.role = 'staff'
        )
    )
  );
