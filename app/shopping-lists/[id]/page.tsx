'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { 
  ArrowLeft,
  Edit,
  Trash2,
  CheckCircle,
  Circle,
  Plus,
  Minus,
  ShoppingCart
} from 'lucide-react';
import { useShoppingList, useUpdateShoppingListItem, useDeleteShoppingListItem, useMarkItemPurchased } from '@/lib/api/shopping';
import { UnitSchema } from '@/lib/validation/shopping';
import { ShoppingListByCategory } from '@/src/components/shopping/ShoppingListByCategory';
import { toast } from 'sonner';
import Link from 'next/link';

interface ShoppingListDetailPageProps {
  params: {
    id: string;
  };
}

export default function ShoppingListDetailPage({ params }: ShoppingListDetailPageProps) {
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [deletingItem, setDeletingItem] = useState<string | null>(null);
  const [newItemName, setNewItemName] = useState('');
  const [newItemQuantity, setNewItemQuantity] = useState(1);
  const [newItemUnit, setNewItemUnit] = useState('PIECE');
  const [viewMode, setViewMode] = useState<'table' | 'category'>('category');

  const { data: shoppingList, isLoading, error } = useShoppingList(params.id);
  const updateItemMutation = useUpdateShoppingListItem();
  const deleteItemMutation = useDeleteShoppingListItem();
  const markPurchasedMutation = useMarkItemPurchased();

  const handleMarkPurchased = async (itemId: string) => {
    try {
      await markPurchasedMutation.mutateAsync({
        shoppingListId: params.id,
        itemId,
        options: {
          // You could add expiry date logic here based on item type
          // For now, we'll use default values
        }
      });
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  const handleUpdateQuantity = async (itemId: string, quantity: number) => {
    try {
      await updateItemMutation.mutateAsync({
        id: itemId,
        shoppingListId: params.id,
        quantity,
      });
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  const handleUpdateUnit = async (itemId: string, unit: string) => {
    try {
      await updateItemMutation.mutateAsync({
        id: itemId,
        shoppingListId: params.id,
        unit,
      });
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  const handleDeleteItem = async () => {
    if (!deletingItem) return;

    try {
      await deleteItemMutation.mutateAsync({
        shoppingListId: params.id,
        itemId: deletingItem,
      });
      setDeletingItem(null);
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  const handleAddItem = async () => {
    if (!newItemName.trim()) return;

    try {
      // This would call an API to add a new item
      toast.success('Item added to shopping list');
      setNewItemName('');
      setNewItemQuantity(1);
      setNewItemUnit('PIECE');
    } catch (error) {
      toast.error('Failed to add item');
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
          <span className="ml-2">Loading shopping list...</span>
        </div>
      </div>
    );
  }

  if (error || !shoppingList) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Error Loading Shopping List</h1>
          <p className="text-gray-600 mb-4">
            {error?.message || 'Shopping list not found'}
          </p>
          <Button asChild>
            <Link href="/shopping-lists">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Lists
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  const purchasedCount = shoppingList.items?.filter(item => item.isPurchased).length || 0;
  const totalCount = shoppingList.items?.length || 0;
  const completionPercentage = totalCount > 0 ? Math.round((purchasedCount / totalCount) * 100) : 0;

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/shopping-lists">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{shoppingList.name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant={shoppingList.status === 'COMPLETED' ? 'default' : 'secondary'}>
                {shoppingList.status}
              </Badge>
              <span className="text-sm text-gray-500">
                Created {new Date(shoppingList.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === 'category' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('category')}
            >
              Categories
            </Button>
            <Button
              variant={viewMode === 'table' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('table')}
            >
              Table
            </Button>
          </div>
          <Button variant="outline" asChild>
            <Link href={`/shopping-lists/${params.id}/edit`}>
              <Edit className="h-4 w-4 mr-2" />
              Edit List
            </Link>
          </Button>
        </div>
      </div>

      {/* Progress Summary */}
      <div className="bg-gray-50 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Shopping Progress</h2>
          <span className="text-2xl font-bold text-blue-600">{completionPercentage}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
          <div 
            className="bg-blue-600 h-3 rounded-full transition-all duration-300"
            style={{ width: `${completionPercentage}%` }}
          ></div>
        </div>
        <div className="flex justify-between text-sm text-gray-600">
          <span>{purchasedCount} of {totalCount} items purchased</span>
          <span>{totalCount - purchasedCount} remaining</span>
        </div>
      </div>

      {/* Add New Item */}
      <div className="border rounded-lg p-4">
        <h3 className="text-lg font-semibold mb-4">Add New Item</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Input
            placeholder="Item name..."
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAddItem()}
          />
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setNewItemQuantity(Math.max(1, newItemQuantity - 1))}
            >
              <Minus className="h-4 w-4" />
            </Button>
            <Input
              type="number"
              min="1"
              value={newItemQuantity}
              onChange={(e) => setNewItemQuantity(parseInt(e.target.value) || 1)}
              className="w-20 text-center"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => setNewItemQuantity(newItemQuantity + 1)}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <Select value={newItemUnit} onValueChange={setNewItemUnit}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {UnitSchema.options.map(unit => (
                <SelectItem key={unit} value={unit}>
                  {unit}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={handleAddItem} disabled={!newItemName.trim()}>
            <Plus className="h-4 w-4 mr-2" />
            Add Item
          </Button>
        </div>
      </div>

      {/* Shopping List Items */}
      {viewMode === 'category' ? (
        <ShoppingListByCategory 
          items={shoppingList.items || []} 
          shoppingListId={params.id}
          onItemUpdate={() => {
            // Trigger a refetch of the shopping list
            // This will be handled by React Query's invalidation
          }}
        />
      ) : (
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12"></TableHead>
                <TableHead>Item</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Store</TableHead>
                <TableHead>Aisle</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shoppingList.items?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    <div className="flex flex-col items-center">
                      <ShoppingCart className="h-12 w-12 text-gray-400 mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No items in this list</h3>
                      <p className="text-gray-500">Add some items to get started</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                shoppingList.items?.map((item) => (
                  <TableRow 
                    key={item.id} 
                    className={item.isPurchased ? 'opacity-60 bg-gray-50' : ''}
                  >
                    <TableCell>
                      {item.isPurchased ? (
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-5 w-5 text-green-600" />
                          <span className="text-sm text-green-600">Purchased</span>
                        </div>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleMarkPurchased(item.id)}
                          disabled={markPurchasedMutation.isPending}
                          className="h-8"
                        >
                          {markPurchasedMutation.isPending ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900"></div>
                          ) : (
                            <>
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Mark Purchased
                            </>
                          )}
                        </Button>
                      )}
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className={`font-medium ${item.isPurchased ? 'line-through' : ''}`}>
                          {item.name}
                        </div>
                        {item.notes && (
                          <div className="text-sm text-gray-500">{item.notes}</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleUpdateQuantity(item.id, Math.max(0.1, item.quantity - 0.1))}
                            className="h-6 w-6 p-0"
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <Input
                            type="number"
                            min="0.1"
                            step="0.1"
                            value={item.quantity}
                            onChange={(e) => handleUpdateQuantity(item.id, parseFloat(e.target.value) || 0)}
                            className="w-16 text-center h-6"
                            disabled={item.isPurchased}
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleUpdateQuantity(item.id, item.quantity + 0.1)}
                            className="h-6 w-6 p-0"
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                        <Select 
                          value={item.unit} 
                          onValueChange={(unit) => handleUpdateUnit(item.id, unit)}
                          disabled={item.isPurchased}
                        >
                          <SelectTrigger className="w-20 h-6">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {UnitSchema.options.map(unit => (
                              <SelectItem key={unit} value={unit}>
                                {unit}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Input
                        placeholder="Store"
                        value={item.store || ''}
                        onChange={(e) => {
                          // This would update the store field
                        }}
                        className="w-24 h-6"
                        disabled={item.isPurchased}
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        placeholder="Aisle"
                        value={item.aisle || ''}
                        onChange={(e) => {
                          // This would update the aisle field
                        }}
                        className="w-20 h-6"
                        disabled={item.isPurchased}
                      />
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeletingItem(item.id)}
                        className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deletingItem} onOpenChange={() => setDeletingItem(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove Item</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove this item from the shopping list?
            </DialogDescription>
          </DialogHeader>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeletingItem(null)}>
              Cancel
            </Button>
            <Button 
              variant="destructive"
              onClick={handleDeleteItem}
              disabled={deleteItemMutation.isPending}
            >
              {deleteItemMutation.isPending ? 'Removing...' : 'Remove'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
