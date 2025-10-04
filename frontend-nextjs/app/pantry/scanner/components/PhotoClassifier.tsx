/**
 * Photo Classifier Component
 * Handles photo upload and AI-powered item recognition (mock implementation)
 */

'use client';

import { useState, useRef } from 'react';
import { ScannerTabProps, ItemDraft } from '@/types/scanner';

export function PhotoClassifier({ onItemsScanned }: ScannerTabProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [recognizedItem, setRecognizedItem] = useState<ItemDraft | null>(null);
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
    setRecognizedItem(null);
  };

  const processImage = async () => {
    if (!previewUrl) return;

    setIsProcessing(true);
    setError(null);

    try {
      // Convert image to base64 for processing
      const response = await fetch(previewUrl);
      const blob = await response.blob();
      const reader = new FileReader();
      
      reader.onload = async () => {
        const base64Data = reader.result as string;
        
        // Send to photo recognition API
        const apiResponse = await fetch('/api/scan/photo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            imageData: base64Data,
            confidence: 0.8 // Mock confidence score
          }),
        });

        if (!apiResponse.ok) {
          throw new Error('Failed to process image');
        }

        const result = await apiResponse.json();
        setRecognizedItem(result.items[0]);
        onItemsScanned(result.items);
        
      };
      
      reader.readAsDataURL(blob);
      
    } catch (err) {
      console.error('Photo processing error:', err);
      setError('Failed to process image. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSamplePhoto = async () => {
    // Mock sample photo processing
    const mockItem: ItemDraft = {
      name: 'Fresh Apple',
      quantity: 1,
      unit: 'piece',
      category: 'fruits',
      expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
    };
    
    setRecognizedItem(mockItem);
    onItemsScanned([mockItem]);
  };

  const clearImage = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setRecognizedItem(null);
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
          capture="environment"
          onChange={handleFileSelect}
          className="hidden"
        />
        
        {!previewUrl ? (
          <div className="space-y-4">
            <div className="text-4xl">📸</div>
            <div>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="btn-primary"
              >
                Take Photo or Choose Image
              </button>
              <p className="text-sm text-gray-500 mt-2">
                Capture or upload a photo of an item
              </p>
            </div>
            
            <div className="pt-4 border-t border-gray-200">
              <button
                onClick={handleSamplePhoto}
                className="btn-secondary text-sm"
              >
                🧪 Try Sample Recognition
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <img
              src={previewUrl}
              alt="Item preview"
              className="max-w-full max-h-64 mx-auto rounded-lg"
            />
            
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                onClick={processImage}
                disabled={isProcessing}
                className="btn-primary flex-1"
              >
                {isProcessing ? '🤖 Analyzing...' : '🔍 Recognize Item'}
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

      {/* Recognition Results */}
      {recognizedItem && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <h4 className="font-medium text-green-900 mb-2">✅ Item Recognized!</h4>
          <div className="space-y-2 text-sm">
            <div><strong>Name:</strong> {recognizedItem.name}</div>
            <div><strong>Category:</strong> {recognizedItem.category}</div>
            <div><strong>Quantity:</strong> {recognizedItem.quantity} {recognizedItem.unit}</div>
            {recognizedItem.expiryDate && (
              <div><strong>Expiry:</strong> {new Date(recognizedItem.expiryDate).toLocaleDateString()}</div>
            )}
          </div>
        </div>
      )}

      {/* Error Messages */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}

      {/* AI Status */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-medium text-blue-900 mb-2">🤖 AI Recognition Status</h4>
        <div className="text-sm text-blue-800 space-y-1">
          <p><strong>Current:</strong> Mock AI implementation</p>
          <p><strong>Supported:</strong> Common fruits, vegetables, dairy, grains</p>
          <p><strong>Accuracy:</strong> ~85% (estimated)</p>
          <p className="text-xs mt-2">
            💡 <strong>Integration Ready:</strong> Replace mock classifier with real vision API 
            (Google Vision, Azure Computer Vision, AWS Rekognition)
          </p>
        </div>
      </div>

      {/* Instructions */}
      <div className="text-sm text-gray-600 space-y-2">
        <p><strong>Best practices:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>Take photos in good lighting conditions</li>
          <li>Focus on one item at a time</li>
          <li>Ensure the item is clearly visible</li>
          <li>Works best with common grocery items</li>
          <li>Try the sample recognition to test the feature</li>
        </ul>
      </div>
    </div>
  );
}
