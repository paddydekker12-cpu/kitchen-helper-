'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PantryTable } from '@/components/pantry/PantryTable';
import { PantryFormDrawer } from '@/components/pantry/PantryFormDrawer';
import { usePantryItems, type PantryItem } from '@/lib/api/pantry';
import { Plus, Search, Filter } from 'lucide-react';

// Mock household ID - in real app, this would come from auth context
const MOCK_HOUSEHOLD_ID = 'household_123';

export default function PantryPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [expiringSoonFilter, setExpiringSoonFilter] = useState<boolean | undefined>(undefined);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PantryItem | null>(null);

  // Build query object
  const query = {
    householdId: MOCK_HOUSEHOLD_ID,
    search: searchTerm || undefined,
    location: locationFilter === 'all' ? undefined : locationFilter as any,
    category: categoryFilter === 'all' ? undefined : categoryFilter,
    expiringSoon: expiringSoonFilter,
    limit: 50,
    offset: 0,
  };

  const { data, isLoading, error } = usePantryItems(query);

  const handleAddItem = () => {
    setEditingItem(null);
    setIsDrawerOpen(true);
  };

  const handleEditItem = (item: PantryItem) => {
    setEditingItem(item);
    setIsDrawerOpen(true);
  };

  const handleDeleteItem = (itemId: string) => {
    // This would be handled by the PantryTable component
    console.log('Delete item:', itemId);
  };

  const handleConsumeItem = (item: PantryItem) => {
    // This would open a consume dialog
    console.log('Consume item:', item);
  };

  const handleDrawerClose = () => {
    setIsDrawerOpen(false);
    setEditingItem(null);
  };

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Error Loading Pantry</h1>
          <p className="text-gray-600">{error.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Pantry</h1>
          <p className="text-gray-600 mt-1">
            Manage your household inventory and track expiry dates
          </p>
        </div>
        <Button onClick={handleAddItem} className="w-full sm:w-auto">
          <Plus className="h-4 w-4 mr-2" />
          Add Item
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search pantry items..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <Select value={locationFilter} onValueChange={setLocationFilter}>
          <SelectTrigger className="w-full sm:w-40">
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
            <SelectItem value="Vegetables">Vegetables</SelectItem>
            <SelectItem value="Proteins">Proteins</SelectItem>
            <SelectItem value="Dairy">Dairy</SelectItem>
            <SelectItem value="Grains">Grains</SelectItem>
            <SelectItem value="Pantry">Pantry</SelectItem>
          </SelectContent>
        </Select>

        <Select 
          value={expiringSoonFilter === undefined ? 'all' : expiringSoonFilter ? 'soon' : 'not-soon'} 
          onValueChange={(value) => {
            if (value === 'all') setExpiringSoonFilter(undefined);
            else if (value === 'soon') setExpiringSoonFilter(true);
            else setExpiringSoonFilter(false);
          }}
        >
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Expiry" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Items</SelectItem>
            <SelectItem value="soon">Expiring Soon</SelectItem>
            <SelectItem value="not-soon">Not Expiring Soon</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Pantry Table */}
      <PantryTable
        items={data?.items || []}
        onAddItem={handleAddItem}
        onEditItem={handleEditItem}
        onDeleteItem={handleDeleteItem}
        onConsumeItem={handleConsumeItem}
        loading={isLoading}
      />

      {/* Form Drawer */}
      <PantryFormDrawer
        isOpen={isDrawerOpen}
        onClose={handleDrawerClose}
        item={editingItem}
        householdId={MOCK_HOUSEHOLD_ID}
      />
    </div>
  );
}
