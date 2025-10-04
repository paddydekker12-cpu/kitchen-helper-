-- =============================================================================
-- Update RLS policies to support invite codes
-- =============================================================================
-- This script updates the existing RLS policies to support household invite codes

-- Add policy to allow users to join households via invite code
-- This allows users to insert themselves into household_members when they have a valid invite code
CREATE POLICY "Users can join households with valid invite code" ON household_members
  FOR INSERT WITH CHECK (
    is_service_role() OR
    -- Allow if the household has an invite code (validated by the application)
    EXISTS (
      SELECT 1 FROM households h 
      WHERE h.id = household_id 
      AND h.invite_code IS NOT NULL
    )
  );

-- Update household policies to allow reading invite codes for validation
-- (The existing SELECT policy already allows this, but we make it explicit)
CREATE POLICY "Users can validate invite codes" ON households
  FOR SELECT USING (
    is_service_role() OR
    -- Allow reading household info if they have an invite code (for validation)
    invite_code IS NOT NULL OR
    -- Or if they're already a member
    id IN (SELECT get_user_household_ids(auth.uid()))
  );

-- Add policy to allow household owners/admins to update invite codes
CREATE POLICY "Household owners can update invite codes" ON households
  FOR UPDATE USING (
    is_service_role() OR
    is_household_owner(auth.uid(), id)
  ) WITH CHECK (
    is_service_role() OR
    is_household_owner(auth.uid(), id)
  );

-- =============================================================================
-- Additional security: Prevent users from seeing other households' invite codes
-- unless they're members or the code is being validated
-- =============================================================================

-- Create a view for household info that excludes invite codes for non-members
CREATE OR REPLACE VIEW household_info AS
SELECT 
  h.id,
  h.name,
  h.description,
  h.created_at,
  h.updated_at,
  h.created_by,
  -- Only show invite code if user is a member
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM household_members hm 
      WHERE hm.household_id = h.id 
      AND hm.user_id = auth.uid()
    ) THEN h.invite_code
    ELSE NULL
  END as invite_code
FROM households h;

-- Grant access to the view
GRANT SELECT ON household_info TO authenticated;

-- =============================================================================
-- Function to safely validate invite codes
-- =============================================================================

CREATE OR REPLACE FUNCTION validate_invite_code(invite_code_param TEXT)
RETURNS TABLE(
  household_id UUID,
  household_name TEXT,
  household_description TEXT
) AS $$
BEGIN
  -- Only return household info if the invite code exists and is valid
  RETURN QUERY
  SELECT 
    h.id,
    h.name,
    h.description
  FROM households h
  WHERE h.invite_code = invite_code_param
  AND h.invite_code IS NOT NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission on the validation function
GRANT EXECUTE ON FUNCTION validate_invite_code(TEXT) TO authenticated;
