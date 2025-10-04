'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ShoppingListItem } from './item';
import { getCategoryDisplayName } from '@/lib/recipes/computeNeeded';

interface ShoppingListGroupProps {
  category: string;
  items: Array<{
    id: string;
    name: string;
    category: string;
    quantity: number;
    unit: string;
    isPurchased: boolean;
    pantryQuantity: number;
    pantryUnit: string;
    recipes: string[];
  }>;
  onItemUpdate: (itemId: string, updates: any) => void;
  onItemDelete: (itemId: string) => void;
}

export function ShoppingListGroup({
  category,
  items,
  onItemUpdate,
  onItemDelete,
}: ShoppingListGroupProps) {
  const purchasedCount = items.filter(item => item.isPurchased).length;
  const totalCount = items.length;
  const isComplete = purchasedCount === totalCount;

  return (
    <Card className={`transition-all duration-200 ${isComplete ? 'opacity-60' : ''}`}>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-white flex items-center space-x-2">
            <span>{getCategoryDisplayName(category)}</span>
            <Badge variant="secondary" className="bg-dark-700 text-dark-300">
              {purchasedCount}/{totalCount}
            </Badge>
          </CardTitle>
          {isComplete && (
            <Badge className="bg-brand-green/20 text-brand-green border-brand-green/30">
              Complete
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-3">
          {items.map((item) => (
            <ShoppingListItem
              key={item.id}
              item={item}
              onUpdate={(updates) => onItemUpdate(item.id, updates)}
              onDelete={() => onItemDelete(item.id)}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
