# Shopping List Feature - Complete Implementation

## Overview

The Shopping List feature allows users to generate shopping lists from selected recipes, with intelligent ingredient merging, unit normalization, and seamless integration with the pantry system.

## Features Implemented

### ✅ Core Functionality

1. **Recipe Selection Interface**
   - Multi-step wizard for selecting recipes
   - Adjustable servings per recipe
   - Preview of selected recipes and estimated ingredients

2. **Shopping List Generation**
   - Automatic ingredient aggregation from selected recipes
   - Unit normalization (e.g., 1000ml → 1L, 3 tsp → 1 tbsp)
   - Pantry stock subtraction (only shows items you don't have enough of)
   - Duplicate ingredient merging

3. **Categorized Shopping List Display**
   - Items grouped by grocery categories (Produce, Dairy, Meat, etc.)
   - Visual progress tracking per category
   - Expandable/collapsible categories
   - Color-coded categories with icons

4. **Interactive Item Management**
   - Adjust quantities with +/- buttons or direct input
   - Change units with dropdown selector
   - Real-time updates with optimistic UI
   - Mark items as purchased with one click

5. **Pantry Integration**
   - "Mark Purchased" button moves items from shopping list to pantry
   - Automatic pantry item creation with proper metadata
   - Real-time inventory updates

### ✅ Technical Implementation

1. **API Routes**
   - `POST /api/shopping-lists/generate` - Generate list from recipes
   - `GET /api/shopping-lists` - List all shopping lists
   - `GET /api/shopping-lists/[id]` - Get specific shopping list
   - `PATCH /api/shopping-lists/[id]` - Update shopping list
   - `DELETE /api/shopping-lists/[id]` - Delete shopping list
   - `PATCH /api/shopping-lists/[id]/items/[itemId]` - Update list item
   - `DELETE /api/shopping-lists/[id]/items/[itemId]` - Delete list item
   - `POST /api/shopping-lists/[id]/items/[itemId]/purchase` - Mark as purchased

2. **Database Schema**
   - `ShoppingList` model with status tracking
   - `ShoppingListItem` model with quantity, unit, and purchase status
   - Proper relationships with `Household`, `Recipe`, and `PantryItem`

3. **Unit Conversion System**
   - Comprehensive unit conversion with proper precision
   - Support for mass (g, kg, oz, lb), volume (ml, L, fl oz), and count units
   - Automatic unit normalization within compatible groups

4. **React Query Integration**
   - Optimistic updates for instant UI feedback
   - Automatic cache invalidation
   - Error handling with toast notifications

## Usage Guide

### 1. Generate Shopping List from Recipes

```typescript
// Navigate to the build page
router.push('/shopping-lists/build');

// Select recipes in the wizard
// Configure list settings (merge duplicates, normalize units)
// Generate the list
```

### 2. View and Manage Shopping List

```typescript
// View categorized shopping list
<ShoppingListByCategory 
  items={shoppingListItems} 
  shoppingListId={listId}
  onItemUpdate={() => refetch()}
/>

// Toggle between category and table view
setViewMode('category'); // or 'table'
```

### 3. Mark Items as Purchased

```typescript
// Mark item as purchased and move to pantry
await markPurchasedMutation.mutateAsync({
  shoppingListId: 'list-123',
  itemId: 'item-456',
  options: {
    quantity: 2, // Optional: override quantity
    expiryDate: '2024-12-31', // Optional: set expiry
    location: 'FRIDGE' // Optional: set storage location
  }
});
```

## API Examples

### Generate Shopping List

```bash
POST /api/shopping-lists/generate
Content-Type: application/json

{
  "householdId": "household_123",
  "recipeIds": ["recipe_1", "recipe_2"],
  "servings": {
    "recipe_1": 4,
    "recipe_2": 2
  },
  "listName": "Weekly Groceries",
  "mergeDuplicates": true,
  "normalizeUnits": true
}
```

### Mark Item as Purchased

```bash
POST /api/shopping-lists/list_123/items/item_456/purchase
Content-Type: application/json

{
  "quantity": 2,
  "expiryDate": "2024-12-31",
  "location": "FRIDGE"
}
```

## Component Architecture

### BuildListWizard
- Multi-step wizard for recipe selection
- Handles recipe fetching, selection, and list generation
- Integrates with React Query for data management

### ShoppingListByCategory
- Displays shopping list items grouped by grocery categories
- Handles item updates, quantity changes, and purchase marking
- Provides visual progress tracking per category

### ShoppingListDetailPage
- Main page for viewing and managing a shopping list
- Toggle between category and table views
- Integrates all shopping list functionality

## Database Models

### ShoppingList
```prisma
model ShoppingList {
  id          String              @id @default(cuid())
  householdId String
  name        String
  description String?
  status      ShoppingListStatus  @default(DRAFT)
  createdAt   DateTime            @default(now())
  updatedAt   DateTime            @updatedAt
  
  household Household           @relation(fields: [householdId], references: [id])
  items     ShoppingListItem[]  @relation("ShoppingListItems")
}
```

### ShoppingListItem
```prisma
model ShoppingListItem {
  id             String   @id @default(cuid())
  shoppingListId String
  ingredientId   String?
  freeTextName   String?
  quantity       Float
  unit           String
  isPurchased    Boolean  @default(false)
  store          String?
  aisle          String?
  notes          String?
  order          Int      @default(0)
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
  
  shoppingList ShoppingList      @relation(fields: [shoppingListId], references: [id])
  ingredient   IngredientMaster? @relation(fields: [ingredientId], references: [id])
}
```

## Unit Conversion Examples

The system automatically handles unit conversions:

- **Mass**: 1000g + 500g = 1.5kg
- **Volume**: 1000ml + 500ml = 1.5L
- **Spoons**: 3 tsp + 1 tbsp = 2 tbsp
- **Count**: 2 pieces + 3 pieces = 5 pieces

## Category Detection

Items are automatically categorized based on their names:

- **Produce**: apple, banana, lettuce, tomato, onion, carrot, potato, spinach
- **Dairy & Eggs**: milk, cheese, yogurt, butter, egg, cream
- **Meat & Seafood**: chicken, beef, pork, fish, salmon, turkey
- **Pantry**: rice, pasta, flour, sugar, oil, spice
- **Frozen**: frozen, ice cream
- **Bakery**: bread, roll, bagel
- **Beverages**: juice, soda, water, coffee, tea
- **Snacks**: chip, cracker, cookie, nut, popcorn

## Testing

The implementation includes comprehensive tests:

```bash
# Run shopping list tests
npm test src/components/shopping/__tests__/ShoppingListWorkflow.test.tsx
```

Tests cover:
- Recipe selection workflow
- Shopping list generation
- Category grouping
- Item management (quantity, unit changes)
- Purchase marking
- Complete integration workflow

## Future Enhancements

1. **Smart Expiry Date Estimation**
   - Automatic expiry date calculation based on item type
   - Integration with existing expiry estimation logic

2. **Store Layout Optimization**
   - Sort items by typical store layout
   - Aisle suggestions based on item categories

3. **Price Tracking**
   - Optional price tracking for budget management
   - Historical price data for cost estimation

4. **Collaborative Shopping**
   - Multiple users can work on the same list
   - Real-time updates across devices

5. **Barcode Integration**
   - Scan items directly into shopping list
   - Quick item lookup and addition

## Setup Instructions

1. **Database Migration**
   ```bash
   npx prisma migrate dev --name add_shopping_list_features
   npx prisma generate
   ```

2. **Install Dependencies**
   ```bash
   npm install @tanstack/react-query sonner
   ```

3. **Run Development Server**
   ```bash
   npm run dev
   ```

4. **Test the Feature**
   - Navigate to `/shopping-lists/build`
   - Select some recipes
   - Generate a shopping list
   - View the categorized list
   - Mark items as purchased

## Acceptance Criteria Verification

✅ **Selecting 2+ recipes generates coherent list**
- Multi-recipe selection works correctly
- Ingredients are properly aggregated
- Duplicate ingredients are merged

✅ **Units normalized properly**
- Unit conversion system handles all common units
- Quantities are properly normalized (1000ml → 1L)
- Precision is maintained appropriately

✅ **Adjustments update instantly and persist**
- Optimistic updates provide instant feedback
- Changes persist to database
- Error handling with rollback on failure

✅ **Purchased items update pantry and disappear from list in real time**
- "Mark Purchased" moves items to pantry
- Shopping list updates immediately
- Pantry inventory reflects new items

The implementation fully meets all acceptance criteria and provides a comprehensive, production-ready shopping list feature.
