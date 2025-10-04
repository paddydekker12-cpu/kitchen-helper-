'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Home, Users, CheckCircle, Copy, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

interface Household {
  id: string;
  name: string;
  description?: string;
  invite_code?: string;
}

export default function OnboardingPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [household, setHousehold] = useState<Household | null>(null);
  const [inviteCode, setInviteCode] = useState('');
  const [householdName, setHouseholdName] = useState('');
  const [householdDescription, setHouseholdDescription] = useState('');
  const router = useRouter();

  // Check if user already has a household
  useEffect(() => {
    checkExistingHousehold();
  }, []);

  const checkExistingHousehold = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }

      const { data: membership } = await supabase
        .from('household_members')
        .select(`
          *,
          household:households(*)
        `)
        .eq('user_id', user.id)
        .single();

      if (membership?.household) {
        // User already has a household, redirect to pantry
        router.push('/pantry');
      }
    } catch (error) {
      console.error('Error checking household:', error);
    }
  };

  const handleCreateHousehold = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    if (!householdName.trim()) {
      setError('Household name is required');
      setIsLoading(false);
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Create household via API
      const response = await fetch('/api/households', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: householdName.trim(),
          description: householdDescription.trim() || undefined,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to create household');
      }

      setHousehold(result.household);
      toast.success('Household created successfully!');
    } catch (error) {
      console.error('Error creating household:', error);
      setError(error instanceof Error ? error.message : 'Failed to create household');
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinHousehold = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    if (!inviteCode.trim()) {
      setError('Invite code is required');
      setIsLoading(false);
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Join household via API
      const response = await fetch('/api/households/join', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inviteCode: inviteCode.trim().toUpperCase(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to join household');
      }

      toast.success(`Welcome to ${result.household.name}!`);
      router.push('/pantry');
    } catch (error) {
      console.error('Error joining household:', error);
      setError(error instanceof Error ? error.message : 'Failed to join household');
    } finally {
      setIsLoading(false);
    }
  };

  const copyInviteCode = async () => {
    if (household?.invite_code) {
      try {
        await navigator.clipboard.writeText(household.invite_code);
        toast.success('Invite code copied to clipboard!');
      } catch (error) {
        toast.error('Failed to copy invite code');
      }
    }
  };

  const resetInviteCode = async () => {
    if (!household) return;

    try {
      const response = await fetch('/api/households/invite', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          householdId: household.id,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to reset invite code');
      }

      setHousehold(prev => prev ? { ...prev, invite_code: result.inviteCode } : null);
      toast.success('New invite code generated!');
    } catch (error) {
      console.error('Error resetting invite code:', error);
      toast.error('Failed to reset invite code');
    }
  };

  // If household was just created, show success state
  if (household) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Card className="bg-dark-800/50 border-dark-600 backdrop-blur-sm">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-brand-green/20 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="w-8 h-8 text-brand-green" />
              </div>
              <CardTitle className="text-2xl text-white">Household Created!</CardTitle>
              <CardDescription className="text-dark-400">
                Your household "{household.name}" is ready to use
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-dark-700/50 rounded-lg p-4 space-y-3">
                <Label className="text-white font-medium">Invite Code</Label>
                <div className="flex items-center space-x-2">
                  <Input
                    value={household.invite_code || ''}
                    readOnly
                    className="bg-dark-600 border-dark-500 text-white font-mono text-lg tracking-wider"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={copyInviteCode}
                    className="border-dark-500 text-dark-300 hover:bg-dark-600"
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={resetInviteCode}
                    className="border-dark-500 text-dark-300 hover:bg-dark-600"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                </div>
                <p className="text-sm text-dark-400">
                  Share this code with family members to invite them to your household
                </p>
              </div>

              <Button
                onClick={() => router.push('/pantry')}
                className="w-full bg-brand-green hover:bg-brand-green/90 text-white"
              >
                Go to Pantry
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Welcome to Kitchen Helper</h1>
          <p className="text-dark-300">Set up your household to get started</p>
        </div>

        <Card className="bg-dark-800/50 border-dark-600 backdrop-blur-sm">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center text-white">Get Started</CardTitle>
            <CardDescription className="text-center text-dark-400">
              Create a new household or join an existing one
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="create" className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-dark-700">
                <TabsTrigger value="create" className="data-[state=active]:bg-brand-green">
                  <Home className="w-4 h-4 mr-2" />
                  Create
                </TabsTrigger>
                <TabsTrigger value="join" className="data-[state=active]:bg-brand-green">
                  <Users className="w-4 h-4 mr-2" />
                  Join
                </TabsTrigger>
              </TabsList>

              {error && (
                <Alert className="mt-4 border-red-500/50 bg-red-500/10">
                  <AlertDescription className="text-red-400">{error}</AlertDescription>
                </Alert>
              )}

              <TabsContent value="create" className="space-y-4 mt-6">
                <form onSubmit={handleCreateHousehold} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="household-name" className="text-white">Household Name</Label>
                    <Input
                      id="household-name"
                      value={householdName}
                      onChange={(e) => setHouseholdName(e.target.value)}
                      placeholder="e.g., The Smith Family"
                      required
                      className="bg-dark-700 border-dark-600 text-white placeholder-dark-400 focus:border-brand-green focus:ring-brand-green"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="household-description" className="text-white">Description (Optional)</Label>
                    <Input
                      id="household-description"
                      value={householdDescription}
                      onChange={(e) => setHouseholdDescription(e.target.value)}
                      placeholder="e.g., Our family kitchen"
                      className="bg-dark-700 border-dark-600 text-white placeholder-dark-400 focus:border-brand-green focus:ring-brand-green"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-brand-green hover:bg-brand-green/90 text-white"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      'Create Household'
                    )}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="join" className="space-y-4 mt-6">
                <form onSubmit={handleJoinHousehold} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="invite-code" className="text-white">Invite Code</Label>
                    <Input
                      id="invite-code"
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                      placeholder="Enter 6-character code"
                      required
                      maxLength={6}
                      className="bg-dark-700 border-dark-600 text-white placeholder-dark-400 focus:border-brand-green focus:ring-brand-green font-mono text-lg tracking-wider text-center"
                    />
                    <p className="text-sm text-dark-400">
                      Ask a household member for their invite code
                    </p>
                  </div>

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-brand-green hover:bg-brand-green/90 text-white"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Joining...
                      </>
                    ) : (
                      'Join Household'
                    )}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}