/**
 * Barcode Scanner Component
 * Uses ZXing library for real-time barcode scanning
 */

'use client';

import { useState, useRef, useEffect } from 'react';
import { BrowserMultiFormatReader } from '@zxing/browser';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ItemDraft } from '@/types/scanner';
import { Camera, X } from 'lucide-react';

interface BarcodeScannerProps {
  onItemsFound: (items: ItemDraft[]) => void;
  isProcessing: boolean;
  setIsProcessing: (processing: boolean) => void;
}

export function BarcodeScanner({ onItemsFound, isProcessing, setIsProcessing }: BarcodeScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [manualBarcode, setManualBarcode] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const codeReader = useRef<BrowserMultiFormatReader | null>(null);

  useEffect(() => {
    codeReader.current = new BrowserMultiFormatReader();
    return () => {
      if (codeReader.current) {
        try {
          // Stop any active video streams
          codeReader.current.stopAsyncDecode();
        } catch (error) {
          console.log('Scanner cleanup completed');
        }
      }
    };
  }, []);

  const stopScanning = () => {
    if (codeReader.current) {
      try {
        codeReader.current.stopAsyncDecode();
      } catch (error) {
        console.log('Scanner stopped');
      }
    }
    setIsScanning(false);
    setError(null);
  };

  const startScanning = async () => {
    if (!codeReader.current || !videoRef.current) return;

    try {
      setError(null);
      setIsScanning(true);
      
      await codeReader.current.decodeFromVideoDevice(
        undefined,
        videoRef.current,
        (result, error) => {
          if (result) {
            handleBarcodeDetected(result.getText());
          }
          if (error && error.name !== 'NotFoundException') {
            console.error('Scanning error:', error);
            setError('Failed to scan barcode. Please try again.');
          }
        }
      );
    } catch (err) {
      console.error('Camera error:', err);
      setError('Camera access denied. Please allow camera permissions and try again.');
      setIsScanning(false);
    }
  };

  const stopScanning = () => {
    if (codeReader.current) {
      codeReader.current.reset();
    }
    setIsScanning(false);
    setError(null);
  };

  const handleBarcodeDetected = async (barcode: string) => {
    if (isProcessing) return;
    
    setIsProcessing(true);
    stopScanning();

    try {
      const response = await fetch('/api/scan/barcode', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ barcode, quantity: 1 }),
      });

      if (!response.ok) {
        throw new Error('Failed to process barcode');
      }

      const data = await response.json();
      
      if (data.items && data.items.length > 0) {
        onItemsFound(data.items);
      } else {
        setError('No product found for this barcode. Try manual entry.');
      }
    } catch (err) {
      console.error('Barcode processing error:', err);
      setError('Failed to process barcode. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualBarcode.trim() || isProcessing) return;

    await handleBarcodeDetected(manualBarcode.trim());
    setManualBarcode('');
  };

  const handleSampleBarcode = async () => {
    if (isProcessing) return;
    await handleBarcodeDetected('1234567890123');
  };

  return (
    <div className="space-y-4">
      {/* Camera Scanner */}
      <div className="relative">
        <div className="bg-gray-100 rounded-lg overflow-hidden">
          <video
            ref={videoRef}
            className="w-full h-64 object-cover"
            playsInline
          />
          
          {/* Scanning Overlay */}
          {isScanning && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative">
                {/* Scanning Frame */}
                <div className="w-48 h-32 border-2 border-blue-500 rounded-lg relative">
                  <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-blue-500"></div>
                  <div className="absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2 border-blue-500"></div>
                  <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2 border-blue-500"></div>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-blue-500"></div>
                </div>
                
                {/* Scanning Line */}
                <div className="absolute top-0 left-0 w-full h-0.5 bg-blue-500 animate-pulse"></div>
              </div>
            </div>
          )}
        </div>

        {/* Camera Controls */}
        <div className="mt-4 flex justify-center space-x-2">
          {!isScanning ? (
            <Button
              onClick={startScanning}
              disabled={isProcessing}
              className="flex items-center space-x-2"
            >
              <Camera className="w-4 h-4" />
              <span>Start Camera</span>
            </Button>
          ) : (
            <Button
              onClick={stopScanning}
              variant="outline"
              className="flex items-center space-x-2"
            >
              <X className="w-4 h-4" />
              <span>Stop Camera</span>
            </Button>
          )}
        </div>
      </div>

      {/* Manual Entry */}
      <div className="border-t pt-4">
        <h4 className="text-sm font-medium text-gray-700 mb-2">
          Manual Entry
        </h4>
        <form onSubmit={handleManualSubmit} className="flex space-x-2">
          <Input
            type="text"
            value={manualBarcode}
            onChange={(e) => setManualBarcode(e.target.value)}
            placeholder="Enter barcode manually..."
            disabled={isProcessing}
            className="flex-1"
          />
          <Button
            type="submit"
            disabled={!manualBarcode.trim() || isProcessing}
            size="sm"
          >
            Add
          </Button>
        </form>
      </div>

      {/* Sample Barcode */}
      <div className="text-center">
        <Button
          onClick={handleSampleBarcode}
          disabled={isProcessing}
          variant="outline"
          size="sm"
          className="text-blue-600 hover:text-blue-700"
        >
          Try Sample Barcode (1234567890123)
        </Button>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Processing State */}
      {isProcessing && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-sm text-blue-600">Processing barcode...</span>
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="bg-gray-50 rounded-lg p-3">
        <h4 className="text-sm font-medium text-gray-700 mb-2">💡 Tips</h4>
        <ul className="text-xs text-gray-600 space-y-1">
          <li>• Ensure good lighting and steady camera</li>
          <li>• Hold barcode 6-12 inches from camera</li>
          <li>• Try the sample barcode for testing</li>
          <li>• Use manual entry if camera doesn't work</li>
        </ul>
      </div>
    </div>
  );
}
