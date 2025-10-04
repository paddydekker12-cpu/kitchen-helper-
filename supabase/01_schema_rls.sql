-- Kitchen Helper App - PostgreSQL Schema with Multi-Household Support
-- Target: Supabase PostgreSQL with Row Level Security (RLS)
-- 
-- This schema provides:
-- - Multi-household support with proper isolation
-- - Comprehensive product and ingredient management
-- - Recipe and shopping list functionality
-- - Strict RLS policies for data security
-- - Optimized indexes for performance

-- ============================================================================
-- EXTENSIONS
-- ============================================================================

-- Enable UUID extension for generating UUIDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable text pattern matching for product name searches
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================================================
-- ENUMS
-- ============================================================================

-- Household member roles
CREATE TYPE household_role AS ENUM ('OWNER', 'ADMIN', 'MEMBER');

-- Product locations
CREATE TYPE location AS ENUM ('FRIDGE', 'FREEZER', 'PANTRY', 'COUNTER');

-- Recipe difficulty levels
CREATE TYPE difficulty AS ENUM ('EASY', 'MEDIUM', 'HARD');

-- Shopping list status
CREATE TYPE list_status AS ENUM ('DRAFT', 'ACTIVE', 'COMPLETED', 'ARCHIVED');

-- ============================================================================
-- TABLES
-- ============================================================================

-- Households table
CREATE TABLE households (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- Household members table (junction table for users and households)
CREATE TABLE household_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role household_role DEFAULT 'MEMBER' NOT NULL,
    joined_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    
    -- Ensure unique user per household
    UNIQUE(household_id, user_id)
);

-- Products table (master ingredient/product catalog)
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    default_unit VARCHAR(50) NOT NULL,
    barcode VARCHAR(50) UNIQUE,
    image_url TEXT,
    shelf_life_days INTEGER,
    aliases TEXT[], -- Array of alternative names
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- Pantry items table
CREATE TABLE pantry_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE SET NULL,
    custom_name VARCHAR(255), -- Fallback for non-catalog items
    quantity DECIMAL(10,3) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    location location DEFAULT 'PANTRY' NOT NULL,
    expiry_date DATE,
    barcode VARCHAR(50),
    notes TEXT,
    is_deleted BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Recipes table
CREATE TABLE recipes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    household_id UUID REFERENCES households(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    instructions TEXT,
    prep_time_minutes INTEGER,
    cook_time_minutes INTEGER,
    servings INTEGER DEFAULT 1,
    difficulty difficulty,
    is_public BOOLEAN DEFAULT FALSE NOT NULL,
    image_url TEXT,
    tags TEXT[], -- Array of recipe tags
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- Recipe ingredients table
CREATE TABLE recipe_ingredients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipe_id UUID NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE SET NULL,
    custom_name VARCHAR(255), -- Fallback for non-catalog items
    quantity DECIMAL(10,3) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    is_optional BOOLEAN DEFAULT FALSE NOT NULL,
    notes TEXT,
    order_index INTEGER DEFAULT 0 NOT NULL, -- For ordering ingredients
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Shopping lists table
CREATE TABLE shopping_lists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    status list_status DEFAULT 'DRAFT' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- Shopping list items table
CREATE TABLE shopping_list_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    list_id UUID NOT NULL REFERENCES shopping_lists(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE SET NULL,
    custom_name VARCHAR(255), -- Fallback for non-catalog items
    quantity DECIMAL(10,3) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    is_purchased BOOLEAN DEFAULT FALSE NOT NULL,
    store VARCHAR(255),
    aisle VARCHAR(100),
    notes TEXT,
    order_index INTEGER DEFAULT 0 NOT NULL, -- For ordering items
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================

-- Household members indexes
CREATE INDEX idx_household_members_user_id ON household_members(user_id);
CREATE INDEX idx_household_members_household_id ON household_members(household_id);

-- Pantry items indexes (as specified in requirements)
CREATE INDEX idx_pantry_items_household_updated ON pantry_items(household_id, updated_at DESC);
CREATE INDEX idx_pantry_items_product_id ON pantry_items(product_id);
CREATE INDEX idx_pantry_items_location ON pantry_items(location);
CREATE INDEX idx_pantry_items_expiry_date ON pantry_items(expiry_date);
CREATE INDEX idx_pantry_items_barcode ON pantry_items(barcode);
CREATE INDEX idx_pantry_items_is_deleted ON pantry_items(is_deleted);

-- Shopping list items indexes (as specified in requirements)
CREATE INDEX idx_shopping_list_items_list_id ON shopping_list_items(list_id);
CREATE INDEX idx_shopping_list_items_product_id ON shopping_list_items(product_id);
CREATE INDEX idx_shopping_list_items_is_purchased ON shopping_list_items(is_purchased);

-- Recipe ingredients indexes (as specified in requirements)
CREATE INDEX idx_recipe_ingredients_recipe_id ON recipe_ingredients(recipe_id);
CREATE INDEX idx_recipe_ingredients_product_id ON recipe_ingredients(recipe_id, product_id);

-- Products indexes (as specified in requirements)
CREATE INDEX idx_products_name_pattern ON products USING gin(name gin_trgm_ops);
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_barcode ON products(barcode);

-- Recipes indexes
CREATE INDEX idx_recipes_household_id ON recipes(household_id);
CREATE INDEX idx_recipes_is_public ON recipes(is_public);
CREATE INDEX idx_recipes_tags ON recipes USING gin(tags);

-- Shopping lists indexes
CREATE INDEX idx_shopping_lists_household_id ON shopping_lists(household_id);
CREATE INDEX idx_shopping_lists_status ON shopping_lists(status);

-- ============================================================================
-- UPDATED_AT TRIGGERS
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers to all tables that need them
CREATE TRIGGER update_households_updated_at BEFORE UPDATE ON households
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_household_members_updated_at BEFORE UPDATE ON household_members
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_pantry_items_updated_at BEFORE UPDATE ON pantry_items
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_recipes_updated_at BEFORE UPDATE ON recipes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_shopping_lists_updated_at BEFORE UPDATE ON shopping_lists
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_shopping_list_items_updated_at BEFORE UPDATE ON shopping_list_items
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE households ENABLE ROW LEVEL SECURITY;
ALTER TABLE household_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE pantry_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipe_ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE shopping_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE shopping_list_items ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- RLS POLICIES
-- ============================================================================

-- Helper function to check if user is member of household
CREATE OR REPLACE FUNCTION is_household_member(household_uuid UUID, user_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM household_members 
        WHERE household_id = household_uuid 
        AND user_id = user_uuid
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to check if user is owner/admin of household
CREATE OR REPLACE FUNCTION is_household_admin(household_uuid UUID, user_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM household_members 
        WHERE household_id = household_uuid 
        AND user_id = user_uuid 
        AND role IN ('OWNER', 'ADMIN')
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Households policies
CREATE POLICY "Users can view households they are members of" ON households
    FOR SELECT USING (is_household_member(id, auth.uid()));

CREATE POLICY "Users can create households" ON households
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Household admins can update their households" ON households
    FOR UPDATE USING (is_household_admin(id, auth.uid()));

CREATE POLICY "Household owners can delete their households" ON households
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM household_members 
            WHERE household_id = id 
            AND user_id = auth.uid() 
            AND role = 'OWNER'
        )
    );

-- Household members policies
CREATE POLICY "Users can view household members of their households" ON household_members
    FOR SELECT USING (is_household_member(household_id, auth.uid()));

CREATE POLICY "Household admins can manage members" ON household_members
    FOR ALL USING (is_household_admin(household_id, auth.uid()));

CREATE POLICY "Users can join households" ON household_members
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Products policies (global catalog, but user-scoped creation)
CREATE POLICY "Anyone can view products" ON products
    FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create products" ON products
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Product creators can update their products" ON products
    FOR UPDATE USING (auth.uid() = created_by);

CREATE POLICY "Product creators can delete their products" ON products
    FOR DELETE USING (auth.uid() = created_by);

-- Pantry items policies
CREATE POLICY "Users can view pantry items from their households" ON pantry_items
    FOR SELECT USING (is_household_member(household_id, auth.uid()));

CREATE POLICY "Users can create pantry items in their households" ON pantry_items
    FOR INSERT WITH CHECK (is_household_member(household_id, auth.uid()));

CREATE POLICY "Users can update pantry items in their households" ON pantry_items
    FOR UPDATE USING (is_household_member(household_id, auth.uid()));

CREATE POLICY "Users can delete pantry items in their households" ON pantry_items
    FOR DELETE USING (is_household_member(household_id, auth.uid()));

-- Recipes policies
CREATE POLICY "Users can view public recipes and recipes from their households" ON recipes
    FOR SELECT USING (
        is_public = true OR 
        (household_id IS NOT NULL AND is_household_member(household_id, auth.uid()))
    );

CREATE POLICY "Users can create recipes in their households or as public" ON recipes
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND (
            household_id IS NULL OR 
            is_household_member(household_id, auth.uid())
        )
    );

CREATE POLICY "Users can update recipes they created or in their households" ON recipes
    FOR UPDATE USING (
        auth.uid() = created_by OR 
        (household_id IS NOT NULL AND is_household_member(household_id, auth.uid()))
    );

CREATE POLICY "Users can delete recipes they created or in their households" ON recipes
    FOR DELETE USING (
        auth.uid() = created_by OR 
        (household_id IS NOT NULL AND is_household_member(household_id, auth.uid()))
    );

-- Recipe ingredients policies
CREATE POLICY "Users can view recipe ingredients for accessible recipes" ON recipe_ingredients
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM recipes 
            WHERE id = recipe_id AND (
                is_public = true OR 
                (household_id IS NOT NULL AND is_household_member(household_id, auth.uid()))
            )
        )
    );

CREATE POLICY "Users can manage recipe ingredients for accessible recipes" ON recipe_ingredients
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM recipes 
            WHERE id = recipe_id AND (
                auth.uid() = created_by OR 
                (household_id IS NOT NULL AND is_household_member(household_id, auth.uid()))
            )
        )
    );

-- Shopping lists policies
CREATE POLICY "Users can view shopping lists from their households" ON shopping_lists
    FOR SELECT USING (is_household_member(household_id, auth.uid()));

CREATE POLICY "Users can create shopping lists in their households" ON shopping_lists
    FOR INSERT WITH CHECK (is_household_member(household_id, auth.uid()));

CREATE POLICY "Users can update shopping lists in their households" ON shopping_lists
    FOR UPDATE USING (is_household_member(household_id, auth.uid()));

CREATE POLICY "Users can delete shopping lists in their households" ON shopping_lists
    FOR DELETE USING (is_household_member(household_id, auth.uid()));

-- Shopping list items policies
CREATE POLICY "Users can view shopping list items from accessible lists" ON shopping_list_items
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM shopping_lists 
            WHERE id = list_id AND is_household_member(household_id, auth.uid())
        )
    );

CREATE POLICY "Users can manage shopping list items in accessible lists" ON shopping_list_items
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM shopping_lists 
            WHERE id = list_id AND is_household_member(household_id, auth.uid())
        )
    );

-- ============================================================================
-- SERVICE ROLE BYPASS
-- ============================================================================

-- Grant service role full access (bypasses RLS)
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;

-- ============================================================================
-- SAMPLE DATA (Optional - for testing)
-- ============================================================================

-- Insert sample household
INSERT INTO households (id, name, description, created_by) VALUES 
('00000000-0000-0000-0000-000000000001', 'Sample Household', 'A sample household for testing', NULL);

-- Insert sample products
INSERT INTO products (id, name, category, default_unit, created_by) VALUES 
('00000000-0000-0000-0000-000000000001', 'Milk', 'Dairy', 'L', NULL),
('00000000-0000-0000-0000-000000000002', 'Bread', 'Bakery', 'PIECE', NULL),
('00000000-0000-0000-0000-000000000003', 'Eggs', 'Dairy', 'DOZEN', NULL),
('00000000-0000-0000-0000-000000000004', 'Chicken Breast', 'Meat', 'KG', NULL),
('00000000-0000-0000-0000-000000000005', 'Rice', 'Grains', 'KG', NULL);

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON TABLE households IS 'Households are the main organizational unit for the app';
COMMENT ON TABLE household_members IS 'Junction table linking users to households with roles';
COMMENT ON TABLE products IS 'Master catalog of all products/ingredients';
COMMENT ON TABLE pantry_items IS 'Items currently in household pantries';
COMMENT ON TABLE recipes IS 'Recipe collection, can be household-specific or public';
COMMENT ON TABLE recipe_ingredients IS 'Ingredients required for recipes';
COMMENT ON TABLE shopping_lists IS 'Shopping lists for households';
COMMENT ON TABLE shopping_list_items IS 'Individual items on shopping lists';

COMMENT ON COLUMN pantry_items.custom_name IS 'Fallback name when product_id is null';
COMMENT ON COLUMN recipe_ingredients.custom_name IS 'Fallback name when product_id is null';
COMMENT ON COLUMN shopping_list_items.custom_name IS 'Fallback name when product_id is null';
COMMENT ON COLUMN products.aliases IS 'Array of alternative names for the product';
COMMENT ON COLUMN recipes.tags IS 'Array of tags for categorizing recipes';
