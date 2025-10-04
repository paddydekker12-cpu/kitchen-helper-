'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { AppNav } from '@/components/nav/app-nav';
import { MembershipBanner } from '@/components/household/membership-banner';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ShoppingCart, CheckCircle, Circle, Plus, Minus, Trash2, MoreVertical } from 'lucide-react';
import { useGenerateShoppingList } from '@/lib/data/shoppingList.mutations';
import { getCurrentHouseholdId } from '@/lib/auth/getUser';
import { toast } from 'sonner';
import { ShoppingListGroup } from '@/components/shopping-list/group';
import { ShoppingListItem } from '@/components/shopping-list/item';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorBanner } from '@/components/ui/error-banner';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useHouseholdRealtime, RealtimeStatus } from '@/lib/realtime/useHouseholdRealtime';

// Mock data for demonstration
const mockShoppingList = {
  id: 'list-1',
  name: 'Shopping List - December 15, 2024',
  status: 'DRAFT',
  items: [
    {
      id: 'item-1',
      name: 'Chicken Breast',
      category: 'meat',
      quantity: 2,
      unit: 'lb',
      isPurchased: false,
      pantryQuantity: 0.5,
      pantryUnit: 'lb',
      recipes: ['recipe-1', 'recipe-2'],
    },
    {
      id: 'item-2',
      name: 'Onions',
      category: 'produce',
      quantity: 3,
      unit: 'count',
      isPurchased: false,
      pantryQuantity: 1,
      pantryUnit: 'count',
      recipes: ['recipe-1'],
    },
    {
      id: 'item-3',
      name: 'Milk',
      category: 'dairy',
      quantity: 1,
      unit: 'gallon',
      isPurchased: true,
      pantryQuantity: 0,
      pantryUnit: 'gallon',
      recipes: ['recipe-2'],
    },
    {
      id: 'item-4',
      name: 'Flour',
      category: 'pantry',
      quantity: 5,
      unit: 'lb',
      isPurchased: false,
      pantryQuantity: 2,
      pantryUnit: 'lb',
      recipes: ['recipe-3'],
    },
  ],
  summary: {
    totalItems: 4,
    estimatedCost: 45.50,
    recipesIncluded: ['recipe-1', 'recipe-2', 'recipe-3'],
    categories: ['meat', 'produce', 'dairy', 'pantry'],
  },
};

export default function ShoppingListPage() {
  const searchParams = useSearchParams();
  const listId = searchParams.get('listId');
  const [shoppingList, setShoppingList] = useState(mockShoppingList);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [householdId, setHouseholdId] = useState<string | null>(null);
  const [hasHousehold, setHasHousehold] = useState<boolean>(true);

  // Get household ID and check membership
  useEffect(() => {
    async function checkHousehold() {
      try {
        const id = await getCurrentHouseholdId();
        setHouseholdId(id);
        setHasHousehold(!!id);
      } catch (error) {
        console.error('Error checking household:', error);
        setHasHousehold(false);
      }
    }
    checkHousehold();
  }, []);

  // Enable realtime sync
  const { isConnected } = useHouseholdRealtime({
    householdId: householdId || '',
    enabled: !!householdId,
  });

  // Group items by category
  const groupedItems = shoppingList.items.reduce((groups, item) => {
    const category = item.category || 'other';
    if (!groups[category]) {
      groups[category] = [];
    }
    groups[category].push(item);
    return groups;
  }, {} as Record<string, typeof shoppingList.items>);

  const categoryOrder = ['produce', 'dairy', 'meat', 'bakery', 'pantry', 'frozen', 'household', 'other'];
  const sortedCategories = categoryOrder.filter(cat => groupedItems[cat]);

  const handleItemUpdate = (itemId: string, updates: any) => {
    setShoppingList(prev => ({
      ...prev,
      items: prev.items.map(item =>
        item.id === itemId ? { ...item, ...updates } : item
      ),
    }));
  };

  const handleItemDelete = (itemId: string) => {
    setShoppingList(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== itemId),
    }));
    toast.success('Item removed from list');
  };

  const handleMarkAllPurchased = () => {
    setShoppingList(prev => ({
      ...prev,
      items: prev.items.map(item => ({ ...item, isPurchased: true })),
    }));
    toast.success('All items marked as purchased');
  };

  const handleClearPurchased = () => {
    setShoppingList(prev => ({
      ...prev,
      items: prev.items.filter(item => !item.isPurchased),
    }));
    toast.success('Purchased items cleared');
  };

  const purchasedCount = shoppingList.items.filter(item => item.isPurchased).length;
  const totalItems = shoppingList.items.length;
  const progressPercentage = totalItems > 0 ? (purchasedCount / totalItems) * 100 : 0;

  if (error) {
    return (
      <div className="min-h-screen">
        <AppNav />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <ErrorBanner
            title="Failed to load shopping list"
            message={error}
            onRetry={() => window.location.reload()}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <AppNav />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Household Membership Banner */}
        {!hasHousehold && (
          <MembershipBanner className="mb-6" />
        )}
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold tracking-tight text-white mb-2">
                {shoppingList.name}
              </h1>
              <div className="flex items-center space-x-4">
                <p className="text-xl text-dark-300">
                  {totalItems} items • ${shoppingList.summary.estimatedCost.toFixed(2)} estimated
                </p>
                <RealtimeStatus isConnected={isConnected} />
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleMarkAllPurchased}>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Mark all purchased
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleClearPurchased}>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear purchased
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Progress Bar */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <ShoppingCart className="w-5 h-5 text-brand-green" />
                <span className="text-white font-medium">Shopping Progress</span>
              </div>
              <Badge variant="secondary" className="bg-brand-green/20 text-brand-green">
                {purchasedCount}/{totalItems} items
              </Badge>
            </div>
            <div className="w-full bg-dark-700 rounded-full h-2">
              <div
                className="bg-brand-green h-2 rounded-full transition-all duration-300"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
            <p className="text-sm text-dark-400 mt-2">
              {progressPercentage.toFixed(0)}% complete
            </p>
          </CardContent>
        </Card>

        {/* Shopping List Items */}
        {totalItems === 0 ? (
          <EmptyState
            emoji="🛒"
            title="Your shopping list is empty"
            description="Select some recipes to generate a shopping list"
            actionLabel="Browse Recipes"
            onAction={() => window.location.href = '/recipes'}
          />
        ) : (
          <div className="space-y-6">
            {sortedCategories.map((category) => (
              <ShoppingListGroup
                key={category}
                category={category}
                items={groupedItems[category]}
                onItemUpdate={handleItemUpdate}
                onItemDelete={handleItemDelete}
              />
            ))}
          </div>
        )}

        {/* Summary */}
        {totalItems > 0 && (
          <Card className="mt-8">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Shopping Summary</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-dark-400">Total Items</p>
                  <p className="text-white font-medium">{totalItems}</p>
                </div>
                <div>
                  <p className="text-dark-400">Estimated Cost</p>
                  <p className="text-white font-medium">${shoppingList.summary.estimatedCost.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-dark-400">Recipes Included</p>
                  <p className="text-white font-medium">{shoppingList.summary.recipesIncluded.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
