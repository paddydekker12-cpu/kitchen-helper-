# QA Testing Guide - RLS (Row Level Security) Verification

This document provides a comprehensive testing checklist to verify that Row Level Security (RLS) is working correctly for the Kitchen Helper app's household-based data isolation.

## Prerequisites

1. **Supabase Setup**: Ensure your Supabase project has the schema and RLS policies applied
2. **Environment Variables**: Configure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. **Database Migration**: Run the SQL migrations in order:
   - `01_schema_rls.sql`
   - `03_add_invite_codes.sql` 
   - `04_update_rls_invite_codes.sql`

## Test Scenarios

### Scenario 1: User A Creates Household

**Steps:**
1. Open the app in an incognito/private browser window
2. Navigate to `/login`
3. Create a new account with email: `user-a@test.com`
4. Complete the onboarding flow:
   - Choose "Create Household"
   - Enter household name: "The Smith Family"
   - Note the generated invite code (e.g., "ABC123")
5. Verify you're redirected to `/pantry`

**Expected Results:**
- ✅ User A can see the household name in the navigation
- ✅ User A can see the invite code in the "Invite" dialog
- ✅ User A can create pantry items, recipes, and shopping lists
- ✅ All data is associated with "The Smith Family" household

### Scenario 2: User B Attempts to Access Data Without Household

**Steps:**
1. Open a new incognito/private browser window
2. Navigate to `/login`
3. Create a new account with email: `user-b@test.com`
4. Try to access protected routes directly:
   - Navigate to `/pantry`
   - Navigate to `/recipes`
   - Navigate to `/shopping`

**Expected Results:**
- ✅ User B is redirected to `/onboarding` (not `/login`)
- ✅ User B sees the household banner: "You're not part of a household yet"
- ✅ User B cannot see any pantry items, recipes, or shopping lists
- ✅ User B cannot access household data from User A

### Scenario 3: User B Joins User A's Household

**Steps:**
1. With User B still logged in, go to `/onboarding`
2. Choose "Join Household"
3. Enter the invite code from User A: "ABC123"
4. Verify successful join

**Expected Results:**
- ✅ User B is redirected to `/pantry`
- ✅ User B can see "The Smith Family" in the navigation
- ✅ User B can see all pantry items, recipes, and shopping lists created by User A
- ✅ User B can create new items that User A can see
- ✅ Both users see the same household data

### Scenario 4: Data Isolation Verification

**Steps:**
1. With User A logged in, create some test data:
   - Add a pantry item: "Milk - 1 gallon"
   - Create a recipe: "Pancakes"
   - Create a shopping list: "Weekly Groceries"
2. Switch to User B's browser window
3. Verify User B can see all the data created by User A
4. With User B, create additional data:
   - Add pantry item: "Eggs - 1 dozen"
   - Add item to shopping list: "Bread"
5. Switch back to User A's browser window
6. Verify User A can see the new data created by User B

**Expected Results:**
- ✅ Both users see identical household data
- ✅ Changes made by one user are immediately visible to the other
- ✅ No data leakage between different households

### Scenario 5: User C Creates Separate Household

**Steps:**
1. Open a third incognito/private browser window
2. Create account: `user-c@test.com`
3. Create household: "The Johnson Family"
4. Add some test data (different from Smith family)
5. Verify data isolation

**Expected Results:**
- ✅ User C cannot see any data from "The Smith Family"
- ✅ Users A and B cannot see data from "The Johnson Family"
- ✅ Complete data isolation between households

### Scenario 6: Invite Code Security

**Steps:**
1. With User A logged in, open the "Invite" dialog
2. Copy the invite code
3. Reset the invite code using the refresh button
4. Verify the old code no longer works
5. Try to join with the old code as User B

**Expected Results:**
- ✅ Old invite codes become invalid after reset
- ✅ New invite codes work correctly
- ✅ Invalid invite codes show appropriate error messages

### Scenario 7: User Logout and Re-login

**Steps:**
1. With User A logged in, sign out
2. Sign back in with the same credentials
3. Verify household membership persists
4. Repeat with User B

**Expected Results:**
- ✅ Users maintain household membership after logout/login
- ✅ All household data is still accessible
- ✅ Navigation shows correct household name

## API Testing

### Test RLS at Database Level

You can also test RLS directly using Supabase's SQL editor:

```sql
-- Test 1: Check if users can only see their household data
-- Run this as different authenticated users

-- Should only return households the user belongs to
SELECT * FROM households;

-- Should only return pantry items from user's households
SELECT * FROM pantry_items;

-- Should only return recipes from user's households or public recipes
SELECT * FROM recipes;

-- Test 2: Verify invite code validation
SELECT * FROM validate_invite_code('ABC123');

-- Test 3: Check household membership
SELECT * FROM household_members WHERE user_id = auth.uid();
```

## Common Issues and Solutions

### Issue: Users can see data from other households
**Solution:** Check that RLS policies are properly applied and the helper functions are working

### Issue: Invite codes not working
**Solution:** Verify the `invite_code` column exists and the join policy is applied

### Issue: Users redirected to login instead of onboarding
**Solution:** Check middleware logic and ensure onboarding route is properly configured

### Issue: Household banner not showing
**Solution:** Verify the `HouseholdBanner` component is included in the layout

## Performance Considerations

- RLS policies use indexes on `household_id` and `user_id` for optimal performance
- The `get_user_household_ids()` function is cached per request
- Consider adding more specific indexes if you notice slow queries

## Security Notes

- Service role bypasses all RLS policies (intended for server-side operations)
- Invite codes are only visible to household members
- Users cannot see other households' data even if they know the household ID
- All database operations go through RLS policies automatically

## Success Criteria

The RLS implementation is working correctly if:

1. ✅ Users can only see data from their own households
2. ✅ Invite codes work for joining households
3. ✅ Data created by one household member is visible to all members
4. ✅ Complete isolation between different households
5. ✅ Proper redirects for unauthenticated users
6. ✅ Household onboarding flow works seamlessly
7. ✅ Navigation shows correct household information
8. ✅ Invite functionality works and codes can be reset

## Automated Testing

Consider adding these tests to your test suite:

```typescript
// Example test structure
describe('RLS Security', () => {
  it('should isolate household data', async () => {
    // Test that users can only see their household data
  });
  
  it('should allow household members to share data', async () => {
    // Test that household members can see each other's data
  });
  
  it('should validate invite codes correctly', async () => {
    // Test invite code validation and joining
  });
});
```

This comprehensive testing ensures that your RLS implementation provides proper data isolation while maintaining a smooth user experience for household collaboration.
