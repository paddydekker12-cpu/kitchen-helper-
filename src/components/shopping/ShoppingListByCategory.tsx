'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  CheckCircle, 
  Plus, 
  Minus, 
  ShoppingCart,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { ShoppingListItem, useMarkItemPurchased, useUpdateShoppingListItem } from '@/lib/api/shopping';
import { UnitSchema } from '@/lib/validation/shopping';
import { toast } from 'sonner';

interface ShoppingListByCategoryProps {
  items: ShoppingListItem[];
  shoppingListId: string;
  onItemUpdate?: () => void;
}

interface GroupedItems {
  [category: string]: ShoppingListItem[];
}

// Default categories for grocery items
const DEFAULT_CATEGORIES = [
  'Produce',
  'Dairy & Eggs',
  'Meat & Seafood',
  'Pantry',
  'Frozen',
  'Bakery',
  'Beverages',
  'Snacks',
  'Other'
];

// Simple category detection based on item names
function detectCategory(itemName: string): string {
  const name = itemName.toLowerCase();
  
  // Produce
  if (name.includes('apple') || name.includes('banana') || name.includes('orange') || 
      name.includes('lettuce') || name.includes('tomato') || name.includes('onion') ||
      name.includes('carrot') || name.includes('potato') || name.includes('spinach')) {
    return 'Produce';
  }
  
  // Dairy & Eggs
  if (name.includes('milk') || name.includes('cheese') || name.includes('yogurt') || 
      name.includes('butter') || name.includes('egg') || name.includes('cream')) {
    return 'Dairy & Eggs';
  }
  
  // Meat & Seafood
  if (name.includes('chicken') || name.includes('beef') || name.includes('pork') || 
      name.includes('fish') || name.includes('salmon') || name.includes('turkey')) {
    return 'Meat & Seafood';
  }
  
  // Pantry
  if (name.includes('rice') || name.includes('pasta') || name.includes('flour') || 
      name.includes('sugar') || name.includes('oil') || name.includes('spice')) {
    return 'Pantry';
  }
  
  // Frozen
  if (name.includes('frozen') || name.includes('ice cream')) {
    return 'Frozen';
  }
  
  // Bakery
  if (name.includes('bread') || name.includes('roll') || name.includes('bagel')) {
    return 'Bakery';
  }
  
  // Beverages
  if (name.includes('juice') || name.includes('soda') || name.includes('water') || 
      name.includes('coffee') || name.includes('tea')) {
    return 'Beverages';
  }
  
  // Snacks
  if (name.includes('chip') || name.includes('cracker') || name.includes('cookie') || 
      name.includes('nut') || name.includes('popcorn')) {
    return 'Snacks';
  }
  
  return 'Other';
}

export function ShoppingListByCategory({ items, shoppingListId, onItemUpdate }: ShoppingListByCategoryProps) {
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(DEFAULT_CATEGORIES));
  const [editingItem, setEditingItem] = useState<string | null>(null);
  
  const markPurchasedMutation = useMarkItemPurchased();
  const updateItemMutation = useUpdateShoppingListItem();

  // Group items by category
  const groupedItems: GroupedItems = items.reduce((acc, item) => {
    const category = detectCategory(item.name);
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(item);
    return acc;
  }, {} as GroupedItems);

  // Sort categories by default order
  const sortedCategories = DEFAULT_CATEGORIES.filter(cat => groupedItems[cat]?.length > 0)
    .concat(Object.keys(groupedItems).filter(cat => !DEFAULT_CATEGORIES.includes(cat)));

  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  const handleMarkPurchased = async (itemId: string) => {
    try {
      await markPurchasedMutation.mutateAsync({
        shoppingListId,
        itemId,
        options: {
          // You could add expiry date logic here based on item type
        }
      });
      onItemUpdate?.();
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  const handleUpdateQuantity = async (itemId: string, quantity: number) => {
    try {
      await updateItemMutation.mutateAsync({
        id: itemId,
        shoppingListId,
        quantity,
      });
      onItemUpdate?.();
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  const handleUpdateUnit = async (itemId: string, unit: string) => {
    try {
      await updateItemMutation.mutateAsync({
        id: itemId,
        shoppingListId,
        unit,
      });
      onItemUpdate?.();
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Produce': return '🥬';
      case 'Dairy & Eggs': return '🥛';
      case 'Meat & Seafood': return '🥩';
      case 'Pantry': return '🥫';
      case 'Frozen': return '🧊';
      case 'Bakery': return '🍞';
      case 'Beverages': return '🥤';
      case 'Snacks': return '🍿';
      default: return '📦';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Produce': return 'bg-green-50 border-green-200';
      case 'Dairy & Eggs': return 'bg-blue-50 border-blue-200';
      case 'Meat & Seafood': return 'bg-red-50 border-red-200';
      case 'Pantry': return 'bg-yellow-50 border-yellow-200';
      case 'Frozen': return 'bg-cyan-50 border-cyan-200';
      case 'Bakery': return 'bg-orange-50 border-orange-200';
      case 'Beverages': return 'bg-purple-50 border-purple-200';
      case 'Snacks': return 'bg-pink-50 border-pink-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <ShoppingCart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No items in this list</h3>
        <p className="text-gray-500">Add some items to get started</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {sortedCategories.map((category) => {
        const categoryItems = groupedItems[category];
        const purchasedCount = categoryItems.filter(item => item.isPurchased).length;
        const totalCount = categoryItems.length;
        const isExpanded = expandedCategories.has(category);
        
        return (
          <Card key={category} className={`${getCategoryColor(category)}`}>
            <CardHeader 
              className="cursor-pointer"
              onClick={() => toggleCategory(category)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{getCategoryIcon(category)}</span>
                  <div>
                    <CardTitle className="text-lg">{category}</CardTitle>
                    <p className="text-sm text-gray-600">
                      {purchasedCount} of {totalCount} items purchased
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">
                    {totalCount - purchasedCount} remaining
                  </Badge>
                  {isExpanded ? (
                    <ChevronDown className="h-5 w-5 text-gray-500" />
                  ) : (
                    <ChevronRight className="h-5 w-5 text-gray-500" />
                  )}
                </div>
              </div>
            </CardHeader>
            
            {isExpanded && (
              <CardContent className="space-y-3">
                {categoryItems.map((item) => (
                  <div 
                    key={item.id} 
                    className={`flex items-center gap-4 p-3 rounded-lg border ${
                      item.isPurchased ? 'bg-gray-50 opacity-60' : 'bg-white'
                    }`}
                  >
                    {/* Item Name */}
                    <div className="flex-1">
                      <div className={`font-medium ${item.isPurchased ? 'line-through' : ''}`}>
                        {item.name}
                      </div>
                      {item.notes && (
                        <div className="text-sm text-gray-500">{item.notes}</div>
                      )}
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleUpdateQuantity(item.id, Math.max(0.1, item.quantity - 0.1))}
                          disabled={item.isPurchased}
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
                          disabled={item.isPurchased}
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

                    {/* Action Button */}
                    <div className="w-32">
                      {item.isPurchased ? (
                        <div className="flex items-center gap-2 text-green-600">
                          <CheckCircle className="h-5 w-5" />
                          <span className="text-sm">Purchased</span>
                        </div>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleMarkPurchased(item.id)}
                          disabled={markPurchasedMutation.isPending}
                          className="w-full"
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
                    </div>
                  </div>
                ))}
              </CardContent>
            )}
          </Card>
        );
      })}
    </div>
  );
}
