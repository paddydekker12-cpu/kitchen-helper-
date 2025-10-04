/**
 * Scanner Tabs Component
 * Manages barcode, receipt, and photo scanning modes
 */

'use client';

import { useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { BarcodeScanner } from './BarcodeScanner';
import { ReceiptUpload } from './ReceiptUpload';
import { PhotoClassifier } from './PhotoClassifier';
import { useScannerStore } from '@/lib/store';
import { ItemDraft } from '@/types/scanner';

interface ScannerTabsProps {
  onItemsScanned: (items: ItemDraft[]) => void;
}

export function ScannerTabs({ onItemsScanned }: ScannerTabsProps) {
  const { addStagedItem, setActiveTab, activeTab } = useScannerStore();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleItemsFound = (items: ItemDraft[]) => {
    // Add items to staging via Zustand store
    items.forEach(item => addStagedItem(item));
    
    // Notify parent component
    onItemsScanned(items);
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value as 'barcode' | 'receipt' | 'photo');
  };

  return (
    <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
      <TabsList className="grid w-full grid-cols-3 mb-6">
        <TabsTrigger value="barcode" className="flex items-center space-x-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V6a1 1 0 00-1-1H5a1 1 0 00-1 1v1a1 1 0 001 1zm12 0h2a1 1 0 001-1V6a1 1 0 00-1-1h-2a1 1 0 00-1 1v1a1 1 0 001 1zM5 20h2a1 1 0 001-1v-1a1 1 0 00-1-1H5a1 1 0 00-1 1v1a1 1 0 001 1z" />
          </svg>
          <span>Barcode</span>
        </TabsTrigger>
        <TabsTrigger value="receipt" className="flex items-center space-x-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <span>Receipt</span>
        </TabsTrigger>
        <TabsTrigger value="photo" className="flex items-center space-x-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span>Photo</span>
        </TabsTrigger>
      </TabsList>

      <TabsContent value="barcode" className="space-y-4">
        <div className="text-center space-y-2">
          <h3 className="text-lg font-semibold text-gray-800">
            Scan Barcode
          </h3>
          <p className="text-gray-600">
            Point your camera at any product barcode to automatically add it to your pantry
          </p>
        </div>
        <BarcodeScanner 
          onItemsFound={handleItemsFound}
          isProcessing={isProcessing}
          setIsProcessing={setIsProcessing}
        />
      </TabsContent>

      <TabsContent value="receipt" className="space-y-4">
        <div className="text-center space-y-2">
          <h3 className="text-lg font-semibold text-gray-800">
            Scan Receipt
          </h3>
          <p className="text-gray-600">
            Upload a receipt image and we'll extract all items automatically
          </p>
        </div>
        <ReceiptUpload 
          onItemsFound={handleItemsFound}
          isProcessing={isProcessing}
          setIsProcessing={setIsProcessing}
        />
      </TabsContent>

      <TabsContent value="photo" className="space-y-4">
        <div className="text-center space-y-2">
          <h3 className="text-lg font-semibold text-gray-800">
            Photo Recognition
          </h3>
          <p className="text-gray-600">
            Take a photo of unpackaged food and we'll identify it for you
          </p>
        </div>
        <PhotoClassifier 
          onItemsFound={handleItemsFound}
          isProcessing={isProcessing}
          setIsProcessing={setIsProcessing}
        />
      </TabsContent>
    </Tabs>
  );
}
