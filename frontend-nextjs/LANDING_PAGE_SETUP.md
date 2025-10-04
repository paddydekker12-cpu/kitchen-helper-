# Landing Page Setup Instructions

## Environment Setup

Create a `.env.local` file in the `frontend-nextjs` directory with the following variables:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here

# Database URL for Prisma (if using direct PostgreSQL connection)
DATABASE_URL=your_postgresql_connection_string_here

# Sentry (optional)
SENTRY_DSN=
SENTRY_ENV=development

# PWA
NEXT_PUBLIC_APP_NAME=Kitchen Helper
NEXT_PUBLIC_APP_DESCRIPTION=Save food waste with smart pantry, shopping lists, and recipes.
```

## Database Migration

After setting up your environment variables, run the migration to create the waitlist_signups table:

```bash
cd frontend-nextjs
npx prisma migrate dev --name add_waitlist_signups
```

## Supabase Table Setup

If you're using Supabase, create the `waitlist_signups` table with this SQL:

```sql
CREATE TABLE waitlist_signups (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  source TEXT,
  metadata JSONB
);

-- Enable RLS (Row Level Security)
ALTER TABLE waitlist_signups ENABLE ROW LEVEL SECURITY;

-- Allow public inserts for waitlist signups
CREATE POLICY "Allow public waitlist signups" ON waitlist_signups
  FOR INSERT WITH CHECK (true);
```

## Running the Landing Page

1. Install dependencies: `npm install`
2. Set up environment variables (see above)
3. Run the development server: `npm run dev`
4. Visit: `http://localhost:3000/landing`

## Features Implemented

✅ **Landing Page Components:**
- Headline: "Save food. Save money. Eat better."
- Mission statement subhead
- Email capture form with validation
- Hero image with mock app UI cards
- Privacy disclaimer in footer

✅ **Email Capture:**
- Form validation using Zod
- API endpoint at `/api/waitlist`
- Supabase integration for storing emails
- Toast notifications for success/error states
- Duplicate email handling

✅ **Styling:**
- Modern, responsive design with TailwindCSS
- Mobile-first approach
- Clean typography and spacing
- Interactive elements with hover states
- Accessibility considerations

## Testing the Email Signup

1. Fill out the email form on the landing page
2. Submit the form
3. Check your Supabase `waitlist_signups` table for the new entry
4. Test duplicate email handling by submitting the same email again

## Next Steps

- Set up your Supabase project and get the URL/keys
- Create the database table (see SQL above)
- Update environment variables
- Run the migration
- Test the landing page functionality
