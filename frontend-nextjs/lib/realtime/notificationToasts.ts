import { toast } from 'sonner';

export interface RealtimeUpdatePayload {
  eventType: 'INSERT' | 'UPDATE' | 'DELETE';
  new?: any;
  old?: any;
  table: string;
}

export class RealtimeNotificationManager {
  private lastNotificationTime = 0;
  private readonly THROTTLE_MS = 2000; // 2 seconds between notifications

  /**
   * Show appropriate toast notification based on the realtime update
   */
  showUpdateNotification(payload: RealtimeUpdatePayload, householdId: string) {
    const now = Date.now();
    
    // Throttle notifications to avoid spam
    if (now - this.lastNotificationTime < this.THROTTLE_MS) {
      return;
    }

    this.lastNotificationTime = now;

    switch (payload.table) {
      case 'pantry_items':
        this.showPantryUpdateNotification(payload);
        break;
      case 'shopping_list_items':
        this.showShoppingListUpdateNotification(payload);
        break;
      case 'shopping_lists':
        this.showShoppingListUpdateNotification(payload);
        break;
      case 'notifications':
        this.showNewNotificationToast(payload);
        break;
      default:
        this.showGenericUpdateNotification(payload);
    }
  }

  private showPantryUpdateNotification(payload: RealtimeUpdatePayload) {
    const { eventType, new: newRecord, old: oldRecord } = payload;

    switch (eventType) {
      case 'INSERT':
        toast.success('Pantry Updated', {
          description: `${newRecord?.freeTextName || 'Item'} added to pantry`,
          duration: 3000,
          position: 'bottom-right',
        });
        break;
      case 'UPDATE':
        if (oldRecord?.quantity !== newRecord?.quantity) {
          toast.info('Pantry Updated', {
            description: `${newRecord?.freeTextName || 'Item'} quantity changed`,
            duration: 3000,
            position: 'bottom-right',
          });
        } else if (oldRecord?.expiryDate !== newRecord?.expiryDate) {
          toast.warning('Pantry Updated', {
            description: `${newRecord?.freeTextName || 'Item'} expiry date updated`,
            duration: 3000,
            position: 'bottom-right',
          });
        } else {
          toast.info('Pantry Updated', {
            description: 'Item details updated',
            duration: 2000,
            position: 'bottom-right',
          });
        }
        break;
      case 'DELETE':
        toast.info('Pantry Updated', {
          description: `${oldRecord?.freeTextName || 'Item'} removed from pantry`,
          duration: 3000,
          position: 'bottom-right',
        });
        break;
    }
  }

  private showShoppingListUpdateNotification(payload: RealtimeUpdatePayload) {
    const { eventType, new: newRecord, old: oldRecord } = payload;

    switch (eventType) {
      case 'INSERT':
        toast.success('Shopping List Updated', {
          description: `${newRecord?.item_name || newRecord?.name || 'Item'} added`,
          duration: 3000,
          position: 'bottom-right',
        });
        break;
      case 'UPDATE':
        if (newRecord?.is_purchased && !oldRecord?.is_purchased) {
          toast.success('Shopping List Updated', {
            description: `${newRecord?.item_name || 'Item'} marked as purchased! 🛒`,
            duration: 3000,
            position: 'bottom-right',
          });
        } else {
          toast.info('Shopping List Updated', {
            description: 'List item updated',
            duration: 2000,
            position: 'bottom-right',
          });
        }
        break;
      case 'DELETE':
        toast.info('Shopping List Updated', {
          description: `${oldRecord?.item_name || oldRecord?.name || 'Item'} removed`,
          duration: 3000,
          position: 'bottom-right',
        });
        break;
    }
  }

  private showNewNotificationToast(payload: RealtimeUpdatePayload) {
    if (payload.eventType === 'INSERT' && payload.new) {
      const notification = payload.new;
      
      // Only show toast for high priority notifications
      if (notification.priority === 'URGENT' || notification.priority === 'HIGH') {
        toast.error(notification.title, {
          description: notification.message,
          duration: 5000,
          position: 'top-right',
          action: {
            label: 'View',
            onClick: () => {
              // Navigate to notifications page
              window.location.href = '/notifications';
            },
          },
        });
      }
    }
  }

  private showGenericUpdateNotification(payload: RealtimeUpdatePayload) {
    toast.info('Data Updated', {
      description: 'Changes detected',
      duration: 2000,
      position: 'bottom-right',
    });
  }

  /**
   * Show a custom notification
   */
  showCustomNotification(title: string, description: string, type: 'success' | 'info' | 'warning' | 'error' = 'info') {
    const toastFunction = toast[type];
    toastFunction(title, {
      description,
      duration: type === 'error' ? 5000 : 3000,
      position: 'bottom-right',
    });
  }

  /**
   * Show "Updated just now" indicator
   */
  showUpdateIndicator() {
    toast.info('Live Update', {
      description: 'Updated just now',
      duration: 1500,
      position: 'bottom-right',
      className: 'opacity-75',
    });
  }
}

// Singleton instance
export const realtimeNotificationManager = new RealtimeNotificationManager();
