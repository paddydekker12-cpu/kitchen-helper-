import { createServerSupabaseClient } from '@/lib/supabase/server';

/**
 * Server-side cache invalidation helpers for realtime updates
 * These functions can be called from API routes to invalidate SWR caches
 */

export interface CacheInvalidationOptions {
  householdId: string;
  userId?: string;
  itemId?: string;
  listId?: string;
}

/**
 * Invalidate pantry-related caches
 */
export async function invalidatePantryCache(options: CacheInvalidationOptions) {
  try {
    const supabase = await createServerSupabaseClient();
    
    // Set cache invalidation headers for SWR
    const headers = new Headers();
    headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    headers.set('Pragma', 'no-cache');
    headers.set('Expires', '0');
    
    // You can also trigger a custom event for client-side cache invalidation
    // This would require a WebSocket connection or Server-Sent Events
    
    return headers;
  } catch (error) {
    console.error('Error invalidating pantry cache:', error);
    return new Headers();
  }
}

/**
 * Invalidate shopping list-related caches
 */
export async function invalidateShoppingListCache(options: CacheInvalidationOptions) {
  try {
    const supabase = await createServerSupabaseClient();
    
    const headers = new Headers();
    headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    headers.set('Pragma', 'no-cache');
    headers.set('Expires', '0');
    
    return headers;
  } catch (error) {
    console.error('Error invalidating shopping list cache:', error);
    return new Headers();
  }
}

/**
 * Invalidate recipe-related caches
 */
export async function invalidateRecipeCache(options: CacheInvalidationOptions) {
  try {
    const supabase = await createServerSupabaseClient();
    
    const headers = new Headers();
    headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    headers.set('Pragma', 'no-cache');
    headers.set('Expires', '0');
    
    return headers;
  } catch (error) {
    console.error('Error invalidating recipe cache:', error);
    return new Headers();
  }
}

/**
 * Invalidate notification caches
 */
export async function invalidateNotificationCache(options: CacheInvalidationOptions) {
  try {
    const supabase = await createServerSupabaseClient();
    
    const headers = new Headers();
    headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    headers.set('Pragma', 'no-cache');
    headers.set('Expires', '0');
    
    return headers;
  } catch (error) {
    console.error('Error invalidating notification cache:', error);
    return new Headers();
  }
}

/**
 * Generic cache invalidation for any resource
 */
export async function invalidateCache(resource: string, options: CacheInvalidationOptions) {
  switch (resource) {
    case 'pantry':
      return invalidatePantryCache(options);
    case 'shopping-list':
      return invalidateShoppingListCache(options);
    case 'recipe':
      return invalidateRecipeCache(options);
    case 'notification':
      return invalidateNotificationCache(options);
    default:
      console.warn(`Unknown cache resource: ${resource}`);
      return new Headers();
  }
}
