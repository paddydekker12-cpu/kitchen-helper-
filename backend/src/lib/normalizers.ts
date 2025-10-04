/**
 * Normalizers - Convert various scan outputs to standardized item format
 * Handles barcode lookups, OCR text parsing, and photo recognition results
 */

import { estimateExpiry, getAvailableCategories } from './expiryEstimator';

export interface ItemDraft {
  name: string;
  quantity: number;
  unit: string;
  category?: string;
  expiryDate?: string | null;
  barcode?: string;
  imageUrl?: string;
}

export interface ParsedLine {
  name: string;
  quantity: number;
  unit: string;
  price?: number;
  category?: string;
}

// Mock barcode database - replace with real UPC/EAN API
const MOCK_BARCODE_DB: Record<string, { name: string; category: string; defaultUnit: string }> = {
  // Common grocery items
  '123456789012': { name: 'Organic Valley Whole Milk', category: 'milk', defaultUnit: 'gallon' },
  '123456789013': { name: 'Chobani Greek Yogurt', category: 'yogurt', defaultUnit: 'cup' },
  '123456789014': { name: 'Tillamook Cheddar Cheese', category: 'cheese', defaultUnit: 'block' },
  '123456789015': { name: 'Driscoll Strawberries', category: 'fruits', defaultUnit: 'package' },
  '123456789016': { name: 'Earthbound Farm Organic Spinach', category: 'leafy_greens', defaultUnit: 'bag' },
  '123456789017': { name: 'Applegate Natural Turkey', category: 'meat', defaultUnit: 'package' },
  '123456789018': { name: 'Barilla Spaghetti', category: 'pasta', defaultUnit: 'box' },
  '123456789019': { name: 'Uncle Ben\'s Rice', category: 'rice', defaultUnit: 'bag' },
  '123456789020': { name: 'Campbell\'s Tomato Soup', category: 'canned_goods', defaultUnit: 'can' },
  '123456789021': { name: 'Lay\'s Potato Chips', category: 'snacks', defaultUnit: 'bag' },
  '123456789022': { name: 'Coca-Cola', category: 'beverages', defaultUnit: 'bottle' },
  '123456789023': { name: 'Wonder Bread', category: 'grains', defaultUnit: 'loaf' },
  '123456789024': { name: 'Eggland\'s Best Eggs', category: 'eggs', defaultUnit: 'dozen' },
  '123456789025': { name: 'Fresh Express Salad Mix', category: 'leafy_greens', defaultUnit: 'bag' },
};

// Common product keywords for OCR parsing
const PRODUCT_KEYWORDS = {
  // Quantities
  quantity: /(\d+(?:\.\d+)?)\s*(x|pack|pkg|ct|count|ea|each|dozen|dz|lb|pound|oz|ounce|g|gram|kg|kilo|ml|liter|l|gallon|gal|qt|quart|cup|tbsp|tsp)/i,
  
  // Common grocery terms
  organic: /organic/i,
  fresh: /fresh/i,
  natural: /natural/i,
  whole: /whole/i,
  low_fat: /low.?fat/i,
  fat_free: /fat.?free/i,
  gluten_free: /gluten.?free/i,
  
  // Brands (partial matches)
  brands: [
    'organic valley', 'horizon', 'chobani', 'tillamook', 'driscoll', 'earthbound',
    'applegate', 'barilla', 'uncle ben', 'campbell', 'lay', 'coca', 'wonder',
    'eggland', 'fresh express', 'kraft', 'heinz', 'kellogg', 'general mills'
  ]
};

/**
 * Normalize barcode scan result to ItemDraft
 * @param barcode - Scanned barcode string
 * @param quantity - Optional quantity override
 * @returns ItemDraft or null if barcode not found
 */
export function normalizeBarcode(barcode: string, quantity: number = 1): ItemDraft | null {
  const product = MOCK_BARCODE_DB[barcode];
  if (!product) {
    // Return a generic item for unknown barcodes
    return {
      name: `Unknown Product (${barcode})`,
      quantity,
      unit: 'item',
      category: 'unknown',
      barcode,
      expiryDate: null
    };
  }
  
  const expiryDate = estimateExpiry(product.name, product.category);
  
  return {
    name: product.name,
    quantity,
    unit: product.defaultUnit,
    category: product.category,
    expiryDate: expiryDate?.toISOString() || null,
    barcode
  };
}

/**
 * Parse OCR text from receipt into ItemDraft array
 * @param ocrText - Raw OCR text from receipt
 * @returns Array of ItemDraft objects
 */
export function normalizeReceiptOCR(ocrText: string): ItemDraft[] {
  const lines = ocrText.split('\n').filter(line => line.trim().length > 0);
  const items: ItemDraft[] = [];
  
  for (const line of lines) {
    const parsed = parseReceiptLine(line);
    if (parsed) {
      const expiryDate = estimateExpiry(parsed.name, parsed.category);
      
      items.push({
        name: parsed.name,
        quantity: parsed.quantity,
        unit: parsed.unit,
        category: parsed.category,
        expiryDate: expiryDate?.toISOString() || null
      });
    }
  }
  
  return items;
}

/**
 * Parse a single receipt line
 * @param line - Single line from receipt OCR
 * @returns ParsedLine or null if unable to parse
 */
function parseReceiptLine(line: string): ParsedLine | null {
  const cleanLine = line.trim().toLowerCase();
  
  // Skip header/footer lines
  if (cleanLine.includes('total') || cleanLine.includes('tax') || 
      cleanLine.includes('subtotal') || cleanLine.includes('change') ||
      cleanLine.includes('cash') || cleanLine.includes('card')) {
    return null;
  }
  
  // Extract quantity and unit
  const quantityMatch = cleanLine.match(PRODUCT_KEYWORDS.quantity);
  let quantity = 1;
  let unit = 'item';
  
  if (quantityMatch) {
    quantity = parseFloat(quantityMatch[1]);
    unit = quantityMatch[2].toLowerCase();
    
    // Normalize units
    if (['pack', 'pkg'].includes(unit)) unit = 'package';
    if (['ct', 'count', 'ea', 'each'].includes(unit)) unit = 'item';
    if (['dz', 'dozen'].includes(unit)) unit = 'dozen';
    if (['lb', 'pound'].includes(unit)) unit = 'pound';
    if (['oz', 'ounce'].includes(unit)) unit = 'ounce';
    if (['g', 'gram'].includes(unit)) unit = 'gram';
    if (['kg', 'kilo'].includes(unit)) unit = 'kilogram';
    if (['ml', 'liter', 'l'].includes(unit)) unit = 'liter';
    if (['gal', 'gallon'].includes(unit)) unit = 'gallon';
    if (['qt', 'quart'].includes(unit)) unit = 'quart';
  }
  
  // Extract product name (remove quantity, price, and common receipt artifacts)
  let name = cleanLine
    .replace(PRODUCT_KEYWORDS.quantity, '')
    .replace(/\$?\d+\.\d+/g, '') // Remove prices
    .replace(/\d{1,2}:\d{2}/g, '') // Remove times
    .replace(/\d{1,2}\/\d{1,2}\/\d{2,4}/g, '') // Remove dates
    .replace(/[^\w\s]/g, ' ') // Remove special characters
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim();
  
  // Skip if name is too short or contains receipt artifacts
  if (name.length < 2 || name.includes('receipt') || name.includes('store')) {
    return null;
  }
  
  // Detect category from product name
  const category = detectCategoryFromName(name);
  
  return {
    name: name.charAt(0).toUpperCase() + name.slice(1), // Capitalize first letter
    quantity,
    unit,
    category
  };
}

/**
 * Normalize photo recognition result to ItemDraft
 * @param imageData - Image data or filename hint
 * @param confidence - Recognition confidence score
 * @returns ItemDraft or null if unable to recognize
 */
export function normalizePhotoRecognition(imageData: string, confidence: number = 0.5): ItemDraft | null {
  // Mock photo recognition - replace with real vision API
  const mockResults = [
    { name: 'Fresh Apple', category: 'fruits', unit: 'piece' },
    { name: 'Banana', category: 'fruits', unit: 'bunch' },
    { name: 'Tomato', category: 'vegetables', unit: 'piece' },
    { name: 'Lettuce', category: 'leafy_greens', unit: 'head' },
    { name: 'Carrot', category: 'vegetables', unit: 'bunch' },
    { name: 'Broccoli', category: 'vegetables', unit: 'head' },
    { name: 'Milk Jug', category: 'milk', unit: 'gallon' },
    { name: 'Cheese Block', category: 'cheese', unit: 'block' },
    { name: 'Bread Loaf', category: 'grains', unit: 'loaf' },
    { name: 'Egg Carton', category: 'eggs', unit: 'dozen' },
  ];
  
  // Simple hash-based selection for demo
  const hash = imageData.split('').reduce((a, b) => {
    a = ((a << 5) - a) + b.charCodeAt(0);
    return a & a;
  }, 0);
  
  const index = Math.abs(hash) % mockResults.length;
  const result = mockResults[index];
  
  if (confidence < 0.3) {
    return null; // Too low confidence
  }
  
  const expiryDate = estimateExpiry(result.name, result.category);
  
  return {
    name: result.name,
    quantity: 1,
    unit: result.unit,
    category: result.category,
    expiryDate: expiryDate?.toISOString() || null,
    imageUrl: imageData // Store original image data as URL
  };
}

/**
 * Detect category from product name
 * @param name - Product name
 * @returns Category string or undefined
 */
function detectCategoryFromName(name: string): string | undefined {
  const normalizedName = name.toLowerCase();
  
  // Check for brand names first
  for (const brand of PRODUCT_KEYWORDS.brands) {
    if (normalizedName.includes(brand)) {
      // Return category based on brand
      if (['organic valley', 'horizon'].includes(brand)) return 'dairy';
      if (['chobani', 'tillamook'].includes(brand)) return 'dairy';
      if (['driscoll'].includes(brand)) return 'fruits';
      if (['earthbound'].includes(brand)) return 'vegetables';
      if (['applegate'].includes(brand)) return 'meat';
      if (['barilla'].includes(brand)) return 'pasta';
      if (['uncle ben'].includes(brand)) return 'rice';
      if (['campbell'].includes(brand)) return 'canned_goods';
      if (['lay'].includes(brand)) return 'snacks';
      if (['coca'].includes(brand)) return 'beverages';
      if (['wonder'].includes(brand)) return 'grains';
      if (['eggland'].includes(brand)) return 'eggs';
      if (['fresh express'].includes(brand)) return 'leafy_greens';
    }
  }
  
  // Check for product keywords
  const productKeywords: Record<string, string[]> = {
    'fruits': ['apple', 'banana', 'orange', 'strawberry', 'blueberry', 'grape', 'peach', 'pear', 'mango', 'pineapple'],
    'vegetables': ['tomato', 'carrot', 'onion', 'potato', 'broccoli', 'cauliflower', 'bell pepper', 'cucumber'],
    'leafy_greens': ['lettuce', 'spinach', 'kale', 'arugula', 'romaine'],
    'dairy': ['milk', 'cheese', 'yogurt', 'butter', 'cream', 'sour cream'],
    'meat': ['chicken', 'beef', 'pork', 'turkey', 'ham', 'bacon'],
    'fish': ['salmon', 'tuna', 'cod', 'tilapia', 'shrimp'],
    'eggs': ['egg', 'eggs'],
    'grains': ['bread', 'cereal', 'oatmeal', 'wheat', 'flour'],
    'pasta': ['pasta', 'spaghetti', 'penne', 'macaroni', 'linguine'],
    'rice': ['rice', 'basmati', 'jasmine', 'brown rice'],
    'canned_goods': ['soup', 'beans', 'corn', 'peas', 'tuna'],
    'condiments': ['sauce', 'ketchup', 'mustard', 'mayo', 'oil', 'vinegar'],
    'snacks': ['chips', 'crackers', 'nuts', 'popcorn', 'pretzels'],
    'beverages': ['juice', 'soda', 'water', 'tea', 'coffee'],
    'frozen': ['frozen', 'ice cream', 'pizza'],
  };
  
  for (const [category, keywords] of Object.entries(productKeywords)) {
    for (const keyword of keywords) {
      if (normalizedName.includes(keyword)) {
        return category;
      }
    }
  }
  
  return undefined;
}

/**
 * Validate and clean ItemDraft data
 * @param item - ItemDraft to validate
 * @returns Cleaned ItemDraft
 */
export function validateItemDraft(item: ItemDraft): ItemDraft {
  return {
    name: item.name.trim(),
    quantity: Math.max(0.1, item.quantity || 1),
    unit: item.unit || 'item',
    category: item.category || 'unknown',
    expiryDate: item.expiryDate,
    barcode: item.barcode,
    imageUrl: item.imageUrl
  };
}

/**
 * Merge duplicate items in a list
 * @param items - Array of ItemDraft objects
 * @returns Merged array with duplicates combined
 */
export function mergeDuplicateItems(items: ItemDraft[]): ItemDraft[] {
  const merged = new Map<string, ItemDraft>();
  
  for (const item of items) {
    const key = `${item.name.toLowerCase()}-${item.unit}`;
    
    if (merged.has(key)) {
      const existing = merged.get(key)!;
      existing.quantity += item.quantity;
      // Keep the earlier expiry date if both have one
      if (item.expiryDate && (!existing.expiryDate || new Date(item.expiryDate) < new Date(existing.expiryDate))) {
        existing.expiryDate = item.expiryDate;
      }
    } else {
      merged.set(key, { ...item });
    }
  }
  
  return Array.from(merged.values());
}
