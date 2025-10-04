'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';

/**
 * Hook for managing dialog state via URL query parameters
 * Useful for deep-linking to specific dialogs and maintaining state on refresh
 */
export function useDialogQuery() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const openDialog = useCallback((dialogName: string, params?: Record<string, string>) => {
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.set('dialog', dialogName);
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        newSearchParams.set(key, value);
      });
    }

    router.push(`?${newSearchParams.toString()}`, { scroll: false });
  }, [router, searchParams]);

  const closeDialog = useCallback(() => {
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.delete('dialog');
    
    // Remove any dialog-specific parameters
    const dialogParams = ['id', 'type', 'mode'];
    dialogParams.forEach(param => {
      newSearchParams.delete(param);
    });

    router.push(`?${newSearchParams.toString()}`, { scroll: false });
  }, [router, searchParams]);

  const isDialogOpen = useCallback((dialogName: string) => {
    return searchParams.get('dialog') === dialogName;
  }, [searchParams]);

  const getDialogParam = useCallback((paramName: string) => {
    return searchParams.get(paramName);
  }, [searchParams]);

  return {
    openDialog,
    closeDialog,
    isDialogOpen,
    getDialogParam,
  };
}
