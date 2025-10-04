# Authentication & RLS Testing Guide

## Overview
This document outlines the testing procedures to verify that authentication and Row Level Security (RLS) are working correctly in the Kitchen Helper app.

## Prerequisites

### Environment Setup
1. Ensure Supabase project is configured with RLS enabled
2. Run the database migration: `supabase/migrations/20241215_add_invite_codes.sql`
3. Start the development server: `npm run dev`
4. Have access to at least 2 different email addresses for testing

### Test Data Requirements
- Clean database state (no existing households or users)
- RLS policies are active on all tables
- Invite code functionality is working

## Test Scenarios

### Scenario 1: User Registration & Authentication

#### Test Case 1.1: New User Registration
**Steps:**
1. Navigate to `/login`
2. Click "Sign Up" tab
3. Enter email: `testuser1@example.com`
4. Enter password: `password123`
5. Click "Create Account"
6. Check email for confirmation link
7. Click confirmation link

**Expected Results:**
- ✅ User receives confirmation email
- ✅ Account is created successfully
- ✅ User is redirected to `/pantry` after confirmation
- ✅ User sees onboarding flow (no household membership)

#### Test Case 1.2: User Login
**Steps:**
1. Navigate to `/login`
2. Enter email: `testuser1@example.com`
3. Enter password: `password123`
4. Click "Sign In"

**Expected Results:**
- ✅ User is authenticated successfully
- ✅ User is redirected to `/pantry`
- ✅ Session persists across page refreshes
- ✅ User can access protected routes

#### Test Case 1.3: Route Protection
**Steps:**
1. Logout from the application
2. Try to access `/pantry` directly
3. Try to access `/recipes` directly
4. Try to access `/shopping-list` directly

**Expected Results:**
- ✅ All protected routes redirect to `/login`
- ✅ Original URL is preserved in redirect parameter
- ✅ After login, user is redirected to original URL

### Scenario 2: Household Creation & RLS

#### Test Case 2.1: Create New Household
**Steps:**
1. Login as `testuser1@example.com`
2. Navigate to `/onboarding` (should redirect automatically if no household)
3. Click "Create Household" tab
4. Enter household name: "The Smith Family"
5. Enter description: "Our family kitchen"
6. Click "Create Household"

**Expected Results:**
- ✅ Household is created successfully
- ✅ User is added as OWNER of the household
- ✅ Invite code is generated automatically
- ✅ User is redirected to `/pantry`
- ✅ Navigation shows household name
- ✅ User can see invite button in navigation

#### Test Case 2.2: Verify RLS - User A Data Isolation
**Steps:**
1. As `testuser1@example.com`, add some pantry items
2. Create a shopping list
3. Add some recipes
4. Note the data you've created

**Expected Results:**
- ✅ All data is created successfully
- ✅ Data is associated with the correct household
- ✅ User can see all their created data

### Scenario 3: Multi-User Household & RLS Verification

#### Test Case 3.1: Invite Second User
**Steps:**
1. As `testuser1@example.com`, click "Invite" button in navigation
2. Copy the invite code
3. Open new browser/incognito window
4. Register new user: `testuser2@example.com`
5. After registration, go to `/onboarding`
6. Click "Join Household" tab
7. Enter the invite code from step 2
8. Click "Join Household"

**Expected Results:**
- ✅ Second user joins household successfully
- ✅ Both users see the same household name in navigation
- ✅ Second user has MEMBER role (not OWNER)

#### Test Case 3.2: Shared Data Access
**Steps:**
1. As `testuser2@example.com`, navigate to `/pantry`
2. Verify you can see pantry items created by `testuser1@example.com`
3. Navigate to `/recipes`
4. Verify you can see recipes created by `testuser1@example.com`
5. Navigate to `/shopping-list`
6. Verify you can see shopping lists created by `testuser1@example.com`

**Expected Results:**
- ✅ Second user can see all household data
- ✅ Data appears identical to what first user sees
- ✅ Real-time updates work between users

#### Test Case 3.3: Data Modification Rights
**Steps:**
1. As `testuser2@example.com`, try to modify pantry items
2. Try to create new recipes
3. Try to update shopping lists
4. Try to generate new shopping lists

**Expected Results:**
- ✅ MEMBER can modify pantry items
- ✅ MEMBER can create recipes
- ✅ MEMBER can update shopping lists
- ✅ MEMBER can generate shopping lists
- ✅ Changes are visible to both users in real-time

### Scenario 4: RLS Isolation Between Households

#### Test Case 4.1: Create Second Household
**Steps:**
1. Register third user: `testuser3@example.com`
2. Create new household: "The Johnson Family"
3. Add some pantry items and recipes
4. Note the data created

**Expected Results:**
- ✅ Third household is created successfully
- ✅ Third user is OWNER of their household
- ✅ Third user can only see their own data

#### Test Case 4.2: Cross-Household Data Isolation
**Steps:**
1. As `testuser1@example.com`, verify you cannot see Johnson Family data
2. As `testuser2@example.com`, verify you cannot see Johnson Family data
3. As `testuser3@example.com`, verify you cannot see Smith Family data
4. Try to access other household's data via direct API calls (if possible)

**Expected Results:**
- ✅ Users can only see data from their own household
- ✅ No cross-household data leakage
- ✅ API calls return empty results for other households
- ✅ RLS policies prevent unauthorized access

### Scenario 5: Invite Code Security

#### Test Case 5.1: Invalid Invite Code
**Steps:**
1. As new user, try to join with invalid code: "INVALID"
2. Try to join with expired/old invite code
3. Try to join with code from different household

**Expected Results:**
- ✅ Invalid codes are rejected
- ✅ Clear error messages are shown
- ✅ No unauthorized access is granted

#### Test Case 5.2: Invite Code Regeneration
**Steps:**
1. As household OWNER, generate new invite code
2. Verify old invite code no longer works
3. Verify new invite code works for new users

**Expected Results:**
- ✅ Old invite codes become invalid
- ✅ New invite codes work correctly
- ✅ Security is maintained

### Scenario 6: Role-Based Access Control

#### Test Case 6.1: Owner Privileges
**Steps:**
1. As household OWNER, verify you can:
   - Generate invite codes
   - See invite button in navigation
   - Access all household data
   - Modify all household data

**Expected Results:**
- ✅ OWNER has full access to all features
- ✅ Invite functionality is available
- ✅ All CRUD operations work

#### Test Case 6.2: Member Privileges
**Steps:**
1. As household MEMBER, verify you can:
   - Access all household data
   - Modify pantry items, recipes, shopping lists
   - Cannot generate invite codes
   - Cannot see invite button

**Expected Results:**
- ✅ MEMBER can access and modify data
- ✅ MEMBER cannot generate invite codes
- ✅ Invite functionality is hidden from MEMBER

### Scenario 7: Session Management

#### Test Case 7.1: Logout Functionality
**Steps:**
1. As any authenticated user, click user menu
2. Click "Logout"
3. Verify session is terminated
4. Try to access protected routes

**Expected Results:**
- ✅ User is logged out successfully
- ✅ Session is cleared
- ✅ Protected routes redirect to login
- ✅ No cached data is accessible

#### Test Case 7.2: Session Persistence
**Steps:**
1. Login as any user
2. Close browser completely
3. Reopen browser and navigate to app
4. Verify user is still logged in

**Expected Results:**
- ✅ Session persists across browser restarts
- ✅ User remains authenticated
- ✅ No need to re-login

### Scenario 8: Error Handling

#### Test Case 8.1: Network Errors
**Steps:**
1. Disconnect internet
2. Try to perform various actions (login, create household, etc.)
3. Reconnect internet
4. Verify app recovers gracefully

**Expected Results:**
- ✅ Clear error messages for network issues
- ✅ App doesn't crash
- ✅ Data is not lost
- ✅ App recovers when connection restored

#### Test Case 8.2: Invalid Data
**Steps:**
1. Try to create household with empty name
2. Try to join with malformed invite code
3. Try to submit forms with invalid data

**Expected Results:**
- ✅ Validation errors are shown
- ✅ Forms don't submit invalid data
- ✅ User experience remains smooth

## Database Verification

### Manual RLS Testing
Run these SQL queries in Supabase SQL Editor to verify RLS:

```sql
-- Test 1: Verify user can only see their household data
-- Run as testuser1@example.com
SELECT * FROM households;
SELECT * FROM pantry_items;
SELECT * FROM recipes;
SELECT * FROM shopping_lists;

-- Test 2: Verify cross-household isolation
-- Run as testuser3@example.com (different household)
SELECT * FROM households;
SELECT * FROM pantry_items;
SELECT * FROM recipes;
SELECT * FROM shopping_lists;

-- Test 3: Verify invite codes are unique
SELECT invite_code, COUNT(*) FROM households 
WHERE invite_code IS NOT NULL 
GROUP BY invite_code 
HAVING COUNT(*) > 1;
```

### Expected Results:
- ✅ Each user only sees their household's data
- ✅ No cross-household data leakage
- ✅ All invite codes are unique
- ✅ RLS policies are working correctly

## Performance Testing

### Test Case: Concurrent Users
**Steps:**
1. Have 3+ users in the same household
2. All users perform actions simultaneously:
   - Add pantry items
   - Create shopping lists
   - Update quantities
   - Mark items as purchased

**Expected Results:**
- ✅ Real-time updates work correctly
- ✅ No data conflicts or corruption
- ✅ Performance remains acceptable
- ✅ All users see consistent data

## Security Checklist

- ✅ **Authentication**: Users must be logged in to access protected routes
- ✅ **Authorization**: Users can only access their household's data
- ✅ **RLS**: Database-level security prevents unauthorized access
- ✅ **Session Management**: Secure session handling and logout
- ✅ **Input Validation**: All user inputs are validated
- ✅ **Error Handling**: No sensitive information leaked in errors
- ✅ **Invite Security**: Invite codes are secure and can be regenerated
- ✅ **Role-Based Access**: Different roles have appropriate permissions

## Known Issues & Limitations

### Current Limitations
1. **Email Confirmation**: Requires manual email checking (use test email service)
2. **Real-time Sync**: May have slight delays in multi-user scenarios
3. **Mobile Testing**: Some features may behave differently on mobile

### Future Enhancements
1. **Admin Panel**: For managing households and users
2. **Bulk Operations**: For managing multiple items at once
3. **Advanced Permissions**: More granular role-based access
4. **Audit Logging**: Track all data modifications

## Test Execution Notes

- Run tests in both Chrome and Firefox
- Test on mobile devices for responsive design
- Use incognito/private browsing for multi-user scenarios
- Clear browser data between different user tests
- Monitor browser console for any JavaScript errors
- Check Supabase logs for any database errors

## Success Criteria

The authentication and RLS implementation is successful when:

1. ✅ **Isolation**: Users can only see their household's data
2. ✅ **Sharing**: Household members can see shared data
3. ✅ **Security**: No unauthorized access is possible
4. ✅ **Usability**: Authentication flow is smooth and intuitive
5. ✅ **Performance**: Real-time updates work efficiently
6. ✅ **Reliability**: System handles errors gracefully
7. ✅ **Scalability**: Multiple users can use the system simultaneously

## Troubleshooting

### Common Issues
1. **RLS Not Working**: Check if policies are enabled in Supabase
2. **Session Issues**: Clear browser cookies and try again
3. **Real-time Not Working**: Check Supabase realtime settings
4. **Invite Codes Not Working**: Verify database migration was run

### Debug Commands
```bash
# Check Supabase connection
npm run dev

# Verify database schema
# Run in Supabase SQL Editor:
SELECT * FROM information_schema.tables WHERE table_schema = 'public';

# Check RLS policies
SELECT * FROM pg_policies WHERE schemaname = 'public';
```
