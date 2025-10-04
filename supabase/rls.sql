-- Kitchen Helper App - Supabase RLS Policies
-- Apply these policies after running Prisma migrations

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

-- Get current user's household IDs (where they are a member)
CREATE OR REPLACE FUNCTION get_user_household_ids(user_id UUID)
RETURNS TABLE(household_id TEXT) AS $$
BEGIN
  RETURN QUERY
  SELECT hm.household_id::TEXT
  FROM household_members hm
  WHERE hm.user_id = user_id::TEXT;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Check if user is member of household
CREATE OR REPLACE FUNCTION is_household_member(user_id UUID, target_household_id TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM household_members hm
    WHERE hm.user_id = user_id::TEXT 
    AND hm.household_id = target_household_id
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- HOUSEHOLD POLICIES
-- ============================================================================

-- Users can only see households they are members of
CREATE POLICY "Users can view their households" ON households
  FOR SELECT USING (
    id IN (
      SELECT household_id::UUID FROM get_user_household_ids(auth.uid())
    )
  );

-- Users can create households (they become owner automatically)
CREATE POLICY "Users can create households" ON households
  FOR INSERT WITH CHECK (true);

-- Only owners can update household details
CREATE POLICY "Owners can update households" ON households
  FOR UPDATE USING (
    id IN (
      SELECT hm.household_id::UUID 
      FROM household_members hm 
      WHERE hm.user_id = auth.uid()::TEXT 
      AND hm.role = 'OWNER'
    )
  );

-- Only owners can delete households
CREATE POLICY "Owners can delete households" ON households
  FOR DELETE USING (
    id IN (
      SELECT hm.household_id::UUID 
      FROM household_members hm 
      WHERE hm.user_id = auth.uid()::TEXT 
      AND hm.role = 'OWNER'
    )
  );

-- ============================================================================
-- HOUSEHOLD MEMBER POLICIES
-- ============================================================================

-- Users can view members of their households
CREATE POLICY "Users can view household members" ON household_members
  FOR SELECT USING (
    household_id IN (
      SELECT household_id FROM get_user_household_ids(auth.uid())
    )
  );

-- Users can join households (insert themselves as members)
CREATE POLICY "Users can join households" ON household_members
  FOR INSERT WITH CHECK (
    user_id = auth.uid()::TEXT
  );

-- Only owners can invite other users
CREATE POLICY "Owners can invite members" ON household_members
  FOR INSERT WITH CHECK (
    household_id IN (
      SELECT hm.household_id 
      FROM household_members hm 
      WHERE hm.user_id = auth.uid()::TEXT 
      AND hm.role = 'OWNER'
    )
  );

-- Only owners can update member roles
CREATE POLICY "Owners can update member roles" ON household_members
  FOR UPDATE USING (
    household_id IN (
      SELECT hm.household_id 
      FROM household_members hm 
      WHERE hm.user_id = auth.uid()::TEXT 
      AND hm.role = 'OWNER'
    )
  );

-- Users can leave households, owners can remove members
CREATE POLICY "Users can leave households" ON household_members
  FOR DELETE USING (
    user_id = auth.uid()::TEXT OR
    household_id IN (
      SELECT hm.household_id 
      FROM household_members hm 
      WHERE hm.user_id = auth.uid()::TEXT 
      AND hm.role = 'OWNER'
    )
  );

-- ============================================================================
-- PANTRY ITEM POLICIES
-- ============================================================================

-- Users can view pantry items from their households
CREATE POLICY "Users can view household pantry items" ON pantry_items
  FOR SELECT USING (
    is_household_member(auth.uid(), household_id)
  );

-- Users can add items to their households
CREATE POLICY "Users can add pantry items" ON pantry_items
  FOR INSERT WITH CHECK (
    is_household_member(auth.uid(), household_id)
  );

-- Users can update pantry items in their households
CREATE POLICY "Users can update pantry items" ON pantry_items
  FOR UPDATE USING (
    is_household_member(auth.uid(), household_id)
  );

-- Users can delete pantry items from their households
CREATE POLICY "Users can delete pantry items" ON pantry_items
  FOR DELETE USING (
    is_household_member(auth.uid(), household_id)
  );

-- ============================================================================
-- RECIPE POLICIES
-- ============================================================================

-- Users can view public recipes and recipes from their households
CREATE POLICY "Users can view accessible recipes" ON recipes
  FOR SELECT USING (
    is_public = true OR
    (household_id IS NOT NULL AND is_household_member(auth.uid(), household_id))
  );

-- Users can create recipes in their households or as public recipes
CREATE POLICY "Users can create recipes" ON recipes
  FOR INSERT WITH CHECK (
    household_id IS NULL OR is_household_member(auth.uid(), household_id)
  );

-- Users can update recipes they have access to
CREATE POLICY "Users can update accessible recipes" ON recipes
  FOR UPDATE USING (
    (household_id IS NOT NULL AND is_household_member(auth.uid(), household_id)) OR
    (household_id IS NULL AND is_public = true)
  );

-- Users can delete recipes from their households
CREATE POLICY "Users can delete household recipes" ON recipes
  FOR DELETE USING (
    household_id IS NOT NULL AND is_household_member(auth.uid(), household_id)
  );

-- ============================================================================
-- RECIPE INGREDIENT POLICIES
-- ============================================================================

-- Users can view ingredients of accessible recipes
CREATE POLICY "Users can view recipe ingredients" ON recipe_ingredients
  FOR SELECT USING (
    recipe_id IN (
      SELECT id FROM recipes WHERE 
        is_public = true OR
        (household_id IS NOT NULL AND is_household_member(auth.uid(), household_id))
    )
  );

-- Users can manage ingredients of their household recipes
CREATE POLICY "Users can manage recipe ingredients" ON recipe_ingredients
  FOR ALL USING (
    recipe_id IN (
      SELECT id FROM recipes WHERE 
        household_id IS NOT NULL AND is_household_member(auth.uid(), household_id)
    )
  );

-- ============================================================================
-- SHOPPING LIST POLICIES
-- ============================================================================

-- Users can view shopping lists from their households
CREATE POLICY "Users can view household shopping lists" ON shopping_lists
  FOR SELECT USING (
    is_household_member(auth.uid(), household_id)
  );

-- Users can create shopping lists in their households
CREATE POLICY "Users can create shopping lists" ON shopping_lists
  FOR INSERT WITH CHECK (
    is_household_member(auth.uid(), household_id)
  );

-- Users can update shopping lists in their households
CREATE POLICY "Users can update shopping lists" ON shopping_lists
  FOR UPDATE USING (
    is_household_member(auth.uid(), household_id)
  );

-- Users can delete shopping lists from their households
CREATE POLICY "Users can delete shopping lists" ON shopping_lists
  FOR DELETE USING (
    is_household_member(auth.uid(), household_id)
  );

-- ============================================================================
-- SHOPPING LIST ITEM POLICIES
-- ============================================================================

-- Users can view items from their household shopping lists
CREATE POLICY "Users can view shopping list items" ON shopping_list_items
  FOR SELECT USING (
    shopping_list_id IN (
      SELECT id FROM shopping_lists WHERE 
        is_household_member(auth.uid(), household_id)
    )
  );

-- Users can manage items in their household shopping lists
CREATE POLICY "Users can manage shopping list items" ON shopping_list_items
  FOR ALL USING (
    shopping_list_id IN (
      SELECT id FROM shopping_lists WHERE 
        is_household_member(auth.uid(), household_id)
    )
  );

-- ============================================================================
-- CONSUMPTION LOG POLICIES
-- ============================================================================

-- Users can view consumption logs from their households
CREATE POLICY "Users can view consumption logs" ON consumption_logs
  FOR SELECT USING (
    is_household_member(auth.uid(), household_id)
  );

-- Users can create consumption logs in their households
CREATE POLICY "Users can create consumption logs" ON consumption_logs
  FOR INSERT WITH CHECK (
    is_household_member(auth.uid(), household_id)
  );

-- ============================================================================
-- SCAN EVENT POLICIES
-- ============================================================================

-- Users can view scan events from their households
CREATE POLICY "Users can view scan events" ON scan_events
  FOR SELECT USING (
    is_household_member(auth.uid(), household_id)
  );

-- Users can create scan events in their households
CREATE POLICY "Users can create scan events" ON scan_events
  FOR INSERT WITH CHECK (
    is_household_member(auth.uid(), household_id)
  );

-- ============================================================================
-- INGREDIENT MASTER POLICIES (Public Read)
-- ============================================================================

-- Everyone can read ingredient master (public reference data)
CREATE POLICY "Anyone can view ingredient master" ON ingredient_master
  FOR SELECT USING (true);

-- Only authenticated users can create/update ingredients (admin function)
CREATE POLICY "Authenticated users can manage ingredients" ON ingredient_master
  FOR ALL USING (auth.uid() IS NOT NULL);

-- ============================================================================
-- UNIT CONVERSION POLICIES (Public Read)
-- ============================================================================

-- Everyone can read unit conversions (public reference data)
CREATE POLICY "Anyone can view unit conversions" ON unit_conversions
  FOR SELECT USING (true);

-- Only authenticated users can manage conversions (admin function)
CREATE POLICY "Authenticated users can manage conversions" ON unit_conversions
  FOR ALL USING (auth.uid() IS NOT NULL);
