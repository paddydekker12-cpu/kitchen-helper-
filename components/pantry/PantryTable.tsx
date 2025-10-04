'use client';

import { useState } from 'react';
import { PantryItemResponse } from '@/lib/validation/pantry';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, Plus, Search, Filter } from 'lucide-react';

interface PantryTableProps {
  items: PantryItemResponse[];
  onAddItem: () => void;
  onEditItem: (item: PantryItemResponse) => void;
  onDeleteItem: (itemId: string) => void;
  loading?: boolean;
}

export function PantryTable({ 
  items, 
  onAddItem, 
  onEditItem, 
  onDeleteItem, 
  loading = false 
}: PantryTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Filter items based on search and filters
  const filteredItems = items.filter(item => {
    const matchesSearch = item.ingredient?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.freeTextName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLocation = locationFilter === 'all' || item.location === locationFilter;
    const matchesCategory = categoryFilter === 'all' || item.ingredient?.category === categoryFilter;
    
    return matchesSearch && matchesLocation && matchesCategory;
  });

  // Get unique categories for filter
  const categories = Array.from(new Set(items.map(item => item.ingredient?.category).filter(Boolean)));

  // Check if item is expiring soon (within 7 days)
  const isExpiringSoon = (expiryDate: Date | null) => {
    if (!expiryDate) return false;
    const daysUntilExpiry = Math.ceil((expiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 7 && daysUntilExpiry >= 0;
  };

  // Check if item is expired
  const isExpired = (expiryDate: Date | null) => {
    if (!expiryDate) return false;
    return expiryDate.getTime() < Date.now();
  };

  return (
    <div className="space-y-4">
      {/* Header with search and filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-2 flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search pantry items..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-full sm:w-64"
            />
          </div>
          
          <Select value={locationFilter} onValueChange={setLocationFilter}>
            <SelectTrigger className="w-full sm:w-32">
              <SelectValue placeholder="Location" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Locations</SelectItem>
              <SelectItem value="PANTRY">Pantry</SelectItem>
              <SelectItem value="FRIDGE">Fridge</SelectItem>
              <SelectItem value="FREEZER">Freezer</SelectItem>
            </SelectContent>
          </Select>

          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map(category => (
                <SelectItem key={category} value={category!}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button onClick={onAddItem} className="w-full sm:w-auto">
          <Plus className="h-4 w-4 mr-2" />
          Add Item
        </Button>
      </div>

      {/* Table */}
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
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  Loading pantry items...
                </TableCell>
              </TableRow>
            ) : filteredItems.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                  {searchTerm || locationFilter !== 'all' || categoryFilter !== 'all' 
                    ? 'No items match your filters' 
                    : 'No pantry items found. Add some items to get started!'}
                </TableCell>
              </TableRow>
            ) : (
              filteredItems.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">
                        {item.ingredient?.name || item.freeTextName}
                      </div>
                      {item.notes && (
                        <div className="text-sm text-gray-500">{item.notes}</div>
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
                    <Badge 
                      variant={item.location === 'FRIDGE' ? 'default' : 
                              item.location === 'FREEZER' ? 'secondary' : 'outline'}
                    >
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
                          {item.expiryDate.toLocaleDateString()}
                        </span>
                        {isExpired(item.expiryDate) && (
                          <Badge variant="destructive" className="text-xs">Expired</Badge>
                        )}
                        {isExpiringSoon(item.expiryDate) && !isExpired(item.expiryDate) && (
                          <Badge variant="secondary" className="text-xs">Expiring Soon</Badge>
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
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => onDeleteItem(item.id)}
                          className="text-red-600"
                        >
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Summary */}
      {!loading && filteredItems.length > 0 && (
        <div className="text-sm text-gray-500">
          Showing {filteredItems.length} of {items.length} items
        </div>
      )}
    </div>
  );
}
