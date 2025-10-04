'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  Minus,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import { type PantryItem } from '@/lib/api/pantry';
import { useConsumePantryItem, useDeletePantryItem } from '@/lib/api/pantry';
import { UnitSchema } from '@/lib/validation/pantry';
import { toast } from 'sonner';

interface PantryTableProps {
  items: PantryItem[];
  onAddItem: () => void;
  onEditItem: (item: PantryItem) => void;
  onDeleteItem: (itemId: string) => void;
  onConsumeItem: (item: PantryItem) => void;
  loading?: boolean;
}

export function PantryTable({ 
  items, 
  onAddItem, 
  onEditItem, 
  onDeleteItem, 
  onConsumeItem,
  loading = false 
}: PantryTableProps) {
  const [consumingItem, setConsumingItem] = useState<PantryItem | null>(null);
  const [consumeQuantity, setConsumeQuantity] = useState<number>(1);
  const [consumeUnit, setConsumeUnit] = useState<string>('');
  const [deletingItem, setDeletingItem] = useState<PantryItem | null>(null);

  const consumeMutation = useConsumePantryItem();
  const deleteMutation = useDeletePantryItem();

  // Check if item is expiring soon (within 7 days)
  const isExpiringSoon = (expiryDate: string | null) => {
    if (!expiryDate) return false;
    const daysUntilExpiry = Math.ceil((new Date(expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 7 && daysUntilExpiry >= 0;
  };

  // Check if item is expired
  const isExpired = (expiryDate: string | null) => {
    if (!expiryDate) return false;
    return new Date(expiryDate).getTime() < Date.now();
  };

  const handleConsume = async () => {
    if (!consumingItem) return;

    try {
      await consumeMutation.mutateAsync({
        pantryItemId: consumingItem.id,
        quantity: consumeQuantity,
        unit: consumeUnit,
        reason: 'manual',
      });
      setConsumingItem(null);
      setConsumeQuantity(1);
      setConsumeUnit('');
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  const handleDelete = async () => {
    if (!deletingItem) return;

    try {
      await deleteMutation.mutateAsync(deletingItem.id);
      setDeletingItem(null);
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  const getLocationColor = (location: string) => {
    switch (location) {
      case 'FRIDGE': return 'bg-blue-100 text-blue-800';
      case 'FREEZER': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getExpiryStatus = (expiryDate: string | null) => {
    if (!expiryDate) return null;
    
    if (isExpired(expiryDate)) {
      return { label: 'Expired', color: 'bg-red-100 text-red-800' };
    }
    
    if (isExpiringSoon(expiryDate)) {
      return { label: 'Expiring Soon', color: 'bg-yellow-100 text-yellow-800' };
    }
    
    return null;
  };

  if (loading) {
    return (
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Item</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Expiry</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell colSpan={6} className="text-center py-8">
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
                  <span className="ml-2">Loading pantry items...</span>
                </div>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    );
  }

  return (
    <>
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Item</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Expiry</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12">
                  <div className="flex flex-col items-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                      <CheckCircle className="h-8 w-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No pantry items found</h3>
                    <p className="text-gray-500 mb-4">
                      Start building your pantry by adding some items
                    </p>
                    <Button onClick={onAddItem}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Your First Item
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) => {
                const expiryStatus = getExpiryStatus(item.expiryDate);
                
                return (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {item.ingredient?.name || item.freeTextName}
                        </div>
                        {item.notes && (
                          <div className="text-sm text-gray-500">{item.notes}</div>
                        )}
                        {item.barcode && (
                          <div className="text-xs text-gray-400">Barcode: {item.barcode}</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <span>{item.quantity}</span>
                        <Badge variant="outline" className="text-xs">
                          {item.unit}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getLocationColor(item.location)}>
                        {item.location}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {item.expiryDate ? (
                        <div className="flex items-center gap-2">
                          <span className={`
                            ${isExpired(item.expiryDate) ? 'text-red-600' : 
                              isExpiringSoon(item.expiryDate) ? 'text-yellow-600' : 'text-gray-600'}
                          `}>
                            {new Date(item.expiryDate).toLocaleDateString()}
                          </span>
                          {expiryStatus && (
                            <Badge className={expiryStatus.color}>
                              {expiryStatus.label}
                            </Badge>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-400">No expiry</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {item.ingredient?.category && (
                        <Badge variant="outline" className="text-xs">
                          {item.ingredient.category}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => onEditItem(item)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => {
                            setConsumingItem(item);
                            setConsumeUnit(item.unit);
                          }}>
                            <Minus className="h-4 w-4 mr-2" />
                            Mark Consumed
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => setDeletingItem(item)}
                            className="text-red-600"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Consume Item Dialog */}
      <Dialog open={!!consumingItem} onOpenChange={() => setConsumingItem(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mark Item as Consumed</DialogTitle>
            <DialogDescription>
              How much of {consumingItem?.ingredient?.name || consumingItem?.freeTextName} did you consume?
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="consumeQuantity">Quantity</Label>
              <Input
                id="consumeQuantity"
                type="number"
                min="0.1"
                step="0.1"
                max={consumingItem?.quantity}
                value={consumeQuantity}
                onChange={(e) => setConsumeQuantity(parseFloat(e.target.value) || 0)}
              />
            </div>
            
            <div>
              <Label htmlFor="consumeUnit">Unit</Label>
              <Select value={consumeUnit} onValueChange={setConsumeUnit}>
                <SelectTrigger>
                  <SelectValue placeholder="Select unit" />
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
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setConsumingItem(null)}>
              Cancel
            </Button>
            <Button 
              onClick={handleConsume}
              disabled={consumeMutation.isPending || !consumeQuantity || !consumeUnit}
            >
              {consumeMutation.isPending ? 'Consuming...' : 'Mark Consumed'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deletingItem} onOpenChange={() => setDeletingItem(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Pantry Item</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {deletingItem?.ingredient?.name || deletingItem?.freeTextName}? 
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeletingItem(null)}>
              Cancel
            </Button>
            <Button 
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
