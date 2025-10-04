/**
 * Hook for managing pantry progress state
 * Provides optimistic updates and SWR caching
 */

import { useState, useEffect } from 'react';
import useSWR from 'swr';
import { ProgressData } from '@/types/scanner';

const fetcher = (url: string) => fetch(url).then(res => res.json());

export function useProgress() {
  const [optimisticProgress, setOptimisticProgress] = useState<number | null>(null);
  
  const { data, error, mutate } = useSWR<ProgressData>(
    '/api/inventory/progress',
    fetcher,
    {
      refreshInterval: 30000, // Refresh every 30 seconds
      revalidateOnFocus: false,
    }
  );

  const progress = optimisticProgress ?? data?.progress ?? 0;

  const updateProgress = (newProgress: number) => {
    // Set optimistic update
    setOptimisticProgress(newProgress);
    
    // Revalidate after a short delay to sync with server
    setTimeout(() => {
      setOptimisticProgress(null);
      mutate();
    }, 1000);
  };

  return {
    progress,
    isLoading: !error && !data,
    isError: error,
    updateProgress,
    mutate,
  };
}
