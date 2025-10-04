'use client';

import React, { useState, useEffect } from 'react';
import { useLastUpdateTime, formatTimeSince } from '@/lib/hooks/useRealtime';
import { Badge } from '@/components/ui/badge';

interface RealtimeStatusProps {
  type: 'pantry' | 'shopping';
  className?: string;
}

export function RealtimeStatus({ type, className = '' }: RealtimeStatusProps) {
  const lastUpdate = useLastUpdateTime(type);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (lastUpdate) {
      setIsVisible(true);
      
      // Hide the status after 3 seconds
      const timer = setTimeout(() => {
        setIsVisible(false);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [lastUpdate]);

  if (!isVisible || !lastUpdate) {
    return null;
  }

  return (
    <Badge 
      variant="secondary" 
      className={`animate-in fade-in-0 slide-in-from-top-2 duration-300 ${className}`}
    >
      <div className="flex items-center gap-1">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
        {formatTimeSince(lastUpdate)}
      </div>
    </Badge>
  );
}

// Hook to get realtime status for multiple types
export function useRealtimeStatus(types: ('pantry' | 'shopping')[]) {
  const [statuses, setStatuses] = useState<{ [key: string]: number | null }>({});

  useEffect(() => {
    const handleUpdate = (event: CustomEvent) => {
      if (types.includes(event.detail.type)) {
        setStatuses(prev => ({
          ...prev,
          [event.detail.type]: event.detail.timestamp
        }));
      }
    };

    window.addEventListener('realtime-update', handleUpdate as EventListener);
    return () => {
      window.removeEventListener('realtime-update', handleUpdate as EventListener);
    };
  }, [types]);

  return statuses;
}

// Component to show realtime status for multiple types
export function MultiRealtimeStatus({ 
  types, 
  className = '' 
}: { 
  types: ('pantry' | 'shopping')[];
  className?: string;
}) {
  const statuses = useRealtimeStatus(types);
  const [visibleStatuses, setVisibleStatuses] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    const newVisibleStatuses: { [key: string]: boolean } = {};
    
    types.forEach(type => {
      if (statuses[type]) {
        newVisibleStatuses[type] = true;
        
        // Hide after 3 seconds
        setTimeout(() => {
          setVisibleStatuses(prev => ({
            ...prev,
            [type]: false
          }));
        }, 3000);
      }
    });

    setVisibleStatuses(prev => ({ ...prev, ...newVisibleStatuses }));
  }, [statuses, types]);

  const visibleTypes = types.filter(type => visibleStatuses[type]);

  if (visibleTypes.length === 0) {
    return null;
  }

  return (
    <div className={`flex gap-2 ${className}`}>
      {visibleTypes.map(type => (
        <RealtimeStatus key={type} type={type} />
      ))}
    </div>
  );
}
