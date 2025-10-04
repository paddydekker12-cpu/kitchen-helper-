import { useEffect, useRef } from 'react';
import { mutate } from 'swr';
import { useRealtimeSubscription } from '@/lib/realtime/subscriptions';

export interface UseRealtimeOptions {
  householdId: string;
  userId?: string;
  enabled?: boolean;
}

/**
 * Hook to manage realtime subscriptions with automatic SWR cache invalidation
 */
export function useRealtime({ householdId, userId, enabled = true }: UseRealtimeOptions) {
  const subscriptionManager = useRealtimeSubscription();
  const isSubscribed = useRef(false);

  useEffect(() => {
    if (!enabled || !householdId) return;

    // Subscribe to pantry items changes
    const pantryChannel = subscriptionManager.subscribeToPantryItems({
      householdId,
      onInsert: (payload) => {
        console.log('Pantry item inserted:', payload);
        // Invalidate pantry-related SWR keys
        mutate(key => typeof key === 'string' && key.includes('/api/pantry'));
      },
      onUpdate: (payload) => {
        console.log('Pantry item updated:', payload);
        // Invalidate pantry-related SWR keys
        mutate(key => typeof key === 'string' && key.includes('/api/pantry'));
      },
      onDelete: (payload) => {
        console.log('Pantry item deleted:', payload);
        // Invalidate pantry-related SWR keys
        mutate(key => typeof key === 'string' && key.includes('/api/pantry'));
      },
      onError: (error) => {
        console.error('Pantry items subscription error:', error);
      },
    });

    // Subscribe to shopping lists changes
    const shoppingListsChannel = subscriptionManager.subscribeToShoppingLists({
      householdId,
      onInsert: (payload) => {
        console.log('Shopping list inserted:', payload);
        // Invalidate shopping list-related SWR keys
        mutate(key => typeof key === 'string' && key.includes('/api/shopping-list'));
      },
      onUpdate: (payload) => {
        console.log('Shopping list updated:', payload);
        // Invalidate shopping list-related SWR keys
        mutate(key => typeof key === 'string' && key.includes('/api/shopping-list'));
      },
      onDelete: (payload) => {
        console.log('Shopping list deleted:', payload);
        // Invalidate shopping list-related SWR keys
        mutate(key => typeof key === 'string' && key.includes('/api/shopping-list'));
      },
      onError: (error) => {
        console.error('Shopping lists subscription error:', error);
      },
    });

    // Subscribe to notifications if userId is provided
    let notificationsChannel;
    if (userId) {
      notificationsChannel = subscriptionManager.subscribeToNotifications(userId, {
        onInsert: (payload) => {
          console.log('Notification received:', payload);
          // Invalidate notifications-related SWR keys
          mutate(key => typeof key === 'string' && key.includes('/api/notifications'));
        },
        onUpdate: (payload) => {
          console.log('Notification updated:', payload);
          // Invalidate notifications-related SWR keys
          mutate(key => typeof key === 'string' && key.includes('/api/notifications'));
        },
        onError: (error) => {
          console.error('Notifications subscription error:', error);
        },
      });
    }

    isSubscribed.current = true;

    // Cleanup function
    return () => {
      subscriptionManager.unsubscribe(`pantry_items:${householdId}`);
      subscriptionManager.unsubscribe(`shopping_lists:${householdId}`);
      if (userId) {
        subscriptionManager.unsubscribe(`notifications:${userId}`);
      }
      isSubscribed.current = false;
    };
  }, [householdId, userId, enabled, subscriptionManager]);

  return {
    isSubscribed: isSubscribed.current,
    activeChannels: subscriptionManager.getActiveChannels(),
  };
}

/**
 * Hook specifically for pantry realtime updates
 */
export function usePantryRealtime(householdId: string, enabled = true) {
  const subscriptionManager = useRealtimeSubscription();

  useEffect(() => {
    if (!enabled || !householdId) return;

    const channel = subscriptionManager.subscribeToPantryItems({
      householdId,
      onInsert: (payload) => {
        mutate(key => typeof key === 'string' && key.includes('/api/pantry'));
      },
      onUpdate: (payload) => {
        mutate(key => typeof key === 'string' && key.includes('/api/pantry'));
      },
      onDelete: (payload) => {
        mutate(key => typeof key === 'string' && key.includes('/api/pantry'));
      },
    });

    return () => {
      subscriptionManager.unsubscribe(`pantry_items:${householdId}`);
    };
  }, [householdId, enabled, subscriptionManager]);
}

/**
 * Hook specifically for shopping list realtime updates
 */
export function useShoppingListRealtime(householdId: string, enabled = true) {
  const subscriptionManager = useRealtimeSubscription();

  useEffect(() => {
    if (!enabled || !householdId) return;

    const channel = subscriptionManager.subscribeToShoppingLists({
      householdId,
      onInsert: (payload) => {
        mutate(key => typeof key === 'string' && key.includes('/api/shopping-list'));
      },
      onUpdate: (payload) => {
        mutate(key => typeof key === 'string' && key.includes('/api/shopping-list'));
      },
      onDelete: (payload) => {
        mutate(key => typeof key === 'string' && key.includes('/api/shopping-list'));
      },
    });

    return () => {
      subscriptionManager.unsubscribe(`shopping_lists:${householdId}`);
    };
  }, [householdId, enabled, subscriptionManager]);
}