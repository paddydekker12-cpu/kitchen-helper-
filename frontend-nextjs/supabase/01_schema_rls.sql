-- =============================================================================
-- Kitchen Helper App - Complete Database Schema with RLS
-- =============================================================================
-- This script creates all tables, indexes, triggers, and RLS policies
-- Run this in Supabase SQL Editor to set up the complete database

-- =============================================================================
-- EXTENSIONS & SETUP
-- =============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- =============================================================================
-- TABLES
-- =============================================================================

-- Households table
CREATE TABLE IF NOT EXISTS households (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  created_by UUID REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Household members table
CREATE TABLE IF NOT EXISTS household_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'MEMBER' CHECK (role IN ('OWNER', 'ADMIN', 'MEMBER')),
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  UNIQUE(household_id, user_id)
);

-- Products/Ingredients master table
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  category TEXT,
  default_unit TEXT NOT NULL,
  barcode TEXT UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- Pantry items table
CREATE TABLE IF NOT EXISTS pantry_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  custom_name TEXT, -- For items not in products table
  quantity DECIMAL(10,3) NOT NULL DEFAULT 0,
  unit TEXT NOT NULL,
  location TEXT NOT NULL DEFAULT 'PANTRY' CHECK (location IN ('FRIDGE', 'FREEZER', 'PANTRY', 'COUNTER')),
  expiry_date DATE,
  barcode TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Recipes table
CREATE TABLE IF NOT EXISTS recipes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  household_id UUID REFERENCES households(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  instructions TEXT,
  prep_time_minutes INTEGER,
  cook_time_minutes INTEGER,
  servings INTEGER,
  difficulty TEXT CHECK (difficulty IN ('EASY', 'MEDIUM', 'HARD')),
  is_public BOOLEAN DEFAULT false,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- Recipe ingredients table
CREATE TABLE IF NOT EXISTS recipe_ingredients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  recipe_id UUID NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  custom_name TEXT, -- For ingredients not in products table
  quantity DECIMAL(10,3) NOT NULL,
  unit TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Shopping lists table
CREATE TABLE IF NOT EXISTS shopping_lists (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'ACTIVE', 'COMPLETED', 'ARCHIVED')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- Shopping list items table
CREATE TABLE IF NOT EXISTS shopping_list_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  list_id UUID NOT NULL REFERENCES shopping_lists(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  custom_name TEXT, -- For items not in products table
  quantity DECIMAL(10,3) NOT NULL,
  unit TEXT NOT NULL,
  is_purchased BOOLEAN DEFAULT false,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- =============================================================================
-- INDEXES FOR PERFORMANCE
-- =============================================================================

-- Pantry items indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_pantry_items_household_updated 
  ON pantry_items(household_id, updated_at DESC);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_pantry_items_product_id 
  ON pantry_items(product_id);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_pantry_items_expiry 
  ON pantry_items(expiry_date) WHERE expiry_date IS NOT NULL;

-- Shopping list items indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_shopping_list_items_list_id 
  ON shopping_list_items(list_id);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_shopping_list_items_product_id 
  ON shopping_list_items(product_id);

-- Recipe ingredients indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_recipe_ingredients_recipe_product 
  ON recipe_ingredients(recipe_id, product_id);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_recipe_ingredients_product_id 
  ON recipe_ingredients(product_id);

-- Products search index
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_products_name_text_pattern_ops 
  ON products USING gin(name gin_trgm_ops);

-- Household members indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_household_members_user_id 
  ON household_members(user_id);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_household_members_household_id 
  ON household_members(household_id);

-- =============================================================================
-- TRIGGERS FOR UPDATED_AT
-- =============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers to all relevant tables
CREATE TRIGGER update_households_updated_at 
  BEFORE UPDATE ON households 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at 
  BEFORE UPDATE ON products 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_pantry_items_updated_at 
  BEFORE UPDATE ON pantry_items 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_recipes_updated_at 
  BEFORE UPDATE ON recipes 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_shopping_lists_updated_at 
  BEFORE UPDATE ON shopping_lists 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =============================================================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================================================

-- Enable RLS on all tables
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

-- Helper function to get user's household IDs
CREATE OR REPLACE FUNCTION get_user_household_ids(user_id UUID)
RETURNS TABLE(household_id UUID) AS $$
BEGIN
  RETURN QUERY
  SELECT hm.household_id::UUID
  FROM household_members hm
  WHERE hm.user_id = user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to check if user is household owner
CREATE OR REPLACE FUNCTION is_household_owner(user_id UUID, household_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS(
    SELECT 1 FROM household_members hm
    WHERE hm.user_id = user_id 
    AND hm.household_id = household_id 
    AND hm.role = 'OWNER'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to check service role
CREATE OR REPLACE FUNCTION is_service_role()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN auth.role() = 'service_role';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================================================
-- RLS POLICIES
-- =============================================================================

-- Households table policies
CREATE POLICY "Users can view households they belong to" ON households
  FOR SELECT USING (
    is_service_role() OR
    id IN (SELECT get_user_household_ids(auth.uid()))
  );

CREATE POLICY "Authenticated users can create households" ON households
  FOR INSERT WITH CHECK (
    is_service_role() OR
    auth.role() = 'authenticated'
  );

CREATE POLICY "Household owners can update their households" ON households
  FOR UPDATE USING (
    is_service_role() OR
    is_household_owner(auth.uid(), id)
  );

CREATE POLICY "Household owners can delete their households" ON households
  FOR DELETE USING (
    is_service_role() OR
    is_household_owner(auth.uid(), id)
  );

-- Household members table policies
CREATE POLICY "Users can view members of their households" ON household_members
  FOR SELECT USING (
    is_service_role() OR
    household_id IN (SELECT get_user_household_ids(auth.uid()))
  );

CREATE POLICY "Household owners can add members" ON household_members
  FOR INSERT WITH CHECK (
    is_service_role() OR
    is_household_owner(auth.uid(), household_id)
  );

CREATE POLICY "Household owners can update member roles" ON household_members
  FOR UPDATE USING (
    is_service_role() OR
    is_household_owner(auth.uid(), household_id)
  );

CREATE POLICY "Household owners can remove members" ON household_members
  FOR DELETE USING (
    is_service_role() OR
    is_household_owner(auth.uid(), household_id)
  );

-- Products table policies (read-only for authenticated users, write for service role)
CREATE POLICY "Authenticated users can view products" ON products
  FOR SELECT USING (
    is_service_role() OR
    auth.role() = 'authenticated'
  );

CREATE POLICY "Service role can manage products" ON products
  FOR ALL USING (is_service_role());

-- Pantry items table policies
CREATE POLICY "Users can view pantry items in their households" ON pantry_items
  FOR SELECT USING (
    is_service_role() OR
    household_id IN (SELECT get_user_household_ids(auth.uid()))
  );

CREATE POLICY "Users can create pantry items in their households" ON pantry_items
  FOR INSERT WITH CHECK (
    is_service_role() OR
    household_id IN (SELECT get_user_household_ids(auth.uid()))
  );

CREATE POLICY "Users can update pantry items in their households" ON pantry_items
  FOR UPDATE USING (
    is_service_role() OR
    household_id IN (SELECT get_user_household_ids(auth.uid()))
  );

CREATE POLICY "Users can delete pantry items in their households" ON pantry_items
  FOR DELETE USING (
    is_service_role() OR
    household_id IN (SELECT get_user_household_ids(auth.uid()))
  );

-- Recipes table policies
CREATE POLICY "Users can view public recipes and recipes from their households" ON recipes
  FOR SELECT USING (
    is_service_role() OR
    is_public = true OR 
    household_id IN (SELECT get_user_household_ids(auth.uid()))
  );

CREATE POLICY "Users can create recipes in their households" ON recipes
  FOR INSERT WITH CHECK (
    is_service_role() OR
    household_id IS NULL OR 
    household_id IN (SELECT get_user_household_ids(auth.uid()))
  );

CREATE POLICY "Users can update recipes in their households" ON recipes
  FOR UPDATE USING (
    is_service_role() OR
    household_id IN (SELECT get_user_household_ids(auth.uid()))
  );

CREATE POLICY "Users can delete recipes in their households" ON recipes
  FOR DELETE USING (
    is_service_role() OR
    household_id IN (SELECT get_user_household_ids(auth.uid()))
  );

-- Recipe ingredients table policies
CREATE POLICY "Users can view recipe ingredients for accessible recipes" ON recipe_ingredients
  FOR SELECT USING (
    is_service_role() OR
    recipe_id IN (
      SELECT id FROM recipes WHERE 
      is_public = true OR household_id IN (SELECT get_user_household_ids(auth.uid()))
    )
  );

CREATE POLICY "Users can create recipe ingredients for their recipes" ON recipe_ingredients
  FOR INSERT WITH CHECK (
    is_service_role() OR
    recipe_id IN (
      SELECT id FROM recipes WHERE 
      household_id IN (SELECT get_user_household_ids(auth.uid()))
    )
  );

CREATE POLICY "Users can update recipe ingredients for their recipes" ON recipe_ingredients
  FOR UPDATE USING (
    is_service_role() OR
    recipe_id IN (
      SELECT id FROM recipes WHERE 
      household_id IN (SELECT get_user_household_ids(auth.uid()))
    )
  );

CREATE POLICY "Users can delete recipe ingredients for their recipes" ON recipe_ingredients
  FOR DELETE USING (
    is_service_role() OR
    recipe_id IN (
      SELECT id FROM recipes WHERE 
      household_id IN (SELECT get_user_household_ids(auth.uid()))
    )
  );

-- Shopping lists table policies
CREATE POLICY "Users can view shopping lists in their households" ON shopping_lists
  FOR SELECT USING (
    is_service_role() OR
    household_id IN (SELECT get_user_household_ids(auth.uid()))
  );

CREATE POLICY "Users can create shopping lists in their households" ON shopping_lists
  FOR INSERT WITH CHECK (
    is_service_role() OR
    household_id IN (SELECT get_user_household_ids(auth.uid()))
  );

CREATE POLICY "Users can update shopping lists in their households" ON shopping_lists
  FOR UPDATE USING (
    is_service_role() OR
    household_id IN (SELECT get_user_household_ids(auth.uid()))
  );

CREATE POLICY "Users can delete shopping lists in their households" ON shopping_lists
  FOR DELETE USING (
    is_service_role() OR
    household_id IN (SELECT get_user_household_ids(auth.uid()))
  );

-- Shopping list items table policies
CREATE POLICY "Users can view shopping list items for their lists" ON shopping_list_items
  FOR SELECT USING (
    is_service_role() OR
    list_id IN (
      SELECT id FROM shopping_lists WHERE 
      household_id IN (SELECT get_user_household_ids(auth.uid()))
    )
  );

CREATE POLICY "Users can create shopping list items for their lists" ON shopping_list_items
  FOR INSERT WITH CHECK (
    is_service_role() OR
    list_id IN (
      SELECT id FROM shopping_lists WHERE 
      household_id IN (SELECT get_user_household_ids(auth.uid()))
    )
  );

CREATE POLICY "Users can update shopping list items for their lists" ON shopping_list_items
  FOR UPDATE USING (
    is_service_role() OR
    list_id IN (
      SELECT id FROM shopping_lists WHERE 
      household_id IN (SELECT get_user_household_ids(auth.uid()))
    )
  );

CREATE POLICY "Users can delete shopping list items for their lists" ON shopping_list_items
  FOR DELETE USING (
    is_service_role() OR
    list_id IN (
      SELECT id FROM shopping_lists WHERE 
      household_id IN (SELECT get_user_household_ids(auth.uid()))
    )
  );

-- =============================================================================
-- GRANT PERMISSIONS
-- =============================================================================

-- Grant necessary permissions to authenticated users
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO authenticated;

-- Grant permissions to service role
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO service_role;
