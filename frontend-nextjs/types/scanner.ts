/**
 * TypeScript types for the Dynamic Pantry Scanner
 */

export interface ItemDraft {
  name: string;
  quantity: number;
  unit: string;
  category?: string;
  expiryDate?: string | null;
  barcode?: string;
  imageUrl?: string;
}

export interface ScanResult {
  items: ItemDraft[];
  message: string;
  confidence?: number;
  totalLines?: number;
}

export interface ProgressData {
  progress: number;
  baselineItems: number;
  currentItems: number;
}

export interface BulkUpsertResult {
  updated: any[];
  errors: any[];
  progress: number;
  message: string;
  totalProcessed: number;
}

export interface ScanEvent {
  id: string;
  type: 'BARCODE' | 'RECEIPT' | 'PHOTO';
  createdAt: string;
  parsedItems: ItemDraft[];
  itemCount: number;
}

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastProps {
  type: ToastType;
  message: string;
  onClose: () => void;
}

export type ProgressRingSize = 'sm' | 'md' | 'lg';

export interface ProgressRingProps {
  progress: number;
  size?: ProgressRingSize;
  showPercentage?: boolean;
}

export interface ScannerTabProps {
  onItemsScanned: (items: ItemDraft[]) => void;
}

export interface ParsedListProps {
  items: ItemDraft[];
  onItemUpdate: (index: number, item: ItemDraft) => void;
  onItemRemove: (index: number) => void;
  onConfirmImport: () => void;
  isImporting: boolean;
}
