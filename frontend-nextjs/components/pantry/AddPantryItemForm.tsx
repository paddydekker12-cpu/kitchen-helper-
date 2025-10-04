'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useCreatePantryItem } from '@/lib/hooks/usePantry';
import { TEMP_HOUSEHOLD_ID } from '@/lib/supabase/server';
import { Plus, X } from 'lucide-react';

export function AddPantryItemForm() {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    custom_name: '',
    quantity: 1,
    unit: '',
    location: 'PANTRY' as const,
    expiry_date: '',
    notes: '',
  });

  const createMutation = useCreatePantryItem(TEMP_HOUSEHOLD_ID);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.custom_name.trim() || !formData.unit.trim()) {
      return;
    }

    try {
      await createMutation.mutateAsync({
        household_id: TEMP_HOUSEHOLD_ID,
        custom_name: formData.custom_name.trim(),
        quantity: formData.quantity,
        unit: formData.unit.trim(),
        location: formData.location,
        expiry_date: formData.expiry_date || undefined,
        notes: formData.notes.trim() || undefined,
      });

      // Reset form and close
      setFormData({
        custom_name: '',
        quantity: 1,
        unit: '',
        location: 'PANTRY',
        expiry_date: '',
        notes: '',
      });
      setIsOpen(false);
    } catch (error) {
      console.error('Failed to create pantry item:', error);
    }
  };

  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        className="btn-primary flex items-center space-x-2"
      >
        <Plus className="w-4 h-4" />
        <span>Add Item</span>
      </Button>
    );
  }

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">Add Pantry Item</h3>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsOpen(false)}
          className="text-dark-400 hover:text-white"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-white mb-2">
            Item Name *
          </label>
          <input
            type="text"
            value={formData.custom_name}
            onChange={(e) => setFormData(prev => ({ ...prev, custom_name: e.target.value }))}
            className="input w-full bg-dark-800 border-dark-600 text-white placeholder-dark-400 focus:border-brand-green focus:ring-brand-green"
            placeholder="e.g., Organic Milk"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Quantity *
            </label>
            <input
              type="number"
              min="0.1"
              step="0.1"
              value={formData.quantity}
              onChange={(e) => setFormData(prev => ({ ...prev, quantity: parseFloat(e.target.value) || 1 }))}
              className="input w-full bg-dark-800 border-dark-600 text-white placeholder-dark-400 focus:border-brand-green focus:ring-brand-green"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Unit *
            </label>
            <input
              type="text"
              value={formData.unit}
              onChange={(e) => setFormData(prev => ({ ...prev, unit: e.target.value }))}
              className="input w-full bg-dark-800 border-dark-600 text-white placeholder-dark-400 focus:border-brand-green focus:ring-brand-green"
              placeholder="e.g., carton, lb, pieces"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-white mb-2">
            Location
          </label>
          <select
            value={formData.location}
            onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value as any }))}
            className="input w-full bg-dark-800 border-dark-600 text-white focus:border-brand-green focus:ring-brand-green"
          >
            <option value="PANTRY">Pantry</option>
            <option value="FRIDGE">Fridge</option>
            <option value="FREEZER">Freezer</option>
            <option value="COUNTER">Counter</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-white mb-2">
            Expiry Date (optional)
          </label>
          <input
            type="date"
            value={formData.expiry_date}
            onChange={(e) => setFormData(prev => ({ ...prev, expiry_date: e.target.value }))}
            className="input w-full bg-dark-800 border-dark-600 text-white focus:border-brand-green focus:ring-brand-green"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-white mb-2">
            Notes (optional)
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            className="input w-full bg-dark-800 border-dark-600 text-white placeholder-dark-400 focus:border-brand-green focus:ring-brand-green"
            placeholder="Any additional notes..."
            rows={2}
          />
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsOpen(false)}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={createMutation.isPending || !formData.custom_name.trim() || !formData.unit.trim()}
          >
            {createMutation.isPending ? 'Adding...' : 'Add Item'}
          </Button>
        </div>
      </form>
    </div>
  );
}

