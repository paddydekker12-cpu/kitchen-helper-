-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE households ENABLE ROW LEVEL SECURITY;
ALTER TABLE household_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE ingredient_master ENABLE ROW LEVEL SECURITY;
ALTER TABLE pantry_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipe_ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE shopping_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE shopping_list_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE consumption_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE unit_conversions ENABLE ROW LEVEL SECURITY;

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

-- Users table policies
CREATE POLICY "Users can view their own profile" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

-- Households table policies
CREATE POLICY "Users can view households they belong to" ON households
  FOR SELECT USING (
    id IN (SELECT get_user_household_ids(auth.uid()))
  );

CREATE POLICY "Users can create households" ON households
  FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Household owners can update their households" ON households
  FOR UPDATE USING (
    is_household_owner(auth.uid(), id)
  );

CREATE POLICY "Household owners can delete their households" ON households
  FOR DELETE USING (
    is_household_owner(auth.uid(), id)
  );

-- Household members table policies
CREATE POLICY "Users can view members of their households" ON household_members
  FOR SELECT USING (
    household_id IN (SELECT get_user_household_ids(auth.uid()))
  );

CREATE POLICY "Household owners can add members" ON household_members
  FOR INSERT WITH CHECK (
    is_household_owner(auth.uid(), household_id)
  );

CREATE POLICY "Household owners can update member roles" ON household_members
  FOR UPDATE USING (
    is_household_owner(auth.uid(), household_id)
  );

CREATE POLICY "Household owners can remove members" ON household_members
  FOR DELETE USING (
    is_household_owner(auth.uid(), household_id)
  );

-- Ingredient master table policies (read-only for all authenticated users)
CREATE POLICY "Authenticated users can view ingredient master" ON ingredient_master
  FOR SELECT USING (auth.role() = 'authenticated');

-- Pantry items table policies
CREATE POLICY "Users can view pantry items in their households" ON pantry_items
  FOR SELECT USING (
    household_id IN (SELECT get_user_household_ids(auth.uid()))
  );

CREATE POLICY "Users can create pantry items in their households" ON pantry_items
  FOR INSERT WITH CHECK (
    household_id IN (SELECT get_user_household_ids(auth.uid()))
  );

CREATE POLICY "Users can update pantry items in their households" ON pantry_items
  FOR UPDATE USING (
    household_id IN (SELECT get_user_household_ids(auth.uid()))
  );

CREATE POLICY "Users can delete pantry items in their households" ON pantry_items
  FOR DELETE USING (
    household_id IN (SELECT get_user_household_ids(auth.uid()))
  );

-- Recipes table policies
CREATE POLICY "Users can view public recipes and recipes from their households" ON recipes
  FOR SELECT USING (
    is_public = true OR household_id IN (SELECT get_user_household_ids(auth.uid()))
  );

CREATE POLICY "Users can create recipes in their households" ON recipes
  FOR INSERT WITH CHECK (
    household_id IS NULL OR household_id IN (SELECT get_user_household_ids(auth.uid()))
  );

CREATE POLICY "Users can update recipes in their households" ON recipes
  FOR UPDATE USING (
    household_id IN (SELECT get_user_household_ids(auth.uid()))
  );

CREATE POLICY "Users can delete recipes in their households" ON recipes
  FOR DELETE USING (
    household_id IN (SELECT get_user_household_ids(auth.uid()))
  );

-- Recipe ingredients table policies
CREATE POLICY "Users can view recipe ingredients for accessible recipes" ON recipe_ingredients
  FOR SELECT USING (
    recipe_id IN (
      SELECT id FROM recipes WHERE 
      is_public = true OR household_id IN (SELECT get_user_household_ids(auth.uid()))
    )
  );

CREATE POLICY "Users can create recipe ingredients for their recipes" ON recipe_ingredients
  FOR INSERT WITH CHECK (
    recipe_id IN (
      SELECT id FROM recipes WHERE 
      household_id IN (SELECT get_user_household_ids(auth.uid()))
    )
  );

CREATE POLICY "Users can update recipe ingredients for their recipes" ON recipe_ingredients
  FOR UPDATE USING (
    recipe_id IN (
      SELECT id FROM recipes WHERE 
      household_id IN (SELECT get_user_household_ids(auth.uid()))
    )
  );

CREATE POLICY "Users can delete recipe ingredients for their recipes" ON recipe_ingredients
  FOR DELETE USING (
    recipe_id IN (
      SELECT id FROM recipes WHERE 
      household_id IN (SELECT get_user_household_ids(auth.uid()))
    )
  );

-- Shopping lists table policies
CREATE POLICY "Users can view shopping lists in their households" ON shopping_lists
  FOR SELECT USING (
    household_id IN (SELECT get_user_household_ids(auth.uid()))
  );

CREATE POLICY "Users can create shopping lists in their households" ON shopping_lists
  FOR INSERT WITH CHECK (
    household_id IN (SELECT get_user_household_ids(auth.uid()))
  );

CREATE POLICY "Users can update shopping lists in their households" ON shopping_lists
  FOR UPDATE USING (
    household_id IN (SELECT get_user_household_ids(auth.uid()))
  );

CREATE POLICY "Users can delete shopping lists in their households" ON shopping_lists
  FOR DELETE USING (
    household_id IN (SELECT get_user_household_ids(auth.uid()))
  );

-- Shopping list items table policies
CREATE POLICY "Users can view shopping list items for their lists" ON shopping_list_items
  FOR SELECT USING (
    list_id IN (
      SELECT id FROM shopping_lists WHERE 
      household_id IN (SELECT get_user_household_ids(auth.uid()))
    )
  );

CREATE POLICY "Users can create shopping list items for their lists" ON shopping_list_items
  FOR INSERT WITH CHECK (
    list_id IN (
      SELECT id FROM shopping_lists WHERE 
      household_id IN (SELECT get_user_household_ids(auth.uid()))
    )
  );

CREATE POLICY "Users can update shopping list items for their lists" ON shopping_list_items
  FOR UPDATE USING (
    list_id IN (
      SELECT id FROM shopping_lists WHERE 
      household_id IN (SELECT get_user_household_ids(auth.uid()))
    )
  );

CREATE POLICY "Users can delete shopping list items for their lists" ON shopping_list_items
  FOR DELETE USING (
    list_id IN (
      SELECT id FROM shopping_lists WHERE 
      household_id IN (SELECT get_user_household_ids(auth.uid()))
    )
  );

-- Consumption logs table policies
CREATE POLICY "Users can view consumption logs in their households" ON consumption_logs
  FOR SELECT USING (
    household_id IN (SELECT get_user_household_ids(auth.uid()))
  );

CREATE POLICY "Users can create consumption logs in their households" ON consumption_logs
  FOR INSERT WITH CHECK (
    household_id IN (SELECT get_user_household_ids(auth.uid()))
  );

-- Unit conversions table policies (read-only for all authenticated users)
CREATE POLICY "Authenticated users can view unit conversions" ON unit_conversions
  FOR SELECT USING (auth.role() = 'authenticated');

-- Create indexes for better RLS performance
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_household_members_user_id ON household_members(user_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_household_members_household_id ON household_members(household_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_household_members_role ON household_members(role);

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
