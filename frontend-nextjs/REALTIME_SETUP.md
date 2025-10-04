# Supabase Realtime Setup Guide

This guide explains how to set up and use the Supabase realtime channels for pantry_items and shopping_list_items with React Query cache invalidation.

## Features Implemented

✅ **Realtime Channels**: Subscriptions to `pantry_items` and `shopping_list_items` tables  
✅ **Cache Invalidation**: Automatic React Query cache invalidation on database changes  
✅ **UI Feedback**: "Updated just now" status indicators  
✅ **Multi-tab Sync**: Changes in one browser tab reflect in all other tabs  

## Files Added/Modified

### New Files
- `lib/hooks/useRealtime.ts` - Realtime subscription hooks
- `components/ui/RealtimeStatus.tsx` - UI component for showing update status
- `REALTIME_SETUP.md` - This setup guide

### Modified Files
- `lib/supabase/client.ts` - Added shopping list table types
- `app/providers.tsx` - Added RealtimeProvider
- `app/pantry/page.tsx` - Added realtime status indicator
- `app/shopping/page.tsx` - Added realtime status indicator

## How It Works

### 1. Realtime Subscriptions
The `useRealtime` hook creates Supabase realtime subscriptions for:
- `pantry_items` table changes (INSERT, UPDATE, DELETE)
- `shopping_lists` table changes
- `shopping_list_items` table changes

### 2. Cache Invalidation
When a realtime event is received:
- React Query cache is invalidated for the affected queries
- Data is automatically refetched from the server
- UI updates with fresh data

### 3. UI Feedback
- Custom events are dispatched when updates occur
- `RealtimeStatus` component listens for these events
- Shows "Updated just now" badge with animated indicator
- Auto-hides after 3 seconds

## Setup Instructions

### 1. Enable Realtime in Supabase
```sql
-- Enable realtime for the required tables
ALTER PUBLICATION supabase_realtime ADD TABLE pantry_items;
ALTER PUBLICATION supabase_realtime ADD TABLE shopping_lists;
ALTER PUBLICATION supabase_realtime ADD TABLE shopping_list_items;
```

### 2. Environment Variables
Ensure these are set in your `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Run the Application
```bash
npm run dev
```

## Testing Multi-Tab Synchronization

### Test Scenario 1: Pantry Items
1. Open two browser tabs to `/pantry`
2. In Tab 1: Add a new pantry item
3. In Tab 2: Watch for "Updated just now" indicator and new item appearing
4. In Tab 1: Update quantity of an item
5. In Tab 2: Watch for real-time update
6. In Tab 1: Delete an item
7. In Tab 2: Watch for item removal

### Test Scenario 2: Shopping Lists
1. Open two browser tabs to `/shopping`
2. In Tab 1: Add a new shopping list item
3. In Tab 2: Watch for "Updated just now" indicator and new item
4. In Tab 1: Toggle item as purchased
5. In Tab 2: Watch for real-time status change
6. In Tab 1: Delete an item
7. In Tab 2: Watch for item removal

## API Endpoints Required

The realtime system works with these existing API endpoints:

### Pantry
- `GET /api/pantry` - Fetch pantry items
- `POST /api/pantry` - Create pantry item
- `PUT /api/pantry/[id]` - Update pantry item
- `DELETE /api/pantry/[id]` - Delete pantry item

### Shopping Lists
- `GET /api/shopping-lists` - Fetch shopping lists
- `POST /api/shopping-lists` - Create shopping list
- `PUT /api/shopping-lists/[id]` - Update shopping list
- `DELETE /api/shopping-lists/[id]` - Delete shopping list
- `POST /api/shopping-lists/[id]/items` - Add item to list
- `PUT /api/shopping-lists/items/[id]` - Update list item
- `DELETE /api/shopping-lists/items/[id]` - Delete list item

## Troubleshooting

### Realtime Not Working
1. Check Supabase dashboard → Database → Replication
2. Ensure tables are enabled for realtime
3. Check browser console for subscription errors
4. Verify environment variables are correct

### Cache Not Updating
1. Check React Query DevTools for query states
2. Verify query keys match between hooks and realtime invalidation
3. Check network tab for API calls after realtime events

### UI Not Showing Updates
1. Check browser console for custom event errors
2. Verify `RealtimeStatus` component is properly imported
3. Check if realtime events are being dispatched

## Performance Considerations

- Realtime subscriptions are automatically cleaned up on component unmount
- Cache invalidation is scoped to specific queries to avoid unnecessary refetches
- UI indicators auto-hide to prevent visual clutter
- Subscriptions are filtered by `household_id` to reduce noise

## Future Enhancements

- Add user presence indicators
- Implement conflict resolution for simultaneous edits
- Add offline support with sync when reconnected
- Show who made the last change
- Add sound notifications for updates
