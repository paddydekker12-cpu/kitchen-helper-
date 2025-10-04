'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { signOut } from '@/lib/auth/actions';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Home, 
  ChefHat, 
  ShoppingCart, 
  User, 
  LogOut, 
  Copy, 
  RefreshCw, 
  Users,
  AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';

interface Household {
  id: string;
  name: string;
  invite_code?: string;
}

interface User {
  id: string;
  email?: string;
}

export function AppNav() {
  const [user, setUser] = useState<User | null>(null);
  const [household, setHousehold] = useState<Household | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    loadUserAndHousehold();
  }, []);

  const loadUserAndHousehold = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);

      if (user) {
        // Get household info
        const { data: membership } = await supabase
          .from('household_members')
          .select(`
            *,
            household:households(*)
          `)
          .eq('user_id', user.id)
          .single();

        setHousehold(membership?.household || null);
      }
    } catch (error) {
      console.error('Error loading user and household:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
      toast.error('Failed to sign out');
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

  const navigation = [
    { name: 'Pantry', href: '/pantry', icon: Home },
    { name: 'Recipes', href: '/recipes', icon: ChefHat },
    { name: 'Shopping', href: '/shopping', icon: ShoppingCart },
  ];

  if (isLoading) {
    return (
      <nav className="bg-dark-800 border-b border-dark-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="h-8 w-32 bg-dark-700 rounded animate-pulse"></div>
            </div>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <>
      <nav className="bg-dark-800 border-b border-dark-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            {/* Logo and Navigation */}
            <div className="flex items-center space-x-8">
              <div className="flex items-center">
                <h1 className="text-xl font-bold text-white">Kitchen Helper</h1>
              </div>
              
              <div className="hidden md:flex space-x-1">
                {navigation.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  
                  return (
                    <Button
                      key={item.name}
                      variant={isActive ? "default" : "ghost"}
                      size="sm"
                      onClick={() => router.push(item.href)}
                      className={`${
                        isActive 
                          ? 'bg-brand-green text-white' 
                          : 'text-dark-300 hover:text-white hover:bg-dark-700'
                      }`}
                    >
                      <Icon className="w-4 h-4 mr-2" />
                      {item.name}
                    </Button>
                  );
                })}
              </div>
            </div>

            {/* Right side - Household info and user menu */}
            <div className="flex items-center space-x-4">
              {/* Household info */}
              {household ? (
                <div className="hidden sm:flex items-center space-x-2 text-sm">
                  <Users className="w-4 h-4 text-dark-400" />
                  <span className="text-dark-300">{household.name}</span>
                </div>
              ) : (
                <div className="hidden sm:flex items-center space-x-2 text-sm">
                  <AlertCircle className="w-4 h-4 text-yellow-500" />
                  <span className="text-yellow-500">No household</span>
                </div>
              )}

              {/* Invite button */}
              {household && (
                <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
                  <DialogTrigger asChild>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-dark-600 text-dark-300 hover:bg-dark-700"
                    >
                      <Users className="w-4 h-4 mr-2" />
                      Invite
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-dark-800 border-dark-600">
                    <DialogHeader>
                      <DialogTitle className="text-white">Invite to Household</DialogTitle>
                      <DialogDescription className="text-dark-400">
                        Share this code with family members to invite them to "{household.name}"
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label className="text-white">Invite Code</Label>
                        <div className="flex items-center space-x-2">
                          <Input
                            value={household.invite_code || ''}
                            readOnly
                            className="bg-dark-700 border-dark-600 text-white font-mono text-lg tracking-wider"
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
                      </div>
                      <p className="text-sm text-dark-400">
                        Share this 6-character code with family members. They can use it to join your household.
                      </p>
                    </div>
                  </DialogContent>
                </Dialog>
              )}

              {/* User menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-dark-300 hover:text-white hover:bg-dark-700"
                  >
                    <User className="w-4 h-4 mr-2" />
                    {user?.email || 'User'}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent 
                  align="end" 
                  className="bg-dark-800 border-dark-600 text-white"
                >
                  <DropdownMenuItem 
                    onClick={() => router.push('/onboarding')}
                    className="text-dark-300 hover:text-white hover:bg-dark-700"
                  >
                    <Users className="w-4 h-4 mr-2" />
                    Household Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-dark-600" />
                  <DropdownMenuItem 
                    onClick={handleSignOut}
                    className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile navigation */}
      <div className="md:hidden bg-dark-800 border-b border-dark-700">
        <div className="px-4 py-2 space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            
            return (
              <Button
                key={item.name}
                variant={isActive ? "default" : "ghost"}
                size="sm"
                onClick={() => router.push(item.href)}
                className={`w-full justify-start ${
                  isActive 
                    ? 'bg-brand-green text-white' 
                    : 'text-dark-300 hover:text-white hover:bg-dark-700'
                }`}
              >
                <Icon className="w-4 h-4 mr-2" />
                {item.name}
              </Button>
            );
          })}
        </div>
      </div>
    </>
  );
}