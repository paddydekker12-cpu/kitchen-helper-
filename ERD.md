# Kitchen Helper App - Entity Relationship Diagram

## Core Entities & Relationships

### 🏠 Household Management
- **Household**: Central entity for multi-user/multi-household support
- **HouseholdMember**: Junction table linking users to households with roles (owner|member)
- **User**: Supabase auth users (referenced by auth.uid)

### 🥘 Recipe System
- **Recipe**: Recipe metadata (title, description, instructions, servings, tags, public flag)
- **RecipeIngredient**: Links recipes to ingredients with quantities and units
- **IngredientMaster**: Canonical ingredient names with default units and categories

### 🏪 Pantry Management
- **PantryItem**: Current stock items with quantities, locations, expiry dates
- **ConsumptionLog**: Audit trail of pantry item usage when cooking recipes

### 🛒 Shopping System
- **ShoppingList**: Generated shopping lists from recipe gaps
- **ShoppingListItem**: Individual items on shopping lists with purchase status

### 🔧 Supporting Entities
- **UnitConversion**: Conversion factors between compatible units
- **ScanEvent**: Barcode/receipt/photo scan history for pantry population

## Key Relationships

```
Household (1) ←→ (N) HouseholdMember (N) ←→ (1) User
Household (1) ←→ (N) Recipe [household_id nullable for public recipes]
Household (1) ←→ (N) PantryItem
Household (1) ←→ (N) ShoppingList

Recipe (1) ←→ (N) RecipeIngredient (N) ←→ (1) IngredientMaster
Recipe (1) ←→ (N) ConsumptionLog

ShoppingList (1) ←→ (N) ShoppingListItem

PantryItem (1) ←→ (N) ConsumptionLog
```

## Enums
- **Location**: pantry|fridge|freezer
- **Role**: owner|member
- **Unit**: g|kg|ml|L|tsp|tbsp|cup|piece|etc
- **ListStatus**: draft|active|completed

## Core Business Logic
1. **Cookability Score**: % of recipe ingredients satisfied by pantry stock
2. **List Generation**: Compute deltas (recipe need - pantry have), merge duplicates
3. **Cooking Transaction**: Atomic decrement of pantry + consumption logging
4. **Unit Conversion**: Safe conversion between compatible units with safeguards

## Data Quality Constraints
- Quantity ≥ 0 for all items
- Unique ingredient names in master table
- Household-scoped access via RLS policies
- Soft delete flags for audit trails
- Composite indexes for performance (household_id + name, etc.)
