# Kitchen Helper API - Phase 2 Server Layer

This document describes the complete server layer implementation for the Pantry → Recipes → Shopping Lists flow in the Kitchen Helper app.

## Architecture Overview

- **Framework**: Next.js 14 App Router with TypeScript
- **Database**: Prisma with Supabase Postgres
- **Authentication**: Supabase Auth JWT
- **Validation**: Zod schemas with comprehensive error handling
- **State Management**: TanStack Query-friendly JSON APIs
- **Units**: Type-safe conversion system with cross-unit support

## Project Structure

```
src/
├── lib/
│   ├── auth/
│   │   └── getUser.ts              # JWT extraction utility
│   ├── http/
│   │   └── json.ts                 # Response helpers
│   ├── validation/
│   │   ├── pantry.ts               # Pantry validation schemas
│   │   ├── recipes.ts              # Recipe validation schemas
│   │   └── shopping.ts             # Shopping list validation schemas
│   ├── units/
│   │   └── conversion.ts           # Unit conversion utilities
│   ├── types/
│   │   ├── dto.ts                  # Data Transfer Objects
│   │   └── mappers.ts              # Prisma to DTO mappers
│   └── queryKeys.ts                # TanStack Query keys
├── services/
│   ├── pantry.ts                   # Pantry business logic
│   ├── recipes.ts                  # Recipe business logic
│   └── shopping.ts                 # Shopping list business logic
└── db.ts                           # Prisma client

app/api/
├── pantry/
│   ├── route.ts                    # GET (list), POST (batch upsert)
│   ├── [id]/route.ts               # PATCH, DELETE
│   └── consume/route.ts            # POST (consume item)
├── recipes/
│   ├── route.ts                    # GET (search), POST (create)
│   ├── [id]/route.ts               # PATCH, DELETE
│   └── [id]/cook/route.ts          # POST (cook recipe)
└── shopping-lists/
    ├── route.ts                    # GET (list), POST (create)
    ├── [id]/route.ts               # GET, PATCH, DELETE
    ├── [id]/items/[itemId]/route.ts # PATCH, DELETE items
    └── generate/route.ts           # POST (generate from recipes)
```

## Setup Instructions

### 1. Environment Variables

```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
DATABASE_URL=your_postgres_connection_string
```

### 2. Dependencies

```bash
npm install @prisma/client @supabase/supabase-js zod
npm install -D prisma
```

### 3. Database Setup

```bash
# Generate Prisma client
npx prisma generate

# Run migrations (assuming Phase 1 schema is applied)
npx prisma db push

# Seed sample data
npx prisma db seed
```

### 4. Development Server

```bash
npm run dev
```

## API Endpoints

### Authentication

All endpoints require a valid JWT token in the Authorization header:

```bash
Authorization: Bearer <jwt_token>
```

### Pantry Management

#### List Pantry Items
```bash
GET /api/pantry?location=fridge&expiringSoon=true&search=milk&limit=25&cursor=abc123
```

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "productId": "uuid",
      "productName": "Organic Milk",
      "quantity": 2.5,
      "unit": "l",
      "location": "fridge",
      "expiryDate": "2024-01-15T00:00:00.000Z",
      "expiringSoon": true,
      "daysUntilExpiry": 3,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z",
      "householdId": "uuid"
    }
  ]
}
```

#### Batch Upsert Pantry Items
```bash
POST /api/pantry
Content-Type: application/json

{
  "items": [
    {
      "productId": "uuid",
      "quantity": 2.5,
      "unit": "l",
      "location": "fridge",
      "expiryDate": "2024-01-15T00:00:00.000Z",
      "notes": "Organic brand"
    },
    {
      "customName": "Homemade Bread",
      "quantity": 1,
      "unit": "piece",
      "location": "pantry",
      "notes": "Baked yesterday"
    }
  ]
}
```

**Response:**
```json
{
  "data": {
    "created": [...],
    "updated": [...],
    "errors": []
  }
}
```

#### Consume Pantry Item
```bash
POST /api/pantry/consume
Content-Type: application/json

{
  "pantryItemId": "uuid",
  "deltaQty": 0.5,
  "unit": "l"
}
```

**Response (Success):**
```json
{
  "data": {
    "success": true,
    "shortages": [],
    "consumedItems": [
      {
        "pantryItemId": "uuid",
        "consumedQty": 0.5,
        "remainingQty": 2.0,
        "unit": "l"
      }
    ]
  }
}
```

**Response (Shortage):**
```json
{
  "data": {
    "success": false,
    "shortages": [
      {
        "pantryItemId": "uuid",
        "productName": "Organic Milk",
        "neededQty": 0.5,
        "unit": "l",
        "availableQty": 0.2
      }
    ],
    "consumedItems": []
  }
}
```

### Recipe Management

#### Search Recipes
```bash
GET /api/recipes?q=pasta&tags=italian,dinner&isPublic=true&limit=25
```

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Spaghetti Carbonara",
      "description": "Classic Italian pasta dish",
      "instructions": "1. Boil pasta...",
      "servings": 4,
      "tags": ["italian", "dinner", "pasta"],
      "isPublic": true,
      "cookability": {
        "percentage": 75,
        "missingCount": 1,
        "totalIngredients": 4,
        "canCook": false
      },
      "ingredients": [
        {
          "id": "uuid",
          "productId": "uuid",
          "productName": "Spaghetti",
          "requiredQty": 400,
          "unit": "g",
          "optional": false
        }
      ],
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z",
      "createdBy": "uuid"
    }
  ]
}
```

#### Create Recipe
```bash
POST /api/recipes
Content-Type: application/json

{
  "title": "Chicken Stir Fry",
  "description": "Quick and healthy stir fry",
  "instructions": "1. Heat oil in wok...",
  "servings": 2,
  "tags": ["asian", "quick", "healthy"],
  "isPublic": false,
  "householdId": "uuid",
  "ingredients": [
    {
      "productId": "uuid",
      "requiredQty": 300,
      "unit": "g",
      "optional": false
    },
    {
      "freeText": "Bell Peppers",
      "requiredQty": 2,
      "unit": "piece",
      "optional": true
    }
  ]
}
```

#### Cook Recipe
```bash
POST /api/recipes/uuid/cook
Content-Type: application/json

{}
```

**Response (Success):**
```json
{
  "data": {
    "success": true,
    "message": "Recipe cooked successfully!"
  }
}
```

**Response (Insufficient Ingredients):**
```json
{
  "data": {
    "success": false,
    "shortages": [
      {
        "productName": "Chicken Breast",
        "neededQty": 200,
        "unit": "g"
      }
    ],
    "message": "Insufficient ingredients to cook this recipe"
  }
}
```

### Shopping List Management

#### Generate Shopping List from Recipes
```bash
POST /api/shopping-lists/generate
Content-Type: application/json

{
  "householdId": "uuid",
  "recipeIds": ["uuid1", "uuid2"],
  "name": "Weekly Meal Prep"
}
```

**Response:**
```json
{
  "data": {
    "id": "uuid",
    "name": "Weekly Meal Prep",
    "description": "Generated from 2 recipe(s)",
    "status": "draft",
    "householdId": "uuid",
    "generatedFrom": {
      "recipeIds": ["uuid1", "uuid2"],
      "recipeNames": ["Chicken Stir Fry", "Pasta Carbonara"]
    },
    "totalItems": 8,
    "items": [
      {
        "id": "uuid",
        "productId": "uuid",
        "productName": "Chicken Breast",
        "quantity": 500,
        "unit": "g",
        "isPurchased": false,
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z",
    "createdBy": "uuid"
  }
}
```

#### Update Shopping List Item
```bash
PATCH /api/shopping-lists/uuid/items/item-uuid
Content-Type: application/json

{
  "quantity": 600,
  "unit": "g",
  "isPurchased": true
}
```

## Error Handling

### Standard Error Response Format

```json
{
  "error": {
    "code": "BAD_REQUEST",
    "message": "Validation failed",
    "details": {
      "field": "quantity",
      "expected": "number >= 0",
      "received": "-5"
    }
  }
}
```

### HTTP Status Codes

- **200**: Success
- **400**: Bad Request (validation errors)
- **401**: Unauthorized (missing/invalid JWT)
- **403**: Forbidden (insufficient permissions)
- **404**: Not Found (resource doesn't exist or not visible)
- **409**: Conflict (duplicate constraints)
- **500**: Internal Server Error

### Common Error Scenarios

#### Validation Errors
```json
{
  "error": {
    "code": "BAD_REQUEST",
    "message": "Either productId or customName must be provided",
    "details": {
      "field": "productId",
      "code": "custom"
    }
  }
}
```

#### Unit Conversion Errors
```json
{
  "error": {
    "code": "BAD_REQUEST",
    "message": "Cannot convert from g to ml - incompatible unit groups"
  }
}
```

#### Access Denied
```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Resource not found"
  }
}
```

## Unit Conversion System

### Supported Unit Groups

- **Mass**: g, kg, mg, oz, lb
- **Volume**: ml, l, fl oz, pt, qt, gal
- **Spoons**: tsp, tbsp, cup
- **Piece**: piece, pcs

### Conversion Examples

```typescript
import { convert, canConvert } from '@/lib/units/conversion';

// Check if conversion is possible
canConvert('g', 'kg'); // true
canConvert('g', 'ml'); // false

// Convert quantities
convert(1000, 'g', 'kg'); // 1
convert(2, 'tbsp', 'tsp'); // 6
```

## Security & Multi-tenancy

### Row Level Security (RLS)

- All database queries respect Supabase RLS policies
- Users can only access resources from their households
- Public recipes are accessible to all authenticated users
- 404 responses for resources not visible under RLS (prevents data leakage)

### Household Scoping

- Never trust client-provided `householdId` on mutations
- Always verify household membership before operations
- Derive household context from existing rows when possible

## Performance Considerations

### Pagination

- Default limit: 25 items
- Cursor-based pagination for consistent results
- Configurable limits (max 100)

### Database Optimization

- Composite indexes on frequently queried fields
- Selective field loading to avoid overfetching
- Transactional operations for data consistency

### Caching Strategy

- TanStack Query keys designed for efficient cache invalidation
- Optimistic updates for better UX
- Background refetching for stale data

## Testing Examples

### Create and Search Recipe

```bash
# Create a recipe
curl -X POST http://localhost:3000/api/recipes \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Pasta",
    "instructions": "Boil water, add pasta, cook 8 minutes",
    "servings": 2,
    "ingredients": [
      {
        "freeText": "Pasta",
        "requiredQty": 200,
        "unit": "g"
      }
    ]
  }'

# Search for the recipe
curl "http://localhost:3000/api/recipes?q=pasta" \
  -H "Authorization: Bearer $JWT_TOKEN"
```

### Generate Shopping List

```bash
# Generate shopping list from recipes
curl -X POST http://localhost:3000/api/shopping-lists/generate \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "householdId": "your-household-id",
    "recipeIds": ["recipe-id-1", "recipe-id-2"]
  }'
```

### Consume Pantry Item with Shortage

```bash
# Try to consume more than available
curl -X POST http://localhost:3000/api/pantry/consume \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "pantryItemId": "pantry-item-id",
    "deltaQty": 10,
    "unit": "kg"
  }'
```

## Integration Notes

### Frontend Integration

- Use TanStack Query with the provided query keys
- Implement optimistic updates for better UX
- Handle error states with proper user feedback
- Use the unit conversion utilities for display

### Database Schema Requirements

This implementation assumes the following Phase 1 schema tables exist:
- `households` with RLS policies
- `household_members` for access control
- `products` for standardized items
- `pantry_items` with proper indexes
- `recipes` and `recipe_ingredients`
- `shopping_lists` and `shopping_list_items`
- `consumption_logs` for tracking usage

### Future Enhancements

- Add product pricing for cost estimation
- Implement barcode scanning integration
- Add recipe rating and review system
- Extend unit conversion with more units
- Add batch operations for better performance
- Implement real-time updates with WebSockets

## Troubleshooting

### Common Issues

1. **JWT Token Issues**: Ensure Supabase service role key is correctly configured
2. **RLS Policy Errors**: Verify household membership and RLS policies
3. **Unit Conversion Errors**: Check unit compatibility before conversion
4. **Transaction Failures**: Ensure proper error handling in service layer

### Debug Mode

Enable detailed logging by setting:
```bash
DEBUG=kitchen-helper:*
```

This will provide detailed information about database queries, validation errors, and business logic flow.
