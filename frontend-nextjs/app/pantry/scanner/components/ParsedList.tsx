/**
 * Parsed List Component
 * Displays staged items with editing capabilities before import
 */

'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useScannerStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ItemDraft } from '@/types/scanner';
import { Trash2, Edit2, Check, X } from 'lucide-react';

interface ItemEditFormData {
  name: string;
  quantity: number;
  unit: string;
  category: string;
  expiryDate: string;
}

export function ParsedList() {
  const { stagedItems, updateStagedItem, removeStagedItem } = useScannerStore();
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  if (stagedItems.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
          <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          No items staged
        </h3>
        <p className="text-gray-500">
          Scan barcodes, upload receipts, or take photos to add items here
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {stagedItems.map((item, index) => (
        <ItemRow
          key={index}
          item={item}
          index={index}
          isEditing={editingIndex === index}
          onEdit={() => setEditingIndex(index)}
          onCancel={() => setEditingIndex(null)}
          onSave={(updatedItem) => {
            updateStagedItem(index, updatedItem);
            setEditingIndex(null);
          }}
          onRemove={() => removeStagedItem(index)}
        />
      ))}
    </div>
  );
}

interface ItemRowProps {
  item: ItemDraft;
  index: number;
  isEditing: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onSave: (item: Partial<ItemDraft>) => void;
  onRemove: () => void;
}

function ItemRow({ item, index, isEditing, onEdit, onCancel, onSave, onRemove }: ItemRowProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<ItemEditFormData>({
    defaultValues: {
      name: item.name,
      quantity: item.quantity,
      unit: item.unit || '',
      category: item.category || '',
      expiryDate: item.expiryDate ? new Date(item.expiryDate).toISOString().split('T')[0] : '',
    },
  });

  const onSubmit = (data: ItemEditFormData) => {
    onSave({
      name: data.name,
      quantity: data.quantity,
      unit: data.unit,
      category: data.category,
      expiryDate: data.expiryDate ? new Date(data.expiryDate).toISOString() : null,
    });
  };

  if (isEditing) {
    return (
      <form onSubmit={handleSubmit(onSubmit)} className="bg-gray-50 rounded-lg p-4 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name
            </label>
            <Input
              {...register('name', { required: 'Name is required' })}
              className={errors.name ? 'border-red-500' : ''}
            />
            {errors.name && (
              <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Quantity
            </label>
            <Input
              type="number"
              step="0.1"
              {...register('quantity', { 
                required: 'Quantity is required',
                min: { value: 0.1, message: 'Quantity must be positive' }
              })}
              className={errors.quantity ? 'border-red-500' : ''}
            />
            {errors.quantity && (
              <p className="text-xs text-red-500 mt-1">{errors.quantity.message}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Unit
            </label>
            <Input
              {...register('unit')}
              placeholder="e.g., kg, pcs, bottles"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <select
              {...register('category')}
              className="w-full h-10 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select category</option>
              <option value="produce">Produce</option>
              <option value="dairy">Dairy</option>
              <option value="meat">Meat & Fish</option>
              <option value="pantry">Pantry</option>
              <option value="frozen">Frozen</option>
              <option value="beverages">Beverages</option>
              <option value="snacks">Snacks</option>
              <option value="condiments">Condiments</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Expiry Date
          </label>
          <Input
            type="date"
            {...register('expiryDate')}
          />
        </div>

        <div className="flex justify-end space-x-2 pt-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onCancel}
            className="flex items-center space-x-1"
          >
            <X className="w-4 h-4" />
            <span>Cancel</span>
          </Button>
          <Button
            type="submit"
            size="sm"
            className="flex items-center space-x-1 bg-green-600 hover:bg-green-700"
          >
            <Check className="w-4 h-4" />
            <span>Save</span>
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2 mb-2">
            <h4 className="text-sm font-semibold text-gray-900 truncate">
              {item.name}
            </h4>
            {item.category && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                {item.category}
              </span>
            )}
          </div>
          
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <span>
              {item.quantity} {item.unit}
            </span>
            {item.expiryDate && (
              <span>
                Expires: {new Date(item.expiryDate).toLocaleDateString()}
              </span>
            )}
            {item.barcode && (
              <span className="text-xs text-gray-400">
                #{item.barcode}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-1 ml-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={onEdit}
            className="text-gray-400 hover:text-gray-600"
          >
            <Edit2 className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onRemove}
            className="text-red-400 hover:text-red-600"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
