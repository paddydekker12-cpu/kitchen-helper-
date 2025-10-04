/**
 * Expiry Estimator - Maps items to estimated shelf life
 * Provides intelligent expiry date estimation based on item type and brand
 */

export interface ExpiryEstimate {
  shelfLifeDays: number;
  category: string;
  confidence: 'high' | 'medium' | 'low';
}

// Core category mappings with default shelf life
const CATEGORY_SHELF_LIFE: Record<string, number> = {
  // Produce - shortest shelf life
  'fruits': 7,
  'vegetables': 10,
  'fresh_herbs': 5,
  'leafy_greens': 7,
  
  // Dairy & Refrigerated
  'dairy': 14,
  'milk': 7,
  'yogurt': 14,
  'cheese': 21,
  'eggs': 28,
  'meat': 5,
  'fish': 3,
  'deli': 7,
  
  // Pantry staples - longer shelf life
  'grains': 365,
  'pasta': 730,
  'rice': 730,
  'beans': 730,
  'canned_goods': 1095,
  'condiments': 365,
  'spices': 1095,
  'baking': 365,
  'snacks': 180,
  'beverages': 180,
  
  // Frozen
  'frozen': 180,
  
  // Household
  'household': 1095,
  'personal_care': 730,
};

// Brand-specific overrides for more accurate estimates
const BRAND_OVERRIDES: Record<string, ExpiryEstimate> = {
  // Dairy brands
  'organic valley': { shelfLifeDays: 10, category: 'dairy', confidence: 'high' },
  'horizon': { shelfLifeDays: 10, category: 'dairy', confidence: 'high' },
  'stonyfield': { shelfLifeDays: 21, category: 'yogurt', confidence: 'high' },
  
  // Produce brands
  'driscoll': { shelfLifeDays: 7, category: 'fruits', confidence: 'high' },
  'earthbound farm': { shelfLifeDays: 10, category: 'vegetables', confidence: 'high' },
  
  // Meat brands
  'applegate': { shelfLifeDays: 7, category: 'meat', confidence: 'high' },
  'boars head': { shelfLifeDays: 10, category: 'deli', confidence: 'high' },
};

// Product name keywords for better categorization
const PRODUCT_KEYWORDS: Record<string, string> = {
  // Fruits
  'apple': 'fruits',
  'banana': 'fruits',
  'orange': 'fruits',
  'strawberry': 'fruits',
  'blueberry': 'fruits',
  'grape': 'fruits',
  'peach': 'fruits',
  'pear': 'fruits',
  'mango': 'fruits',
  'pineapple': 'fruits',
  
  // Vegetables
  'tomato': 'vegetables',
  'lettuce': 'leafy_greens',
  'spinach': 'leafy_greens',
  'kale': 'leafy_greens',
  'carrot': 'vegetables',
  'onion': 'vegetables',
  'potato': 'vegetables',
  'broccoli': 'vegetables',
  'cauliflower': 'vegetables',
  'bell pepper': 'vegetables',
  'cucumber': 'vegetables',
  
  // Dairy
  'milk': 'milk',
  'cheese': 'cheese',
  'yogurt': 'yogurt',
  'butter': 'dairy',
  'cream': 'dairy',
  'sour cream': 'dairy',
  
  // Meat & Protein
  'chicken': 'meat',
  'beef': 'meat',
  'pork': 'meat',
  'salmon': 'fish',
  'tuna': 'fish',
  'eggs': 'eggs',
  
  // Grains & Pantry
  'bread': 'grains',
  'pasta': 'pasta',
  'rice': 'rice',
  'flour': 'baking',
  'sugar': 'baking',
  'oil': 'condiments',
  'sauce': 'condiments',
  'cereal': 'grains',
  'oatmeal': 'grains',
  
  // Snacks & Beverages
  'chips': 'snacks',
  'crackers': 'snacks',
  'nuts': 'snacks',
  'juice': 'beverages',
  'soda': 'beverages',
  'water': 'beverages',
};

/**
 * Estimate expiry date for an item based on name and category
 * @param itemName - Name of the item
 * @param category - Optional category override
 * @returns Estimated expiry date or null if unable to estimate
 */
export function estimateExpiry(itemName: string, category?: string): Date | null {
  const estimate = estimateShelfLife(itemName, category);
  if (!estimate) return null;
  
  const expiryDate = new Date();
  expiryDate.setDate(expiryDate.getDate() + estimate.shelfLifeDays);
  return expiryDate;
}

/**
 * Estimate shelf life in days for an item
 * @param itemName - Name of the item
 * @param category - Optional category override
 * @returns ExpiryEstimate or null if unable to estimate
 */
export function estimateShelfLife(itemName: string, category?: string): ExpiryEstimate | null {
  if (!itemName) return null;
  
  const normalizedName = itemName.toLowerCase().trim();
  
  // Check brand overrides first (highest confidence)
  for (const [brand, estimate] of Object.entries(BRAND_OVERRIDES)) {
    if (normalizedName.includes(brand)) {
      return estimate;
    }
  }
  
  // Use provided category or detect from product keywords
  let detectedCategory = category;
  if (!detectedCategory) {
    for (const [keyword, cat] of Object.entries(PRODUCT_KEYWORDS)) {
      if (normalizedName.includes(keyword)) {
        detectedCategory = cat;
        break;
      }
    }
  }
  
  // Fallback to general category detection
  if (!detectedCategory) {
    if (normalizedName.includes('fresh') || normalizedName.includes('organic')) {
      detectedCategory = 'vegetables';
    } else if (normalizedName.includes('frozen')) {
      detectedCategory = 'frozen';
    } else if (normalizedName.includes('canned') || normalizedName.includes('jar')) {
      detectedCategory = 'canned_goods';
    }
  }
  
  // Get shelf life from category mapping
  if (detectedCategory && CATEGORY_SHELF_LIFE[detectedCategory]) {
    return {
      shelfLifeDays: CATEGORY_SHELF_LIFE[detectedCategory],
      category: detectedCategory,
      confidence: 'medium'
    };
  }
  
  // Default fallback
  return {
    shelfLifeDays: 30,
    category: 'unknown',
    confidence: 'low'
  };
}

/**
 * Get all available categories
 */
export function getAvailableCategories(): string[] {
  return Object.keys(CATEGORY_SHELF_LIFE);
}

/**
 * Get category display name
 */
export function getCategoryDisplayName(category: string): string {
  const displayNames: Record<string, string> = {
    'fruits': 'Fruits',
    'vegetables': 'Vegetables',
    'fresh_herbs': 'Fresh Herbs',
    'leafy_greens': 'Leafy Greens',
    'dairy': 'Dairy',
    'milk': 'Milk',
    'yogurt': 'Yogurt',
    'cheese': 'Cheese',
    'eggs': 'Eggs',
    'meat': 'Meat',
    'fish': 'Fish',
    'deli': 'Deli',
    'grains': 'Grains',
    'pasta': 'Pasta',
    'rice': 'Rice',
    'beans': 'Beans',
    'canned_goods': 'Canned Goods',
    'condiments': 'Condiments',
    'spices': 'Spices',
    'baking': 'Baking',
    'snacks': 'Snacks',
    'beverages': 'Beverages',
    'frozen': 'Frozen',
    'household': 'Household',
    'personal_care': 'Personal Care',
    'unknown': 'Unknown'
  };
  
  return displayNames[category] || category;
}
