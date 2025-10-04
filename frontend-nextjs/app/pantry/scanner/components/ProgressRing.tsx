'use client';

import { useQuery } from '@tanstack/react-query';
import { ItemDraft } from '@/types/scanner';

interface ProgressRingProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

// API function to fetch pantry progress
async function fetchPantryProgress(): Promise<number> {
  const response = await fetch('/api/inventory/progress');
  if (!response.ok) {
    throw new Error('Failed to fetch progress');
  }
  const data = await response.json();
  return data.progress;
}

export function ProgressRing({ size = 'lg', className = '' }: ProgressRingProps) {
  const {
    data: progress = 0,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['pantry-progress'],
    queryFn: fetchPantryProgress,
    refetchInterval: 30000, // Refetch every 30 seconds
    staleTime: 10000, // Consider data stale after 10 seconds
  });

  const sizeClasses = {
    sm: 'w-16 h-16',
    md: 'w-24 h-24',
    lg: 'w-32 h-32',
  };

  const strokeWidth = {
    sm: 3,
    md: 4,
    lg: 6,
  };

  const radius = {
    sm: 26,
    md: 40,
    lg: 58,
  };

  const circumference = 2 * Math.PI * radius[size];
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  // Color based on progress
  const getProgressColor = (progress: number) => {
    if (progress >= 80) return '#10b981'; // green-500
    if (progress >= 60) return '#3b82f6'; // blue-500
    if (progress >= 40) return '#f59e0b'; // amber-500
    return '#ef4444'; // red-500
  };

  const progressColor = getProgressColor(progress);

  if (error) {
    return (
      <div className={`${sizeClasses[size]} ${className} flex items-center justify-center`}>
        <div className="text-center">
          <div className="w-full h-full border-2 border-gray-300 rounded-full flex items-center justify-center">
            <span className="text-xs text-gray-500">Error</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`${sizeClasses[size]} ${className} relative`}>
      <svg
        className="w-full h-full transform -rotate-90"
        viewBox={`0 0 ${radius[size] * 2 + strokeWidth[size]} ${radius[size] * 2 + strokeWidth[size]}`}
      >
        {/* Background circle */}
        <circle
          cx={radius[size] + strokeWidth[size] / 2}
          cy={radius[size] + strokeWidth[size] / 2}
          r={radius[size]}
          stroke="#e5e7eb"
          strokeWidth={strokeWidth[size]}
          fill="none"
        />
        
        {/* Progress circle */}
        <circle
          cx={radius[size] + strokeWidth[size] / 2}
          cy={radius[size] + strokeWidth[size] / 2}
          r={radius[size]}
          stroke={progressColor}
          strokeWidth={strokeWidth[size]}
          fill="none"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>

      {/* Center content */}
      <div className="absolute inset-0 flex items-center justify-center">
        {isLoading ? (
          <div className="text-center">
            <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin mx-auto mb-1"></div>
            <span className="text-xs text-gray-500">Loading...</span>
          </div>
        ) : (
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-800">
              {Math.round(progress)}%
            </div>
            <div className="text-xs text-gray-500">
              Pantry Stocked
            </div>
          </div>
        )}
      </div>

      {/* Progress indicator dots */}
      {!isLoading && (
        <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2">
          <div className="flex space-x-1">
            {[20, 40, 60, 80, 100].map((threshold) => (
              <div
                key={threshold}
                className={`w-1 h-1 rounded-full ${
                  progress >= threshold ? 'bg-green-500' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
