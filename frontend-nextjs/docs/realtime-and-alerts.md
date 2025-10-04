# Realtime and Alerts System

This document explains how to use the realtime subscriptions and expiry alerts system in the Kitchen Helper app.

## Table of Contents

1. [Realtime Subscriptions](#realtime-subscriptions)
2. [Expiry Alerts System](#expiry-alerts-system)
3. [API Endpoints](#api-endpoints)
4. [Client Integration](#client-integration)
5. [Flutter Integration](#flutter-integration)
6. [Setup and Configuration](#setup-and-configuration)

## Realtime Subscriptions

The app provides realtime updates for pantry items, shopping lists, and notifications using Supabase's realtime functionality.

### Features

- **Pantry Items**: Real-time updates when items are added, updated, or removed
- **Shopping Lists**: Real-time updates for list changes and item modifications
- **Notifications**: Real-time delivery of expiry alerts and other notifications
- **Automatic Cache Invalidation**: SWR caches are automatically invalidated on changes

### React/Next.js Integration

#### Basic Usage

```typescript
import { useRealtime } from '@/lib/hooks/useRealtime';

function PantryPage() {
  const { isSubscribed, activeChannels } = useRealtime({
    householdId: 'your-household-id',
    userId: 'your-user-id',
    enabled: true
  });

  return (
    <div>
      <p>Realtime Status: {isSubscribed ? 'Connected' : 'Disconnected'}</p>
      <p>Active Channels: {activeChannels.join(', ')}</p>
    </div>
  );
}
```

#### Specific Hooks

```typescript
import { usePantryRealtime, useShoppingListRealtime } from '@/lib/hooks/useRealtime';

// For pantry-specific updates
function PantryComponent() {
  usePantryRealtime('household-id', true);
  // Your pantry component logic
}

// For shopping list-specific updates
function ShoppingListComponent() {
  useShoppingListRealtime('household-id', true);
  // Your shopping list component logic
}
```

#### Manual Subscription Management

```typescript
import { realtimeManager } from '@/lib/realtime/subscriptions';

// Subscribe to pantry items
const pantryChannel = realtimeManager.subscribeToPantryItems({
  householdId: 'household-id',
  onInsert: (payload) => {
    console.log('New pantry item:', payload);
    // Handle new item
  },
  onUpdate: (payload) => {
    console.log('Updated pantry item:', payload);
    // Handle updated item
  },
  onDelete: (payload) => {
    console.log('Deleted pantry item:', payload);
    // Handle deleted item
  },
  onError: (error) => {
    console.error('Subscription error:', error);
  }
});

// Clean up when done
realtimeManager.unsubscribe('pantry_items:household-id');
```

### SWR Integration

The realtime system automatically invalidates SWR caches when data changes:

```typescript
import useSWR from 'swr';
import { useRealtime } from '@/lib/hooks/useRealtime';

function PantryPage() {
  const { data: pantryItems } = useSWR('/api/pantry?householdId=123', fetcher);
  
  // This hook automatically invalidates the SWR cache when pantry items change
  useRealtime({ householdId: '123', enabled: true });

  return (
    <div>
      {pantryItems?.items.map(item => (
        <div key={item.id}>{item.custom_name || item.product?.name}</div>
      ))}
    </div>
  );
}
```

## Expiry Alerts System

The expiry alerts system automatically monitors pantry items and sends notifications when items are about to expire.

### Features

- **Automatic Monitoring**: Checks for items expiring within 3 days
- **Smart Grouping**: Groups items by household and alert level
- **Multiple Notification Types**: In-app notifications and optional email alerts
- **Configurable Thresholds**: Customizable expiry warning periods

### Database Schema

#### Notifications Table

```sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  household_id UUID NOT NULL REFERENCES households(id),
  type TEXT NOT NULL CHECK (type IN ('expiry_alert', 'shopping_reminder', 'recipe_suggestion', 'system')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  payload JSONB DEFAULT '{}',
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### Expiry View

```sql
CREATE VIEW pantry_items_expiring_soon AS
SELECT 
  pi.*,
  p.name as product_name,
  h.name as household_name,
  EXTRACT(DAYS FROM (pi.expiry_date::date - CURRENT_DATE)) as days_until_expiry,
  CASE 
    WHEN pi.expiry_date::date = CURRENT_DATE THEN 'expires_today'
    WHEN pi.expiry_date::date = CURRENT_DATE + INTERVAL '1 day' THEN 'expires_tomorrow'
    WHEN pi.expiry_date::date <= CURRENT_DATE + INTERVAL '3 days' THEN 'expires_soon'
    ELSE 'not_expiring'
  END as alert_level
FROM pantry_items pi
LEFT JOIN products p ON pi.product_id = p.id
LEFT JOIN households h ON pi.household_id = h.id
WHERE pi.expiry_date IS NOT NULL 
  AND pi.expiry_date::date <= CURRENT_DATE + INTERVAL '3 days'
  AND pi.expiry_date::date >= CURRENT_DATE;
```

### Edge Function

The expiry alerts are processed by a Supabase Edge Function that runs on a schedule:

- **Schedule**: Daily at 9:00 AM UTC
- **Function**: `supabase/functions/expiry-alerts/index.ts`
- **Configuration**: `supabase/functions/expiry-alerts/cron.yaml`

#### Manual Trigger

You can manually trigger the expiry alerts function:

```bash
curl -X POST 'https://your-project.supabase.co/functions/v1/expiry-alerts' \
  -H 'Authorization: Bearer YOUR_ANON_KEY' \
  -H 'Content-Type: application/json'
```

## API Endpoints

### Pantry API

#### GET /api/pantry

Fetch pantry items with filtering and pagination.

**Query Parameters:**
- `householdId` (optional): Specific household ID
- `location` (optional): Filter by location (FRIDGE, FREEZER, PANTRY, COUNTER)
- `search` (optional): Search in item names
- `expiring_soon` (optional): Filter items expiring within 3 days
- `page` (default: 1): Page number
- `limit` (default: 20): Items per page

**Response:**
```json
{
  "items": [
    {
      "id": "uuid",
      "household_id": "uuid",
      "product_id": "uuid",
      "custom_name": "string",
      "quantity": 1.5,
      "unit": "kg",
      "location": "FRIDGE",
      "expiry_date": "2024-01-15",
      "product": {
        "id": "uuid",
        "name": "Milk",
        "category": "dairy"
      }
    }
  ],
  "total": 25,
  "page": 1,
  "limit": 20
}
```

#### POST /api/pantry

Create or update pantry items.

**Request Body:**
```json
{
  "product_id": "uuid", // optional
  "custom_name": "string", // optional
  "quantity": 1.5,
  "unit": "kg",
  "location": "FRIDGE",
  "expiry_date": "2024-01-15T00:00:00Z", // optional
  "barcode": "string", // optional
  "notes": "string" // optional
}
```

### Shopping List API

#### POST /api/shopping-list/generate

Generate a shopping list from recipes.

**Request Body:**
```json
{
  "householdId": "uuid", // optional
  "recipeIds": ["uuid1", "uuid2"],
  "options": {
    "listName": "Weekly Shopping", // optional
    "includeOptional": false // optional
  }
}
```

#### PATCH /api/shopping-list/items/:id

Update shopping list item.

**Request Body:**
```json
{
  "quantity": 2.0, // optional
  "is_purchased": true, // optional
  "notes": "string" // optional
}
```

#### POST /api/shopping-list/items/:id/purchase

Mark item as purchased and optionally add to pantry.

**Request Body:**
```json
{
  "quantity_purchased": 2.0, // optional
  "add_to_pantry": true, // optional
  "pantry_location": "FRIDGE", // optional
  "expiry_date": "2024-01-15T00:00:00Z", // optional
  "notes": "string" // optional
}
```

### Notifications API

#### GET /api/notifications

Fetch user notifications.

**Query Parameters:**
- `page` (default: 1): Page number
- `limit` (default: 20): Notifications per page
- `unread_only` (optional): Filter unread notifications
- `type` (optional): Filter by notification type

**Response:**
```json
{
  "notifications": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "household_id": "uuid",
      "type": "expiry_alert",
      "title": "Items Expiring Soon",
      "message": "You have 3 items expiring soon in your pantry.",
      "payload": {
        "item_count": 3,
        "alert_level": "expires_soon"
      },
      "read_at": null,
      "created_at": "2024-01-10T09:00:00Z",
      "household": {
        "id": "uuid",
        "name": "My Household"
      }
    }
  ],
  "total": 5,
  "unread_count": 3,
  "page": 1,
  "limit": 20
}
```

#### PATCH /api/notifications

Mark notifications as read.

**Request Body:**
```json
{
  "notification_ids": ["uuid1", "uuid2"]
}
```

## Client Integration

### React Components

#### Notification Bell Component

```typescript
import { useState, useEffect } from 'react';
import useSWR from 'swr';
import { useRealtime } from '@/lib/hooks/useRealtime';

function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const { data: notifications } = useSWR('/api/notifications?unread_only=true', fetcher);
  
  // Subscribe to realtime notifications
  useRealtime({ 
    householdId: 'your-household-id', 
    userId: 'your-user-id',
    enabled: true 
  });

  const unreadCount = notifications?.unread_count || 0;

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2"
      >
        🔔
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>
      
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white border rounded-lg shadow-lg">
          <div className="p-4">
            <h3 className="font-semibold">Notifications</h3>
            {notifications?.notifications.map(notification => (
              <div key={notification.id} className="mt-2 p-2 border rounded">
                <h4 className="font-medium">{notification.title}</h4>
                <p className="text-sm text-gray-600">{notification.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
```

#### Expiring Items Component

```typescript
import useSWR from 'swr';
import { usePantryRealtime } from '@/lib/hooks/useRealtime';

function ExpiringItems() {
  const { data: pantryItems } = useSWR('/api/pantry?expiring_soon=true', fetcher);
  
  // Subscribe to realtime pantry updates
  usePantryRealtime('your-household-id', true);

  const expiringItems = pantryItems?.items || [];

  if (expiringItems.length === 0) {
    return <div>No items expiring soon!</div>;
  }

  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
      <h3 className="font-semibold text-yellow-800">Items Expiring Soon</h3>
      <div className="mt-2 space-y-2">
        {expiringItems.map(item => (
          <div key={item.id} className="flex justify-between items-center">
            <span>{item.custom_name || item.product?.name}</span>
            <span className="text-sm text-yellow-600">
              {item.days_until_expiry === 0 ? 'Today' : 
               item.days_until_expiry === 1 ? 'Tomorrow' : 
               `${item.days_until_expiry} days`}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
```

## Flutter Integration

### Supabase Flutter Setup

```dart
// pubspec.yaml
dependencies:
  supabase_flutter: ^2.0.0
  flutter_riverpod: ^2.4.0

// main.dart
import 'package:supabase_flutter/supabase_flutter.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  
  await Supabase.initialize(
    url: 'YOUR_SUPABASE_URL',
    anonKey: 'YOUR_SUPABASE_ANON_KEY',
  );
  
  runApp(MyApp());
}
```

### Realtime Subscriptions

```dart
import 'package:supabase_flutter/supabase_flutter.dart';

class PantryService {
  final SupabaseClient _supabase = Supabase.instance.client;
  RealtimeChannel? _pantryChannel;

  void subscribeToPantryItems(String householdId, {
    Function(Map<String, dynamic>)? onInsert,
    Function(Map<String, dynamic>)? onUpdate,
    Function(Map<String, dynamic>)? onDelete,
  }) {
    _pantryChannel = _supabase
        .channel('pantry_items:$householdId')
        .onPostgresChanges(
          event: PostgresChangeEvent.all,
          schema: 'public',
          table: 'pantry_items',
          filter: PostgresChangeFilter(
            type: PostgresChangeFilterType.eq,
            column: 'household_id',
            value: householdId,
          ),
          callback: (payload) {
            switch (payload.eventType) {
              case PostgresChangeEvent.insert:
                onInsert?.call(payload.newRecord);
                break;
              case PostgresChangeEvent.update:
                onUpdate?.call(payload.newRecord);
                break;
              case PostgresChangeEvent.delete:
                onDelete?.call(payload.oldRecord);
                break;
            }
          },
        )
        .subscribe();
  }

  void unsubscribeFromPantryItems() {
    _pantryChannel?.unsubscribe();
    _pantryChannel = null;
  }
}
```

### API Calls

```dart
class ApiService {
  final SupabaseClient _supabase = Supabase.instance.client;

  Future<List<Map<String, dynamic>>> getPantryItems({
    String? householdId,
    String? location,
    bool? expiringSoon,
  }) async {
    final query = _supabase
        .from('pantry_items')
        .select('*, product:products(*)');

    if (householdId != null) {
      query = query.eq('household_id', householdId);
    }

    if (location != null) {
      query = query.eq('location', location);
    }

    if (expiringSoon == true) {
      final threeDaysFromNow = DateTime.now().add(Duration(days: 3));
      query = query
          .not('expiry_date', 'is', null)
          .lte('expiry_date', threeDaysFromNow.toIso8601String().split('T')[0]);
    }

    final response = await query.order('created_at', ascending: false);
    return List<Map<String, dynamic>>.from(response);
  }

  Future<Map<String, dynamic>> createPantryItem({
    required String householdId,
    String? productId,
    String? customName,
    required double quantity,
    required String unit,
    String location = 'PANTRY',
    DateTime? expiryDate,
    String? barcode,
    String? notes,
  }) async {
    final response = await _supabase.from('pantry_items').insert({
      'household_id': householdId,
      'product_id': productId,
      'custom_name': customName,
      'quantity': quantity,
      'unit': unit,
      'location': location,
      'expiry_date': expiryDate?.toIso8601String().split('T')[0],
      'barcode': barcode,
      'notes': notes,
    }).select('*, product:products(*)').single();

    return response;
  }
}
```

### Notifications

```dart
class NotificationService {
  final SupabaseClient _supabase = Supabase.instance.client;
  RealtimeChannel? _notificationChannel;

  void subscribeToNotifications(String userId, {
    Function(Map<String, dynamic>)? onNotification,
  }) {
    _notificationChannel = _supabase
        .channel('notifications:$userId')
        .onPostgresChanges(
          event: PostgresChangeEvent.insert,
          schema: 'public',
          table: 'notifications',
          filter: PostgresChangeFilter(
            type: PostgresChangeFilterType.eq,
            column: 'user_id',
            value: userId,
          ),
          callback: (payload) {
            onNotification?.call(payload.newRecord);
          },
        )
        .subscribe();
  }

  Future<List<Map<String, dynamic>>> getNotifications({
    bool unreadOnly = false,
    int page = 1,
    int limit = 20,
  }) async {
    var query = _supabase
        .from('notifications')
        .select('*, household:households(id, name)')
        .eq('user_id', _supabase.auth.currentUser!.id);

    if (unreadOnly) {
      query = query.is('read_at', null);
    }

    final response = await query
        .order('created_at', ascending: false)
        .range((page - 1) * limit, page * limit - 1);

    return List<Map<String, dynamic>>.from(response);
  }

  Future<void> markAsRead(List<String> notificationIds) async {
    await _supabase.from('notifications').update({
      'read_at': DateTime.now().toIso8601String(),
    }).inFilter('id', notificationIds);
  }
}
```

## Setup and Configuration

### 1. Database Setup

Run the SQL migrations in order:

```bash
# 1. Run the notifications table migration
psql -h your-db-host -U postgres -d your-db-name -f supabase/04_notifications.sql
```

### 2. Edge Function Deployment

```bash
# Deploy the expiry alerts function
supabase functions deploy expiry-alerts

# Set up the cron schedule
supabase functions deploy expiry-alerts --cron "0 9 * * *"
```

### 3. Environment Variables

Set these environment variables in your Supabase project:

```bash
# Required
SUPABASE_URL=your-supabase-url
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Optional: Email notifications
RESEND_API_KEY=your-resend-api-key
SENDGRID_API_KEY=your-sendgrid-api-key

# Optional: Custom settings
EXPIRY_ALERT_DAYS=3
ENABLE_EMAIL_NOTIFICATIONS=true
```

### 4. RLS Policies

Ensure Row Level Security is properly configured:

```sql
-- Enable RLS on all tables
ALTER TABLE pantry_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE shopping_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE shopping_list_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Create appropriate policies for your use case
-- (See the SQL file for example policies)
```

### 5. Testing

Test the system:

```bash
# Test API endpoints
curl -X GET 'http://localhost:3000/api/pantry?householdId=test-household-id' \
  -H 'Authorization: Bearer your-jwt-token'

# Test realtime subscriptions
# Open browser dev tools and check for WebSocket connections

# Test expiry alerts
curl -X POST 'https://your-project.supabase.co/functions/v1/expiry-alerts' \
  -H 'Authorization: Bearer YOUR_ANON_KEY'
```

## Troubleshooting

### Common Issues

1. **Realtime not working**: Check if RLS policies allow the user to access the data
2. **Notifications not appearing**: Verify the Edge Function is deployed and scheduled correctly
3. **API errors**: Check server logs and ensure proper authentication
4. **Flutter connection issues**: Verify Supabase configuration and network connectivity

### Debug Mode

Enable debug logging:

```typescript
// In your app
localStorage.setItem('supabase.debug', 'true');
```

### Monitoring

Monitor the system:

- Check Supabase dashboard for realtime connections
- Monitor Edge Function logs for expiry alert processing
- Use browser dev tools to inspect WebSocket connections
- Check API response times and error rates

## Performance Considerations

1. **Connection Limits**: Supabase has connection limits for realtime subscriptions
2. **Rate Limiting**: API endpoints have rate limits
3. **Caching**: Use SWR or similar for client-side caching
4. **Pagination**: Always paginate large datasets
5. **Cleanup**: Unsubscribe from channels when components unmount

## Security Notes

1. **RLS**: Always use Row Level Security policies
2. **Authentication**: Verify user authentication on all endpoints
3. **Authorization**: Check household membership for all operations
4. **Input Validation**: Validate all input data with Zod schemas
5. **Rate Limiting**: Implement rate limiting for API endpoints
