import { create } from 'zustand';
import { ItemDraft } from '@/types/scanner';

interface ScannerState {
  // Staged items for import
  stagedItems: ItemDraft[];
  
  // UI state
  isScanning: boolean;
  activeTab: 'barcode' | 'receipt' | 'photo';
  showToast: boolean;
  toastMessage: string;
  toastType: 'success' | 'error' | 'warning' | 'info';
  
  // Actions
  addStagedItem: (item: ItemDraft) => void;
  updateStagedItem: (index: number, item: Partial<ItemDraft>) => void;
  removeStagedItem: (index: number) => void;
  clearStagedItems: () => void;
  setScanning: (scanning: boolean) => void;
  setActiveTab: (tab: 'barcode' | 'receipt' | 'photo') => void;
  showToastMessage: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
  hideToast: () => void;
}

export const useScannerStore = create<ScannerState>((set, get) => ({
  stagedItems: [],
  isScanning: false,
  activeTab: 'barcode',
  showToast: false,
  toastMessage: '',
  toastType: 'info',

  addStagedItem: (item) => {
    set((state) => ({
      stagedItems: [...state.stagedItems, item],
    }));
  },

  updateStagedItem: (index, item) => {
    set((state) => ({
      stagedItems: state.stagedItems.map((existing, i) =>
        i === index ? { ...existing, ...item } : existing
      ),
    }));
  },

  removeStagedItem: (index) => {
    set((state) => ({
      stagedItems: state.stagedItems.filter((_, i) => i !== index),
    }));
  },

  clearStagedItems: () => {
    set({ stagedItems: [] });
  },

  setScanning: (scanning) => {
    set({ isScanning: scanning });
  },

  setActiveTab: (tab) => {
    set({ activeTab: tab });
  },

  showToastMessage: (message, type) => {
    set({
      showToast: true,
      toastMessage: message,
      toastType: type,
    });
    
    // Auto-hide after 3 seconds
    setTimeout(() => {
      get().hideToast();
    }, 3000);
  },

  hideToast: () => {
    set({ showToast: false });
  },
}));
