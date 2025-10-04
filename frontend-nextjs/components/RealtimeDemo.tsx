'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RealtimeStatus, MultiRealtimeStatus } from '@/components/ui/RealtimeStatus';
import { useCreatePantryItem, useDeletePantryItem } from '@/lib/hooks/usePantry';
import { useCreateShoppingList, useAddShoppingListItem } from '@/lib/hooks/useShopping';
import { TEMP_HOUSEHOLD_ID } from '@/lib/supabase/server';

/**
 * Demo component to test realtime functionality
 * This component allows you to trigger database changes and see realtime updates
 */
export function RealtimeDemo() {
  const [testItemId, setTestItemId] = useState<string | null>(null);
  const [testListId, setTestListId] = useState<string | null>(null);

  const createPantryItem = useCreatePantryItem(TEMP_HOUSEHOLD_ID);
  const deletePantryItem = useDeletePantryItem(TEMP_HOUSEHOLD_ID);
  const createShoppingList = useCreateShoppingList(TEMP_HOUSEHOLD_ID);
  const addShoppingItem = useAddShoppingListItem(TEMP_HOUSEHOLD_ID);

  const handleCreatePantryItem = async () => {
    const result = await createPantryItem.mutateAsync({
      household_id: TEMP_HOUSEHOLD_ID,
      custom_name: `Test Item ${Date.now()}`,
      quantity: 1,
      unit: 'piece',
      location: 'PANTRY',
    });
    
    if (result.data) {
      setTestItemId(result.data.id);
    }
  };

  const handleDeletePantryItem = () => {
    if (testItemId) {
      deletePantryItem.mutate(testItemId);
      setTestItemId(null);
    }
  };

  const handleCreateShoppingList = async () => {
    const result = await createShoppingList.mutateAsync({
      household_id: TEMP_HOUSEHOLD_ID,
      name: `Test List ${Date.now()}`,
      description: 'Demo shopping list',
    });
    
    if (result.data) {
      setTestListId(result.data.id);
    }
  };

  const handleAddShoppingItem = async () => {
    if (testListId) {
      await addShoppingItem.mutateAsync({
        shopping_list_id: testListId,
        item_name: `Test Shopping Item ${Date.now()}`,
        quantity: 1,
        unit: 'piece',
        category: 'Test',
      });
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            Realtime Demo
            <MultiRealtimeStatus types={['pantry', 'shopping']} />
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-3">Pantry Items Test</h3>
            <div className="flex items-center gap-3 mb-2">
              <RealtimeStatus type="pantry" />
              <span className="text-sm text-dark-400">Watch for updates when you click buttons</span>
            </div>
            <div className="flex gap-2">
              <Button 
                onClick={handleCreatePantryItem}
                disabled={createPantryItem.isPending}
                variant="outline"
              >
                {createPantryItem.isPending ? 'Creating...' : 'Create Test Pantry Item'}
              </Button>
              <Button 
                onClick={handleDeletePantryItem}
                disabled={!testItemId || deletePantryItem.isPending}
                variant="destructive"
              >
                {deletePantryItem.isPending ? 'Deleting...' : 'Delete Test Item'}
              </Button>
            </div>
            {testItemId && (
              <p className="text-sm text-green-400 mt-2">
                ✅ Test item created with ID: {testItemId}
              </p>
            )}
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-3">Shopping Lists Test</h3>
            <div className="flex items-center gap-3 mb-2">
              <RealtimeStatus type="shopping" />
              <span className="text-sm text-dark-400">Watch for updates when you click buttons</span>
            </div>
            <div className="flex gap-2">
              <Button 
                onClick={handleCreateShoppingList}
                disabled={createShoppingList.isPending}
                variant="outline"
              >
                {createShoppingList.isPending ? 'Creating...' : 'Create Test Shopping List'}
              </Button>
              <Button 
                onClick={handleAddShoppingItem}
                disabled={!testListId || addShoppingItem.isPending}
                variant="outline"
              >
                {addShoppingItem.isPending ? 'Adding...' : 'Add Test Item to List'}
              </Button>
            </div>
            {testListId && (
              <p className="text-sm text-green-400 mt-2">
                ✅ Test list created with ID: {testListId}
              </p>
            )}
          </div>

          <div className="bg-dark-800 p-4 rounded-lg">
            <h4 className="font-medium mb-2">How to Test Multi-Tab Sync:</h4>
            <ol className="text-sm text-dark-300 space-y-1 list-decimal list-inside">
              <li>Open this page in two browser tabs</li>
              <li>Click "Create Test Pantry Item" in Tab 1</li>
              <li>Watch Tab 2 for "Updated just now" indicator</li>
              <li>Repeat with shopping list operations</li>
              <li>Changes should appear in both tabs automatically</li>
            </ol>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
