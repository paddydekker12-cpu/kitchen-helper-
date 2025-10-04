-- =============================================================================
-- NOTIFICATIONS SYSTEM
-- =============================================================================

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('expiry_alert', 'shopping_reminder', 'recipe_suggestion', 'system')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  payload JSONB DEFAULT '{}',
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_household_id ON notifications(household_id);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(type);
CREATE INDEX IF NOT EXISTS idx_notifications_read_at ON notifications(read_at);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_notifications_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_notifications_updated_at
  BEFORE UPDATE ON notifications
  FOR EACH ROW
  EXECUTE FUNCTION update_notifications_updated_at();

-- =============================================================================
-- EXPIRY ALERTS VIEW
-- =============================================================================

-- Create view for items expiring soon (within 3 days)
CREATE OR REPLACE VIEW pantry_items_expiring_soon AS
SELECT 
  pi.id,
  pi.household_id,
  pi.product_id,
  pi.custom_name,
  pi.quantity,
  pi.unit,
  pi.location,
  pi.expiry_date,
  pi.notes,
  pi.created_at,
  pi.updated_at,
  p.name as product_name,
  p.category as product_category,
  h.name as household_name,
  -- Calculate days until expiry
  CASE 
    WHEN pi.expiry_date IS NOT NULL THEN 
      EXTRACT(DAYS FROM (pi.expiry_date::date - CURRENT_DATE))
    ELSE NULL
  END as days_until_expiry,
  -- Determine alert level
  CASE 
    WHEN pi.expiry_date IS NULL THEN 'no_date'
    WHEN pi.expiry_date::date = CURRENT_DATE THEN 'expires_today'
    WHEN pi.expiry_date::date = CURRENT_DATE + INTERVAL '1 day' THEN 'expires_tomorrow'
    WHEN pi.expiry_date::date <= CURRENT_DATE + INTERVAL '3 days' THEN 'expires_soon'
    ELSE 'not_expiring'
  END as alert_level
FROM pantry_items pi
LEFT JOIN products p ON pi.product_id = p.id
LEFT JOIN households h ON pi.household_id = h.id
WHERE pi.expiry_date IS NOT NULL 
  AND pi.expiry_date::date <= CURRENT_DATE + INTERVAL '3 days'
  AND pi.expiry_date::date >= CURRENT_DATE; -- Don't include already expired items

-- Create index on expiry_date for better performance
CREATE INDEX IF NOT EXISTS idx_pantry_items_expiry_date ON pantry_items(expiry_date);

-- =============================================================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================================================

-- Enable RLS on notifications table
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see their own notifications
CREATE POLICY "Users can view their own notifications" ON notifications
  FOR SELECT USING (auth.uid() = user_id);

-- Policy: Users can update their own notifications (mark as read)
CREATE POLICY "Users can update their own notifications" ON notifications
  FOR UPDATE USING (auth.uid() = user_id);

-- Policy: System can insert notifications for users
CREATE POLICY "System can insert notifications" ON notifications
  FOR INSERT WITH CHECK (true); -- This will be restricted by the service role

-- Policy: Users can delete their own notifications
CREATE POLICY "Users can delete their own notifications" ON notifications
  FOR DELETE USING (auth.uid() = user_id);

-- =============================================================================
-- HELPER FUNCTIONS
-- =============================================================================

-- Function to get users who should receive expiry alerts for a household
CREATE OR REPLACE FUNCTION get_household_members_for_alerts(household_uuid UUID)
RETURNS TABLE(user_id UUID, email TEXT, name TEXT) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    hm.user_id,
    au.email,
    COALESCE(au.raw_user_meta_data->>'full_name', au.email) as name
  FROM household_members hm
  JOIN auth.users au ON hm.user_id = au.id
  WHERE hm.household_id = household_uuid
    AND au.email_confirmed_at IS NOT NULL; -- Only confirmed users
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to create expiry alert notifications
CREATE OR REPLACE FUNCTION create_expiry_alert_notifications()
RETURNS INTEGER AS $$
DECLARE
  alert_count INTEGER := 0;
  expiring_item RECORD;
  household_member RECORD;
BEGIN
  -- Loop through all items expiring soon
  FOR expiring_item IN 
    SELECT DISTINCT household_id, COUNT(*) as item_count
    FROM pantry_items_expiring_soon
    GROUP BY household_id
  LOOP
    -- Get all members of this household
    FOR household_member IN 
      SELECT * FROM get_household_members_for_alerts(expiring_item.household_id)
    LOOP
      -- Create notification for this user
      INSERT INTO notifications (
        user_id,
        household_id,
        type,
        title,
        message,
        payload
      ) VALUES (
        household_member.user_id,
        expiring_item.household_id,
        'expiry_alert',
        'Items Expiring Soon',
        CASE 
          WHEN expiring_item.item_count = 1 THEN 'You have 1 item expiring soon in your pantry.'
          ELSE 'You have ' || expiring_item.item_count || ' items expiring soon in your pantry.'
        END,
        jsonb_build_object(
          'item_count', expiring_item.item_count,
          'household_id', expiring_item.household_id,
          'alert_level', 'expires_soon'
        )
      );
      
      alert_count := alert_count + 1;
    END LOOP;
  END LOOP;
  
  RETURN alert_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================================================
-- SAMPLE DATA (for testing)
-- =============================================================================

-- Insert some sample notifications for testing (optional)
-- INSERT INTO notifications (user_id, household_id, type, title, message, payload)
-- SELECT 
--   hm.user_id,
--   hm.household_id,
--   'system',
--   'Welcome to Kitchen Helper!',
--   'Your pantry is ready to use. Start by adding some items!',
--   '{"welcome": true}'::jsonb
-- FROM household_members hm
-- LIMIT 5;
