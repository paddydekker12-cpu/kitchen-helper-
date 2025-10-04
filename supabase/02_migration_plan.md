# Kitchen Helper App - SQLite to PostgreSQL Migration Plan

This document provides step-by-step instructions for migrating your Kitchen Helper app from SQLite to PostgreSQL (Supabase) with multi-household support.

## Overview

The migration involves:
1. **Exporting data from SQLite** - Extract all data from your current SQLite database
2. **Data transformation** - Map SQLite data to PostgreSQL schema with household_id backfill
3. **Importing to PostgreSQL** - Load transformed data into Supabase
4. **Verification** - Ensure data integrity and row counts match

## Prerequisites

- SQLite database file (`backend/prisma/dev.db`)
- Supabase project with schema deployed (run `01_schema_rls.sql` first)
- `sqlite3` command-line tool
- `psql` or Supabase CLI for PostgreSQL access

## Step 1: SQLite Data Export

### 1.1 Export All Tables to CSV

Run these commands from your project root:

```bash
# Navigate to backend directory
cd backend

# Create export directory
mkdir -p ../migration_exports

# Export each table to CSV
sqlite3 prisma/dev.db << 'EOF'
.headers on
.mode csv
.output ../migration_exports/households.csv
SELECT * FROM households;

.output ../migration_exports/household_members.csv
SELECT * FROM household_members;

.output ../migration_exports/ingredient_master.csv
SELECT * FROM ingredient_master;

.output ../migration_exports/recipes.csv
SELECT * FROM recipes;

.output ../migration_exports/recipe_ingredients.csv
SELECT * FROM recipe_ingredients;

.output ../migration_exports/pantry_items.csv
SELECT * FROM pantry_items;

.output ../migration_exports/shopping_lists.csv
SELECT * FROM shopping_lists;

.output ../migration_exports/shopping_list_items.csv
SELECT * FROM shopping_list_items;

.output ../migration_exports/consumption_logs.csv
SELECT * FROM consumption_logs;

.output ../migration_exports/unit_conversions.csv
SELECT * FROM unit_conversions;

.output ../migration_exports/scan_events.csv
SELECT * FROM scan_events;

.output ../migration_exports/purchase_hints.csv
SELECT * FROM purchase_hints;

.output ../migration_exports/meal_plans.csv
SELECT * FROM meal_plans;
EOF
```

### 1.2 Get Row Counts for Verification

```bash
# Get row counts from SQLite
sqlite3 prisma/dev.db << 'EOF'
SELECT 'households' as table_name, COUNT(*) as count FROM households
UNION ALL
SELECT 'household_members', COUNT(*) FROM household_members
UNION ALL
SELECT 'ingredient_master', COUNT(*) FROM ingredient_master
UNION ALL
SELECT 'recipes', COUNT(*) FROM recipes
UNION ALL
SELECT 'recipe_ingredients', COUNT(*) FROM recipe_ingredients
UNION ALL
SELECT 'pantry_items', COUNT(*) FROM pantry_items
UNION ALL
SELECT 'shopping_lists', COUNT(*) FROM shopping_lists
UNION ALL
SELECT 'shopping_list_items', COUNT(*) FROM shopping_list_items
UNION ALL
SELECT 'consumption_logs', COUNT(*) FROM consumption_logs
UNION ALL
SELECT 'unit_conversions', COUNT(*) FROM unit_conversions
UNION ALL
SELECT 'scan_events', COUNT(*) FROM scan_events
UNION ALL
SELECT 'purchase_hints', COUNT(*) FROM purchase_hints
UNION ALL
SELECT 'meal_plans', COUNT(*) FROM meal_plans;
EOF
```

## Step 2: Data Transformation Scripts

### 2.1 Create Data Transformation Script

Create `migration_exports/transform_data.py`:

```python
#!/usr/bin/env python3
"""
Data transformation script for SQLite to PostgreSQL migration.
Handles data type conversions, household_id backfill, and schema mapping.
"""

import csv
import json
import uuid
from datetime import datetime
from typing import Dict, List, Any

def transform_households(input_file: str, output_file: str):
    """Transform households data"""
    with open(input_file, 'r', encoding='utf-8') as infile, \
         open(output_file, 'w', encoding='utf-8', newline='') as outfile:
        
        reader = csv.DictReader(infile)
        writer = csv.DictWriter(outfile, fieldnames=[
            'id', 'name', 'description', 'created_at', 'updated_at', 'created_by'
        ])
        writer.writeheader()
        
        for row in reader:
            # Convert SQLite datetime to PostgreSQL timestamptz
            created_at = row['createdAt'] if row['createdAt'] else datetime.now().isoformat()
            updated_at = row['updatedAt'] if row['updatedAt'] else datetime.now().isoformat()
            
            writer.writerow({
                'id': row['id'],
                'name': row['name'],
                'description': row['description'] or '',
                'created_at': created_at,
                'updated_at': updated_at,
                'created_by': ''  # Will be set manually or via auth
            })

def transform_household_members(input_file: str, output_file: str):
    """Transform household members data"""
    with open(input_file, 'r', encoding='utf-8') as infile, \
         open(output_file, 'w', encoding='utf-8', newline='') as outfile:
        
        reader = csv.DictReader(infile)
        writer = csv.DictWriter(outfile, fieldnames=[
            'id', 'household_id', 'user_id', 'role', 'joined_at', 'created_at', 'updated_at'
        ])
        writer.writeheader()
        
        for row in reader:
            # Map role to enum
            role = row['role'].upper() if row['role'] else 'MEMBER'
            if role not in ['OWNER', 'ADMIN', 'MEMBER']:
                role = 'MEMBER'
            
            writer.writerow({
                'id': row['id'],
                'household_id': row['householdId'],
                'user_id': row['userId'],
                'role': role,
                'joined_at': row['joinedAt'] or datetime.now().isoformat(),
                'created_at': row['createdAt'] or datetime.now().isoformat(),
                'updated_at': row['updatedAt'] or datetime.now().isoformat()
            })

def transform_products(input_file: str, output_file: str):
    """Transform ingredient_master to products"""
    with open(input_file, 'r', encoding='utf-8') as infile, \
         open(output_file, 'w', encoding='utf-8', newline='') as outfile:
        
        reader = csv.DictReader(infile)
        writer = csv.DictWriter(outfile, fieldnames=[
            'id', 'name', 'category', 'default_unit', 'barcode', 'image_url', 
            'shelf_life_days', 'aliases', 'created_at', 'updated_at', 'created_by'
        ])
        writer.writeheader()
        
        for row in reader:
            # Parse aliases from JSON string
            aliases = []
            if row['aliases']:
                try:
                    aliases = json.loads(row['aliases'])
                except:
                    aliases = []
            
            writer.writerow({
                'id': row['id'],
                'name': row['name'],
                'category': row['category'] or '',
                'default_unit': row['defaultUnit'],
                'barcode': row['barcode'] or '',
                'image_url': row['imageUrl'] or '',
                'shelf_life_days': row['shelfLifeDays'] or '',
                'aliases': json.dumps(aliases),
                'created_at': row['createdAt'] or datetime.now().isoformat(),
                'updated_at': row['updatedAt'] or datetime.now().isoformat(),
                'created_by': ''
            })

def transform_pantry_items(input_file: str, output_file: str):
    """Transform pantry items with household_id backfill"""
    with open(input_file, 'r', encoding='utf-8') as infile, \
         open(output_file, 'w', encoding='utf-8', newline='') as outfile:
        
        reader = csv.DictReader(infile)
        writer = csv.DictWriter(outfile, fieldnames=[
            'id', 'household_id', 'product_id', 'custom_name', 'quantity', 'unit',
            'location', 'expiry_date', 'barcode', 'notes', 'is_deleted',
            'created_at', 'updated_at'
        ])
        writer.writeheader()
        
        for row in reader:
            # Map location to enum
            location = row['location'].upper() if row['location'] else 'PANTRY'
            if location not in ['FRIDGE', 'FREEZER', 'PANTRY', 'COUNTER']:
                location = 'PANTRY'
            
            writer.writerow({
                'id': row['id'],
                'household_id': row['householdId'],
                'product_id': row['ingredientId'] or '',
                'custom_name': row['freeTextName'] or '',
                'quantity': row['quantity'],
                'unit': row['unit'],
                'location': location,
                'expiry_date': row['expiryDate'] or '',
                'barcode': row['barcode'] or '',
                'notes': row['notes'] or '',
                'is_deleted': row['isDeleted'] or 'false',
                'created_at': row['createdAt'] or datetime.now().isoformat(),
                'updated_at': row['updatedAt'] or datetime.now().isoformat()
            })

def transform_recipes(input_file: str, output_file: str):
    """Transform recipes data"""
    with open(input_file, 'r', encoding='utf-8') as infile, \
         open(output_file, 'w', encoding='utf-8', newline='') as outfile:
        
        reader = csv.DictReader(infile)
        writer = csv.DictWriter(outfile, fieldnames=[
            'id', 'household_id', 'name', 'description', 'instructions',
            'prep_time_minutes', 'cook_time_minutes', 'servings', 'difficulty',
            'is_public', 'image_url', 'tags', 'created_at', 'updated_at', 'created_by'
        ])
        writer.writeheader()
        
        for row in reader:
            # Parse tags from JSON string
            tags = []
            if row['tags']:
                try:
                    tags = json.loads(row['tags'])
                except:
                    tags = []
            
            writer.writerow({
                'id': row['id'],
                'household_id': row['householdId'] or '',
                'name': row['title'],
                'description': row['description'] or '',
                'instructions': row['instructions'],
                'prep_time_minutes': row['prepTime'] or '',
                'cook_time_minutes': row['cookTime'] or '',
                'servings': row['servings'] or '1',
                'difficulty': '',  # Will need manual mapping
                'is_public': row['isPublic'] or 'false',
                'image_url': row['imageUrl'] or '',
                'tags': json.dumps(tags),
                'created_at': row['createdAt'] or datetime.now().isoformat(),
                'updated_at': row['updatedAt'] or datetime.now().isoformat(),
                'created_by': ''
            })

def transform_recipe_ingredients(input_file: str, output_file: str):
    """Transform recipe ingredients"""
    with open(input_file, 'r', encoding='utf-8') as infile, \
         open(output_file, 'w', encoding='utf-8', newline='') as outfile:
        
        reader = csv.DictReader(infile)
        writer = csv.DictWriter(outfile, fieldnames=[
            'id', 'recipe_id', 'product_id', 'custom_name', 'quantity', 'unit',
            'is_optional', 'notes', 'order_index', 'created_at'
        ])
        writer.writeheader()
        
        for row in reader:
            writer.writerow({
                'id': row['id'],
                'recipe_id': row['recipeId'],
                'product_id': row['ingredientId'] or '',
                'custom_name': row['freeTextName'] or '',
                'quantity': row['requiredQuantity'],
                'unit': row['unit'],
                'is_optional': row['isOptional'] or 'false',
                'notes': row['notes'] or '',
                'order_index': row['order'] or '0',
                'created_at': row['createdAt'] or datetime.now().isoformat()
            })

def transform_shopping_lists(input_file: str, output_file: str):
    """Transform shopping lists"""
    with open(input_file, 'r', encoding='utf-8') as infile, \
         open(output_file, 'w', encoding='utf-8', newline='') as outfile:
        
        reader = csv.DictReader(infile)
        writer = csv.DictWriter(outfile, fieldnames=[
            'id', 'household_id', 'name', 'description', 'status',
            'created_at', 'updated_at', 'created_by'
        ])
        writer.writeheader()
        
        for row in reader:
            # Map status to enum
            status = row['status'].upper() if row['status'] else 'DRAFT'
            if status not in ['DRAFT', 'ACTIVE', 'COMPLETED', 'ARCHIVED']:
                status = 'DRAFT'
            
            writer.writerow({
                'id': row['id'],
                'household_id': row['householdId'],
                'name': row['name'],
                'description': row['description'] or '',
                'status': status,
                'created_at': row['createdAt'] or datetime.now().isoformat(),
                'updated_at': row['updatedAt'] or datetime.now().isoformat(),
                'created_by': ''
            })

def transform_shopping_list_items(input_file: str, output_file: str):
    """Transform shopping list items"""
    with open(input_file, 'r', encoding='utf-8') as infile, \
         open(output_file, 'w', encoding='utf-8', newline='') as outfile:
        
        reader = csv.DictReader(infile)
        writer = csv.DictWriter(outfile, fieldnames=[
            'id', 'list_id', 'product_id', 'custom_name', 'quantity', 'unit',
            'is_purchased', 'store', 'aisle', 'notes', 'order_index',
            'created_at', 'updated_at'
        ])
        writer.writeheader()
        
        for row in reader:
            writer.writerow({
                'id': row['id'],
                'list_id': row['shoppingListId'],
                'product_id': row['ingredientId'] or '',
                'custom_name': row['freeTextName'] or '',
                'quantity': row['quantity'],
                'unit': row['unit'],
                'is_purchased': row['isPurchased'] or 'false',
                'store': row['store'] or '',
                'aisle': row['aisle'] or '',
                'notes': row['notes'] or '',
                'order_index': row['order'] or '0',
                'created_at': row['createdAt'] or datetime.now().isoformat(),
                'updated_at': row['updatedAt'] or datetime.now().isoformat()
            })

def main():
    """Run all transformations"""
    import os
    
    # Create transformed directory
    os.makedirs('transformed', exist_ok=True)
    
    # Transform each table
    transform_households('households.csv', 'transformed/households.csv')
    transform_household_members('household_members.csv', 'transformed/household_members.csv')
    transform_products('ingredient_master.csv', 'transformed/products.csv')
    transform_pantry_items('pantry_items.csv', 'transformed/pantry_items.csv')
    transform_recipes('recipes.csv', 'transformed/recipes.csv')
    transform_recipe_ingredients('recipe_ingredients.csv', 'transformed/recipe_ingredients.csv')
    transform_shopping_lists('shopping_lists.csv', 'transformed/shopping_lists.csv')
    transform_shopping_list_items('shopping_list_items.csv', 'transformed/shopping_list_items.csv')
    
    print("Data transformation completed. Check 'transformed/' directory for results.")

if __name__ == '__main__':
    main()
```

### 2.2 Run Data Transformation

```bash
# Install Python dependencies
pip install csv

# Run transformation
cd migration_exports
python3 transform_data.py
```

## Step 3: PostgreSQL Import

### 3.1 Import Scripts

Create `migration_exports/import_to_postgres.sql`:

```sql
-- Import data to PostgreSQL (Supabase)
-- Run this script after connecting to your Supabase database

-- Disable triggers temporarily for faster import
SET session_replication_role = replica;

-- Import households
\copy households(id, name, description, created_at, updated_at, created_by) FROM 'transformed/households.csv' WITH CSV HEADER;

-- Import household members
\copy household_members(id, household_id, user_id, role, joined_at, created_at, updated_at) FROM 'transformed/household_members.csv' WITH CSV HEADER;

-- Import products
\copy products(id, name, category, default_unit, barcode, image_url, shelf_life_days, aliases, created_at, updated_at, created_by) FROM 'transformed/products.csv' WITH CSV HEADER;

-- Import pantry items
\copy pantry_items(id, household_id, product_id, custom_name, quantity, unit, location, expiry_date, barcode, notes, is_deleted, created_at, updated_at) FROM 'transformed/pantry_items.csv' WITH CSV HEADER;

-- Import recipes
\copy recipes(id, household_id, name, description, instructions, prep_time_minutes, cook_time_minutes, servings, difficulty, is_public, image_url, tags, created_at, updated_at, created_by) FROM 'transformed/recipes.csv' WITH CSV HEADER;

-- Import recipe ingredients
\copy recipe_ingredients(id, recipe_id, product_id, custom_name, quantity, unit, is_optional, notes, order_index, created_at) FROM 'transformed/recipe_ingredients.csv' WITH CSV HEADER;

-- Import shopping lists
\copy shopping_lists(id, household_id, name, description, status, created_at, updated_at, created_by) FROM 'transformed/shopping_lists.csv' WITH CSV HEADER;

-- Import shopping list items
\copy shopping_list_items(id, list_id, product_id, custom_name, quantity, unit, is_purchased, store, aisle, notes, order_index, created_at, updated_at) FROM 'transformed/shopping_list_items.csv' WITH CSV HEADER;

-- Re-enable triggers
SET session_replication_role = DEFAULT;

-- Update sequences to prevent ID conflicts
SELECT setval('households_id_seq', (SELECT MAX(EXTRACT(EPOCH FROM id::text::uuid)) FROM households));
SELECT setval('products_id_seq', (SELECT MAX(EXTRACT(EPOCH FROM id::text::uuid)) FROM products));
SELECT setval('recipes_id_seq', (SELECT MAX(EXTRACT(EPOCH FROM id::text::uuid)) FROM recipes));
SELECT setval('shopping_lists_id_seq', (SELECT MAX(EXTRACT(EPOCH FROM id::text::uuid)) FROM shopping_lists));
```

### 3.2 Import Commands

```bash
# Connect to Supabase and run import
# Option 1: Using psql
psql "postgresql://postgres:[YOUR-PASSWORD]@[YOUR-PROJECT-REF].supabase.co:5432/postgres" -f import_to_postgres.sql

# Option 2: Using Supabase CLI
supabase db reset --linked
supabase db push
# Then run the import script manually
```

## Step 4: Data Mapping and Validation

### 4.1 Unit Mapping Report

Create `migration_exports/unit_mapping_report.md`:

```markdown
# Unit Mapping Report

## Units Found in SQLite Data

Run this query to see all unique units in your data:

```sql
-- In SQLite
SELECT DISTINCT unit FROM pantry_items
UNION
SELECT DISTINCT unit FROM recipe_ingredients
UNION
SELECT DISTINCT unit FROM shopping_list_items
UNION
SELECT DISTINCT defaultUnit FROM ingredient_master;
```

## PostgreSQL Unit Mapping

The following units are supported in PostgreSQL:
- Mass: G, KG, LB, OZ
- Volume: ML, L, CUP, TSP, TBSP, FL_OZ
- Count: PIECE, SLICE, CLOVE, HEAD, BUNCH, STALK, DOZEN
- Custom: CUSTOM

## Manual Mapping Required

Any units not in the above list will need manual mapping. Common mappings:
- 'g' → 'G'
- 'kg' → 'KG'
- 'ml' → 'ML'
- 'l' → 'L'
- 'cup' → 'CUP'
- 'tsp' → 'TSP'
- 'tbsp' → 'TBSP'
- 'oz' → 'OZ'
- 'lb' → 'LB'
- 'piece' → 'PIECE'
- 'slice' → 'SLICE'
- 'clove' → 'CLOVE'
- 'head' → 'HEAD'
- 'bunch' → 'BUNCH'
- 'stalk' → 'STALK'
- 'dozen' → 'DOZEN'
```

### 4.2 Category Mapping Report

```markdown
# Category Mapping Report

## Categories Found in SQLite Data

```sql
-- In SQLite
SELECT DISTINCT category FROM ingredient_master WHERE category IS NOT NULL;
```

## Recommended Category Standardization

Common categories to standardize:
- 'dairy' → 'Dairy'
- 'meat' → 'Meat'
- 'vegetables' → 'Vegetables'
- 'fruits' → 'Fruits'
- 'grains' → 'Grains'
- 'spices' → 'Spices'
- 'beverages' → 'Beverages'
- 'snacks' → 'Snacks'
- 'frozen' → 'Frozen'
- 'canned' → 'Canned'
```

## Step 5: Verification

### 5.1 Run Verification Script

After import, run the verification script (`03_verify.sql`) to check:
- Row counts match between SQLite and PostgreSQL
- Foreign key integrity
- Data type consistency

### 5.2 Manual Verification Steps

1. **Check household isolation**: Verify users can only see their household data
2. **Test RLS policies**: Ensure RLS is working correctly
3. **Verify indexes**: Check that performance indexes are created
4. **Test application**: Run your app against the new database

## Troubleshooting

### Common Issues

1. **UUID format errors**: Ensure all IDs are valid UUIDs
2. **Enum value errors**: Check that all enum values match the schema
3. **Foreign key violations**: Verify all referenced IDs exist
4. **Date format issues**: Ensure dates are in ISO format
5. **RLS blocking imports**: Use service role for imports

### Rollback Plan

If issues occur:
1. Keep SQLite database as backup
2. Document all changes made
3. Have rollback scripts ready
4. Test thoroughly before going live

## Post-Migration Tasks

1. **Update application configuration** to use PostgreSQL connection string
2. **Update Prisma schema** to use PostgreSQL provider
3. **Run Prisma generate** to update client
4. **Test all application features**
5. **Update deployment scripts**
6. **Monitor performance** and adjust indexes as needed

## Data Cleanup

After successful migration:
1. Archive SQLite database
2. Clean up migration files
3. Update documentation
4. Train team on new schema
