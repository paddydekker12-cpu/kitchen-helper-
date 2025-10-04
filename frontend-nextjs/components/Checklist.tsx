'use client';

import { useState } from 'react';
import { ShoppingListItem } from '@/lib/data';
import { Check, ShoppingCart, Plus } from 'lucide-react';

interface ChecklistProps {
  items: ShoppingListItem[];
  onToggleItem?: (id: string) => void;
  onMarkAllPurchased?: () => void;
  showMarkAllButton?: boolean;
  title?: string;
}

export default function Checklist({ 
  items, 
  onToggleItem, 
  onMarkAllPurchased,
  showMarkAllButton = true,
  title = "Shopping List"
}: ChecklistProps) {
  const [localItems, setLocalItems] = useState(items);
  
  const handleToggleItem = (id: string) => {
    setLocalItems(prev => 
      prev.map(item => 
        item.id === id ? { ...item, purchased: !item.purchased } : item
      )
    );
    onToggleItem?.(id);
  };

  const handleMarkAllPurchased = () => {
    setLocalItems(prev => 
      prev.map(item => ({ ...item, purchased: true }))
    );
    onMarkAllPurchased?.();
  };

  const purchasedCount = localItems.filter(item => item.purchased).length;
  const totalCount = localItems.length;

  if (localItems.length === 0) {
    return (
      <div className="card">
        <h2 className="text-lg font-semibold text-white mb-4">{title}</h2>
        <div className="text-center py-8">
          <ShoppingCart className="w-12 h-12 text-dark-600 mx-auto mb-3" />
          <p className="text-dark-400 mb-4">Your shopping list is empty</p>
          <button className="btn-primary">
            <Plus className="w-4 h-4 mr-2" />
            Add Items
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-white">{title}</h2>
          <p className="text-dark-400 text-sm">
            {purchasedCount}/{totalCount} items purchased
          </p>
        </div>
        {showMarkAllButton && purchasedCount < totalCount && (
          <button
            onClick={handleMarkAllPurchased}
            className="text-brand-green hover:text-green-400 text-sm font-medium transition-colors"
          >
            Mark All Purchased
          </button>
        )}
      </div>

      <div className="space-y-2">
        {localItems.map((item) => (
          <div
            key={item.id}
            className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${
              item.purchased 
                ? 'bg-dark-700/50 opacity-60' 
                : 'bg-dark-700 hover:bg-dark-600'
            }`}
          >
            <button
              onClick={() => handleToggleItem(item.id)}
              className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                item.purchased
                  ? 'bg-brand-green border-brand-green'
                  : 'border-dark-500 hover:border-brand-green'
              }`}
            >
              {item.purchased && <Check className="w-3 h-3 text-white" />}
            </button>
            
            <div className="flex-1 min-w-0">
              <p className={`font-medium truncate ${
                item.purchased ? 'line-through text-dark-500' : 'text-white'
              }`}>
                {item.name}
              </p>
              <p className="text-dark-400 text-sm">
                {item.quantity} {item.unit} • {item.category}
              </p>
            </div>
          </div>
        ))}
      </div>

      {purchasedCount === totalCount && totalCount > 0 && (
        <div className="mt-4 pt-4 border-t border-dark-700">
          <div className="flex items-center justify-center space-x-2 text-brand-green">
            <Check className="w-4 h-4" />
            <span className="text-sm font-medium">All items purchased!</span>
          </div>
        </div>
      )}
    </div>
  );
}
