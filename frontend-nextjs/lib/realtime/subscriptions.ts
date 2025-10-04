import { supabase } from '@/lib/supabase/client';
import { RealtimeChannel } from '@supabase/supabase-js';

export interface RealtimeSubscriptionOptions {
  householdId: string;
  onInsert?: (payload: any) => void;
  onUpdate?: (payload: any) => void;
  onDelete?: (payload: any) => void;
  onError?: (error: any) => void;
}

export class RealtimeSubscriptionManager {
  private channels: Map<string, RealtimeChannel> = new Map();

  /**
   * Subscribe to pantry items changes for a household
   */
  subscribeToPantryItems(options: RealtimeSubscriptionOptions): RealtimeChannel {
    const channelName = `pantry_items:${options.householdId}`;
    
    // Clean up existing channel if it exists
    this.unsubscribe(channelName);

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'pantry_items',
          filter: `household_id=eq.${options.householdId}`,
        },
        (payload) => {
          console.log('Pantry items change:', payload);
          
          switch (payload.eventType) {
            case 'INSERT':
              options.onInsert?.(payload);
              break;
            case 'UPDATE':
              options.onUpdate?.(payload);
              break;
            case 'DELETE':
              options.onDelete?.(payload);
              break;
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('Subscribed to pantry items changes');
        } else if (status === 'CHANNEL_ERROR') {
          console.error('Error subscribing to pantry items');
          options.onError?.(new Error('Failed to subscribe to pantry items'));
        }
      });

    this.channels.set(channelName, channel);
    return channel;
  }

  /**
   * Subscribe to shopping list items changes for a household
   */
  subscribeToShoppingListItems(options: RealtimeSubscriptionOptions): RealtimeChannel {
    const channelName = `shopping_list_items:${options.householdId}`;
    
    // Clean up existing channel if it exists
    this.unsubscribe(channelName);

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'shopping_list_items',
          filter: `list_id=in.(${options.householdId})`, // This will need to be adjusted based on actual list IDs
        },
        (payload) => {
          console.log('Shopping list items change:', payload);
          
          switch (payload.eventType) {
            case 'INSERT':
              options.onInsert?.(payload);
              break;
            case 'UPDATE':
              options.onUpdate?.(payload);
              break;
            case 'DELETE':
              options.onDelete?.(payload);
              break;
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('Subscribed to shopping list items changes');
        } else if (status === 'CHANNEL_ERROR') {
          console.error('Error subscribing to shopping list items');
          options.onError?.(new Error('Failed to subscribe to shopping list items'));
        }
      });

    this.channels.set(channelName, channel);
    return channel;
  }

  /**
   * Subscribe to shopping lists changes for a household
   */
  subscribeToShoppingLists(options: RealtimeSubscriptionOptions): RealtimeChannel {
    const channelName = `shopping_lists:${options.householdId}`;
    
    // Clean up existing channel if it exists
    this.unsubscribe(channelName);

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'shopping_lists',
          filter: `household_id=eq.${options.householdId}`,
        },
        (payload) => {
          console.log('Shopping lists change:', payload);
          
          switch (payload.eventType) {
            case 'INSERT':
              options.onInsert?.(payload);
              break;
            case 'UPDATE':
              options.onUpdate?.(payload);
              break;
            case 'DELETE':
              options.onDelete?.(payload);
              break;
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('Subscribed to shopping lists changes');
        } else if (status === 'CHANNEL_ERROR') {
          console.error('Error subscribing to shopping lists');
          options.onError?.(new Error('Failed to subscribe to shopping lists'));
        }
      });

    this.channels.set(channelName, channel);
    return channel;
  }

  /**
   * Subscribe to notifications for a user
   */
  subscribeToNotifications(userId: string, options: {
    onInsert?: (payload: any) => void;
    onUpdate?: (payload: any) => void;
    onError?: (error: any) => void;
  }): RealtimeChannel {
    const channelName = `notifications:${userId}`;
    
    // Clean up existing channel if it exists
    this.unsubscribe(channelName);

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          console.log('Notification change:', payload);
          
          switch (payload.eventType) {
            case 'INSERT':
              options.onInsert?.(payload);
              break;
            case 'UPDATE':
              options.onUpdate?.(payload);
              break;
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('Subscribed to notifications');
        } else if (status === 'CHANNEL_ERROR') {
          console.error('Error subscribing to notifications');
          options.onError?.(new Error('Failed to subscribe to notifications'));
        }
      });

    this.channels.set(channelName, channel);
    return channel;
  }

  /**
   * Unsubscribe from a specific channel
   */
  unsubscribe(channelName: string): void {
    const channel = this.channels.get(channelName);
    if (channel) {
      supabase.removeChannel(channel);
      this.channels.delete(channelName);
    }
  }

  /**
   * Unsubscribe from all channels
   */
  unsubscribeAll(): void {
    for (const [channelName, channel] of this.channels) {
      supabase.removeChannel(channel);
    }
    this.channels.clear();
  }

  /**
   * Get all active channel names
   */
  getActiveChannels(): string[] {
    return Array.from(this.channels.keys());
  }
}

// Singleton instance
export const realtimeManager = new RealtimeSubscriptionManager();

// React hook for realtime subscriptions
export function useRealtimeSubscription() {
  return {
    subscribeToPantryItems: (options: RealtimeSubscriptionOptions) => 
      realtimeManager.subscribeToPantryItems(options),
    subscribeToShoppingListItems: (options: RealtimeSubscriptionOptions) => 
      realtimeManager.subscribeToShoppingListItems(options),
    subscribeToShoppingLists: (options: RealtimeSubscriptionOptions) => 
      realtimeManager.subscribeToShoppingLists(options),
    subscribeToNotifications: (userId: string, options: any) => 
      realtimeManager.subscribeToNotifications(userId, options),
    unsubscribe: (channelName: string) => realtimeManager.unsubscribe(channelName),
    unsubscribeAll: () => realtimeManager.unsubscribeAll(),
    getActiveChannels: () => realtimeManager.getActiveChannels(),
  };
}
