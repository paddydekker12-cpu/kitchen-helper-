'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, 
  Minus, 
  Trash2, 
  ShoppingCart, 
  Package,
  MoreVertical,
  CheckCircle,
  Circle
} from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useOptimisticUpdateShoppingListItem, useOptimisticPurchaseItem } from '@/lib/data/shoppingList.mutations';
import { toast } from 'sonner';

interface ShoppingListItemProps {
  item: {
    id: string;
    name: string;
    category: string;
    quantity: number;
    unit: string;
    isPurchased: boolean;
    pantryQuantity: number;
    pantryUnit: string;
    recipes: string[];
  };
  onUpdate: (updates: any) => void;
  onDelete: () => void;
}

export function ShoppingListItem({ item, onUpdate, onDelete }: ShoppingListItemProps) {
  const [isEditingQuantity, setIsEditingQuantity] = useState(false);
  const [tempQuantity, setTempQuantity] = useState(item.quantity.toString());
  
  const updateItem = useOptimisticUpdateShoppingListItem();
  const purchaseItem = useOptimisticPurchaseItem();

  const handleQuantityChange = (newQuantity: number) => {
    if (newQuantity <= 0) return;
    
    updateItem.mutate({
      itemId: item.id,
      updates: { quantity: newQuantity },
    });
    
    onUpdate({ quantity: newQuantity });
  };

  const handleQuantitySubmit = () => {
    const newQuantity = parseFloat(tempQuantity);
    if (newQuantity > 0 && newQuantity !== item.quantity) {
      handleQuantityChange(newQuantity);
    }
    setIsEditingQuantity(false);
  };

  const handleQuantityKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleQuantitySubmit();
    } else if (e.key === 'Escape') {
      setTempQuantity(item.quantity.toString());
      setIsEditingQuantity(false);
    }
  };

  const handleTogglePurchased = () => {
    if (item.isPurchased) {
      // Unmark as purchased
      updateItem.mutate({
        itemId: item.id,
        updates: { isPurchased: false },
      });
      onUpdate({ isPurchased: false });
    } else {
      // Mark as purchased and add to pantry
      purchaseItem.mutate({
        itemId: item.id,
        request: {
          quantity: item.quantity,
          unit: item.unit,
          addToPantry: true,
        },
      });
      onUpdate({ isPurchased: true });
    }
  };

  const handleDelete = () => {
    if (confirm('Are you sure you want to remove this item from your shopping list?')) {
      onDelete();
    }
  };

  const hasPantryStock = item.pantryQuantity > 0;

  return (
    <div className={`flex items-center space-x-3 p-3 rounded-lg transition-all duration-200 ${
      item.isPurchased 
        ? 'bg-dark-800/50 opacity-60' 
        : 'bg-dark-800/30 hover:bg-dark-800/50'
    }`}>
      {/* Checkbox */}
      <button
        onClick={handleTogglePurchased}
        className="flex-shrink-0 p-1 hover:bg-dark-700 rounded-full transition-colors"
        disabled={updateItem.isPending || purchaseItem.isPending}
      >
        {item.isPurchased ? (
          <CheckCircle className="w-5 h-5 text-brand-green" />
        ) : (
          <Circle className="w-5 h-5 text-dark-500 hover:text-dark-400" />
        )}
      </button>

      {/* Item Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center space-x-2 mb-1">
          <h4 className={`font-medium truncate ${
            item.isPurchased ? 'text-dark-400 line-through' : 'text-white'
          }`}>
            {item.name}
          </h4>
          {hasPantryStock && (
            <Badge variant="outline" className="text-xs bg-blue-500/10 text-blue-400 border-blue-500/30">
              <Package className="w-3 h-3 mr-1" />
              {item.pantryQuantity} {item.pantryUnit} in pantry
            </Badge>
          )}
        </div>
        
        {/* Quantity and Unit */}
        <div className="flex items-center space-x-2">
          {isEditingQuantity ? (
            <div className="flex items-center space-x-2">
              <Input
                type="number"
                value={tempQuantity}
                onChange={(e) => setTempQuantity(e.target.value)}
                onKeyDown={handleQuantityKeyPress}
                onBlur={handleQuantitySubmit}
                className="w-20 h-8 text-sm"
                autoFocus
                min="0"
                step="0.1"
              />
              <span className="text-sm text-dark-400">{item.unit}</span>
            </div>
          ) : (
            <button
              onClick={() => setIsEditingQuantity(true)}
              className="flex items-center space-x-2 hover:bg-dark-700 px-2 py-1 rounded transition-colors"
            >
              <span className="text-sm font-medium text-white">
                {item.quantity} {item.unit}
              </span>
            </button>
          )}
        </div>

        {/* Recipe sources */}
        {item.recipes.length > 0 && (
          <div className="flex items-center space-x-1 mt-1">
            <span className="text-xs text-dark-500">From:</span>
            <Badge variant="outline" className="text-xs">
              {item.recipes.length} recipe{item.recipes.length !== 1 ? 's' : ''}
            </Badge>
          </div>
        )}
      </div>

      {/* Quantity Controls */}
      {!item.isPurchased && !isEditingQuantity && (
        <div className="flex items-center space-x-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleQuantityChange(item.quantity - 0.5)}
            disabled={item.quantity <= 0.5 || updateItem.isPending}
            className="w-8 h-8 p-0"
          >
            <Minus className="w-3 h-3" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleQuantityChange(item.quantity + 0.5)}
            disabled={updateItem.isPending}
            className="w-8 h-8 p-0"
          >
            <Plus className="w-3 h-3" />
          </Button>
        </div>
      )}

      {/* Actions Menu */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="w-8 h-8 p-0">
            <MoreVertical className="w-4 h-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={handleTogglePurchased}>
            {item.isPurchased ? (
              <>
                <Circle className="w-4 h-4 mr-2" />
                Mark as needed
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4 mr-2" />
                Mark as purchased
              </>
            )}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setIsEditingQuantity(true)}>
            <Package className="w-4 h-4 mr-2" />
            Edit quantity
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={handleDelete}
            className="text-red-400 focus:text-red-400"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Remove from list
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
