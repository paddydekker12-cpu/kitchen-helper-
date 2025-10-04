-- Kitchen App Supabase Schema
-- Complete schema with tables, indexes, and Row Level Security

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- TABLES
-- =============================================

-- Households table
CREATE TABLE households (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Household members table (junction table for users and households)
CREATE TABLE household_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(household_id, user_id)
);

-- Products table (master product catalog)
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    brand TEXT,
    category TEXT,
    unit_type TEXT NOT NULL CHECK (unit_type IN ('weight', 'volume', 'count', 'length')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Pantry items table (items currently in household pantry)
CREATE TABLE pantry_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    quantity DECIMAL NOT NULL DEFAULT 0,
    unit TEXT NOT NULL,
    expiry_date DATE,
    purchase_date DATE DEFAULT CURRENT_DATE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Recipes table
CREATE TABLE recipes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    instructions TEXT,
    prep_time_minutes INTEGER,
    cook_time_minutes INTEGER,
    servings INTEGER,
    image_url TEXT,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Recipe ingredients table
CREATE TABLE recipe_ingredients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipe_id UUID NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    quantity DECIMAL NOT NULL,
    unit TEXT NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(recipe_id, product_id)
);

-- Shopping lists table
CREATE TABLE shopping_lists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'completed')),
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Shopping list items table
CREATE TABLE shopping_list_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    list_id UUID NOT NULL REFERENCES shopping_lists(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE SET NULL,
    name TEXT NOT NULL, -- fallback if product_id is null
    quantity DECIMAL NOT NULL DEFAULT 1,
    unit TEXT NOT NULL,
    purchased BOOLEAN DEFAULT FALSE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================
-- INDEXES
-- =============================================

-- Pantry items index for household queries with recent updates
CREATE INDEX idx_pantry_items_household_updated 
ON pantry_items (household_id, updated_at DESC);

-- Shopping list items index for list queries
CREATE INDEX idx_shopping_list_items_list_id 
ON shopping_list_items (list_id);

-- Recipe ingredients index for recipe and product lookups
CREATE INDEX idx_recipe_ingredients_recipe_product 
ON recipe_ingredients (recipe_id, product_id);

-- Products name index for LIKE search optimization
CREATE INDEX idx_products_name_text_pattern 
ON products (name text_pattern_ops);

-- Additional useful indexes
CREATE INDEX idx_household_members_user_id ON household_members (user_id);
CREATE INDEX idx_household_members_household_id ON household_members (household_id);
CREATE INDEX idx_pantry_items_product_id ON pantry_items (product_id);
CREATE INDEX idx_pantry_items_expiry_date ON pantry_items (expiry_date) WHERE expiry_date IS NOT NULL;
CREATE INDEX idx_recipes_household_id ON recipes (household_id);
CREATE INDEX idx_shopping_lists_household_id ON shopping_lists (household_id);
CREATE INDEX idx_shopping_lists_status ON shopping_lists (status);

-- =============================================
-- TRIGGERS FOR UPDATED_AT
-- =============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply triggers to all tables
CREATE TRIGGER update_households_updated_at BEFORE UPDATE ON households FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_household_members_updated_at BEFORE UPDATE ON household_members FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_pantry_items_updated_at BEFORE UPDATE ON pantry_items FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_recipes_updated_at BEFORE UPDATE ON recipes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_recipe_ingredients_updated_at BEFORE UPDATE ON recipe_ingredients FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_shopping_lists_updated_at BEFORE UPDATE ON shopping_lists FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_shopping_list_items_updated_at BEFORE UPDATE ON shopping_list_items FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- ROW LEVEL SECURITY
-- =============================================

-- Enable RLS on all tables
ALTER TABLE households ENABLE ROW LEVEL SECURITY;
ALTER TABLE household_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE pantry_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipe_ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE shopping_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE shopping_list_items ENABLE ROW LEVEL SECURITY;

-- =============================================
-- RLS POLICIES
-- =============================================

-- Helper function to check if user belongs to a household
CREATE OR REPLACE FUNCTION user_belongs_to_household(household_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM household_members 
        WHERE household_id = household_uuid 
        AND user_id = auth.uid()
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Households policies
CREATE POLICY "Users can view households they belong to" ON households
    FOR SELECT USING (user_belongs_to_household(id));

CREATE POLICY "Users can insert households" ON households
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update households they belong to" ON households
    FOR UPDATE USING (user_belongs_to_household(id));

CREATE POLICY "Users can delete households they own" ON households
    FOR DELETE USING (
        user_belongs_to_household(id) AND 
        EXISTS (
            SELECT 1 FROM household_members 
            WHERE household_id = id 
            AND user_id = auth.uid() 
            AND role = 'owner'
        )
    );

-- Household members policies
CREATE POLICY "Users can view household members of their households" ON household_members
    FOR SELECT USING (user_belongs_to_household(household_id));

CREATE POLICY "Users can add members to their households" ON household_members
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND 
        user_belongs_to_household(household_id)
    );

CREATE POLICY "Users can update household members in their households" ON household_members
    FOR UPDATE USING (user_belongs_to_household(household_id));

CREATE POLICY "Users can remove members from their households" ON household_members
    FOR DELETE USING (user_belongs_to_household(household_id));

-- Products policies (global read, authenticated users can create)
CREATE POLICY "Authenticated users can view products" ON products
    FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can create products" ON products
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update products" ON products
    FOR UPDATE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete products" ON products
    FOR DELETE USING (auth.uid() IS NOT NULL);

-- Pantry items policies
CREATE POLICY "Users can view pantry items from their households" ON pantry_items
    FOR SELECT USING (user_belongs_to_household(household_id));

CREATE POLICY "Users can add pantry items to their households" ON pantry_items
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND 
        user_belongs_to_household(household_id)
    );

CREATE POLICY "Users can update pantry items in their households" ON pantry_items
    FOR UPDATE USING (user_belongs_to_household(household_id));

CREATE POLICY "Users can delete pantry items from their households" ON pantry_items
    FOR DELETE USING (user_belongs_to_household(household_id));

-- Recipes policies
CREATE POLICY "Users can view recipes from their households" ON recipes
    FOR SELECT USING (user_belongs_to_household(household_id));

CREATE POLICY "Users can create recipes in their households" ON recipes
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND 
        user_belongs_to_household(household_id)
    );

CREATE POLICY "Users can update recipes in their households" ON recipes
    FOR UPDATE USING (user_belongs_to_household(household_id));

CREATE POLICY "Users can delete recipes from their households" ON recipes
    FOR DELETE USING (user_belongs_to_household(household_id));

-- Recipe ingredients policies
CREATE POLICY "Users can view recipe ingredients from their household recipes" ON recipe_ingredients
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM recipes 
            WHERE id = recipe_id 
            AND user_belongs_to_household(household_id)
        )
    );

CREATE POLICY "Users can add ingredients to their household recipes" ON recipe_ingredients
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND
        EXISTS (
            SELECT 1 FROM recipes 
            WHERE id = recipe_id 
            AND user_belongs_to_household(household_id)
        )
    );

CREATE POLICY "Users can update ingredients in their household recipes" ON recipe_ingredients
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM recipes 
            WHERE id = recipe_id 
            AND user_belongs_to_household(household_id)
        )
    );

CREATE POLICY "Users can delete ingredients from their household recipes" ON recipe_ingredients
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM recipes 
            WHERE id = recipe_id 
            AND user_belongs_to_household(household_id)
        )
    );

-- Shopping lists policies
CREATE POLICY "Users can view shopping lists from their households" ON shopping_lists
    FOR SELECT USING (user_belongs_to_household(household_id));

CREATE POLICY "Users can create shopping lists in their households" ON shopping_lists
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND 
        user_belongs_to_household(household_id)
    );

CREATE POLICY "Users can update shopping lists in their households" ON shopping_lists
    FOR UPDATE USING (user_belongs_to_household(household_id));

CREATE POLICY "Users can delete shopping lists from their households" ON shopping_lists
    FOR DELETE USING (user_belongs_to_household(household_id));

-- Shopping list items policies
CREATE POLICY "Users can view shopping list items from their household lists" ON shopping_list_items
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM shopping_lists 
            WHERE id = list_id 
            AND user_belongs_to_household(household_id)
        )
    );

CREATE POLICY "Users can add items to their household shopping lists" ON shopping_list_items
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND
        EXISTS (
            SELECT 1 FROM shopping_lists 
            WHERE id = list_id 
            AND user_belongs_to_household(household_id)
        )
    );

CREATE POLICY "Users can update items in their household shopping lists" ON shopping_list_items
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM shopping_lists 
            WHERE id = list_id 
            AND user_belongs_to_household(household_id)
        )
    );

CREATE POLICY "Users can delete items from their household shopping lists" ON shopping_list_items
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM shopping_lists 
            WHERE id = list_id 
            AND user_belongs_to_household(household_id)
        )
    );

-- =============================================
-- SERVICE ROLE BYPASS POLICIES
-- =============================================

-- Service role bypass for all tables (allows backend operations)
CREATE POLICY "Service role bypass" ON households
    FOR ALL USING (current_setting('role') = 'service_role');

CREATE POLICY "Service role bypass" ON household_members
    FOR ALL USING (current_setting('role') = 'service_role');

CREATE POLICY "Service role bypass" ON products
    FOR ALL USING (current_setting('role') = 'service_role');

CREATE POLICY "Service role bypass" ON pantry_items
    FOR ALL USING (current_setting('role') = 'service_role');

CREATE POLICY "Service role bypass" ON recipes
    FOR ALL USING (current_setting('role') = 'service_role');

CREATE POLICY "Service role bypass" ON recipe_ingredients
    FOR ALL USING (current_setting('role') = 'service_role');

CREATE POLICY "Service role bypass" ON shopping_lists
    FOR ALL USING (current_setting('role') = 'service_role');

CREATE POLICY "Service role bypass" ON shopping_list_items
    FOR ALL USING (current_setting('role') = 'service_role');

-- =============================================
-- INITIAL DATA (Optional)
-- =============================================

-- Insert some common product categories and units
INSERT INTO products (name, category, unit_type) VALUES
    ('Milk', 'Dairy', 'volume'),
    ('Bread', 'Bakery', 'count'),
    ('Eggs', 'Dairy', 'count'),
    ('Chicken Breast', 'Meat', 'weight'),
    ('Rice', 'Grains', 'weight'),
    ('Olive Oil', 'Cooking', 'volume'),
    ('Salt', 'Spices', 'weight'),
    ('Pepper', 'Spices', 'weight')
ON CONFLICT DO NOTHING;
