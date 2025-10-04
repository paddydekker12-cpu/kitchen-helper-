'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Users, ArrowRight } from 'lucide-react';

interface Household {
  id: string;
  name: string;
}

export function HouseholdBanner() {
  const [household, setHousehold] = useState<Household | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    checkHousehold();
  }, []);

  const checkHousehold = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: membership } = await supabase
        .from('household_members')
        .select(`
          *,
          household:households(*)
        `)
        .eq('user_id', user.id)
        .single();

      setHousehold(membership?.household || null);
    } catch (error) {
      console.error('Error checking household:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading || household) {
    return null; // Don't show banner if user has household or still loading
  }

  return (
    <Alert className="border-yellow-500/50 bg-yellow-500/10 mb-6">
      <Users className="h-4 w-4 text-yellow-500" />
      <AlertDescription className="text-yellow-400">
        <div className="flex items-center justify-between">
          <span>
            You're not part of a household yet. Create or join one to start managing your pantry together.
          </span>
          <Button
            size="sm"
            onClick={() => router.push('/onboarding')}
            className="ml-4 bg-yellow-500 hover:bg-yellow-600 text-white"
          >
            Set Up Household
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </AlertDescription>
    </Alert>
  );
}
