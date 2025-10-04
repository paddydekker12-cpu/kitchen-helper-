/**
 * Receipt Upload Component
 * Handles receipt image upload and OCR processing with Tesseract.js
 */

'use client';

import { useState, useRef } from 'react';
import { createWorker } from 'tesseract.js';
import { ScannerTabProps, ItemDraft } from '@/types/scanner';

export function ReceiptUpload({ onItemsScanned }: ScannerTabProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [ocrText, setOcrText] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    // Create preview
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setError(null);
    setOcrText('');
  };

  const processImage = async () => {
    if (!previewUrl) return;

    setIsProcessing(true);
    setError(null);

    try {
      const worker = await createWorker('eng');
      
      const { data: { text } } = await worker.recognize(previewUrl);
      
      await worker.terminate();
      
      setOcrText(text);
      
      // Process OCR text
      await processOcrText(text);
      
    } catch (err) {
      console.error('OCR processing error:', err);
      setError('Failed to process image. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const processOcrText = async (text: string) => {
    try {
      const response = await fetch('/api/scan/receipt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ocrText: text }),
      });

      if (!response.ok) {
        throw new Error('Failed to process receipt');
      }

      const result = await response.json();
      onItemsScanned(result.items);
      
    } catch (err) {
      console.error('Receipt processing error:', err);
      setError('Failed to parse receipt items. Please try again.');
    }
  };

  const handleSampleReceipt = async () => {
    const sampleText = `
      GROCERY STORE RECEIPT
      
      Organic Valley Whole Milk 1x $4.99
      Chobani Greek Yogurt 2x $3.49
      Tillamook Cheddar Cheese 1x $5.99
      Driscoll Strawberries 1x $4.99
      Earthbound Farm Spinach 1x $3.99
      Applegate Turkey 1x $8.99
      Barilla Spaghetti 2x $2.49
      Uncle Ben's Rice 1x $3.99
      
      SUBTOTAL: $42.41
      TAX: $3.39
      TOTAL: $45.80
    `;
    
    setOcrText(sampleText);
    await processOcrText(sampleText);
  };

  const clearImage = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setOcrText('');
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4">
      {/* File Upload */}
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
        
        {!previewUrl ? (
          <div className="space-y-4">
            <div className="text-4xl">📷</div>
            <div>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="btn-primary"
              >
                Choose Receipt Image
              </button>
              <p className="text-sm text-gray-500 mt-2">
                or drag and drop an image here
              </p>
            </div>
            
            <div className="pt-4 border-t border-gray-200">
              <button
                onClick={handleSampleReceipt}
                className="btn-secondary text-sm"
              >
                🧪 Try Sample Receipt
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <img
              src={previewUrl}
              alt="Receipt preview"
              className="max-w-full max-h-64 mx-auto rounded-lg"
            />
            
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                onClick={processImage}
                disabled={isProcessing}
                className="btn-primary flex-1"
              >
                {isProcessing ? '🔄 Processing...' : '🔍 Process Receipt'}
              </button>
              <button
                onClick={clearImage}
                className="btn-secondary"
              >
                ✕ Clear
              </button>
            </div>
          </div>
        )}
      </div>

      {/* OCR Text Preview */}
      {ocrText && (
        <div className="space-y-2">
          <h4 className="font-medium text-gray-900">Extracted Text:</h4>
          <div className="bg-gray-50 p-4 rounded-lg max-h-48 overflow-y-auto">
            <pre className="text-sm text-gray-700 whitespace-pre-wrap">{ocrText}</pre>
          </div>
        </div>
      )}

      {/* Error Messages */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}

      {/* Instructions */}
      <div className="text-sm text-gray-600 space-y-2">
        <p><strong>Tips for best results:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Use clear, well-lit photos of receipts</li>
          <li>Ensure text is readable and not blurry</li>
          <li>Try the sample receipt to test the feature</li>
          <li>Processing may take 10-30 seconds for large images</li>
        </ul>
      </div>
    </div>
  );
}
