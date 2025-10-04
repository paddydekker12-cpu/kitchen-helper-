# EcoFridge - Smart Pantry Management System

A production-ready food waste reduction app built with Next.js 14, TypeScript, Prisma, and Supabase. Features multi-household support, smart recipe suggestions, and intelligent shopping list generation.

## 🏗️ Architecture Overview

### Tech Stack
- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: PostgreSQL (Supabase)
- **Authentication**: NextAuth.js with Supabase
- **Validation**: Zod schemas
- **State Management**: TanStack Query, Zustand
- **Testing**: Vitest
- **Monitoring**: Sentry (error tracking, performance monitoring)
- **PWA**: next-pwa (offline support, caching, installable app)

### Core Features
- **Multi-Household Support**: Users can belong to multiple households with role-based access
- **Smart Pantry Management**: Track items with expiry dates, locations, and quantities
- **Recipe System**: Create and share recipes with cookability scoring
- **Intelligent Shopping Lists**: Auto-generate lists based on recipes and pantry stock
- **Unit Conversion**: Smart conversion between different measurement units
- **Consumption Tracking**: Log when items are used for cooking or wasted

## 📊 Database Schema

### Key Entities
- **Users**: Authentication and profile data
- **Households**: Multi-tenant organization units
- **Household Members**: User-household relationships with roles
- **Ingredient Master**: Canonical ingredient database
- **Pantry Items**: User's food inventory
- **Recipes**: Cooking instructions with ingredients
- **Shopping Lists**: Generated shopping requirements
- **Consumption Logs**: Track food usage and waste

### Relationships
- Users ↔ Households (many-to-many via HouseholdMembers)
- Households → Pantry Items, Recipes, Shopping Lists (one-to-many)
- Recipes → Recipe Ingredients (one-to-many)
- Ingredient Master → Pantry Items, Recipe Ingredients (one-to-many)

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- PostgreSQL database (Supabase recommended)
- npm or yarn

### Installation

1. **Clone and install dependencies**
```bash
git clone <repository-url>
cd frontend-nextjs
npm install
```

2. **Set up environment variables**
```bash
cp env.example .env.local
```

Fill in your environment variables:
```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/ecofridge"

# Supabase (if using)
NEXT_PUBLIC_SUPABASE_URL="your-supabase-url"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-supabase-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"

# Sentry (Error & Performance Monitoring)
SENTRY_DSN="your-sentry-dsn"
SENTRY_ENV="development"
# Build-time vars for source maps (only on CI/build; do NOT commit real values)
SENTRY_AUTH_TOKEN="your-sentry-auth-token"
SENTRY_ORG="your-sentry-org"
SENTRY_PROJECT="your-sentry-project"
# Optional: Sentry performance sample rates
SENTRY_TRACES_SAMPLE_RATE=0.15
SENTRY_PROFILES_SAMPLE_RATE=0.0

# PWA
NEXT_PUBLIC_APP_NAME="Kitchen Helper"
NEXT_PUBLIC_APP_DESCRIPTION="Save food waste with smart pantry, shopping lists, and recipes."

# Optional: External APIs
OPENAI_API_KEY="your-openai-key" # For future AI features
```

3. **Set up the database**
```bash
# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Seed with sample data
npx prisma db seed
```

4. **Set up Supabase RLS (if using Supabase)**
```bash
# Run the RLS policies in your Supabase SQL editor
cat supabase/rls-policies.sql
```

5. **Start the development server**
```bash
npm run dev
```

Visit `http://localhost:3000` to see the application.

### Sentry Setup (Optional but Recommended)

1. **Create a Sentry project** at [sentry.io](https://sentry.io)
2. **Get your DSN** from the project settings
3. **Set environment variables** in your `.env.local`:
   ```env
   SENTRY_DSN="https://your-dsn@sentry.io/project-id"
   SENTRY_ENV="development"
   ```
4. **For production builds with source maps**, also set:
   ```env
   SENTRY_AUTH_TOKEN="your-auth-token"
   SENTRY_ORG="your-org-slug"
   SENTRY_PROJECT="your-project-slug"
   ```

The app includes:
- **Error tracking** for both client and server errors
- **Performance monitoring** with transaction sampling
- **Session replay** for debugging user interactions
- **Tunnel route** at `/monitoring` to bypass ad-blockers

#### Testing Sentry Integration

To verify Sentry is working correctly:

1. **Set up your Sentry DSN** in `.env.local`:
   ```env
   SENTRY_DSN="https://your-dsn@sentry.io/project-id"
   ```

2. **Visit the test page** at `/test-sentry` in your browser

3. **Run the error tests** to generate test errors:
   - Click "Test Client Error" to generate a client-side error
   - Click "Test Promise Rejection" to test unhandled promise rejections
   - Click "Test Server Error" to test server-side error tracking
   - Click "Test Performance Transaction" to test performance monitoring

4. **Check your Sentry dashboard**:
   - Go to your Sentry project → **Issues** tab to see captured errors
   - Go to **Performance** tab to see performance transactions
   - Go to **Replays** tab to see session replays (if enabled)

**Expected Results:**
- ✅ All test errors appear in Sentry Issues dashboard
- ✅ Performance transactions show up in Performance tab
- ✅ Session replays capture user interactions (if enabled)
- ✅ Server errors are properly tagged with request context

### PWA Features

The app is configured as a Progressive Web App with:
- **Offline support** with intelligent caching strategies
- **Installable** on mobile devices and desktop
- **Service worker** for background sync and caching
- **Offline page** shown when network is unavailable

**Runtime Caching Rules:**
- Google Fonts: Cache First (1 year)
- Next.js static assets: Cache First (30 days)
- Images: Stale While Revalidate
- API calls: Network First (10 minutes)
- Pages: Network First (7 days)

#### Testing Offline Mode

To test the PWA offline functionality:

1. **Build and start the production server:**
   ```bash
   npm run build
   npm start
   ```

2. **Visit the app in Chrome** and navigate to:
   - Pantry page (`/pantry`)
   - Shopping lists page (`/shopping`)
   - Any other pages you want to cache

3. **Open Chrome DevTools** (F12) and go to:
   - **Application tab** → **Service Workers**
   - Verify the service worker is registered and active
   - **Application tab** → **Storage** → **Cache Storage**
   - Check that caches are populated (pages, api-cache, next-static, etc.)

4. **Test offline mode:**
   - **Network tab** → Check "Offline" checkbox
   - Refresh the page or navigate to cached pages
   - The app should load from cache and show the offline page for uncached routes

5. **Verify caching behavior:**
   - **Application tab** → **Storage** → **Cache Storage**
   - Expand each cache to see what's stored
   - **Network tab** → Uncheck "Offline" and refresh to see network requests resume

**Expected Behavior:**
- ✅ Cached pages (pantry, shopping lists) load instantly offline
- ✅ API calls show cached responses when offline
- ✅ Static assets (CSS, JS, images) load from cache
- ✅ Unvisited pages show the offline fallback page
- ✅ Service worker handles background sync when connection returns

## 🧪 Testing

Run the test suite:
```bash
# Unit tests
npm run test

# Test with coverage
npm run test:coverage

# Test Sentry and PWA integrations
npm run test:integrations

# E2E tests (if configured)
npm run test:e2e
```

### Integration Testing

The `test:integrations` script checks if Sentry and PWA are properly configured:
- Verifies environment variables are set
- Checks if required packages are installed
- Validates configuration files exist
- Provides next steps for testing

## 📁 Project Structure

```
frontend-nextjs/
├── app/                          # Next.js App Router
│   ├── api/                      # API route handlers
│   │   ├── pantry/              # Pantry management endpoints
│   │   ├── recipes/             # Recipe CRUD and cooking
│   │   └── shopping-lists/      # Shopping list generation
│   ├── pantry/                  # Pantry management pages
│   ├── recipes/                 # Recipe pages
│   └── shopping/                # Shopping list pages
├── components/                   # React components
│   ├── ui/                      # shadcn/ui components
│   └── ...                      # Feature components
├── lib/                         # Utility libraries
│   ├── validation/              # Zod schemas
│   ├── units/                   # Unit conversion system
│   └── auth.ts                  # NextAuth configuration
├── prisma/                      # Database schema and migrations
│   ├── schema.prisma            # Prisma schema
│   ├── migrations/              # Database migrations
│   └── seed.ts                  # Sample data
├── src/                         # Source code
│   └── lib/                     # Shared utilities
└── supabase/                    # Supabase configuration
    └── rls-policies.sql         # Row Level Security policies
```

## 🔧 API Endpoints

### Pantry Management
- `POST /api/pantry/batch-upsert` - Create/update multiple pantry items
- `GET /api/pantry` - List pantry items with filtering
- `PATCH /api/pantry/[id]` - Update pantry item
- `DELETE /api/pantry/[id]` - Delete pantry item

### Recipe Management
- `GET /api/recipes` - List recipes with cookability scoring
- `POST /api/recipes` - Create new recipe
- `GET /api/recipes/[id]` - Get recipe details
- `PATCH /api/recipes/[id]` - Update recipe
- `POST /api/recipes/[id]/cook` - Cook recipe (decrement pantry)

### Shopping Lists
- `POST /api/shopping-lists/generate` - Generate from recipes
- `GET /api/shopping-lists` - List shopping lists
- `PATCH /api/shopping-lists/[id]/items/[itemId]` - Update list item
- `DELETE /api/shopping-lists/[id]/items/[itemId]` - Remove list item

## 🔐 Security & Permissions

### Row Level Security (RLS)
All database tables have RLS enabled with policies that:
- Restrict access to household members only
- Allow owners to manage household settings
- Enable public recipe sharing
- Protect user data isolation

### Authentication Flow
1. User signs in via NextAuth.js
2. Session contains user ID from Supabase Auth
3. API routes verify user membership in households
4. Database queries filtered by RLS policies

## 🧮 Unit Conversion System

The app includes a robust unit conversion system:

### Supported Unit Groups
- **Mass**: g, kg, lb, oz
- **Volume**: ml, L, cup, tbsp, tsp
- **Count**: piece, slice, clove
- **Length**: cm, m, in, ft
- **Temperature**: °C, °F

### Features
- Automatic conversion between compatible units
- Cross-group conversion prevention (safety)
- Precision control for calculations
- Extensible conversion mapping

### Usage Example
```typescript
import { convertUnit } from '@/lib/units/conversion';

const result = await convertUnit(2, 'kg', 'g');
// { success: true, convertedQuantity: 2000, unit: 'g', factor: 1000 }
```

## 🎯 Core Business Logic

### Cookability Scoring
Recipes receive a cookability score (0-100%) based on:
- Percentage of required ingredients available in pantry
- Optional ingredients excluded from calculation
- Real-time pantry stock levels

### Shopping List Generation
When generating shopping lists:
1. Aggregate ingredients from selected recipes
2. Check current pantry stock levels
3. Calculate shortages considering unit conversions
4. Create shopping list with missing quantities
5. Optionally include optional ingredients

### Cooking Workflow
When cooking a recipe:
1. Validate ingredient availability
2. Calculate required quantities (adjust for servings)
3. Decrement pantry items atomically
4. Log consumption for tracking
5. Handle shortages gracefully

## 🚀 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Docker
```bash
# Build image
docker build -t ecofridge .

# Run container
docker run -p 3000:3000 ecofridge
```

### Manual Deployment
```bash
# Build for production
npm run build

# Start production server
npm start
```

## 🔮 Future Enhancements

### Planned Features
- **AI Integration**: OpenAI-powered recipe suggestions and waste reduction tips
- **Barcode Scanning**: Mobile app integration for easy item addition
- **Receipt OCR**: Automatic pantry updates from grocery receipts
- **Gamification**: "Leftover Hero" badges and waste reduction challenges
- **Analytics**: Detailed waste tracking and cost analysis
- **Social Features**: Recipe sharing and household collaboration

### Technical Improvements
- **Real-time Updates**: WebSocket integration for live pantry updates
- **Offline Support**: PWA capabilities for mobile usage
- **Advanced Search**: Elasticsearch integration for recipe discovery
- **Image Recognition**: AI-powered food identification from photos

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Write tests for new features
- Use conventional commit messages
- Update documentation for API changes

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: Check this README and inline code comments
- **Issues**: Open a GitHub issue for bugs or feature requests
- **Discussions**: Use GitHub Discussions for questions and ideas

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Database powered by [Prisma](https://prisma.io/)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Hosted on [Vercel](https://vercel.com/)
- Database hosted on [Supabase](https://supabase.com/)

---

**Happy cooking and reducing food waste! 🍽️♻️**