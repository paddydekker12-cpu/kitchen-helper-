# Auth & Household Setup Guide

This guide walks you through setting up the complete authentication and household onboarding system for the Kitchen Helper app.

## Prerequisites

- Node.js 18+ installed
- Supabase account and project
- Git repository cloned

## 1. Environment Setup

Create a `.env.local` file in the `frontend-nextjs` directory:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Optional: For server-side operations
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

## 2. Database Setup

### Step 1: Apply Database Schema

Run these SQL scripts in your Supabase SQL Editor in order:

1. **`supabase/01_schema_rls.sql`** - Creates all tables and RLS policies
2. **`supabase/03_add_invite_codes.sql`** - Adds invite_code column to households
3. **`supabase/04_update_rls_invite_codes.sql`** - Updates RLS policies for invite codes

### Step 2: Verify Tables Created

Check that these tables exist in your Supabase dashboard:
- `households`
- `household_members` 
- `pantry_items`
- `recipes`
- `shopping_lists`
- `shopping_list_items`
- `products`
- `recipe_ingredients`

### Step 3: Verify RLS Enabled

In Supabase dashboard → Authentication → Policies, verify that RLS is enabled on all tables.

## 3. Install Dependencies

```bash
cd frontend-nextjs
npm install
```

## 4. Run the Application

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## 5. Test the Auth Flow

### Test User Registration & Login

1. Navigate to `http://localhost:3000/login`
2. Create a new account with a test email
3. Check your email for the confirmation link (if email confirmation is enabled)
4. Sign in with your credentials

### Test Household Onboarding

1. After login, you should be redirected to `/onboarding`
2. Create a new household:
   - Enter household name: "Test Family"
   - Note the generated invite code
3. Verify you're redirected to `/pantry`

### Test Multi-User Household

1. Open an incognito window
2. Create a second account with a different email
3. Go to `/onboarding` and choose "Join Household"
4. Enter the invite code from the first user
5. Verify both users can see the same household data

## 6. File Structure Overview

```
frontend-nextjs/
├── app/
│   ├── (auth)/
│   │   └── login/
│   │       └── page.tsx          # Login/signup page
│   ├── onboarding/
│   │   └── page.tsx              # Household setup page
│   ├── api/
│   │   └── households/
│   │       ├── route.ts          # Create/get household
│   │       ├── join/
│   │       │   └── route.ts      # Join household
│   │       └── invite/
│   │           └── route.ts      # Manage invite codes
│   └── layout.tsx                # Main layout with navigation
├── components/
│   ├── nav/
│   │   └── app-nav.tsx           # Main navigation
│   └── household/
│       └── household-banner.tsx  # Banner for users without households
├── lib/
│   ├── auth/
│   │   ├── getUser.ts            # Server-side user utilities
│   │   └── actions.ts            # Server actions for auth
│   ├── households.ts             # Household management utilities
│   └── supabase/
│       ├── client.ts             # Browser client
│       └── server.ts             # Server client
├── middleware.ts                 # Route protection middleware
└── supabase/
    ├── 01_schema_rls.sql         # Main database schema
    ├── 03_add_invite_codes.sql   # Invite code migration
    └── 04_update_rls_invite_codes.sql # RLS policy updates
```

## 7. Key Features Implemented

### Authentication
- ✅ Email/password authentication with Supabase Auth
- ✅ Protected routes with middleware
- ✅ Server-side user session management
- ✅ Automatic redirects for unauthenticated users

### Household Management
- ✅ Create new households
- ✅ Join existing households via invite codes
- ✅ Generate and reset invite codes
- ✅ Household membership validation

### User Interface
- ✅ Clean, modern login/signup forms
- ✅ Household onboarding flow
- ✅ Navigation with household info
- ✅ Invite dialog with copy/reset functionality
- ✅ Household banner for users without households

### Security
- ✅ Row Level Security (RLS) policies
- ✅ Data isolation between households
- ✅ Secure invite code generation
- ✅ Proper user session handling

## 8. Troubleshooting

### Common Issues

**Issue: Users can see other households' data**
- Solution: Verify RLS policies are applied correctly
- Check that `get_user_household_ids()` function exists

**Issue: Invite codes not working**
- Solution: Ensure `invite_code` column exists in households table
- Verify the join policy allows invite code validation

**Issue: Redirect loops**
- Solution: Check middleware logic for onboarding route
- Ensure users without households can access `/onboarding`

**Issue: Navigation not showing household name**
- Solution: Verify household membership query in `AppNav` component
- Check that user is properly authenticated

### Debug Mode

Enable debug logging by adding to your `.env.local`:

```bash
NEXT_PUBLIC_DEBUG=true
```

## 9. Production Considerations

### Security
- Use strong, unique invite codes (current implementation uses 6 characters)
- Consider rate limiting for invite code generation
- Implement proper error handling for all auth flows

### Performance
- RLS policies are optimized with proper indexes
- Consider caching household membership for frequently accessed data
- Monitor database query performance

### Monitoring
- Set up error tracking (Sentry is already configured)
- Monitor authentication success/failure rates
- Track household creation and joining patterns

## 10. Next Steps

After completing this setup:

1. **Test thoroughly** using the QA guide in `docs/QA_RLS_TESTING.md`
2. **Customize styling** to match your brand
3. **Add additional features** like household member management
4. **Implement notifications** for household activities
5. **Add mobile responsiveness** improvements

## Support

If you encounter issues:

1. Check the browser console for errors
2. Verify Supabase dashboard for database issues
3. Review the middleware logs
4. Test with the provided QA scenarios

The implementation follows Next.js 14 best practices and Supabase security guidelines for a production-ready authentication and household management system.
