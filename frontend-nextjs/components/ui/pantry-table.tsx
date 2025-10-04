'use client';

import { useState } from 'react';
import { PantryItemResponse } from '@/lib/validation/pantry';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertTriangle, Clock, Search, Filter } from 'lucide-react';

interface PantryTableProps {
  items: PantryItemResponse[];
  onItemUpdate?: (item: PantryItemResponse) => void;
  onItemDelete?: (itemId: string) => void;
}

export function PantryTable({ items, onItemUpdate, onItemDelete }: PantryTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState<string>('all');
  const [expiryFilter, setExpiryFilter] = useState<string>('all');

  const getExpiryStatus = (expiryDate?: Date) => {
    if (!expiryDate) return { status: 'good', color: 'bg-green-100 text-green-800' };
    
    const daysUntilExpiry = Math.ceil((expiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    
    if (daysUntilExpiry < 0) return { status: 'expired', color: 'bg-red-100 text-red-800' };
    if (daysUntilExpiry <= 1) return { status: 'urgent', color: 'bg-red-100 text-red-800' };
    if (daysUntilExpiry <= 3) return { status: 'warning', color: 'bg-yellow-100 text-yellow-800' };
    return { status: 'good', color: 'bg-green-100 text-green-800' };
  };

  const filteredItems = items.filter(item => {
    const matchesSearch = item.customName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.ingredient?.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLocation = locationFilter === 'all' || item.location === locationFilter;
    const matchesExpiry = expiryFilter === 'all' || 
                         (expiryFilter === 'expiring' && item.expiryDate && 
                          Math.ceil((item.expiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)) <= 3);
    
    return matchesSearch && matchesLocation && matchesExpiry;
  });

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search pantry items..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <Select value={locationFilter} onValueChange={setLocationFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Location" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Locations</SelectItem>
            <SelectItem value="FRIDGE">Fridge</SelectItem>
            <SelectItem value="FREEZER">Freezer</SelectItem>
            <SelectItem value="PANTRY">Pantry</SelectItem>
            <SelectItem value="COUNTER">Counter</SelectItem>
          </SelectContent>
        </Select>

        <Select value={expiryFilter} onValueChange={setExpiryFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Expiry" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Items</SelectItem>
            <SelectItem value="expiring">Expiring Soon</SelectItem>
          </SelectContent>
        </Select>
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
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredItems.map((item) => {
              const expiryStatus = getExpiryStatus(item.expiryDate);
              const daysUntilExpiry = item.expiryDate ? 
                Math.ceil((item.expiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : null;
              
              return (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center space-x-2">
                      {expiryStatus.status === 'expired' && (
                        <AlertTriangle className="w-4 h-4 text-red-500" />
                      )}
                      {expiryStatus.status === 'urgent' && (
                        <Clock className="w-4 h-4 text-red-500" />
                      )}
                      <span>{item.customName || item.ingredient?.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {item.quantity} {item.unit}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {item.location}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {item.expiryDate ? (
                      <div className="flex items-center space-x-2">
                        <Badge className={expiryStatus.color}>
                          {daysUntilExpiry! < 0 ? 'Expired' :
                           daysUntilExpiry === 0 ? 'Today' :
                           `${daysUntilExpiry}d left`}
                        </Badge>
                      </div>
                    ) : (
                      <span className="text-gray-500">No expiry</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {item.ingredient?.category || 'Custom'}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onItemUpdate?.(item)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onItemDelete?.(item.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No pantry items found matching your criteria.
        </div>
      )}
    </div>
  );
}
