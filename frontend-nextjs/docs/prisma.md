# Prisma Setup & Migration Notes

## Overview

This document describes the Prisma setup for the Kitchen Helper app. The Prisma schema mirrors the Supabase database structure created in `01_schema_rls.sql`.

## Prerequisites

1. Ensure you have the Supabase database set up with the schema from `01_schema_rls.sql`
2. Configure your `DATABASE_URL` in `.env.local` to point to your Supabase PostgreSQL database

## Database URL Format

```bash
DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres"
```

You can find this connection string in your Supabase project settings under "Database" → "Connection string" → "URI".

## Commands

### Generate Prisma Client
```bash
npx prisma generate
```

### Create Migration (if needed)
```bash
npx prisma migrate dev --name "initial_schema"
```

**Note**: Since we're using Supabase as our database and the schema is already created via SQL, you typically won't need to run migrations. The `prisma generate` command is sufficient to create the client.

### View Database in Prisma Studio
```bash
npx prisma studio
```

This opens a web interface at `http://localhost:5555` where you can browse and edit your database records.

### Reset Database (if needed)
```bash
npx prisma migrate reset
```

**Warning**: This will delete all data and recreate the database. Only use in development.

## Usage Notes

- **Server-side only**: Prisma Client should only be used in server-side code (API routes, server actions, etc.)
- **Client-side data**: Use Supabase client for client-side data fetching and real-time features
- **Type safety**: Prisma provides excellent TypeScript types for all your models
- **Relations**: The schema includes all necessary relations between models

## Model Relationships

- `Household` → `HouseholdMember[]`, `PantryItem[]`, `Recipe[]`, `ShoppingList[]`
- `Product` → `PantryItem[]`, `RecipeIngredient[]`, `ShoppingListItem[]`
- `Recipe` → `RecipeIngredient[]`
- `ShoppingList` → `ShoppingListItem[]`

## Important Considerations

1. **RLS Compatibility**: The Prisma schema is designed to work with Supabase RLS policies
2. **UUID Types**: All IDs use UUID type for consistency with Supabase
3. **Timestamps**: Uses `@updatedAt` for automatic timestamp management
4. **Cascade Deletes**: Proper cascade relationships for data integrity
5. **Enums**: Type-safe enums for status fields and categories

## Troubleshooting

### Connection Issues
- Verify your `DATABASE_URL` is correct
- Check that your Supabase project is active
- Ensure the database schema has been applied

### Type Issues
- Run `npx prisma generate` after schema changes
- Restart your TypeScript server in your IDE
- Check that imports are using the generated types

### Migration Issues
- Since we're using Supabase, prefer SQL schema changes over Prisma migrations
- Use `prisma db push` if you need to sync schema changes
- Always backup your data before running destructive operations
