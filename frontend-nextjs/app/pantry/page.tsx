'use client';

import { useState, useEffect } from 'react';
import { AppNav } from '@/components/nav/app-nav';
import { MembershipBanner } from '@/components/household/membership-banner';
import { Search, Filter, Plus, Trash2, AlertCircle, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { usePantryItems, useDeletePantryItem, useUpdatePantryItem } from '@/lib/data/pantry';
import { getCurrentHouseholdId } from '@/lib/auth/getUser';
import type { PantryItem } from '@/lib/data/pantry';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { useToastMutations } from '@/lib/hooks/use-toast-mutations';
import { AddPantryItemForm } from '@/components/pantry/AddPantryItemForm';
import { RealtimeStatus } from '@/components/ui/RealtimeStatus';

// Utility functions for expiry calculations
function getDaysUntilExpiry(expiryDate: string | null): number {
  if (!expiryDate) return 999; // No expiry date means it's good for a long time
  const now = new Date();
  const expiry = new Date(expiryDate);
  const diffTime = expiry.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

function getExpiryStatus(daysUntilExpiry: number): 'expired' | 'urgent' | 'warning' | 'good' {
  if (daysUntilExpiry < 0) return 'expired';
  if (daysUntilExpiry <= 1) return 'urgent';
  if (daysUntilExpiry <= 3) return 'warning';
  return 'good';
}

function getExpiryColor(status: 'expired' | 'urgent' | 'warning' | 'good'): string {
  switch (status) {
    case 'expired': return 'text-red-500';
    case 'urgent': return 'text-red-400';
    case 'warning': return 'text-yellow-400';
    case 'good': return 'text-green-400';
  }
}

function getCategoryFromLocation(location: string): string {
  switch (location) {
    case 'FRIDGE': return 'Dairy';
    case 'FREEZER': return 'Frozen';
    case 'PANTRY': return 'Pantry';
    case 'COUNTER': return 'Fresh';
    default: return 'Other';
  }
}

// Sample categories for filtering
const categories = [
  { id: 'all', name: 'All Categories', icon: '📦' },
  { id: 'dairy', name: 'Dairy', icon: '🥛' },
  { id: 'frozen', name: 'Frozen', icon: '🧊' },
  { id: 'pantry', name: 'Pantry', icon: '🥫' },
  { id: 'fresh', name: 'Fresh', icon: '🥬' },
  { id: 'other', name: 'Other', icon: '📦' }
];

export default function PantryPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [householdId, setHouseholdId] = useState<string | null>(null);
  const [hasHousehold, setHasHousehold] = useState<boolean>(true);
  const { showSuccess, showError } = useToastMutations();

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

  // Fetch pantry data
  const { data: pantryItems = [], isLoading, error, refetch } = usePantryItems(householdId || '');
  const deleteMutation = useDeletePantryItem();
  const updateMutation = useUpdatePantryItem();

  // Filter items based on search and category
  const filteredItems = pantryItems.filter(item => {
    const productName = item.custom_name || item.product?.name || 'Unknown';
    const matchesSearch = productName.toLowerCase().includes(searchTerm.toLowerCase());
    const itemCategory = getCategoryFromLocation(item.location).toLowerCase();
    const matchesCategory = selectedCategory === 'all' || itemCategory === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Group items by category
  const groupedItems = filteredItems.reduce((acc, item) => {
    const category = getCategoryFromLocation(item.location);
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(item);
    return acc;
  }, {} as Record<string, PantryItem[]>);

  // Loading skeleton component
  const PantryItemSkeleton = () => (
    <div className="card-hover">
      <div className="flex items-start space-x-4">
        <Skeleton className="w-16 h-16 rounded-lg flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <Skeleton className="h-4 w-3/4 mb-2" />
          <Skeleton className="h-3 w-1/2 mb-2" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      </div>
    </div>
  );

  // Error state component
  if (error) {
    return (
      <div className="min-h-screen">
        <AppNav />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="card text-center py-12">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8 text-red-500" />
            </div>
            <h2 className="text-xl font-semibold text-white mb-2">Failed to load pantry</h2>
            <p className="text-dark-400 mb-6">
              {error.message || 'An unexpected error occurred while loading your pantry items.'}
            </p>
            <Button onClick={() => refetch()} className="flex items-center space-x-2">
              <RefreshCw className="w-4 h-4" />
              <span>Try again</span>
            </Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <AppNav />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Household Membership Banner */}
        {!hasHousehold && (
          <MembershipBanner className="mb-6" />
        )}
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-4xl font-bold tracking-tight text-white">Pantry</h1>
              <RealtimeStatus type="pantry" />
            </div>
            {isLoading ? (
              <Skeleton className="h-5 w-40" />
            ) : (
              <p className="text-xl text-dark-300">
                {filteredItems.length} items in your pantry
              </p>
            )}
          </div>
          <div className="flex items-center space-x-3">
            <AddPantryItemForm />
            <Button asChild className="flex items-center space-x-2">
              <Link href="/pantry/scanner">
                <Plus className="w-4 h-4" />
                <span>Scan Items</span>
              </Link>
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-dark-400" />
            <input
              type="text"
              placeholder="Search pantry items..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-10 bg-dark-800 border-dark-600 text-white placeholder-dark-400 focus:border-brand-green focus:ring-brand-green"
            />
          </div>

          {/* Category Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-dark-400" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="input pl-10 bg-dark-800 border-dark-600 text-white focus:border-brand-green focus:ring-brand-green"
            >
              <option value="all">All Categories</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.icon} {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Pantry Items */}
        {isLoading ? (
          <div className="space-y-8">
            {[1, 2, 3].map((categoryIndex) => (
              <div key={categoryIndex}>
                <Skeleton className="h-6 w-48 mb-4" />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[1, 2, 3].map((itemIndex) => (
                    <PantryItemSkeleton key={itemIndex} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : Object.keys(groupedItems).length === 0 ? (
          <EmptyState
            emoji="🥫"
            title={searchTerm || selectedCategory !== 'all' ? "No items found" : "Your pantry is empty"}
            description={searchTerm || selectedCategory !== 'all' 
              ? 'Try adjusting your search or filters'
              : 'Start by adding items to your pantry'
            }
            actionLabel="Add Your First Item"
            onAction={() => window.location.href = '/pantry/scanner'}
          />
        ) : (
          <div className="space-y-8">
            {Object.entries(groupedItems).map(([category, items]) => (
              <div key={category}>
                <h2 className="text-2xl font-semibold text-white mb-6 flex items-center space-x-3">
                  <span className="text-3xl">
                    {categories.find(c => c.name === category)?.icon || '📦'}
                  </span>
                  <span>{category}</span>
                  <span className="text-dark-400 text-lg font-normal">
                    ({items.length} {items.length === 1 ? 'item' : 'items'})
                  </span>
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {items.map((item) => {
                    const daysUntilExpiry = getDaysUntilExpiry(item.expiry_date);
                    const status = getExpiryStatus(daysUntilExpiry);
                    const colorClass = getExpiryColor(status);
                    
                    return (
                      <div key={item.id} className="card-hover">
                        <div className="flex items-start space-x-4">
                          <div className="w-16 h-16 bg-dark-700 rounded-lg flex items-center justify-center flex-shrink-0">
                            <span className="text-2xl">
                              {categories.find(c => c.name === category)?.icon || '📦'}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between">
                              <h3 className="font-semibold text-white mb-1 truncate">
                                {item.custom_name || item.product?.name || 'Unknown'}
                              </h3>
                              <div className="flex items-center space-x-1 ml-2">
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="h-6 w-6 text-xs"
                                  onClick={() => {
                                    updateMutation.mutate({
                                      id: item.id,
                                      updates: { quantity: item.quantity + 1 }
                                    });
                                    showSuccess("Quantity updated", `${item.custom_name || item.product?.name} quantity increased`);
                                  }}
                                  disabled={updateMutation.isPending}
                                >
                                  +
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="h-6 w-6 text-red-400 hover:text-red-300"
                                  onClick={() => {
                                    deleteMutation.mutate(item.id);
                                    showSuccess("Item removed", `${item.custom_name || item.product?.name} has been removed from your pantry`);
                                  }}
                                  disabled={deleteMutation.isPending}
                                >
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                            <p className="text-dark-400 text-sm mb-2">
                              {item.quantity} {item.unit || 'units'}
                            </p>
                            <div className={`text-sm font-medium ${colorClass}`}>
                              {daysUntilExpiry < 0 ? 'Expired' : 
                               daysUntilExpiry === 0 ? 'Expires today' : 
                               daysUntilExpiry === 999 ? 'No expiry date' :
                               `${daysUntilExpiry} days left`}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
