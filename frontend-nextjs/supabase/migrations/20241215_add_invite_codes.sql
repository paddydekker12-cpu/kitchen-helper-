-- =============================================================================
-- Add invite codes to households table
-- =============================================================================
-- This migration adds invite_code column to households for easy sharing

-- Add invite_code column to households table
ALTER TABLE households 
ADD COLUMN IF NOT EXISTS invite_code TEXT UNIQUE;

-- Create index for faster lookups
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_households_invite_code 
ON households(invite_code) 
WHERE invite_code IS NOT NULL;

-- Create function to generate invite codes
CREATE OR REPLACE FUNCTION generate_invite_code()
RETURNS TEXT AS $$
DECLARE
  code TEXT;
  exists BOOLEAN;
BEGIN
  LOOP
    -- Generate a 6-character alphanumeric code
    code := upper(substring(md5(random()::text) from 1 for 6));
    
    -- Check if code already exists
    SELECT EXISTS(SELECT 1 FROM households WHERE invite_code = code) INTO exists;
    
    -- If code doesn't exist, we can use it
    IF NOT exists THEN
      EXIT;
    END IF;
  END LOOP;
  
  RETURN code;
END;
$$ LANGUAGE plpgsql;

-- Create function to create or reset invite code for a household
CREATE OR REPLACE FUNCTION create_household_invite_code(household_id UUID)
RETURNS TEXT AS $$
DECLARE
  new_code TEXT;
BEGIN
  -- Generate a new invite code
  new_code := generate_invite_code();
  
  -- Update the household with the new invite code
  UPDATE households 
  SET invite_code = new_code, updated_at = now()
  WHERE id = household_id;
  
  RETURN new_code;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions to authenticated users
GRANT EXECUTE ON FUNCTION generate_invite_code() TO authenticated;
GRANT EXECUTE ON FUNCTION create_household_invite_code(UUID) TO authenticated;

-- Add RLS policy for invite code access
CREATE POLICY "Users can view invite codes for their households" ON households
  FOR SELECT USING (
    is_service_role() OR
    id IN (SELECT get_user_household_ids(auth.uid()))
  );

-- Update the existing update policy to allow invite code updates
DROP POLICY IF EXISTS "Household owners can update their households" ON households;
CREATE POLICY "Household owners can update their households" ON households
  FOR UPDATE USING (
    is_service_role() OR
    is_household_owner(auth.uid(), id)
  );
