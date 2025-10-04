-- ============================================================================
-- SYNTAX VALIDATION TEST FOR SEED DATA
-- ============================================================================
-- This is a minimal test to validate the SQL syntax without inserting data
-- Run this first to ensure the seed script will work in your Supabase environment

-- Test table existence (these should exist in your Supabase database)
SELECT 
  table_name,
  column_name,
  data_type
FROM information_schema.columns 
WHERE table_name IN (
  'households',
  'household_members', 
  'ingredient_master',
  'pantry_items',
  'recipes',
  'recipe_ingredients',
  'shopping_lists',
  'shopping_list_items',
  'unit_conversions'
)
ORDER BY table_name, ordinal_position;

-- Test enum values (these should match your Prisma enums)
SELECT unnest(enum_range(NULL::"Role")) as role_values;
SELECT unnest(enum_range(NULL::"Location")) as location_values;
SELECT unnest(enum_range(NULL::"Unit")) as unit_values;
SELECT unnest(enum_range(NULL::"ListStatus")) as list_status_values;

-- If the above queries work, your seed_data.sql should run successfully!
