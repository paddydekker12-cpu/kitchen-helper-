'use client';

import { useRouter } from 'next/navigation';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Users, ArrowRight } from 'lucide-react';

interface MembershipBannerProps {
  className?: string;
}

export function MembershipBanner({ className = '' }: MembershipBannerProps) {
  const router = useRouter();

  return (
    <Alert className={`border-blue-500/50 bg-blue-500/10 ${className}`}>
      <Users className="h-4 w-4 text-blue-400" />
      <AlertDescription className="flex items-center justify-between">
        <div className="flex-1">
          <span className="text-blue-400 font-medium">No household membership</span>
          <p className="text-blue-300/80 text-sm mt-1">
            Create or join a household to start managing your pantry and shopping lists with others.
          </p>
        </div>
        <Button
          onClick={() => router.push('/onboarding')}
          size="sm"
          className="ml-4 bg-blue-500 hover:bg-blue-600 text-white"
        >
          Get Started
          <ArrowRight className="w-4 h-4 ml-1" />
        </Button>
      </AlertDescription>
    </Alert>
  );
}
