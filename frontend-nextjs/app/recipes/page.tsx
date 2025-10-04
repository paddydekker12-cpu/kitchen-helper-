'use client';

import { useState, useEffect } from 'react';
import { AppNav } from '@/components/nav/app-nav';
import { MembershipBanner } from '@/components/household/membership-banner';
import { useRecipes } from '@/lib/data/recipes';
import { getCurrentHouseholdId } from '@/lib/auth/getUser';
import { Search } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { RecipeGridSkeleton } from '@/components/ui/recipe-skeleton';
import { ErrorBanner } from '@/components/ui/error-banner';
import { RecipeSelector } from '@/components/recipe-selector';

export default function RecipesPage() {
  const [searchTerm, setSearchTerm] = useState('');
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

  // Fetch recipes with search filter
  const { data: recipes = [], isLoading, error, refetch } = useRecipes(
    householdId || '',
    { diet: searchTerm }
  );

  // Error state
  if (error) {
    return (
      <div className="min-h-screen">
        <AppNav />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <ErrorBanner
            title="Failed to load recipes"
            message={error.message || 'An unexpected error occurred while loading recipes.'}
            onRetry={() => refetch()}
          />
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
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight text-white mb-2">Recipes</h1>
          <p className="text-xl text-dark-300">
            Select recipes to generate a smart shopping list
          </p>
        </div>

        {/* Search */}
        <div className="relative mb-8">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-dark-400" />
          <input
            type="text"
            placeholder="Search recipes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input pl-10 bg-dark-800 border-dark-600 text-white placeholder-dark-400 focus:border-brand-green focus:ring-brand-green"
          />
        </div>

        {/* Recipe Selector */}
        <RecipeSelector recipes={recipes} isLoading={isLoading} />

        {/* TODO: Future Features */}
        <Card className="mt-12 opacity-60">
          <CardContent>
            <h2 className="text-xl font-semibold text-white mb-6">Coming Soon</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-dark-400">
              <div>
                <h3 className="font-medium text-white mb-3">AI Features</h3>
                <ul className="space-y-2">
                  <li>• "Zero-Waste Remix" suggestions</li>
                  <li>• Smart ingredient substitutions</li>
                  <li>• Leftover transformation ideas</li>
                </ul>
              </div>
              <div>
                <h3 className="font-medium text-white mb-3">Enhanced Experience</h3>
                <ul className="space-y-2">
                  <li>• Nutritional information</li>
                  <li>• Cooking difficulty levels</li>
                  <li>• User ratings and reviews</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
