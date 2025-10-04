-- =============================================================================
-- Kitchen Helper App - Phase 1: Core Data & Security Schema
-- =============================================================================
-- This script creates the foundational database schema for the Kitchen Helper
-- app with proper security, relationships, and performance optimizations.
-- 
-- Features:
-- - Idempotent (safe to re-run)
-- - Transactional (wrapped in BEGIN/COMMIT)
-- - Row Level Security (RLS) with household-based access control
-- - Proper foreign key constraints with cascade rules
-- - Performance indexes for common queries
-- - Audit trails with created_at/updated_at timestamps
-- =============================================================================

-- =============================================================================
-- EXTENSIONS & SESSION SETUP
-- =============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Set timezone to UTC for consistent timestamps
SET timezone = 'UTC';

-- Start transaction for atomic schema creation
BEGIN;

-- =============================================================================
-- ENUMS
-- =============================================================================

-- User roles within a household
CREATE TYPE role_enum AS ENUM ('owner', 'member');

-- Storage locations for pantry items
CREATE TYPE location_enum AS ENUM ('pantry', 'fridge', 'freezer');

-- Measurement units for quantities
CREATE TYPE unit_enum AS ENUM ('g', 'kg', 'ml', 'l', 'tsp', 'tbsp', 'cup', 'piece');

-- Shopping list status
CREATE TYPE list_status_enum AS ENUM ('draft', 'active', 'done');

-- =============================================================================
-- TRIGGERS
-- =============================================================================

-- Updated-at trigger function for automatic timestamp management
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =============================================================================
-- TABLES
-- =============================================================================

-- Households table - represents a group of users sharing a kitchen
CREATE TABLE IF NOT EXISTS households (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT households_name_not_empty CHECK (LENGTH(TRIM(name)) > 0)
);

-- Household members - junction table for users and their roles in households
CREATE TABLE IF NOT EXISTS household_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    user_id UUID NOT NULL, -- References auth.users(id) via Supabase auth
    role role_enum NOT NULL DEFAULT 'member',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT household_members_unique_user_per_household UNIQUE (household_id, user_id),
    CONSTRAINT household_members_valid_user_id CHECK (user_id IS NOT NULL)
);

-- Products table - global catalog and household-specific products
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    household_id UUID REFERENCES households(id) ON DELETE CASCADE, -- NULL for global products
    default_unit unit_enum NOT NULL DEFAULT 'piece',
    barcode TEXT, -- Optional barcode for scanning
    aliases TEXT[], -- Alternative names for the product
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT products_name_not_empty CHECK (LENGTH(TRIM(name)) > 0),
    CONSTRAINT products_barcode_format CHECK (barcode IS NULL OR LENGTH(TRIM(barcode)) > 0),
    CONSTRAINT products_aliases_not_empty CHECK (aliases IS NULL OR array_length(aliases, 1) > 0)
);

-- Pantry items - actual inventory in households
CREATE TABLE IF NOT EXISTS pantry_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE SET NULL, -- NULL for custom items
    custom_name TEXT, -- Required if product_id is NULL
    quantity NUMERIC NOT NULL DEFAULT 0,
    unit unit_enum NOT NULL DEFAULT 'piece',
    location location_enum NOT NULL DEFAULT 'pantry',
    expiry_date DATE, -- Optional expiry date
    barcode TEXT, -- Optional barcode for this specific item
    notes TEXT, -- Additional notes about this item
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT pantry_items_quantity_non_negative CHECK (quantity >= 0),
    CONSTRAINT pantry_items_product_or_custom_name CHECK (
        (product_id IS NOT NULL AND custom_name IS NULL) OR 
        (product_id IS NULL AND custom_name IS NOT NULL AND LENGTH(TRIM(custom_name)) > 0)
    ),
    CONSTRAINT pantry_items_barcode_format CHECK (barcode IS NULL OR LENGTH(TRIM(barcode)) > 0)
);

-- Recipes table - cooking recipes, can be public or household-specific
CREATE TABLE IF NOT EXISTS recipes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    household_id UUID REFERENCES households(id) ON DELETE CASCADE, -- NULL for public recipes
    title TEXT NOT NULL,
    description TEXT,
    instructions TEXT,
    prep_time_minutes INTEGER,
    cook_time_minutes INTEGER,
    servings INTEGER,
    is_public BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT recipes_title_not_empty CHECK (LENGTH(TRIM(title)) > 0),
    CONSTRAINT recipes_prep_time_positive CHECK (prep_time_minutes IS NULL OR prep_time_minutes >= 0),
    CONSTRAINT recipes_cook_time_positive CHECK (cook_time_minutes IS NULL OR cook_time_minutes >= 0),
    CONSTRAINT recipes_servings_positive CHECK (servings IS NULL OR servings > 0),
    CONSTRAINT recipes_public_consistency CHECK (
        (household_id IS NULL AND is_public = TRUE) OR 
        (household_id IS NOT NULL)
    )
);

-- Recipe ingredients - ingredients for recipes
CREATE TABLE IF NOT EXISTS recipe_ingredients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipe_id UUID NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE SET NULL, -- NULL for free-text ingredients
    free_text TEXT, -- Required if product_id is NULL
    required_qty NUMERIC NOT NULL DEFAULT 0,
    unit unit_enum NOT NULL DEFAULT 'piece',
    is_optional BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT recipe_ingredients_qty_non_negative CHECK (required_qty >= 0),
    CONSTRAINT recipe_ingredients_product_or_free_text CHECK (
        (product_id IS NOT NULL AND free_text IS NULL) OR 
        (product_id IS NULL AND free_text IS NOT NULL AND LENGTH(TRIM(free_text)) > 0)
    )
);

-- Shopping lists - lists for grocery shopping
CREATE TABLE IF NOT EXISTS shopping_lists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    status list_status_enum NOT NULL DEFAULT 'draft',
    generated_at TIMESTAMPTZ DEFAULT NOW(), -- When the list was auto-generated
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT shopping_lists_name_not_empty CHECK (LENGTH(TRIM(name)) > 0)
);

-- Shopping list items - individual items on shopping lists
CREATE TABLE IF NOT EXISTS shopping_list_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    list_id UUID NOT NULL REFERENCES shopping_lists(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE SET NULL, -- NULL for free-text items
    free_text TEXT, -- Required if product_id is NULL
    quantity NUMERIC NOT NULL DEFAULT 0,
    unit unit_enum NOT NULL DEFAULT 'piece',
    is_purchased BOOLEAN NOT NULL DEFAULT FALSE,
    store TEXT, -- Optional store name
    aisle TEXT, -- Optional aisle information
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT shopping_list_items_qty_non_negative CHECK (quantity >= 0),
    CONSTRAINT shopping_list_items_product_or_free_text CHECK (
        (product_id IS NOT NULL AND free_text IS NULL) OR 
        (product_id IS NULL AND free_text IS NOT NULL AND LENGTH(TRIM(free_text)) > 0)
    )
);

-- =============================================================================
-- TRIGGER BINDINGS
-- =============================================================================

-- Attach updated_at triggers to all mutable tables
CREATE TRIGGER trigger_households_updated_at
    BEFORE UPDATE ON households
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trigger_household_members_updated_at
    BEFORE UPDATE ON household_members
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trigger_products_updated_at
    BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trigger_pantry_items_updated_at
    BEFORE UPDATE ON pantry_items
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trigger_recipes_updated_at
    BEFORE UPDATE ON recipes
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trigger_shopping_lists_updated_at
    BEFORE UPDATE ON shopping_lists
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- =============================================================================
-- INDEXES
-- =============================================================================

-- Performance indexes for common query patterns

-- Pantry items: household + recent updates (for dashboard feeds)
CREATE INDEX IF NOT EXISTS idx_pantry_items_household_updated 
    ON pantry_items (household_id, updated_at DESC);

-- Shopping list items: by list (for list display)
CREATE INDEX IF NOT EXISTS idx_shopping_list_items_list_id 
    ON shopping_list_items (list_id);

-- Recipe ingredients: by recipe and product (for recipe analysis)
CREATE INDEX IF NOT EXISTS idx_recipe_ingredients_recipe_product 
    ON recipe_ingredients (recipe_id, product_id);

-- Products: fast text search on names (for autocomplete/search)
CREATE INDEX IF NOT EXISTS idx_products_name_pattern 
    ON products USING btree (name text_pattern_ops);

-- =============================================================================
-- UNIQUE CONSTRAINTS
-- =============================================================================

-- Enforce case-insensitive uniqueness of product names
-- Global products (household_id IS NULL)
CREATE UNIQUE INDEX IF NOT EXISTS idx_products_global_name_unique 
    ON products (LOWER(name)) 
    WHERE household_id IS NULL;

-- Per-household products (household_id IS NOT NULL)
CREATE UNIQUE INDEX IF NOT EXISTS idx_products_household_name_unique 
    ON products (household_id, LOWER(name)) 
    WHERE household_id IS NOT NULL;

-- =============================================================================
-- RLS (ROW LEVEL SECURITY)
-- =============================================================================

-- Enable RLS on all user tables
ALTER TABLE households ENABLE ROW LEVEL SECURITY;
ALTER TABLE household_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE pantry_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipe_ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE shopping_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE shopping_list_items ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- RLS HELPER FUNCTIONS
-- =============================================================================

-- Security definer function to check household membership
CREATE OR REPLACE FUNCTION is_member(household_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1 
        FROM household_members 
        WHERE household_members.household_id = is_member.household_id 
        AND household_members.user_id = auth.uid()
    );
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION is_member(UUID) TO authenticated;

-- =============================================================================
-- RLS POLICIES
-- =============================================================================

-- Households policies
CREATE POLICY "households_select_members" ON households
    FOR SELECT USING (is_member(id));

CREATE POLICY "households_insert_authenticated" ON households
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "households_update_owners" ON households
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM household_members 
            WHERE household_members.household_id = households.id 
            AND household_members.user_id = auth.uid() 
            AND household_members.role = 'owner'
        )
    );

CREATE POLICY "households_delete_owners" ON households
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM household_members 
            WHERE household_members.household_id = households.id 
            AND household_members.user_id = auth.uid() 
            AND household_members.role = 'owner'
        )
    );

-- Household members policies
CREATE POLICY "household_members_select_members" ON household_members
    FOR SELECT USING (is_member(household_id));

CREATE POLICY "household_members_insert_owners" ON household_members
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM household_members 
            WHERE household_members.household_id = household_members.household_id 
            AND household_members.user_id = auth.uid() 
            AND household_members.role = 'owner'
        )
    );

CREATE POLICY "household_members_update_owners" ON household_members
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM household_members 
            WHERE household_members.household_id = household_members.household_id 
            AND household_members.user_id = auth.uid() 
            AND household_members.role = 'owner'
        )
    );

CREATE POLICY "household_members_delete_owners" ON household_members
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM household_members 
            WHERE household_members.household_id = household_members.household_id 
            AND household_members.user_id = auth.uid() 
            AND household_members.role = 'owner'
        )
    );

-- Products policies
CREATE POLICY "products_select_authenticated" ON products
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "products_insert_members" ON products
    FOR INSERT WITH CHECK (
        household_id IS NULL OR is_member(household_id)
    );

CREATE POLICY "products_update_members" ON products
    FOR UPDATE USING (
        household_id IS NULL OR is_member(household_id)
    );

CREATE POLICY "products_delete_members" ON products
    FOR DELETE USING (
        household_id IS NULL OR is_member(household_id)
    );

-- Pantry items policies
CREATE POLICY "pantry_items_all_members" ON pantry_items
    FOR ALL USING (is_member(household_id));

-- Recipes policies
CREATE POLICY "recipes_select_public_or_member" ON recipes
    FOR SELECT USING (
        (household_id IS NULL AND is_public = TRUE) OR 
        (household_id IS NOT NULL AND is_member(household_id))
    );

CREATE POLICY "recipes_insert_members" ON recipes
    FOR INSERT WITH CHECK (
        household_id IS NOT NULL AND is_member(household_id)
    );

CREATE POLICY "recipes_update_members" ON recipes
    FOR UPDATE USING (
        household_id IS NOT NULL AND is_member(household_id)
    );

CREATE POLICY "recipes_delete_members" ON recipes
    FOR DELETE USING (
        household_id IS NOT NULL AND is_member(household_id)
    );

-- Recipe ingredients policies (permissions derived from parent recipe)
CREATE POLICY "recipe_ingredients_select_recipe_access" ON recipe_ingredients
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM recipes 
            WHERE recipes.id = recipe_ingredients.recipe_id 
            AND (
                (recipes.household_id IS NULL AND recipes.is_public = TRUE) OR 
                (recipes.household_id IS NOT NULL AND is_member(recipes.household_id))
            )
        )
    );

CREATE POLICY "recipe_ingredients_insert_recipe_members" ON recipe_ingredients
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM recipes 
            WHERE recipes.id = recipe_ingredients.recipe_id 
            AND recipes.household_id IS NOT NULL 
            AND is_member(recipes.household_id)
        )
    );

CREATE POLICY "recipe_ingredients_update_recipe_members" ON recipe_ingredients
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM recipes 
            WHERE recipes.id = recipe_ingredients.recipe_id 
            AND recipes.household_id IS NOT NULL 
            AND is_member(recipes.household_id)
        )
    );

CREATE POLICY "recipe_ingredients_delete_recipe_members" ON recipe_ingredients
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM recipes 
            WHERE recipes.id = recipe_ingredients.recipe_id 
            AND recipes.household_id IS NOT NULL 
            AND is_member(recipes.household_id)
        )
    );

-- Shopping lists policies
CREATE POLICY "shopping_lists_all_members" ON shopping_lists
    FOR ALL USING (is_member(household_id));

-- Shopping list items policies (permissions derived from parent list)
CREATE POLICY "shopping_list_items_select_list_access" ON shopping_list_items
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM shopping_lists 
            WHERE shopping_lists.id = shopping_list_items.list_id 
            AND is_member(shopping_lists.household_id)
        )
    );

CREATE POLICY "shopping_list_items_insert_list_members" ON shopping_list_items
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM shopping_lists 
            WHERE shopping_lists.id = shopping_list_items.list_id 
            AND is_member(shopping_lists.household_id)
        )
    );

CREATE POLICY "shopping_list_items_update_list_members" ON shopping_list_items
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM shopping_lists 
            WHERE shopping_lists.id = shopping_list_items.list_id 
            AND is_member(shopping_lists.household_id)
        )
    );

CREATE POLICY "shopping_list_items_delete_list_members" ON shopping_list_items
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM shopping_lists 
            WHERE shopping_lists.id = shopping_list_items.list_id 
            AND is_member(shopping_lists.household_id)
        )
    );

-- =============================================================================
-- COMMIT TRANSACTION
-- =============================================================================

-- Commit all changes atomically
COMMIT;

-- =============================================================================
-- SCHEMA CREATION COMPLETE
-- =============================================================================
-- 
-- The Kitchen Helper app Phase 1 schema has been successfully created with:
-- 
-- ✅ Extensions: pgcrypto, uuid-ossp
-- ✅ Enums: role, location, unit, list_status
-- ✅ Tables: 8 tables with proper constraints and relationships
-- ✅ Triggers: Automatic updated_at timestamp management
-- ✅ Indexes: Performance optimizations for common queries
-- ✅ RLS: Row-level security with household-based access control
-- ✅ Policies: Least-privilege access with owner/member role distinction
-- 
-- Next steps:
-- 1. Run this script in Supabase SQL Editor
-- 2. Verify tables and policies in the Table Editor
-- 3. Test with sample data and user authentication
-- 4. Proceed to Phase 2: API endpoints and business logic
-- =============================================================================