-- Add invite_code column to households table
-- This migration adds the ability to generate and use invite codes for household membership

-- Add invite_code column to households table
ALTER TABLE households 
ADD COLUMN invite_code TEXT UNIQUE;

-- Create index for faster lookups by invite code
CREATE INDEX idx_households_invite_code ON households(invite_code);

-- Add comment for documentation
COMMENT ON COLUMN households.invite_code IS 'Unique invite code for joining this household. Generated when needed and can be reset.';
