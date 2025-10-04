'use client';

import { useState } from 'react';
import Header from '@/components/Header';
import Checklist from '@/components/Checklist';
import { useShoppingLists, useUpdateShoppingListItem } from '@/lib/data/shoppingList';
import { TEMP_HOUSEHOLD_ID } from '@/lib/supabase/server';
import { Plus, ShoppingCart, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { useToastMutations } from '@/lib/hooks/use-toast-mutations';
import { ShoppingListsGridSkeleton } from '@/components/ui/shopping-skeleton';
import { ErrorBanner } from '@/components/ui/error-banner';
import { RealtimeStatus } from '@/components/ui/RealtimeStatus';

export default function ShoppingPage() {
  const { showSuccess } = useToastMutations();
  
  // Fetch shopping lists
  const { data: shoppingLists = [], isLoading, error, refetch } = useShoppingLists(TEMP_HOUSEHOLD_ID);
  const updateItemMutation = useUpdateShoppingListItem();

  // For now, we'll use the first shopping list or show empty state
  const currentList = shoppingLists[0];
  const items = currentList?.shopping_list_items || [];

  const handleToggleItem = (id: string) => {
    const item = items.find(i => i.id === id);
    if (item) {
      updateItemMutation.mutate({
        id: item.id,
        updates: { is_purchased: !item.is_purchased }
      });
      showSuccess(
        item.is_purchased ? "Item unchecked" : "Item purchased", 
        `${item.custom_name || item.product?.name} has been ${item.is_purchased ? 'unchecked' : 'marked as purchased'}`
      );
    }
  };

  const handleMarkAllPurchased = () => {
    // This would need to be implemented as a bulk update
    items.forEach(item => {
      if (!item.is_purchased) {
        updateItemMutation.mutate({
          id: item.id,
          updates: { is_purchased: true }
        });
      }
    });
  };

  const purchasedCount = items.filter(item => item.is_purchased).length;
  const totalCount = items.length;
  const progressPercentage = totalCount > 0 ? (purchasedCount / totalCount) * 100 : 0;

  // Error state
  if (error) {
    return (
      <div className="min-h-screen">
        <Header currentPage="shopping" />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <ErrorBanner
            title="Failed to load shopping lists"
            message={error.message || 'An unexpected error occurred while loading shopping lists.'}
            onRetry={() => refetch()}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header currentPage="shopping" />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-4xl font-bold tracking-tight text-white">Shopping List</h1>
              <RealtimeStatus type="shopping" />
            </div>
            {isLoading ? (
              <div className="h-5 w-40 bg-dark-700 rounded animate-pulse" />
            ) : (
              <p className="text-xl text-dark-300">
                {purchasedCount}/{totalCount} items purchased
              </p>
            )}
          </div>
          <Button className="flex items-center space-x-2">
            <Plus className="w-4 h-4" />
            <span>Add Item</span>
          </Button>
        </div>

        {/* Progress Bar */}
        {isLoading ? (
          <div className="card mb-8">
            <div className="h-6 w-32 bg-dark-700 rounded animate-pulse mb-4" />
            <div className="w-full bg-dark-700 rounded-full h-3 mb-4" />
            <div className="h-4 w-24 bg-dark-700 rounded animate-pulse" />
          </div>
        ) : totalCount > 0 ? (
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl">Shopping Progress</CardTitle>
                <span className="text-brand-green font-medium text-lg">
                  {Math.round(progressPercentage)}% complete
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="w-full bg-dark-700 rounded-full h-3 mb-6">
                <div 
                  className="bg-brand-green h-3 rounded-full transition-all duration-300"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
              
              {purchasedCount === totalCount ? (
                <div className="flex items-center justify-center space-x-2 text-brand-green">
                  <CheckCircle className="w-6 h-6" />
                  <span className="font-medium text-lg">Shopping complete! 🎉</span>
                </div>
              ) : (
                <div className="flex items-center justify-between text-sm text-dark-400">
                  <span>{totalCount - purchasedCount} items remaining</span>
                  <span>{purchasedCount} items purchased</span>
                </div>
              )}
            </CardContent>
          </Card>
        ) : null}

        {/* Shopping List */}
        {isLoading ? (
          <ShoppingListsGridSkeleton />
        ) : totalCount === 0 ? (
          <EmptyState
            emoji="🛒"
            title="No shopping lists found"
            description="Create your first shopping list to get started"
            actionLabel="Create Shopping List"
            onAction={() => {}}
          />
        ) : (
          <Checklist 
            items={items.map(item => ({
              id: item.id,
              name: item.custom_name || item.product?.name || 'Unknown',
              quantity: item.quantity,
              unit: item.unit,
              purchased: item.is_purchased,
              category: item.product?.category || 'Other'
            }))}
            onToggleItem={handleToggleItem}
            onMarkAllPurchased={handleMarkAllPurchased}
            title=""
            showMarkAllButton={true}
          />
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Quick Add</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <button className="w-full flex items-center space-x-4 p-4 bg-dark-700 rounded-xl hover:bg-dark-600 transition-colors">
                <ShoppingCart className="w-6 h-6 text-brand-green" />
                <span className="text-white font-medium">Add from Recipe</span>
              </button>
              <button className="w-full flex items-center space-x-4 p-4 bg-dark-700 rounded-xl hover:bg-dark-600 transition-colors">
                <Plus className="w-6 h-6 text-brand-orange" />
                <span className="text-white font-medium">Add Manually</span>
              </button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Smart Suggestions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm text-dark-400 mb-6">
                <p>• Based on your pantry items</p>
                <p>• Seasonal recommendations</p>
                <p>• Frequently bought together</p>
              </div>
              <Button variant="secondary" className="w-full">
                View Suggestions
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* TODO: Future Features */}
        <Card className="mt-8 opacity-60">
          <CardHeader>
            <CardTitle className="text-xl">Coming Soon</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-dark-400">
              <div>
                <h3 className="font-medium text-white mb-3">Smart Features</h3>
                <ul className="space-y-2">
                  <li>• Auto-generate from expiring items</li>
                  <li>• Store-specific pricing</li>
                  <li>• Barcode scanning</li>
                </ul>
              </div>
              <div>
                <h3 className="font-medium text-white mb-3">Enhanced Experience</h3>
                <ul className="space-y-2">
                  <li>• Shopping list sharing</li>
                  <li>• Store navigation</li>
                  <li>• Price tracking</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
