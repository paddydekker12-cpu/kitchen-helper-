// Data types and sample data for EcoFridge UI

export interface PantryItem {
  id: string;
  name: string;
  category: string;
  expiryDate: Date;
  quantity: number;
  unit: string;
  imageUrl?: string;
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  prepTime: number; // minutes
  cookTime: number; // minutes
  servings: number;
  ingredients: RecipeIngredient[];
  steps: string[];
  pantryItemsUsed: string[]; // IDs of pantry items used
}

export interface RecipeIngredient {
  name: string;
  amount: string;
  unit: string;
  inPantry: boolean; // whether this ingredient is available in pantry
}

export interface ShoppingListItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  purchased: boolean;
  category: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  itemCount: number;
}

// Sample data
export const samplePantryItems: PantryItem[] = [
  {
    id: '1',
    name: 'Organic Milk',
    category: 'Dairy',
    expiryDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), // 1 day from now
    quantity: 1,
    unit: 'carton',
    imageUrl: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=200&h=200&fit=crop'
  },
  {
    id: '2',
    name: 'Bananas',
    category: 'Fruits',
    expiryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
    quantity: 6,
    unit: 'pieces',
    imageUrl: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=200&h=200&fit=crop'
  },
  {
    id: '3',
    name: 'Greek Yogurt',
    category: 'Dairy',
    expiryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
    quantity: 2,
    unit: 'containers',
    imageUrl: 'https://images.unsplash.com/photo-1571212515410-1e2b6a4b5b5b?w=200&h=200&fit=crop'
  },
  {
    id: '4',
    name: 'Chicken Breast',
    category: 'Meat',
    expiryDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // expired yesterday
    quantity: 1,
    unit: 'lb',
    imageUrl: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=200&h=200&fit=crop'
  },
  {
    id: '5',
    name: 'Spinach',
    category: 'Vegetables',
    expiryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
    quantity: 1,
    unit: 'bag',
    imageUrl: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=200&h=200&fit=crop'
  },
  {
    id: '6',
    name: 'Bread',
    category: 'Bakery',
    expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    quantity: 1,
    unit: 'loaf',
    imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200&h=200&fit=crop'
  }
];

export const sampleRecipes: Recipe[] = [
  {
    id: '1',
    title: 'Banana Smoothie Bowl',
    description: 'Creamy smoothie bowl with fresh bananas and Greek yogurt',
    imageUrl: 'https://images.unsplash.com/photo-1511690743698-d9d85f2fbf38?w=400&h=400&fit=crop',
    prepTime: 10,
    cookTime: 0,
    servings: 2,
    ingredients: [
      { name: 'Bananas', amount: '2', unit: 'pieces', inPantry: true },
      { name: 'Greek Yogurt', amount: '1', unit: 'cup', inPantry: true },
      { name: 'Honey', amount: '2', unit: 'tbsp', inPantry: false },
      { name: 'Granola', amount: '1/2', unit: 'cup', inPantry: false }
    ],
    steps: [
      'Blend bananas and Greek yogurt until smooth',
      'Pour into bowls',
      'Top with honey and granola',
      'Serve immediately'
    ],
    pantryItemsUsed: ['2', '3'] // Bananas and Greek Yogurt
  },
  {
    id: '2',
    title: 'Spinach Salad',
    description: 'Fresh spinach salad with seasonal vegetables',
    imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=400&fit=crop',
    prepTime: 15,
    cookTime: 0,
    servings: 4,
    ingredients: [
      { name: 'Spinach', amount: '4', unit: 'cups', inPantry: true },
      { name: 'Cherry Tomatoes', amount: '1', unit: 'cup', inPantry: false },
      { name: 'Cucumber', amount: '1', unit: 'piece', inPantry: false },
      { name: 'Olive Oil', amount: '3', unit: 'tbsp', inPantry: false }
    ],
    steps: [
      'Wash and dry spinach leaves',
      'Chop tomatoes and cucumber',
      'Combine all ingredients in a large bowl',
      'Drizzle with olive oil and season to taste'
    ],
    pantryItemsUsed: ['5'] // Spinach
  },
  {
    id: '3',
    title: 'Grilled Chicken Sandwich',
    description: 'Simple grilled chicken on fresh bread',
    imageUrl: 'https://images.unsplash.com/photo-1529042410759-befb1204b468?w=400&h=400&fit=crop',
    prepTime: 20,
    cookTime: 15,
    servings: 2,
    ingredients: [
      { name: 'Chicken Breast', amount: '1', unit: 'lb', inPantry: true },
      { name: 'Bread', amount: '4', unit: 'slices', inPantry: true },
      { name: 'Lettuce', amount: '2', unit: 'leaves', inPantry: false },
      { name: 'Mayo', amount: '2', unit: 'tbsp', inPantry: false }
    ],
    steps: [
      'Season chicken breast with salt and pepper',
      'Grill chicken for 6-7 minutes per side',
      'Let rest for 5 minutes, then slice',
      'Assemble sandwich with bread, lettuce, and mayo'
    ],
    pantryItemsUsed: ['4', '6'] // Chicken Breast and Bread
  }
];

export const sampleShoppingList: ShoppingListItem[] = [
  {
    id: '1',
    name: 'Honey',
    quantity: 1,
    unit: 'jar',
    purchased: false,
    category: 'Pantry'
  },
  {
    id: '2',
    name: 'Granola',
    quantity: 1,
    unit: 'bag',
    purchased: false,
    category: 'Pantry'
  },
  {
    id: '3',
    name: 'Cherry Tomatoes',
    quantity: 1,
    unit: 'pint',
    purchased: true,
    category: 'Produce'
  },
  {
    id: '4',
    name: 'Cucumber',
    quantity: 2,
    unit: 'pieces',
    purchased: false,
    category: 'Produce'
  },
  {
    id: '5',
    name: 'Olive Oil',
    quantity: 1,
    unit: 'bottle',
    purchased: false,
    category: 'Pantry'
  }
];

export const categories: Category[] = [
  { id: 'dairy', name: 'Dairy', icon: '🥛', itemCount: 2 },
  { id: 'fruits', name: 'Fruits', icon: '🍎', itemCount: 1 },
  { id: 'vegetables', name: 'Vegetables', icon: '🥬', itemCount: 1 },
  { id: 'meat', name: 'Meat', icon: '🥩', itemCount: 1 },
  { id: 'bakery', name: 'Bakery', icon: '🍞', itemCount: 1 },
  { id: 'pantry', name: 'Pantry', icon: '🥫', itemCount: 0 }
];

// Utility functions
export function getDaysUntilExpiry(expiryDate: Date): number {
  const now = new Date();
  const diffTime = expiryDate.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function getExpiryStatus(daysUntilExpiry: number): 'expired' | 'urgent' | 'warning' | 'good' {
  if (daysUntilExpiry < 0) return 'expired';
  if (daysUntilExpiry <= 1) return 'urgent';
  if (daysUntilExpiry <= 3) return 'warning';
  return 'good';
}

export function getExpiryColor(status: 'expired' | 'urgent' | 'warning' | 'good'): string {
  switch (status) {
    case 'expired': return 'text-red-500';
    case 'urgent': return 'text-red-400';
    case 'warning': return 'text-yellow-400';
    case 'good': return 'text-green-400';
  }
}

export function getExpiringItems(pantryItems: PantryItem[]): PantryItem[] {
  return pantryItems.filter(item => {
    const daysUntilExpiry = getDaysUntilExpiry(item.expiryDate);
    return daysUntilExpiry <= 3;
  }).sort((a, b) => getDaysUntilExpiry(a.expiryDate) - getDaysUntilExpiry(b.expiryDate));
}

export function getSuggestedRecipes(recipes: Recipe[], pantryItems: PantryItem[]): Recipe[] {
  return recipes
    .map(recipe => ({
      ...recipe,
      pantryMatchCount: recipe.pantryItemsUsed.filter(id => 
        pantryItems.some(item => item.id === id)
      ).length
    }))
    .filter(recipe => recipe.pantryMatchCount > 0)
    .sort((a, b) => b.pantryMatchCount - a.pantryMatchCount);
}
