/**
 * 🚀 QUICK START GUIDE (Try in < 2 minutes):
 * 
 * 1. BARCODE SCANNING:
 *    - Click "Barcode" tab → Grant camera permission
 *    - Point camera at any barcode (or use sample: 1234567890123)
 *    - Items auto-add to staging list
 * 
 * 2. RECEIPT SCANNING:
 *    - Click "Receipt" tab → Upload receipt image
 *    - Or click "Try Sample Receipt" for instant demo
 *    - OCR extracts items → edit quantities/categories
 * 
 * 3. PHOTO RECOGNITION:
 *    - Click "Photo" tab → Upload food image
 *    - Or click "Try Sample Recognition" for demo
 *    - AI identifies items (mock for now)
 * 
 * 4. CONFIRM IMPORT:
 *    - Review staged items in list below
 *    - Edit names, quantities, expiry dates
 *    - Click "Confirm Import" → Progress ring updates instantly
 * 
 * 💡 TIPS: Use Tab key for keyboard navigation, all controls are accessible
 */

'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useScannerStore } from '@/lib/store';
import { ScannerTabs } from './components/ScannerTabs';
import { ParsedList } from './components/ParsedList';
import { ProgressRing } from './components/ProgressRing';
import { Toast } from './components/Toast';
import { Button } from '@/components/ui/button';
import { ItemDraft } from '@/types/scanner';

// API function for bulk upsert
async function bulkUpsertItems(items: ItemDraft[]) {
  const response = await fetch('/api/inventory/bulk-upsert', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ items }),
  });

  if (!response.ok) {
    throw new Error('Failed to import items');
  }

  return response.json();
}

export default function PantryScannerPage() {
  const queryClient = useQueryClient();
  const {
    stagedItems,
    clearStagedItems,
    showToastMessage,
    showToast,
    toastMessage,
    toastType,
    hideToast,
  } = useScannerStore();

  const [isImporting, setIsImporting] = useState(false);

  // TanStack Query mutation for bulk import
  const importMutation = useMutation({
    mutationFn: bulkUpsertItems,
    onSuccess: (data) => {
      showToastMessage(
        `Successfully imported ${data.updated.length} items!`,
        'success'
      );
      clearStagedItems();
      
      // Invalidate and refetch pantry data
      queryClient.invalidateQueries({ queryKey: ['pantry-progress'] });
      queryClient.invalidateQueries({ queryKey: ['pantry-items'] });
    },
    onError: (error) => {
      showToastMessage(
        `Import failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'error'
      );
    },
    onSettled: () => {
      setIsImporting(false);
    },
  });

  const handleItemsScanned = (items: ItemDraft[]) => {
    // Add items to staging (this is handled by individual scanner components)
    showToastMessage(
      `Found ${items.length} item${items.length !== 1 ? 's' : ''}! Review below.`,
      'info'
    );
  };

  const handleConfirmImport = async () => {
    if (stagedItems.length === 0) {
      showToastMessage('No items to import', 'warning');
      return;
    }

    setIsImporting(true);
    importMutation.mutate(stagedItems);
  };

  const handleClearStaged = () => {
    clearStagedItems();
    showToastMessage('Staged items cleared', 'info');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-gray-900">
            Dynamic Pantry Scanner
          </h1>
          <p className="text-lg text-gray-600">
            Scan barcodes, receipts, or photos to instantly update your pantry
          </p>
        </div>

        {/* Progress Ring */}
        <div className="flex justify-center">
          <ProgressRing />
        </div>

        {/* Scanner Interface */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Scanner Tabs */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">
              Scan Items
            </h2>
            <ScannerTabs onItemsScanned={handleItemsScanned} />
          </div>

          {/* Staged Items List */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-800">
                Staged Items ({stagedItems.length})
              </h2>
              {stagedItems.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClearStaged}
                  className="text-red-600 hover:text-red-700"
                >
                  Clear All
                </Button>
              )}
            </div>
            <ParsedList />
          </div>
        </div>

        {/* Import Actions */}
        {stagedItems.length > 0 && (
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">
                  Ready to Import
                </h3>
                <p className="text-gray-600">
                  {stagedItems.length} item{stagedItems.length !== 1 ? 's' : ''} will be added to your pantry
                </p>
              </div>
              <Button
                onClick={handleConfirmImport}
                disabled={isImporting}
                className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
              >
                {isImporting ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Importing...</span>
                  </div>
                ) : (
                  'Confirm Import'
                )}
              </Button>
            </div>
          </div>
        )}

        {/* Toast Notifications */}
        {showToast && (
          <Toast
            message={toastMessage}
            type={toastType}
            onClose={hideToast}
          />
        )}
      </div>
    </div>
  );
}
