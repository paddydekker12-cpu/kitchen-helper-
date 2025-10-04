# Shopping List Feature - QA Checklist

## Overview
This document outlines the testing scenarios for the "Pantry → Smart Shopping List" feature. The feature allows users to select recipes and automatically generate a smart shopping list that accounts for existing pantry stock.

## Test Environment Setup

### Prerequisites
1. Ensure the development server is running: `npm run dev`
2. Database is seeded with sample data: `npm run db:seed`
3. User is logged in and has access to a household

### Sample Data Requirements
- At least 3-5 recipes with ingredients
- Pantry items with various quantities and units
- Mixed unit types (g, kg, ml, L, tsp, Tbsp, cup, count, etc.)

## Test Scenarios

### 1. Recipe Selection & Shopping List Generation

#### Test Case 1.1: Basic Recipe Selection
**Steps:**
1. Navigate to `/recipes`
2. Select 2-3 recipes using checkboxes
3. Click "Generate Shopping List" button
4. Verify navigation to shopping list page

**Expected Results:**
- ✅ Recipes are visually selected with checkboxes
- ✅ "Generate Shopping List" button is enabled when recipes are selected
- ✅ Button shows loading state during generation
- ✅ Success toast appears with list name and item count
- ✅ User is redirected to `/shopping-list?listId=...`

#### Test Case 1.2: Empty Selection Handling
**Steps:**
1. Navigate to `/recipes`
2. Try to click "Generate Shopping List" without selecting any recipes

**Expected Results:**
- ✅ Button is disabled when no recipes are selected
- ✅ Error toast appears if user somehow triggers generation without selection

#### Test Case 1.3: Large Recipe Selection
**Steps:**
1. Select 5+ recipes with overlapping ingredients
2. Generate shopping list

**Expected Results:**
- ✅ Ingredients are properly aggregated (e.g., 2 recipes needing 1 cup milk each = 2 cups total)
- ✅ Duplicate ingredients are merged into single list items
- ✅ List shows correct total item count

### 2. Unit Conversion & Normalization

#### Test Case 2.1: Mixed Unit Types
**Test Data:** Recipes with ingredients in different units:
- Recipe A: 500g flour, 250ml milk
- Recipe B: 1kg flour, 1L milk
- Recipe C: 2 cups flour, 1 cup milk

**Steps:**
1. Select all three recipes
2. Generate shopping list

**Expected Results:**
- ✅ Flour is aggregated: 500g + 1000g + 2 cups (converted to g) = correct total
- ✅ Milk is aggregated: 250ml + 1000ml + 1 cup (converted to ml) = correct total
- ✅ Units are normalized to consistent base units (g, ml)
- ✅ Quantities are rounded to 2 decimal places

#### Test Case 2.2: Spoon/Cup Conversions
**Test Data:** Recipes with spoon measurements:
- Recipe A: 3 tsp salt, 2 Tbsp oil
- Recipe B: 1 Tbsp salt, 1/4 cup oil

**Expected Results:**
- ✅ Salt: 3 tsp + 1 Tbsp = 2 Tbsp total (3 tsp = 1 Tbsp)
- ✅ Oil: 2 Tbsp + 1/4 cup = 6 Tbsp total (1/4 cup = 4 Tbsp)
- ✅ Conversions follow standard ratios (3 tsp = 1 Tbsp, 16 Tbsp = 1 cup)

#### Test Case 2.3: Incompatible Units
**Test Data:** Recipe with incompatible units (e.g., 1kg flour + 2 cups water)

**Expected Results:**
- ✅ System handles incompatible units gracefully
- ✅ Items remain separate if units cannot be converted
- ✅ No errors or crashes occur

### 3. Pantry Stock Integration

#### Test Case 3.1: Partial Pantry Stock
**Test Data:**
- Recipe needs: 2 cups flour, 1L milk, 3 onions
- Pantry has: 1 cup flour, 0.5L milk, 0 onions

**Expected Results:**
- ✅ Shopping list shows: 1 cup flour, 0.5L milk, 3 onions
- ✅ Pantry quantities are properly subtracted
- ✅ Items with sufficient stock are not included in shopping list

#### Test Case 3.2: Unit Conversion for Pantry Matching
**Test Data:**
- Recipe needs: 500g flour
- Pantry has: 1 cup flour (converted to ~120g)

**Expected Results:**
- ✅ System converts 1 cup flour to grams for comparison
- ✅ Shopping list shows: ~380g flour needed
- ✅ Conversion is accurate within reasonable tolerance

#### Test Case 3.3: Zero Stock Items
**Test Data:**
- Recipe needs: 2 eggs, 1lb butter
- Pantry has: 0 eggs, 0 butter

**Expected Results:**
- ✅ Shopping list includes: 2 eggs, 1lb butter
- ✅ No items are missing due to zero stock

### 4. Shopping List Management

#### Test Case 4.1: Quantity Adjustment
**Steps:**
1. Generate shopping list
2. Click on quantity of an item
3. Edit quantity to different value
4. Press Enter or click away

**Expected Results:**
- ✅ Quantity field becomes editable
- ✅ Changes are saved on Enter or blur
- ✅ Changes are reverted on Escape
- ✅ Optimistic update shows immediately
- ✅ Success toast appears

#### Test Case 4.2: Item Purchase
**Steps:**
1. Click checkbox next to an item
2. Verify item is marked as purchased
3. Check pantry to see if item was added

**Expected Results:**
- ✅ Item is marked as purchased with visual feedback
- ✅ Item is added to pantry with correct quantity
- ✅ Unit conversions work when adding to pantry
- ✅ Success toast appears
- ✅ Progress bar updates

#### Test Case 4.3: Bulk Operations
**Steps:**
1. Use "Mark all purchased" from dropdown menu
2. Use "Clear purchased" from dropdown menu

**Expected Results:**
- ✅ All items are marked as purchased
- ✅ All purchased items are removed from list
- ✅ Progress bar updates correctly
- ✅ Success toasts appear

### 5. Category Grouping

#### Test Case 5.1: Category Organization
**Test Data:** Shopping list with items from multiple categories

**Expected Results:**
- ✅ Items are grouped by category (Produce, Dairy, Meat, etc.)
- ✅ Categories are in logical order (Produce first, Other last)
- ✅ Category headers show item counts (e.g., "Produce (3/5)")
- ✅ Completed categories show "Complete" badge

#### Test Case 5.2: Category Display Names
**Expected Results:**
- ✅ "produce" displays as "Produce"
- ✅ "dairy" displays as "Dairy & Eggs"
- ✅ "meat" displays as "Meat & Seafood"
- ✅ "other" displays as "Other"

### 6. Real-time Synchronization

#### Test Case 6.1: Multi-tab Sync
**Steps:**
1. Open shopping list in two browser tabs
2. Make changes in one tab (quantity, purchase status)
3. Verify changes appear in other tab

**Expected Results:**
- ✅ Changes appear in other tab within 1-2 seconds
- ✅ "Updated just now" notification appears
- ✅ No conflicts or data loss
- ✅ Real-time status indicator shows "Live updates"

#### Test Case 6.2: Offline Handling
**Steps:**
1. Disconnect internet
2. Make changes to shopping list
3. Reconnect internet

**Expected Results:**
- ✅ Real-time status shows "Offline"
- ✅ Changes are queued and sync when reconnected
- ✅ No data loss during offline period

### 7. Error Handling

#### Test Case 7.1: Network Errors
**Steps:**
1. Disconnect internet
2. Try to generate shopping list
3. Try to update item quantity

**Expected Results:**
- ✅ Error toasts appear with clear messages
- ✅ UI remains functional
- ✅ Optimistic updates roll back on error
- ✅ Retry mechanisms work

#### Test Case 7.2: Invalid Data
**Steps:**
1. Try to set negative quantity
2. Try to set zero quantity
3. Try to set extremely large quantity

**Expected Results:**
- ✅ Negative quantities are rejected
- ✅ Zero quantities are rejected
- ✅ Large quantities are handled gracefully
- ✅ Validation messages are clear

### 8. Performance & UX

#### Test Case 8.1: Large Lists
**Test Data:** Shopping list with 50+ items

**Expected Results:**
- ✅ Page loads within 2 seconds
- ✅ Scrolling is smooth
- ✅ Category grouping works efficiently
- ✅ Search/filter functionality is responsive

#### Test Case 8.2: Loading States
**Steps:**
1. Generate shopping list
2. Update item quantities
3. Purchase items

**Expected Results:**
- ✅ Loading spinners appear during operations
- ✅ Buttons show loading states
- ✅ UI remains responsive
- ✅ No flickering or layout shifts

## Test Data Setup

### Sample Recipes
```sql
-- Recipe 1: Pasta with Meat Sauce
INSERT INTO recipes (id, name, description, household_id) VALUES 
('recipe-1', 'Pasta with Meat Sauce', 'Classic Italian pasta dish', 'household-1');

INSERT INTO recipe_ingredients (recipe_id, ingredient_id, required_quantity, unit) VALUES
('recipe-1', 'ingredient-pasta', 500, 'g'),
('recipe-1', 'ingredient-ground-beef', 1, 'lb'),
('recipe-1', 'ingredient-onion', 1, 'count'),
('recipe-1', 'ingredient-garlic', 3, 'clove'),
('recipe-1', 'ingredient-tomato-sauce', 400, 'ml');

-- Recipe 2: Chicken Stir Fry
INSERT INTO recipes (id, name, description, household_id) VALUES 
('recipe-2', 'Chicken Stir Fry', 'Quick and healthy stir fry', 'household-1');

INSERT INTO recipe_ingredients (recipe_id, ingredient_id, required_quantity, unit) VALUES
('recipe-2', 'ingredient-chicken-breast', 2, 'lb'),
('recipe-2', 'ingredient-broccoli', 1, 'head'),
('recipe-2', 'ingredient-onion', 1, 'count'),
('recipe-2', 'ingredient-garlic', 2, 'clove'),
('recipe-2', 'ingredient-soy-sauce', 3, 'Tbsp');
```

### Sample Pantry Items
```sql
INSERT INTO pantry_items (household_id, ingredient_id, quantity, unit) VALUES
('household-1', 'ingredient-pasta', 250, 'g'),
('household-1', 'ingredient-onion', 2, 'count'),
('household-1', 'ingredient-garlic', 5, 'clove'),
('household-1', 'ingredient-soy-sauce', 1, 'cup');
```

## Acceptance Criteria Summary

- ✅ **Unit Conversions**: All unit conversions work correctly with proper rounding
- ✅ **Pantry Integration**: Shopping list correctly accounts for existing pantry stock
- ✅ **Aggregation**: Duplicate ingredients are properly merged across recipes
- ✅ **Real-time Sync**: Changes sync across multiple tabs/browsers
- ✅ **Optimistic Updates**: UI feels instant with proper rollback on errors
- ✅ **Category Grouping**: Items are organized by category with proper display names
- ✅ **Error Handling**: Graceful handling of network errors and invalid data
- ✅ **Performance**: Smooth performance with large lists and complex operations

## Known Issues & TODOs

### Current Limitations
1. **Price Estimation**: Currently uses placeholder $5/item estimate
2. **Ingredient Matching**: Simple string matching for pantry items
3. **Unit Suggestions**: No smart unit suggestions based on product type
4. **Bulk Import**: No way to import shopping lists from external sources

### Future Enhancements
1. **Smart Categories**: Auto-categorize ingredients based on name/type
2. **Store Layout**: Organize by store aisle/section
3. **Price Tracking**: Integration with grocery store APIs
4. **Meal Planning**: Integration with meal planning features
5. **Barcode Scanning**: Add items by scanning barcodes
6. **Voice Input**: Voice commands for adding items

## Test Execution Notes

- Run tests in both Chrome and Firefox
- Test on mobile devices for responsive design
- Verify accessibility with screen readers
- Check performance with slow network connections
- Test with various screen sizes and orientations
