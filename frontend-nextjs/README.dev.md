# Kitchen Helper - Development Setup Guide

This guide will help you set up and run the Kitchen Helper app locally for development.

## Prerequisites

- Node.js 18+ and npm
- A Supabase account and project
- Git

## Quick Start

### 1. Environment Configuration

Copy the example environment file and configure your Supabase credentials:

```bash
cp env.local.example .env.local
```

Edit `.env.local` with your Supabase project details:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# Optional: Sentry monitoring
SENTRY_DSN=your-sentry-dsn
SENTRY_ENV=development
# Build-time vars for source maps (only on CI/build; do NOT commit real values)
SENTRY_AUTH_TOKEN=
SENTRY_ORG=
SENTRY_PROJECT=
# Optional: Sentry performance sample rates
SENTRY_TRACES_SAMPLE_RATE=0.15
SENTRY_PROFILES_SAMPLE_RATE=0.0

# PWA Configuration
NEXT_PUBLIC_APP_NAME=Kitchen Helper
NEXT_PUBLIC_APP_DESCRIPTION=Save food waste with smart pantry, shopping lists, and recipes.
```

**Important**: Never commit your `.env.local` file or expose your service role key to the client!

### 2. Database Setup

#### Step 1: Create Database Schema

1. Go to your Supabase project dashboard
2. Navigate to the SQL Editor
3. Copy and paste the contents of `supabase/01_schema_rls.sql`
4. Click "Run" to execute the script

This will create:
- All necessary tables (households, products, pantry_items, recipes, etc.)
- Proper indexes for performance
- Row Level Security (RLS) policies
- Triggers for automatic timestamp updates

#### Step 2: Seed Demo Data

1. In the same SQL Editor
2. Copy and paste the contents of `supabase/02_seed.sql`
3. Click "Run" to execute the script

This will populate your database with:
- 1 demo household with 2 members
- 21 sample products/ingredients
- 18 pantry items across different locations
- 6 recipes (1 public, 5 household-specific)
- 1 active shopping list with 10 items

### 3. Install Dependencies

```bash
npm install
```

### 4. Generate Prisma Client (Optional)

If you plan to use Prisma for server-side operations:

```bash
npm run db:generate
```

### 5. Start Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## Testing the Setup

### Verify Data Loading

1. Visit `/pantry` - You should see 18 pantry items organized by category
2. Visit `/recipes` - You should see 6 recipes (including 1 public recipe)
3. Visit `/shopping` - You should see 1 shopping list with 10 items

### Test Different States

#### Loading States
- Disable your network connection briefly to see loading skeletons
- Enable network to see data populate

#### Error States
- Temporarily change your `NEXT_PUBLIC_SUPABASE_URL` to an invalid URL
- Refresh the page to see error banners
- Restore the correct URL and refresh

#### Empty States
- Clear all data from a table in Supabase
- Refresh the relevant page to see empty state components

### Simulate Offline/Online

1. Open Chrome DevTools (F12)
2. Go to Network tab
3. Check "Offline" to simulate network issues
4. Uncheck to restore connectivity

### Test Sentry Error Monitoring

1. Visit `/debug-sentry` to access the Sentry test page
2. Click different buttons to trigger various types of errors:
   - **Throw Client Error**: Triggers an unhandled client-side error
   - **Throw Async Error**: Triggers an unhandled async error
   - **Capture Exception**: Manually captures an exception
   - **Capture Message**: Sends a test message to Sentry
   - **Test Server Error**: Triggers a server-side error via API
3. Check your Sentry dashboard for captured errors (requires `SENTRY_DSN` to be set)
4. Errors will only be sent to Sentry if the DSN is configured in your environment

### Test PWA Features

#### Install the App
1. Open the app in Chrome/Edge
2. Look for the "Install" button in the address bar or browser menu
3. Click "Install" to add the app to your home screen/desktop
4. Launch the installed app to test standalone mode

#### Test Offline Functionality
1. Install the PWA (see above)
2. Open Chrome DevTools (F12)
3. Go to Application tab → Service Workers
4. Verify the service worker is registered and running
5. Go to Network tab and check "Offline"
6. Try navigating to different pages:
   - `/pantry` - Should show cached data
   - `/recipes` - Should show cached recipes
   - `/shopping` - Should show cached shopping lists
   - `/offline` - Should show the offline page for uncached routes
7. Uncheck "Offline" to restore connectivity

#### Lighthouse PWA Audit
1. Open Chrome DevTools (F12)
2. Go to Lighthouse tab
3. Select "Progressive Web App" category
4. Click "Generate report"
5. Verify the app passes basic PWA criteria:
   - ✅ Fast and reliable
   - ✅ Installable
   - ✅ PWA optimized

## Development Workflow

### Making Changes

1. **Database Changes**: Update `supabase/01_schema_rls.sql` and run in Supabase
2. **Data Changes**: Update `supabase/02_seed.sql` and run in Supabase
3. **Frontend Changes**: Edit components and pages in `app/` directory
4. **Data Functions**: Update functions in `lib/data/` directory

### Testing

Run unit tests:
```bash
npm test
```

Run tests with coverage:
```bash
npm run test:coverage
```

Run tests in watch mode:
```bash
npm run test:ui
```

### Type Checking

```bash
npm run type-check
```

### Linting

```bash
npm run lint
```

## Project Structure

```
frontend-nextjs/
├── app/                    # Next.js App Router pages
│   ├── pantry/            # Pantry management
│   ├── recipes/           # Recipe browsing
│   ├── shopping/          # Shopping lists
│   └── api/               # API routes
├── components/            # Reusable UI components
│   ├── ui/               # shadcn/ui components
│   └── [feature]/        # Feature-specific components
├── lib/                  # Utility libraries
│   ├── data/             # React Query hooks and data functions
│   ├── supabase/         # Supabase client configurations
│   ├── units/            # Unit conversion utilities
│   └── utils.ts          # General utilities
├── supabase/             # Database schema and seed data
│   ├── 01_schema_rls.sql # Complete database schema
│   └── 02_seed.sql       # Demo data
└── prisma/               # Prisma schema (optional)
    └── schema.prisma     # Database models
```

## Key Features Implemented

### ✅ Completed Features

1. **Database Schema**: Complete Supabase setup with RLS
2. **Authentication**: Supabase Auth integration (demo mode)
3. **Pantry Management**: View, add, update, delete pantry items
4. **Recipe System**: Browse recipes with ingredients
5. **Shopping Lists**: Create and manage shopping lists
6. **Real-time Updates**: Supabase realtime subscriptions
7. **Unit Conversions**: Comprehensive unit normalization
8. **Loading States**: Skeleton loaders and error handling
9. **Responsive Design**: Mobile-first Tailwind CSS
10. **Type Safety**: Full TypeScript coverage
11. **Error Monitoring**: Sentry integration for client & server errors
12. **Progressive Web App**: Offline support, installable, caching

### 🔄 Demo Mode

The app currently runs in demo mode using:
- `TEMP_HOUSEHOLD_ID = '00000000-0000-0000-0000-000000000001'`
- This allows testing without authentication setup

### 🚀 Future Enhancements

- User authentication and household management
- Barcode scanning integration
- AI-powered recipe suggestions
- Smart shopping list generation
- Expiry date notifications
- Nutritional information
- Meal planning features

## Troubleshooting

### Common Issues

#### "Missing Supabase environment variables"
- Ensure `.env.local` exists and contains all required variables
- Check that variable names match exactly (case-sensitive)

#### "Failed to fetch pantry items"
- Verify your Supabase URL and keys are correct
- Check that you've run the database setup scripts
- Ensure RLS policies allow access to the demo household

#### "No data showing"
- Confirm you've run both SQL scripts in the correct order
- Check Supabase Table Editor to see if data exists
- Verify the `TEMP_HOUSEHOLD_ID` matches the seeded household ID

#### "Tests failing"
- Run `npm install` to ensure all dependencies are installed
- Check that your Node.js version is 18+

### Getting Help

1. Check the browser console for error messages
2. Verify your Supabase project is active and accessible
3. Ensure all environment variables are correctly set
4. Review the SQL scripts for any syntax errors

## Environment Variables Reference

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-only) | Yes |
| `SENTRY_DSN` | Sentry error tracking DSN | No |
| `SENTRY_ENV` | Environment name for Sentry | No |
| `SENTRY_AUTH_TOKEN` | Sentry auth token for source maps (build only) | No |
| `SENTRY_ORG` | Sentry organization slug (build only) | No |
| `SENTRY_PROJECT` | Sentry project slug (build only) | No |
| `SENTRY_TRACES_SAMPLE_RATE` | Performance monitoring sample rate (0-1) | No |
| `SENTRY_PROFILES_SAMPLE_RATE` | Profiling sample rate (0-1) | No |
| `NEXT_PUBLIC_APP_NAME` | PWA app name | No |
| `NEXT_PUBLIC_APP_DESCRIPTION` | PWA app description | No |

## Database Schema Overview

### Core Tables

- **households**: User groups/families
- **household_members**: User membership in households
- **products**: Master list of ingredients/products
- **pantry_items**: Current inventory items
- **recipes**: Recipe definitions
- **recipe_ingredients**: Ingredients for each recipe
- **shopping_lists**: Shopping list containers
- **shopping_list_items**: Individual shopping items

### Security

- Row Level Security (RLS) enabled on all tables
- Users can only access data from their household
- Service role can bypass RLS for admin operations
- Proper foreign key constraints and cascading deletes

## Performance Considerations

- Indexes on frequently queried columns
- React Query caching for optimal UX
- Optimistic updates for better perceived performance
- Skeleton loading states for smooth transitions

---

**Happy coding!** 🍳✨

For questions or issues, check the troubleshooting section above or review the source code in the respective directories.
