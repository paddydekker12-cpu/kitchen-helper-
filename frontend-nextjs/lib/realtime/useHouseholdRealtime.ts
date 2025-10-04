// =============================================================================
// Realtime Sync for Household Data
// =============================================================================
// Supabase realtime subscriptions for shopping lists and pantry items

import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { RealtimeChannel } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase/browserClient';
import { shoppingListKeys, pantryKeys } from '@/lib/data/keys';
import { toast } from 'sonner';
import { realtimeNotificationManager, RealtimeUpdatePayload } from './notificationToasts';

interface UseHouseholdRealtimeProps {
  householdId: string;
  enabled?: boolean;
}

export function useHouseholdRealtime({ householdId, enabled = true }: UseHouseholdRealtimeProps) {
  const queryClient = useQueryClient();
  const channelRef = useRef<RealtimeChannel | null>(null);
  const lastUpdateRef = useRef<Date | null>(null);

  useEffect(() => {
    if (!enabled || !householdId) return;

    // Create realtime channel for household data
    const channel = supabase
      .channel(`household-${householdId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'shopping_list_items',
          filter: `shopping_list_id=in.(${await getShoppingListIds(householdId)})`,
        },
        (payload) => {
          handleShoppingListItemChange(payload);
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'shopping_lists',
          filter: `household_id=eq.${householdId}`,
        },
        (payload) => {
          handleShoppingListChange(payload);
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'pantry_items',
          filter: `household_id=eq.${householdId}`,
        },
        (payload) => {
          handlePantryItemChange(payload);
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('Realtime subscription active for household:', householdId);
        } else if (status === 'CHANNEL_ERROR') {
          console.error('Realtime subscription error for household:', householdId);
        }
      });

    channelRef.current = channel;

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [householdId, enabled, queryClient]);

  const handleShoppingListItemChange = (payload: any) => {
    const { eventType, new: newRecord, old: oldRecord } = payload;
    
    // Show appropriate notification
    realtimeNotificationManager.showUpdateNotification({
      eventType,
      new: newRecord,
      old: oldRecord,
      table: 'shopping_list_items',
    } as RealtimeUpdatePayload, householdId);

    // Invalidate relevant queries
    queryClient.invalidateQueries({
      queryKey: shoppingListKeys.lists(householdId),
    });
    queryClient.invalidateQueries({
      queryKey: shoppingListKeys.active(householdId),
    });

    // If this was a purchase, also invalidate pantry
    if (eventType === 'UPDATE' && newRecord?.is_purchased && !oldRecord?.is_purchased) {
      queryClient.invalidateQueries({
        queryKey: pantryKeys.items(householdId),
      });
    }
  };

  const handleShoppingListChange = (payload: any) => {
    const { eventType, new: newRecord, old: oldRecord } = payload;
    
    // Show appropriate notification
    realtimeNotificationManager.showUpdateNotification({
      eventType,
      new: newRecord,
      old: oldRecord,
      table: 'shopping_lists',
    } as RealtimeUpdatePayload, householdId);

    // Invalidate shopping list queries
    queryClient.invalidateQueries({
      queryKey: shoppingListKeys.lists(householdId),
    });
    queryClient.invalidateQueries({
      queryKey: shoppingListKeys.active(householdId),
    });
  };

  const handlePantryItemChange = (payload: any) => {
    const { eventType, new: newRecord, old: oldRecord } = payload;
    
    // Show appropriate notification
    realtimeNotificationManager.showUpdateNotification({
      eventType,
      new: newRecord,
      old: oldRecord,
      table: 'pantry_items',
    } as RealtimeUpdatePayload, householdId);

    // Invalidate pantry queries
    queryClient.invalidateQueries({
      queryKey: pantryKeys.items(householdId),
    });
    queryClient.invalidateQueries({
      queryKey: pantryKeys.expiring(householdId),
    });

    // Also invalidate shopping lists since they depend on pantry stock
    queryClient.invalidateQueries({
      queryKey: shoppingListKeys.lists(householdId),
    });
    queryClient.invalidateQueries({
      queryKey: shoppingListKeys.active(householdId),
    });
  };


  return {
    isConnected: channelRef.current?.state === 'joined',
  };
}

// Helper function to get shopping list IDs for a household
async function getShoppingListIds(householdId: string): Promise<string> {
  try {
    const { data, error } = await supabase
      .from('shopping_lists')
      .select('id')
      .eq('household_id', householdId);

    if (error) {
      console.error('Error fetching shopping list IDs:', error);
      return '';
    }

    return data?.map(list => list.id).join(',') || '';
  } catch (error) {
    console.error('Error fetching shopping list IDs:', error);
    return '';
  }
}

// =============================================================================
// REALTIME STATUS COMPONENT
// =============================================================================

interface RealtimeStatusProps {
  isConnected: boolean;
}

export function RealtimeStatus({ isConnected }: RealtimeStatusProps) {
  return (
    <div className="flex items-center space-x-2 text-xs">
      <div
        className={`w-2 h-2 rounded-full ${
          isConnected ? 'bg-green-500' : 'bg-red-500'
        }`}
      />
      <span className="text-dark-400">
        {isConnected ? 'Live updates' : 'Offline'}
      </span>
    </div>
  );
}
