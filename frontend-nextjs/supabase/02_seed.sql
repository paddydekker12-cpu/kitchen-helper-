-- =============================================================================
-- Kitchen Helper App - Seed Data
-- =============================================================================
-- This script populates the database with realistic demo data
-- Run this AFTER 01_schema_rls.sql in Supabase SQL Editor

-- =============================================================================
-- ROLLBACK SECTION (for reference - do not run)
-- =============================================================================
-- DELETE FROM shopping_list_items;
-- DELETE FROM shopping_lists;
-- DELETE FROM recipe_ingredients;
-- DELETE FROM recipes;
-- DELETE FROM pantry_items;
-- DELETE FROM products;
-- DELETE FROM household_members;
-- DELETE FROM households;

-- =============================================================================
-- CLEANUP (remove any existing seed data)
-- =============================================================================

-- Clean up existing seed data (safe to run multiple times)
DELETE FROM shopping_list_items WHERE list_id IN (
  SELECT id FROM shopping_lists WHERE name LIKE 'Demo%'
);
DELETE FROM shopping_lists WHERE name LIKE 'Demo%';
DELETE FROM recipe_ingredients WHERE recipe_id IN (
  SELECT id FROM recipes WHERE name LIKE 'Demo%'
);
DELETE FROM recipes WHERE name LIKE 'Demo%';
DELETE FROM pantry_items WHERE household_id IN (
  SELECT id FROM households WHERE name LIKE 'Demo%'
);
DELETE FROM products WHERE name LIKE 'Demo%' OR created_by IS NULL;
DELETE FROM household_members WHERE household_id IN (
  SELECT id FROM households WHERE name LIKE 'Demo%'
);
DELETE FROM households WHERE name LIKE 'Demo%';

-- =============================================================================
-- DEMO HOUSEHOLDS & MEMBERS
-- =============================================================================

-- Create demo household
INSERT INTO households (id, name, description, created_by) VALUES
('00000000-0000-0000-0000-000000000001', 'Demo Household', 'A sample household for testing the Kitchen Helper app', '00000000-0000-0000-0000-000000000001');

-- Add demo household members
INSERT INTO household_members (household_id, user_id, role) VALUES
('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'OWNER'),
('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 'MEMBER');

-- =============================================================================
-- PRODUCTS/INGREDIENTS
-- =============================================================================

INSERT INTO products (id, name, category, default_unit, barcode, created_by) VALUES
-- Dairy & Eggs
('10000000-0000-0000-0000-000000000001', 'Demo Milk (Whole)', 'Dairy', 'ml', '1234567890123', '00000000-0000-0000-0000-000000000001'),
('10000000-0000-0000-0000-000000000002', 'Demo Eggs (Large)', 'Dairy', 'count', '1234567890124', '00000000-0000-0000-0000-000000000001'),
('10000000-0000-0000-0000-000000000003', 'Demo Butter (Unsalted)', 'Dairy', 'g', '1234567890125', '00000000-0000-0000-0000-000000000001'),
('10000000-0000-0000-0000-000000000004', 'Demo Cheddar Cheese', 'Dairy', 'g', '1234567890126', '00000000-0000-0000-0000-000000000001'),

-- Proteins
('10000000-0000-0000-0000-000000000005', 'Demo Chicken Breast', 'Protein', 'g', '1234567890127', '00000000-0000-0000-0000-000000000001'),
('10000000-0000-0000-0000-000000000006', 'Demo Ground Beef', 'Protein', 'g', '1234567890128', '00000000-0000-0000-0000-000000000001'),
('10000000-0000-0000-0000-000000000007', 'Demo Salmon Fillet', 'Protein', 'g', '1234567890129', '00000000-0000-0000-0000-000000000001'),

-- Vegetables
('10000000-0000-0000-0000-000000000008', 'Demo Carrots', 'Vegetables', 'g', '1234567890130', '00000000-0000-0000-0000-000000000001'),
('10000000-0000-0000-0000-000000000009', 'Demo Onions', 'Vegetables', 'g', '1234567890131', '00000000-0000-0000-0000-000000000001'),
('10000000-0000-0000-0000-000000000010', 'Demo Tomatoes', 'Vegetables', 'g', '1234567890132', '00000000-0000-0000-0000-000000000001'),
('10000000-0000-0000-0000-000000000011', 'Demo Spinach', 'Vegetables', 'g', '1234567890133', '00000000-0000-0000-0000-000000000001'),
('10000000-0000-0000-0000-000000000012', 'Demo Bell Peppers', 'Vegetables', 'g', '1234567890134', '00000000-0000-0000-0000-000000000001'),

-- Grains & Starches
('10000000-0000-0000-0000-000000000013', 'Demo Rice (White)', 'Grains', 'g', '1234567890135', '00000000-0000-0000-0000-000000000001'),
('10000000-0000-0000-0000-000000000014', 'Demo Pasta (Spaghetti)', 'Grains', 'g', '1234567890136', '00000000-0000-0000-0000-000000000001'),
('10000000-0000-0000-0000-000000000015', 'Demo Bread (Whole Wheat)', 'Grains', 'slice', '1234567890137', '00000000-0000-0000-0000-000000000001'),

-- Pantry Staples
('10000000-0000-0000-0000-000000000016', 'Demo Olive Oil', 'Pantry', 'ml', '1234567890138', '00000000-0000-0000-0000-000000000001'),
('10000000-0000-0000-0000-000000000017', 'Demo Salt', 'Pantry', 'tsp', '1234567890139', '00000000-0000-0000-0000-000000000001'),
('10000000-0000-0000-0000-000000000018', 'Demo Black Pepper', 'Pantry', 'tsp', '1234567890140', '00000000-0000-0000-0000-000000000001'),
('10000000-0000-0000-0000-000000000019', 'Demo Garlic', 'Pantry', 'clove', '1234567890141', '00000000-0000-0000-0000-000000000001'),

-- Fruits
('10000000-0000-0000-0000-000000000020', 'Demo Bananas', 'Fruits', 'count', '1234567890142', '00000000-0000-0000-0000-000000000001'),
('10000000-0000-0000-0000-000000000021', 'Demo Apples', 'Fruits', 'count', '1234567890143', '00000000-0000-0000-0000-000000000001');

-- =============================================================================
-- PANTRY ITEMS (Current inventory)
-- =============================================================================

INSERT INTO pantry_items (household_id, product_id, quantity, unit, location, expiry_date, notes) VALUES
-- Fridge items
('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 500, 'ml', 'FRIDGE', '2024-01-15', 'Half carton left'),
('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000002', 6, 'count', 'FRIDGE', '2024-01-12', 'Fresh eggs'),
('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000003', 200, 'g', 'FRIDGE', '2024-02-01', 'Unsalted butter'),
('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000004', 300, 'g', 'FRIDGE', '2024-01-20', 'Sharp cheddar'),

-- Freezer items
('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000005', 800, 'g', 'FREEZER', '2024-03-01', 'Frozen chicken breasts'),
('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000007', 600, 'g', 'FREEZER', '2024-02-15', 'Wild salmon'),

-- Pantry items
('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000008', 500, 'g', 'PANTRY', '2024-02-01', 'Organic carrots'),
('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000009', 300, 'g', 'PANTRY', '2024-03-01', 'Yellow onions'),
('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000013', 1000, 'g', 'PANTRY', '2025-01-01', 'Basmati rice'),
('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000014', 500, 'g', 'PANTRY', '2025-06-01', 'Whole wheat pasta'),
('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000016', 250, 'ml', 'PANTRY', '2024-12-01', 'Extra virgin olive oil'),
('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000017', 50, 'tsp', 'PANTRY', '2025-12-01', 'Sea salt'),
('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000018', 25, 'tsp', 'PANTRY', '2025-06-01', 'Ground black pepper'),
('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000019', 8, 'clove', 'PANTRY', '2024-01-25', 'Fresh garlic'),

-- Counter items
('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000010', 400, 'g', 'COUNTER', '2024-01-18', 'Roma tomatoes'),
('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000015', 12, 'slice', 'COUNTER', '2024-01-14', 'Fresh whole wheat bread'),
('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000020', 4, 'count', 'COUNTER', '2024-01-16', 'Ripe bananas'),
('00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000021', 6, 'count', 'COUNTER', '2024-01-20', 'Gala apples');

-- =============================================================================
-- RECIPES
-- =============================================================================

INSERT INTO recipes (id, household_id, name, description, instructions, prep_time_minutes, cook_time_minutes, servings, difficulty, is_public, created_by) VALUES
('20000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Demo Simple Chicken Stir Fry', 'A quick and healthy chicken stir fry with vegetables', '1. Cut chicken into bite-sized pieces\n2. Heat oil in a large pan\n3. Cook chicken until golden\n4. Add vegetables and cook until tender\n5. Season with salt and pepper\n6. Serve over rice', 15, 20, 4, 'EASY', false, '00000000-0000-0000-0000-000000000001'),

('20000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Demo Classic Spaghetti Carbonara', 'Traditional Italian pasta dish with eggs and cheese', '1. Cook pasta according to package directions\n2. Whisk eggs and cheese together\n3. Cook bacon until crispy\n4. Toss hot pasta with egg mixture\n5. Add bacon and serve immediately', 10, 20, 4, 'MEDIUM', false, '00000000-0000-0000-0000-000000000001'),

('20000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'Demo Grilled Salmon with Vegetables', 'Healthy grilled salmon with roasted vegetables', '1. Season salmon with salt and pepper\n2. Preheat grill to medium-high\n3. Grill salmon 4-5 minutes per side\n4. Roast vegetables in oven at 400°F\n5. Serve salmon over vegetables', 20, 25, 2, 'EASY', false, '00000000-0000-0000-0000-000000000001'),

('20000000-0000-0000-0000-000000000004', null, 'Demo Public Recipe - Basic Omelet', 'A simple omelet recipe everyone should know', '1. Beat eggs with salt and pepper\n2. Heat butter in non-stick pan\n3. Pour in eggs and cook gently\n4. Add fillings when eggs start to set\n5. Fold over and serve', 5, 10, 1, 'EASY', true, '00000000-0000-0000-0000-000000000001'),

('20000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', 'Demo Beef and Vegetable Soup', 'Hearty soup perfect for cold days', '1. Brown ground beef in large pot\n2. Add chopped vegetables\n3. Pour in broth and bring to boil\n4. Simmer for 30 minutes\n5. Season to taste and serve', 25, 45, 6, 'EASY', false, '00000000-0000-0000-0000-000000000001'),

('20000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000001', 'Demo Homemade Pizza', 'Make your own pizza from scratch', '1. Make pizza dough and let rise\n2. Roll out dough on floured surface\n3. Add sauce, cheese, and toppings\n4. Bake at 450°F for 12-15 minutes\n5. Let cool slightly before slicing', 60, 15, 4, 'HARD', false, '00000000-0000-0000-0000-000000000001');

-- =============================================================================
-- RECIPE INGREDIENTS
-- =============================================================================

-- Chicken Stir Fry ingredients
INSERT INTO recipe_ingredients (recipe_id, product_id, quantity, unit, notes) VALUES
('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000005', 500, 'g', 'Cut into bite-sized pieces'),
('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000008', 200, 'g', 'Sliced'),
('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000012', 150, 'g', 'Sliced'),
('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000016', 30, 'ml', 'For cooking'),
('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000017', 2, 'tsp', 'To taste'),
('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000018', 1, 'tsp', 'Freshly ground'),
('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000013', 300, 'g', 'Cooked rice for serving');

-- Spaghetti Carbonara ingredients
INSERT INTO recipe_ingredients (recipe_id, product_id, quantity, unit, notes) VALUES
('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000014', 400, 'g', 'Spaghetti pasta'),
('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', 4, 'count', 'Large eggs'),
('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000004', 100, 'g', 'Grated parmesan'),
('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000003', 30, 'g', 'For cooking'),
('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000017', 1, 'tsp', 'To taste'),
('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000018', 0.5, 'tsp', 'Freshly ground');

-- Grilled Salmon ingredients
INSERT INTO recipe_ingredients (recipe_id, product_id, quantity, unit, notes) VALUES
('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000007', 400, 'g', 'Skin-on fillets'),
('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000016', 30, 'ml', 'For grilling'),
('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000008', 300, 'g', 'Cut into sticks'),
('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000012', 200, 'g', 'Mixed colors'),
('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000017', 1, 'tsp', 'To taste'),
('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000018', 0.5, 'tsp', 'Freshly ground');

-- Basic Omelet ingredients (public recipe)
INSERT INTO recipe_ingredients (recipe_id, product_id, quantity, unit, notes) VALUES
('20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000002', 3, 'count', 'Large eggs'),
('20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000003', 15, 'g', 'Butter'),
('20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000004', 30, 'g', 'Grated cheese (optional)'),
('20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000017', 0.25, 'tsp', 'To taste'),
('20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000018', 0.125, 'tsp', 'Freshly ground');

-- Beef and Vegetable Soup ingredients
INSERT INTO recipe_ingredients (recipe_id, product_id, quantity, unit, notes) VALUES
('20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000006', 500, 'g', 'Ground beef'),
('20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000008', 200, 'g', 'Diced'),
('20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000009', 150, 'g', 'Chopped'),
('20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000010', 300, 'g', 'Diced'),
('20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000019', 2, 'clove', 'Minced'),
('20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000017', 2, 'tsp', 'To taste'),
('20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000018', 1, 'tsp', 'To taste');

-- Homemade Pizza ingredients
INSERT INTO recipe_ingredients (recipe_id, product_id, quantity, unit, notes) VALUES
('20000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000013', 300, 'g', 'For pizza dough'),
('20000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000016', 30, 'ml', 'For dough'),
('20000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000010', 200, 'g', 'For sauce'),
('20000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000004', 200, 'g', 'Mozzarella cheese'),
('20000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000017', 1, 'tsp', 'For dough'),
('20000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000018', 0.5, 'tsp', 'For seasoning');

-- =============================================================================
-- SHOPPING LISTS
-- =============================================================================

INSERT INTO shopping_lists (id, household_id, name, status, created_by) VALUES
('30000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Demo Weekly Grocery Run', 'ACTIVE', '00000000-0000-0000-0000-000000000001');

-- =============================================================================
-- SHOPPING LIST ITEMS
-- =============================================================================

INSERT INTO shopping_list_items (list_id, product_id, quantity, unit, is_purchased, notes) VALUES
-- Some items already purchased
('30000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 1000, 'ml', true, 'Whole milk'),
('30000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000002', 12, 'count', true, 'Large eggs'),
('30000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000003', 250, 'g', true, 'Unsalted butter'),

-- Items still to buy
('30000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000005', 1000, 'g', false, 'Chicken breast - organic'),
('30000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000008', 1000, 'g', false, 'Carrots - baby carrots preferred'),
('30000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000009', 500, 'g', false, 'Yellow onions'),
('30000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000011', 200, 'g', false, 'Fresh spinach'),
('30000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000015', 1, 'loaf', false, 'Whole wheat bread'),
('30000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000020', 6, 'count', false, 'Bananas - not too ripe'),
('30000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000021', 8, 'count', false, 'Apples - any variety');

-- =============================================================================
-- COMPLETION MESSAGE
-- =============================================================================

-- Display completion message
DO $$
BEGIN
  RAISE NOTICE '✅ Seed data inserted successfully!';
  RAISE NOTICE '📊 Summary:';
  RAISE NOTICE '   - 1 household with 2 members';
  RAISE NOTICE '   - 21 products/ingredients';
  RAISE NOTICE '   - 18 pantry items across all locations';
  RAISE NOTICE '   - 6 recipes (1 public, 5 household)';
  RAISE NOTICE '   - 1 active shopping list with 10 items';
  RAISE NOTICE '🎉 Database is ready for testing!';
END $$;
