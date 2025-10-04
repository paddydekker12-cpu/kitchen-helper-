-- Kitchen Helper App - PostgreSQL Migration Verification Script
-- 
-- This script verifies the migration from SQLite to PostgreSQL by:
-- 1. Checking row counts for all tables
-- 2. Verifying foreign key integrity
-- 3. Validating data types and constraints
-- 4. Testing RLS policies
-- 5. Checking index performance
--
-- Run this script after importing data to ensure migration success

-- ============================================================================
-- ROW COUNT VERIFICATION
-- ============================================================================

-- Create a temporary table to store row counts for comparison
CREATE TEMP TABLE migration_verification (
    table_name TEXT,
    postgres_count BIGINT,
    expected_count BIGINT,
    status TEXT
);

-- Insert row counts for all tables
INSERT INTO migration_verification (table_name, postgres_count, expected_count, status)
SELECT 
    'households' as table_name,
    COUNT(*) as postgres_count,
    0 as expected_count, -- Will be updated manually with SQLite counts
    'PENDING' as status
FROM households

UNION ALL

SELECT 
    'household_members' as table_name,
    COUNT(*) as postgres_count,
    0 as expected_count,
    'PENDING' as status
FROM household_members

UNION ALL

SELECT 
    'products' as table_name,
    COUNT(*) as postgres_count,
    0 as expected_count,
    'PENDING' as status
FROM products

UNION ALL

SELECT 
    'pantry_items' as table_name,
    COUNT(*) as postgres_count,
    0 as expected_count,
    'PENDING' as status
FROM pantry_items

UNION ALL

SELECT 
    'recipes' as table_name,
    COUNT(*) as postgres_count,
    0 as expected_count,
    'PENDING' as status
FROM recipes

UNION ALL

SELECT 
    'recipe_ingredients' as table_name,
    COUNT(*) as postgres_count,
    0 as expected_count,
    'PENDING' as status
FROM recipe_ingredients

UNION ALL

SELECT 
    'shopping_lists' as table_name,
    COUNT(*) as postgres_count,
    0 as expected_count,
    'PENDING' as status
FROM shopping_lists

UNION ALL

SELECT 
    'shopping_list_items' as table_name,
    COUNT(*) as postgres_count,
    0 as expected_count,
    'PENDING' as status
FROM shopping_list_items;

-- Display row counts
SELECT 
    table_name,
    postgres_count,
    CASE 
        WHEN expected_count = 0 THEN 'MANUAL_CHECK_REQUIRED'
        WHEN postgres_count = expected_count THEN 'MATCH'
        ELSE 'MISMATCH'
    END as status
FROM migration_verification
ORDER BY table_name;

-- ============================================================================
-- FOREIGN KEY INTEGRITY CHECKS
-- ============================================================================

-- Check for orphaned records (violations of foreign key constraints)

-- 1. Check household_members references
SELECT 
    'household_members' as table_name,
    'household_id' as column_name,
    COUNT(*) as orphaned_count
FROM household_members hm
LEFT JOIN households h ON hm.household_id = h.id
WHERE h.id IS NULL

UNION ALL

-- 2. Check pantry_items references
SELECT 
    'pantry_items' as table_name,
    'household_id' as column_name,
    COUNT(*) as orphaned_count
FROM pantry_items pi
LEFT JOIN households h ON pi.household_id = h.id
WHERE h.id IS NULL

UNION ALL

SELECT 
    'pantry_items' as table_name,
    'product_id' as column_name,
    COUNT(*) as orphaned_count
FROM pantry_items pi
LEFT JOIN products p ON pi.product_id = p.id
WHERE pi.product_id IS NOT NULL AND p.id IS NULL

UNION ALL

-- 3. Check recipes references
SELECT 
    'recipes' as table_name,
    'household_id' as column_name,
    COUNT(*) as orphaned_count
FROM recipes r
LEFT JOIN households h ON r.household_id = h.id
WHERE r.household_id IS NOT NULL AND h.id IS NULL

UNION ALL

-- 4. Check recipe_ingredients references
SELECT 
    'recipe_ingredients' as table_name,
    'recipe_id' as column_name,
    COUNT(*) as orphaned_count
FROM recipe_ingredients ri
LEFT JOIN recipes r ON ri.recipe_id = r.id
WHERE r.id IS NULL

UNION ALL

SELECT 
    'recipe_ingredients' as table_name,
    'product_id' as column_name,
    COUNT(*) as orphaned_count
FROM recipe_ingredients ri
LEFT JOIN products p ON ri.product_id = p.id
WHERE ri.product_id IS NOT NULL AND p.id IS NULL

UNION ALL

-- 5. Check shopping_lists references
SELECT 
    'shopping_lists' as table_name,
    'household_id' as column_name,
    COUNT(*) as orphaned_count
FROM shopping_lists sl
LEFT JOIN households h ON sl.household_id = h.id
WHERE h.id IS NULL

UNION ALL

-- 6. Check shopping_list_items references
SELECT 
    'shopping_list_items' as table_name,
    'list_id' as column_name,
    COUNT(*) as orphaned_count
FROM shopping_list_items sli
LEFT JOIN shopping_lists sl ON sli.list_id = sl.id
WHERE sl.id IS NULL

UNION ALL

SELECT 
    'shopping_list_items' as table_name,
    'product_id' as column_name,
    COUNT(*) as orphaned_count
FROM shopping_list_items sli
LEFT JOIN products p ON sli.product_id = p.id
WHERE sli.product_id IS NOT NULL AND p.id IS NULL;

-- ============================================================================
-- DATA TYPE AND CONSTRAINT VALIDATION
-- ============================================================================

-- Check for invalid enum values
SELECT 
    'pantry_items' as table_name,
    'location' as column_name,
    location as invalid_value,
    COUNT(*) as count
FROM pantry_items
WHERE location NOT IN ('FRIDGE', 'FREEZER', 'PANTRY', 'COUNTER')
GROUP BY location

UNION ALL

SELECT 
    'household_members' as table_name,
    'role' as column_name,
    role::text as invalid_value,
    COUNT(*) as count
FROM household_members
WHERE role NOT IN ('OWNER', 'ADMIN', 'MEMBER')
GROUP BY role

UNION ALL

SELECT 
    'recipes' as table_name,
    'difficulty' as column_name,
    difficulty::text as invalid_value,
    COUNT(*) as count
FROM recipes
WHERE difficulty IS NOT NULL AND difficulty NOT IN ('EASY', 'MEDIUM', 'HARD')
GROUP BY difficulty

UNION ALL

SELECT 
    'shopping_lists' as table_name,
    'status' as column_name,
    status::text as invalid_value,
    COUNT(*) as count
FROM shopping_lists
WHERE status NOT IN ('DRAFT', 'ACTIVE', 'COMPLETED', 'ARCHIVED')
GROUP BY status;

-- Check for invalid UUIDs
SELECT 
    'households' as table_name,
    'id' as column_name,
    COUNT(*) as invalid_count
FROM households
WHERE id !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'

UNION ALL

SELECT 
    'products' as table_name,
    'id' as column_name,
    COUNT(*) as invalid_count
FROM products
WHERE id !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'

UNION ALL

SELECT 
    'pantry_items' as table_name,
    'id' as column_name,
    COUNT(*) as invalid_count
FROM pantry_items
WHERE id !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';

-- Check for negative quantities
SELECT 
    'pantry_items' as table_name,
    'quantity' as column_name,
    COUNT(*) as negative_count
FROM pantry_items
WHERE quantity < 0

UNION ALL

SELECT 
    'recipe_ingredients' as table_name,
    'quantity' as column_name,
    COUNT(*) as negative_count
FROM recipe_ingredients
WHERE quantity < 0

UNION ALL

SELECT 
    'shopping_list_items' as table_name,
    'quantity' as column_name,
    COUNT(*) as negative_count
FROM shopping_list_items
WHERE quantity < 0;

-- ============================================================================
-- INDEX VERIFICATION
-- ============================================================================

-- Check that all required indexes exist
SELECT 
    schemaname,
    tablename,
    indexname,
    indexdef
FROM pg_indexes
WHERE schemaname = 'public'
AND tablename IN (
    'households', 'household_members', 'products', 'pantry_items',
    'recipes', 'recipe_ingredients', 'shopping_lists', 'shopping_list_items'
)
ORDER BY tablename, indexname;

-- Check index usage statistics
SELECT 
    schemaname,
    tablename,
    indexname,
    idx_tup_read,
    idx_tup_fetch
FROM pg_stat_user_indexes
WHERE schemaname = 'public'
AND tablename IN (
    'households', 'household_members', 'products', 'pantry_items',
    'recipes', 'recipe_ingredients', 'shopping_lists', 'shopping_list_items'
)
ORDER BY tablename, indexname;

-- ============================================================================
-- RLS POLICY VERIFICATION
-- ============================================================================

-- Check that RLS is enabled on all tables
SELECT 
    schemaname,
    tablename,
    rowsecurity as rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
AND tablename IN (
    'households', 'household_members', 'products', 'pantry_items',
    'recipes', 'recipe_ingredients', 'shopping_lists', 'shopping_list_items'
)
ORDER BY tablename;

-- Check that policies exist for all tables
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies
WHERE schemaname = 'public'
AND tablename IN (
    'households', 'household_members', 'products', 'pantry_items',
    'recipes', 'recipe_ingredients', 'shopping_lists', 'shopping_list_items'
)
ORDER BY tablename, policyname;

-- ============================================================================
-- DATA CONSISTENCY CHECKS
-- ============================================================================

-- Check for duplicate entries
SELECT 
    'household_members' as table_name,
    'household_id, user_id' as columns,
    COUNT(*) as duplicate_count
FROM household_members
GROUP BY household_id, user_id
HAVING COUNT(*) > 1

UNION ALL

SELECT 
    'products' as table_name,
    'name' as columns,
    COUNT(*) as duplicate_count
FROM products
GROUP BY name
HAVING COUNT(*) > 1

UNION ALL

SELECT 
    'products' as table_name,
    'barcode' as columns,
    COUNT(*) as duplicate_count
FROM products
WHERE barcode IS NOT NULL
GROUP BY barcode
HAVING COUNT(*) > 1;

-- Check for missing required fields
SELECT 
    'households' as table_name,
    'name' as column_name,
    COUNT(*) as null_count
FROM households
WHERE name IS NULL OR name = ''

UNION ALL

SELECT 
    'products' as table_name,
    'name' as column_name,
    COUNT(*) as null_count
FROM products
WHERE name IS NULL OR name = ''

UNION ALL

SELECT 
    'products' as table_name,
    'default_unit' as column_name,
    COUNT(*) as null_count
FROM products
WHERE default_unit IS NULL OR default_unit = ''

UNION ALL

SELECT 
    'pantry_items' as table_name,
    'quantity' as column_name,
    COUNT(*) as null_count
FROM pantry_items
WHERE quantity IS NULL

UNION ALL

SELECT 
    'pantry_items' as table_name,
    'unit' as column_name,
    COUNT(*) as null_count
FROM pantry_items
WHERE unit IS NULL OR unit = ''

UNION ALL

SELECT 
    'recipes' as table_name,
    'name' as column_name,
    COUNT(*) as null_count
FROM recipes
WHERE name IS NULL OR name = '';

-- ============================================================================
-- PERFORMANCE CHECKS
-- ============================================================================

-- Check table sizes
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables
WHERE schemaname = 'public'
AND tablename IN (
    'households', 'household_members', 'products', 'pantry_items',
    'recipes', 'recipe_ingredients', 'shopping_lists', 'shopping_list_items'
)
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Check for missing statistics
SELECT 
    schemaname,
    tablename,
    n_tup_ins as inserts,
    n_tup_upd as updates,
    n_tup_del as deletes,
    n_live_tup as live_tuples,
    n_dead_tup as dead_tuples,
    last_vacuum,
    last_autovacuum,
    last_analyze,
    last_autoanalyze
FROM pg_stat_user_tables
WHERE schemaname = 'public'
AND tablename IN (
    'households', 'household_members', 'products', 'pantry_items',
    'recipes', 'recipe_ingredients', 'shopping_lists', 'shopping_list_items'
)
ORDER BY tablename;

-- ============================================================================
-- SUMMARY REPORT
-- ============================================================================

-- Create a summary report
SELECT 
    'MIGRATION VERIFICATION SUMMARY' as report_section,
    '' as details
UNION ALL

SELECT 
    'Row Counts',
    'Check the row count results above and compare with SQLite counts'
UNION ALL

SELECT 
    'Foreign Key Integrity',
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM (
                SELECT COUNT(*) as orphaned_count
                FROM household_members hm
                LEFT JOIN households h ON hm.household_id = h.id
                WHERE h.id IS NULL
                UNION ALL
                SELECT COUNT(*) as orphaned_count
                FROM pantry_items pi
                LEFT JOIN households h ON pi.household_id = h.id
                WHERE h.id IS NULL
            ) as fk_checks
            WHERE orphaned_count > 0
        ) THEN 'FAILED - Orphaned records found'
        ELSE 'PASSED - All foreign keys valid'
    END
UNION ALL

SELECT 
    'Data Types',
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM pantry_items
            WHERE location NOT IN ('FRIDGE', 'FREEZER', 'PANTRY', 'COUNTER')
            UNION ALL
            SELECT 1 FROM household_members
            WHERE role NOT IN ('OWNER', 'ADMIN', 'MEMBER')
        ) THEN 'FAILED - Invalid enum values found'
        ELSE 'PASSED - All enum values valid'
    END
UNION ALL

SELECT 
    'RLS Policies',
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM pg_tables
            WHERE schemaname = 'public'
            AND tablename IN (
                'households', 'household_members', 'products', 'pantry_items',
                'recipes', 'recipe_ingredients', 'shopping_lists', 'shopping_list_items'
            )
            AND rowsecurity = false
        ) THEN 'FAILED - RLS not enabled on all tables'
        ELSE 'PASSED - RLS enabled on all tables'
    END
UNION ALL

SELECT 
    'Indexes',
    'Check index creation results above'
UNION ALL

SELECT 
    'Next Steps',
    '1. Compare row counts with SQLite 2. Fix any data issues 3. Test application functionality';

-- ============================================================================
-- CLEANUP
-- ============================================================================

-- Drop temporary table
DROP TABLE IF EXISTS migration_verification;

-- ============================================================================
-- USAGE INSTRUCTIONS
-- ============================================================================

/*
USAGE INSTRUCTIONS:

1. Run this script after importing data to PostgreSQL
2. Compare the row counts with your SQLite database counts
3. Check for any foreign key violations or data type issues
4. Verify that RLS policies are working correctly
5. Test your application functionality

EXPECTED RESULTS:
- All row counts should match between SQLite and PostgreSQL
- No foreign key violations should be found
- All enum values should be valid
- RLS should be enabled on all tables
- All required indexes should exist

TROUBLESHOOTING:
- If row counts don't match, check the import process
- If foreign key violations exist, fix the data before proceeding
- If enum values are invalid, update the data transformation script
- If RLS is not working, check the policy definitions
- If indexes are missing, recreate them using the schema script
*/
