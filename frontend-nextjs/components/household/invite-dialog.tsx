'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Copy, Check, Users, Share2 } from 'lucide-react';
import { toast } from 'sonner';

interface InviteDialogProps {
  householdName: string;
  userRole: 'OWNER' | 'ADMIN' | 'MEMBER';
  children?: React.ReactNode;
}

export function InviteDialog({ householdName, userRole, children }: InviteDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Only owners and admins can invite
  if (!['OWNER', 'ADMIN'].includes(userRole)) {
    return null;
  }

  const handleGetInviteCode = async () => {
    if (inviteCode) return;

    setIsLoading(true);
    try {
      const response = await fetch('/api/households/invite', {
        method: 'POST',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get invite code');
      }

      setInviteCode(data.inviteCode);
    } catch (error) {
      toast.error('Failed to get invite code');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyCode = async () => {
    if (!inviteCode) return;

    try {
      await navigator.clipboard.writeText(inviteCode);
      setCopied(true);
      toast.success('Invite code copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Failed to copy invite code');
    }
  };

  const handleShare = async () => {
    if (!inviteCode) return;

    const shareData = {
      title: `Join ${householdName} on Kitchen Helper`,
      text: `You're invited to join ${householdName} on Kitchen Helper! Use invite code: ${inviteCode}`,
      url: window.location.origin,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        // Fallback to copying to clipboard
        await navigator.clipboard.writeText(
          `Join ${householdName} on Kitchen Helper! Use invite code: ${inviteCode}`
        );
        toast.success('Invite message copied to clipboard!');
      }
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') {
        toast.error('Failed to share invite');
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button variant="outline" size="sm" className="border-dark-600 text-dark-300 hover:text-white">
            <Users className="w-4 h-4 mr-2" />
            Invite Members
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="bg-dark-800 border-dark-600 text-white">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-brand-green" />
            <span>Invite to {householdName}</span>
          </DialogTitle>
          <DialogDescription className="text-dark-400">
            Share this invite code with family members or roommates to join your household.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {!inviteCode ? (
            <div className="text-center py-8">
              <Users className="w-12 h-12 text-dark-500 mx-auto mb-4" />
              <p className="text-dark-400 mb-4">
                Generate an invite code to share with others
              </p>
              <Button
                onClick={handleGetInviteCode}
                disabled={isLoading}
                className="bg-brand-green hover:bg-brand-green/90"
              >
                {isLoading ? 'Generating...' : 'Generate Invite Code'}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-white">Invite Code</Label>
                <div className="flex items-center space-x-2">
                  <Input
                    value={inviteCode}
                    readOnly
                    className="bg-dark-700 border-dark-600 text-white font-mono text-lg text-center"
                  />
                  <Button
                    onClick={handleCopyCode}
                    size="sm"
                    variant="outline"
                    className="border-dark-600"
                  >
                    {copied ? (
                      <Check className="w-4 h-4 text-green-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>

              <div className="bg-dark-700/50 rounded-lg p-4">
                <h4 className="text-sm font-medium text-white mb-2">How to invite:</h4>
                <ol className="text-sm text-dark-400 space-y-1">
                  <li>1. Share the invite code with the person you want to invite</li>
                  <li>2. They can use the code on the login page or onboarding flow</li>
                  <li>3. Once they join, they'll have access to your household data</li>
                </ol>
              </div>

              <div className="flex space-x-2">
                <Button
                  onClick={handleShare}
                  className="flex-1 bg-brand-green hover:bg-brand-green/90"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Share Invite
                </Button>
                <Button
                  onClick={handleCopyCode}
                  variant="outline"
                  className="border-dark-600"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 mr-2" />
                      Copy Code
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
