-- ============================================================================
-- KITCHEN APP - SUPABASE SEED DATA
-- ============================================================================
-- This script populates the database with realistic demo data for testing
-- 
-- ROLLBACK SECTION - Run these commands to clean up the seed data:
-- ============================================================================
/*
DELETE FROM consumption_logs WHERE household_id IN (SELECT id FROM households WHERE name = 'Smith Family Kitchen');
DELETE FROM shopping_list_items WHERE shopping_list_id IN (SELECT id FROM shopping_lists WHERE household_id IN (SELECT id FROM households WHERE name = 'Smith Family Kitchen'));
DELETE FROM shopping_lists WHERE household_id IN (SELECT id FROM households WHERE name = 'Smith Family Kitchen');
DELETE FROM recipe_ingredients WHERE recipe_id IN (SELECT id FROM recipes WHERE household_id IN (SELECT id FROM households WHERE name = 'Smith Family Kitchen'));
DELETE FROM recipes WHERE household_id IN (SELECT id FROM households WHERE name = 'Smith Family Kitchen');
DELETE FROM pantry_items WHERE household_id IN (SELECT id FROM households WHERE name = 'Smith Family Kitchen');
DELETE FROM household_members WHERE household_id IN (SELECT id FROM households WHERE name = 'Smith Family Kitchen');
DELETE FROM households WHERE name = 'Smith Family Kitchen';
DELETE FROM ingredient_master WHERE name IN (
  'Chicken Breast', 'Ground Beef', 'Salmon Fillet', 'Milk', 'Greek Yogurt', 
  'Cheddar Cheese', 'Eggs', 'Butter', 'Onion', 'Garlic', 'Tomato', 'Spinach',
  'Carrot', 'Potato', 'Bell Pepper', 'Banana', 'Apple', 'Olive Oil', 'Salt',
  'Black Pepper', 'Rice', 'Pasta', 'Bread', 'Flour', 'Sugar', 'Honey'
);
DELETE FROM unit_conversions WHERE from_unit IN ('g', 'kg', 'lb', 'oz', 'ml', 'L', 'cup', 'tsp', 'tbsp', 'piece', 'slice', 'clove', 'head', 'bunch');
*/

-- ============================================================================
-- UNIT CONVERSIONS
-- ============================================================================
-- Insert essential unit conversions for the app
INSERT INTO unit_conversions (id, from_unit, to_unit, factor, category, created_at, updated_at) VALUES
-- Mass conversions
('conv_g_kg', 'G', 'KG', 0.001, 'mass', NOW(), NOW()),
('conv_kg_g', 'KG', 'G', 1000, 'mass', NOW(), NOW()),
('conv_g_lb', 'G', 'LB', 0.00220462, 'mass', NOW(), NOW()),
('conv_lb_g', 'LB', 'G', 453.592, 'mass', NOW(), NOW()),
('conv_g_oz', 'G', 'OZ', 0.035274, 'mass', NOW(), NOW()),
('conv_oz_g', 'OZ', 'G', 28.3495, 'mass', NOW(), NOW()),

-- Volume conversions
('conv_ml_l', 'ML', 'L', 0.001, 'volume', NOW(), NOW()),
('conv_l_ml', 'L', 'ML', 1000, 'volume', NOW(), NOW()),
('conv_ml_cup', 'ML', 'CUP', 0.00422675, 'volume', NOW(), NOW()),
('conv_cup_ml', 'CUP', 'ML', 236.588, 'volume', NOW(), NOW()),
('conv_ml_tsp', 'ML', 'TSP', 0.202884, 'volume', NOW(), NOW()),
('conv_tsp_ml', 'TSP', 'ML', 4.92892, 'volume', NOW(), NOW()),
('conv_ml_tbsp', 'ML', 'TBSP', 0.067628, 'volume', NOW(), NOW()),
('conv_tbsp_ml', 'TBSP', 'ML', 14.7868, 'volume', NOW(), NOW()),
('conv_tsp_tbsp', 'TSP', 'TBSP', 0.333333, 'volume', NOW(), NOW()),
('conv_tbsp_tsp', 'TBSP', 'TSP', 3, 'volume', NOW(), NOW());

-- ============================================================================
-- INGREDIENT MASTER DATA
-- ============================================================================
-- Insert 20+ realistic ingredients with proper units and categories
INSERT INTO ingredient_master (id, name, default_unit, category, aliases, created_at, updated_at) VALUES
-- Proteins
('ing_chicken_breast', 'Chicken Breast', 'G', 'Proteins', ARRAY['Chicken', 'Boneless Chicken Breast'], NOW(), NOW()),
('ing_ground_beef', 'Ground Beef', 'G', 'Proteins', ARRAY['Beef', 'Minced Beef'], NOW(), NOW()),
('ing_salmon_fillet', 'Salmon Fillet', 'G', 'Proteins', ARRAY['Salmon', 'Fresh Salmon'], NOW(), NOW()),
('ing_eggs', 'Eggs', 'PIECE', 'Proteins', ARRAY['Large Eggs', 'Fresh Eggs'], NOW(), NOW()),
('ing_bacon', 'Bacon', 'G', 'Proteins', ARRAY['Smoked Bacon'], NOW(), NOW()),

-- Dairy
('ing_milk', 'Milk', 'ML', 'Dairy', ARRAY['Whole Milk', '2% Milk'], NOW(), NOW()),
('ing_greek_yogurt', 'Greek Yogurt', 'ML', 'Dairy', ARRAY['Plain Greek Yogurt'], NOW(), NOW()),
('ing_cheddar_cheese', 'Cheddar Cheese', 'G', 'Dairy', ARRAY['Cheese', 'Sharp Cheddar'], NOW(), NOW()),
('ing_butter', 'Butter', 'G', 'Dairy', ARRAY['Unsalted Butter', 'Salted Butter'], NOW(), NOW()),

-- Vegetables
('ing_onion', 'Onion', 'PIECE', 'Vegetables', ARRAY['Yellow Onion', 'White Onion'], NOW(), NOW()),
('ing_garlic', 'Garlic', 'CLOVE', 'Vegetables', ARRAY['Garlic Clove'], NOW(), NOW()),
('ing_tomato', 'Tomato', 'PIECE', 'Vegetables', ARRAY['Tomatoes', 'Fresh Tomato'], NOW(), NOW()),
('ing_spinach', 'Spinach', 'BUNCH', 'Vegetables', ARRAY['Fresh Spinach', 'Baby Spinach'], NOW(), NOW()),
('ing_carrot', 'Carrot', 'PIECE', 'Vegetables', ARRAY['Carrots'], NOW(), NOW()),
('ing_potato', 'Potato', 'PIECE', 'Vegetables', ARRAY['Potatoes', 'Russet Potato'], NOW(), NOW()),
('ing_bell_pepper', 'Bell Pepper', 'PIECE', 'Vegetables', ARRAY['Red Bell Pepper', 'Green Bell Pepper'], NOW(), NOW()),

-- Fruits
('ing_banana', 'Banana', 'PIECE', 'Fruits', ARRAY['Bananas'], NOW(), NOW()),
('ing_apple', 'Apple', 'PIECE', 'Fruits', ARRAY['Apples', 'Red Apple'], NOW(), NOW()),

-- Pantry Staples
('ing_olive_oil', 'Olive Oil', 'ML', 'Pantry', ARRAY['Extra Virgin Olive Oil'], NOW(), NOW()),
('ing_salt', 'Salt', 'TSP', 'Pantry', ARRAY['Table Salt', 'Sea Salt'], NOW(), NOW()),
('ing_black_pepper', 'Black Pepper', 'TSP', 'Pantry', ARRAY['Ground Black Pepper'], NOW(), NOW()),
('ing_rice', 'Rice', 'G', 'Grains', ARRAY['White Rice', 'Brown Rice', 'Jasmine Rice'], NOW(), NOW()),
('ing_pasta', 'Pasta', 'G', 'Grains', ARRAY['Spaghetti', 'Penne', 'Fettuccine'], NOW(), NOW()),
('ing_bread', 'Bread', 'SLICE', 'Grains', ARRAY['White Bread', 'Whole Wheat Bread'], NOW(), NOW()),
('ing_flour', 'Flour', 'G', 'Grains', ARRAY['All-Purpose Flour', 'Plain Flour'], NOW(), NOW()),
('ing_sugar', 'Sugar', 'G', 'Pantry', ARRAY['White Sugar', 'Granulated Sugar'], NOW(), NOW()),
('ing_honey', 'Honey', 'ML', 'Pantry', ARRAY['Raw Honey'], NOW(), NOW());

-- ============================================================================
-- HOUSEHOLD & MEMBERS
-- ============================================================================
-- Create the Smith Family Kitchen household with 2 members
INSERT INTO households (id, name, created_at, updated_at) VALUES
('household_smith_family', 'Smith Family Kitchen', NOW(), NOW());

-- Note: In production, these would be actual Supabase auth user IDs
-- For demo purposes, we're using placeholder user IDs
INSERT INTO household_members (id, household_id, user_id, role, joined_at) VALUES
('member_sarah_smith', 'household_smith_family', 'user_sarah_smith_demo', 'OWNER', NOW()),
('member_mike_smith', 'household_smith_family', 'user_mike_smith_demo', 'MEMBER', NOW());

-- ============================================================================
-- PANTRY ITEMS (Current Inventory)
-- ============================================================================
-- Create realistic pantry snapshot with various quantities and expiry dates
INSERT INTO pantry_items (id, household_id, ingredient_id, free_text_name, quantity, unit, location, expiry_date, barcode, notes, is_deleted, created_at, updated_at) VALUES
-- Proteins (some expiring soon, some frozen)
('pantry_chicken', 'household_smith_family', 'ing_chicken_breast', NULL, 800, 'G', 'FREEZER', NOW() + INTERVAL '30 days', NULL, 'Frozen chicken breasts', false, NOW(), NOW()),
('pantry_ground_beef', 'household_smith_family', 'ing_ground_beef', NULL, 500, 'G', 'FRIDGE', NOW() + INTERVAL '2 days', NULL, 'Use soon!', false, NOW(), NOW()),
('pantry_eggs', 'household_smith_family', 'ing_eggs', NULL, 12, 'PIECE', 'FRIDGE', NOW() + INTERVAL '10 days', NULL, NULL, false, NOW(), NOW()),
('pantry_bacon', 'household_smith_family', 'ing_bacon', NULL, 300, 'G', 'FRIDGE', NOW() + INTERVAL '5 days', NULL, NULL, false, NOW(), NOW()),

-- Dairy
('pantry_milk', 'household_smith_family', 'ing_milk', NULL, 1000, 'ML', 'FRIDGE', NOW() + INTERVAL '3 days', NULL, 'Whole milk', false, NOW(), NOW()),
('pantry_yogurt', 'household_smith_family', 'ing_greek_yogurt', NULL, 500, 'ML', 'FRIDGE', NOW() + INTERVAL '7 days', NULL, 'Plain Greek yogurt', false, NOW(), NOW()),
('pantry_cheese', 'household_smith_family', 'ing_cheddar_cheese', NULL, 200, 'G', 'FRIDGE', NOW() + INTERVAL '14 days', NULL, 'Sharp cheddar', false, NOW(), NOW()),
('pantry_butter', 'household_smith_family', 'ing_butter', NULL, 250, 'G', 'FRIDGE', NOW() + INTERVAL '21 days', NULL, 'Unsalted butter', false, NOW(), NOW()),

-- Vegetables (mix of fresh and pantry storage)
('pantry_onion', 'household_smith_family', 'ing_onion', NULL, 4, 'PIECE', 'PANTRY', NOW() + INTERVAL '14 days', NULL, NULL, false, NOW(), NOW()),
('pantry_garlic', 'household_smith_family', 'ing_garlic', NULL, 2, 'HEAD', 'PANTRY', NOW() + INTERVAL '21 days', NULL, NULL, false, NOW(), NOW()),
('pantry_tomato', 'household_smith_family', 'ing_tomato', NULL, 6, 'PIECE', 'FRIDGE', NOW() + INTERVAL '4 days', NULL, 'Roma tomatoes', false, NOW(), NOW()),
('pantry_spinach', 'household_smith_family', 'ing_spinach', NULL, 1, 'BUNCH', 'FRIDGE', NOW() + INTERVAL '2 days', NULL, 'Use today or tomorrow!', false, NOW(), NOW()),
('pantry_carrot', 'household_smith_family', 'ing_carrot', NULL, 8, 'PIECE', 'FRIDGE', NOW() + INTERVAL '10 days', NULL, NULL, false, NOW(), NOW()),
('pantry_potato', 'household_smith_family', 'ing_potato', NULL, 6, 'PIECE', 'PANTRY', NOW() + INTERVAL '21 days', NULL, 'Russet potatoes', false, NOW(), NOW()),
('pantry_bell_pepper', 'household_smith_family', 'ing_bell_pepper', NULL, 3, 'PIECE', 'FRIDGE', NOW() + INTERVAL '5 days', NULL, 'Red bell peppers', false, NOW(), NOW()),

-- Fruits
('pantry_banana', 'household_smith_family', 'ing_banana', NULL, 5, 'PIECE', 'PANTRY', NOW() + INTERVAL '3 days', NULL, 'Getting ripe', false, NOW(), NOW()),
('pantry_apple', 'household_smith_family', 'ing_apple', NULL, 4, 'PIECE', 'FRIDGE', NOW() + INTERVAL '14 days', NULL, 'Honeycrisp apples', false, NOW(), NOW()),

-- Pantry Staples
('pantry_olive_oil', 'household_smith_family', 'ing_olive_oil', NULL, 750, 'ML', 'PANTRY', NULL, NULL, 'Extra virgin', false, NOW(), NOW()),
('pantry_salt', 'household_smith_family', 'ing_salt', NULL, 500, 'G', 'PANTRY', NULL, NULL, 'Sea salt', false, NOW(), NOW()),
('pantry_pepper', 'household_smith_family', 'ing_black_pepper', NULL, 50, 'G', 'PANTRY', NULL, NULL, 'Ground black pepper', false, NOW(), NOW()),
('pantry_rice', 'household_smith_family', 'ing_rice', NULL, 2000, 'G', 'PANTRY', NULL, NULL, 'Jasmine rice', false, NOW(), NOW()),
('pantry_pasta', 'household_smith_family', 'ing_pasta', NULL, 500, 'G', 'PANTRY', NULL, NULL, 'Spaghetti', false, NOW(), NOW()),
('pantry_bread', 'household_smith_family', 'ing_bread', NULL, 12, 'SLICE', 'PANTRY', NOW() + INTERVAL '5 days', NULL, 'Whole wheat', false, NOW(), NOW()),
('pantry_flour', 'household_smith_family', 'ing_flour', NULL, 1000, 'G', 'PANTRY', NULL, NULL, 'All-purpose flour', false, NOW(), NOW()),
('pantry_sugar', 'household_smith_family', 'ing_sugar', NULL, 750, 'G', 'PANTRY', NULL, NULL, 'Granulated sugar', false, NOW(), NOW()),
('pantry_honey', 'household_smith_family', 'ing_honey', NULL, 250, 'ML', 'PANTRY', NULL, NULL, 'Raw honey', false, NOW(), NOW());

-- ============================================================================
-- RECIPES
-- ============================================================================
-- Create 6 diverse recipes with detailed instructions
INSERT INTO recipes (id, title, description, instructions, servings, prep_time, cook_time, tags, is_public, household_id, created_at, updated_at) VALUES
-- Recipe 1: Chicken Stir Fry
('recipe_chicken_stir_fry', 'Chicken Stir Fry', 'A quick and healthy chicken stir fry with vegetables', 
'# Chicken Stir Fry

## Ingredients
- 500g chicken breast, sliced
- 2 bell peppers, sliced  
- 1 onion, sliced
- 3 cloves garlic, minced
- 2 tbsp olive oil
- Salt and pepper to taste

## Instructions
1. Heat olive oil in a large pan over medium-high heat
2. Add chicken and cook until golden brown, about 5-7 minutes
3. Add garlic and cook for 1 minute
4. Add vegetables and stir-fry for 5-7 minutes until tender
5. Season with salt and pepper
6. Serve over rice', 
4, 15, 20, ARRAY['quick', 'healthy', 'dinner', 'one-pan'], false, 'household_smith_family', NOW(), NOW()),

-- Recipe 2: Classic Pancakes
('recipe_pancakes', 'Classic Pancakes', 'Fluffy homemade pancakes perfect for breakfast', 
'# Classic Pancakes

## Ingredients
- 200g flour
- 2 eggs
- 300ml milk
- 2 tbsp sugar
- 1 tsp salt
- 2 tbsp butter, melted

## Instructions
1. Mix dry ingredients in a bowl
2. Whisk eggs and milk in another bowl
3. Combine wet and dry ingredients
4. Add melted butter and mix until smooth
5. Cook on a hot griddle until bubbles form
6. Flip and cook until golden brown', 
4, 10, 15, ARRAY['breakfast', 'sweet', 'easy', 'family'], false, 'household_smith_family', NOW(), NOW()),

-- Recipe 3: Beef and Potato Stew
('recipe_beef_stew', 'Beef and Potato Stew', 'Hearty comfort food perfect for cold days', 
'# Beef and Potato Stew

## Ingredients
- 500g ground beef
- 4 potatoes, diced
- 2 carrots, sliced
- 1 onion, diced
- 3 cloves garlic, minced
- 500ml beef stock
- 2 tbsp olive oil
- Salt and pepper to taste

## Instructions
1. Heat olive oil in a large pot over medium heat
2. Add ground beef and cook until browned
3. Add onion and garlic, cook until softened
4. Add potatoes and carrots
5. Pour in beef stock and bring to boil
6. Reduce heat and simmer for 30 minutes
7. Season with salt and pepper', 
6, 20, 45, ARRAY['comfort-food', 'stew', 'dinner', 'hearty'], false, 'household_smith_family', NOW(), NOW()),

-- Recipe 4: Spinach and Tomato Salad
('recipe_spinach_salad', 'Spinach and Tomato Salad', 'Fresh and healthy salad with simple dressing', 
'# Spinach and Tomato Salad

## Ingredients
- 2 cups fresh spinach
- 4 tomatoes, sliced
- 1/2 onion, thinly sliced
- 3 tbsp olive oil
- 1 tbsp vinegar
- Salt and pepper to taste

## Instructions
1. Wash and dry spinach leaves
2. Slice tomatoes and onion
3. Combine in large bowl
4. Whisk olive oil and vinegar for dressing
5. Toss salad with dressing
6. Season with salt and pepper', 
4, 10, 0, ARRAY['salad', 'healthy', 'lunch', 'vegetarian'], false, 'household_smith_family', NOW(), NOW()),

-- Recipe 5: Garlic Butter Rice
('recipe_garlic_rice', 'Garlic Butter Rice', 'Simple and flavorful rice dish', 
'# Garlic Butter Rice

## Ingredients
- 1 cup rice
- 2 cups water
- 3 cloves garlic, minced
- 2 tbsp butter
- Salt to taste

## Instructions
1. Rinse rice until water runs clear
2. Melt butter in a pot and add garlic
3. Add rice and stir for 1 minute
4. Add water and salt, bring to boil
5. Reduce heat, cover and simmer for 18 minutes
6. Let rest for 5 minutes before serving', 
4, 5, 25, ARRAY['side-dish', 'simple', 'garlic', 'rice'], false, 'household_smith_family', NOW(), NOW()),

-- Recipe 6: Bacon and Eggs Breakfast
('recipe_bacon_eggs', 'Bacon and Eggs Breakfast', 'Classic breakfast that never gets old', 
'# Bacon and Eggs Breakfast

## Ingredients
- 4 slices bacon
- 4 eggs
- 2 slices bread, toasted
- 1 tbsp butter
- Salt and pepper to taste

## Instructions
1. Cook bacon in a pan until crispy
2. Remove bacon and drain on paper towels
3. Crack eggs into the same pan
4. Cook eggs to desired doneness
5. Toast bread and butter
6. Serve eggs with bacon and toast
7. Season with salt and pepper', 
2, 5, 15, ARRAY['breakfast', 'classic', 'protein', 'quick'], false, 'household_smith_family', NOW(), NOW());

-- ============================================================================
-- RECIPE INGREDIENTS
-- ============================================================================
-- Link recipes to their required ingredients with quantities
INSERT INTO recipe_ingredients (id, recipe_id, ingredient_id, free_text_name, required_quantity, unit, is_optional, notes, created_at, updated_at) VALUES
-- Chicken Stir Fry ingredients
('ri_chicken_stir_fry_chicken', 'recipe_chicken_stir_fry', 'ing_chicken_breast', NULL, 500, 'G', false, NULL, NOW(), NOW()),
('ri_chicken_stir_fry_pepper', 'recipe_chicken_stir_fry', 'ing_bell_pepper', NULL, 2, 'PIECE', false, NULL, NOW(), NOW()),
('ri_chicken_stir_fry_onion', 'recipe_chicken_stir_fry', 'ing_onion', NULL, 1, 'PIECE', false, NULL, NOW(), NOW()),
('ri_chicken_stir_fry_garlic', 'recipe_chicken_stir_fry', 'ing_garlic', NULL, 3, 'CLOVE', false, NULL, NOW(), NOW()),
('ri_chicken_stir_fry_oil', 'recipe_chicken_stir_fry', 'ing_olive_oil', NULL, 30, 'ML', false, NULL, NOW(), NOW()),
('ri_chicken_stir_fry_salt', 'recipe_chicken_stir_fry', 'ing_salt', NULL, 1, 'TSP', false, NULL, NOW(), NOW()),
('ri_chicken_stir_fry_pepper_spice', 'recipe_chicken_stir_fry', 'ing_black_pepper', NULL, 0.5, 'TSP', false, NULL, NOW(), NOW()),

-- Pancakes ingredients
('ri_pancakes_flour', 'recipe_pancakes', 'ing_flour', NULL, 200, 'G', false, NULL, NOW(), NOW()),
('ri_pancakes_eggs', 'recipe_pancakes', 'ing_eggs', NULL, 2, 'PIECE', false, NULL, NOW(), NOW()),
('ri_pancakes_milk', 'recipe_pancakes', 'ing_milk', NULL, 300, 'ML', false, NULL, NOW(), NOW()),
('ri_pancakes_sugar', 'recipe_pancakes', 'ing_sugar', NULL, 30, 'G', false, NULL, NOW(), NOW()),
('ri_pancakes_salt', 'recipe_pancakes', 'ing_salt', NULL, 1, 'TSP', false, NULL, NOW(), NOW()),
('ri_pancakes_butter', 'recipe_pancakes', 'ing_butter', NULL, 30, 'G', false, NULL, NOW(), NOW()),

-- Beef Stew ingredients
('ri_beef_stew_beef', 'recipe_beef_stew', 'ing_ground_beef', NULL, 500, 'G', false, NULL, NOW(), NOW()),
('ri_beef_stew_potato', 'recipe_beef_stew', 'ing_potato', NULL, 4, 'PIECE', false, NULL, NOW(), NOW()),
('ri_beef_stew_carrot', 'recipe_beef_stew', 'ing_carrot', NULL, 2, 'PIECE', false, NULL, NOW(), NOW()),
('ri_beef_stew_onion', 'recipe_beef_stew', 'ing_onion', NULL, 1, 'PIECE', false, NULL, NOW(), NOW()),
('ri_beef_stew_garlic', 'recipe_beef_stew', 'ing_garlic', NULL, 3, 'CLOVE', false, NULL, NOW(), NOW()),
('ri_beef_stew_oil', 'recipe_beef_stew', 'ing_olive_oil', NULL, 30, 'ML', false, NULL, NOW(), NOW()),

-- Spinach Salad ingredients
('ri_spinach_salad_spinach', 'recipe_spinach_salad', 'ing_spinach', NULL, 2, 'BUNCH', false, NULL, NOW(), NOW()),
('ri_spinach_salad_tomato', 'recipe_spinach_salad', 'ing_tomato', NULL, 4, 'PIECE', false, NULL, NOW(), NOW()),
('ri_spinach_salad_onion', 'recipe_spinach_salad', 'ing_onion', NULL, 0.5, 'PIECE', false, NULL, NOW(), NOW()),
('ri_spinach_salad_oil', 'recipe_spinach_salad', 'ing_olive_oil', NULL, 45, 'ML', false, NULL, NOW(), NOW()),

-- Garlic Rice ingredients
('ri_garlic_rice_rice', 'recipe_garlic_rice', 'ing_rice', NULL, 200, 'G', false, NULL, NOW(), NOW()),
('ri_garlic_rice_garlic', 'recipe_garlic_rice', 'ing_garlic', NULL, 3, 'CLOVE', false, NULL, NOW(), NOW()),
('ri_garlic_rice_butter', 'recipe_garlic_rice', 'ing_butter', NULL, 30, 'G', false, NULL, NOW(), NOW()),
('ri_garlic_rice_salt', 'recipe_garlic_rice', 'ing_salt', NULL, 0.5, 'TSP', false, NULL, NOW(), NOW()),

-- Bacon and Eggs ingredients
('ri_bacon_eggs_bacon', 'recipe_bacon_eggs', 'ing_bacon', NULL, 4, 'SLICE', false, NULL, NOW(), NOW()),
('ri_bacon_eggs_eggs', 'recipe_bacon_eggs', 'ing_eggs', NULL, 4, 'PIECE', false, NULL, NOW(), NOW()),
('ri_bacon_eggs_bread', 'recipe_bacon_eggs', 'ing_bread', NULL, 2, 'SLICE', false, NULL, NOW(), NOW()),
('ri_bacon_eggs_butter', 'recipe_bacon_eggs', 'ing_butter', NULL, 15, 'G', false, NULL, NOW(), NOW());

-- ============================================================================
-- SHOPPING LIST
-- ============================================================================
-- Create one active shopping list with 6 items
INSERT INTO shopping_lists (id, household_id, name, status, created_at, updated_at) VALUES
('shopping_list_weekly', 'household_smith_family', 'Weekly Groceries', 'ACTIVE', NOW(), NOW());

-- Shopping list items (mix of purchased and unpurchased)
INSERT INTO shopping_list_items (id, shopping_list_id, name, quantity, unit, is_purchased, store, aisle, notes, created_at, updated_at) VALUES
('shopping_item_bananas', 'shopping_list_weekly', 'Bananas', 6, 'PIECE', false, 'Whole Foods', 'Produce', 'Get ripe ones', NOW(), NOW()),
('shopping_item_apples', 'shopping_list_weekly', 'Apples', 8, 'PIECE', true, 'Whole Foods', 'Produce', 'Honeycrisp preferred', NOW(), NOW()),
('shopping_item_salmon', 'shopping_list_weekly', 'Salmon Fillet', 2, 'PIECE', false, 'Whole Foods', 'Seafood', 'Fresh, not frozen', NOW(), NOW()),
('shopping_item_pasta', 'shopping_list_weekly', 'Pasta', 1, 'G', true, 'Whole Foods', 'Pasta & Grains', 'Whole wheat penne', NOW(), NOW()),
('shopping_item_honey', 'shopping_list_weekly', 'Honey', 1, 'ML', false, 'Whole Foods', 'Condiments', 'Raw honey', NOW(), NOW()),
('shopping_item_flour', 'shopping_list_weekly', 'Flour', 1, 'G', false, 'Whole Foods', 'Baking', 'All-purpose flour', NOW(), NOW());

-- ============================================================================
-- COMPLETION MESSAGE
-- ============================================================================
-- The seed data has been successfully inserted!
-- 
-- Summary of inserted data:
-- - 1 household: Smith Family Kitchen
-- - 2 household members: Sarah (Owner) and Mike (Member)
-- - 20+ ingredient master entries with proper units and categories
-- - 25 pantry items with realistic quantities and expiry dates
-- - 6 recipes with detailed instructions and ingredient lists
-- - 1 active shopping list with 6 items (2 purchased, 4 pending)
-- - Essential unit conversions for the app
--
-- This provides a realistic demo environment for testing all features:
-- - Pantry management and expiry tracking
-- - Recipe creation and ingredient matching
-- - Shopping list generation and management
-- - Multi-user household functionality
-- - Unit conversion capabilities
