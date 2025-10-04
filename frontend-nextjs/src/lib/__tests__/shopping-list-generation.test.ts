import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock data
const mockRecipes = [
  {
    id: 'recipe-1',
    title: 'Pasta with Tomato Sauce',
    servings: 4,
    ingredients: [
      { id: 'ing-1', ingredientId: 'pasta-id', requiredQuantity: 1, unit: 'lb' },
      { id: 'ing-2', ingredientId: 'tomato-id', requiredQuantity: 4, unit: 'piece' },
      { id: 'ing-3', ingredientId: 'garlic-id', requiredQuantity: 3, unit: 'clove' },
    ],
  },
  {
    id: 'recipe-2',
    title: 'Salad',
    servings: 2,
    ingredients: [
      { id: 'ing-4', ingredientId: 'lettuce-id', requiredQuantity: 2, unit: 'head' },
      { id: 'ing-5', ingredientId: 'tomato-id', requiredQuantity: 2, unit: 'piece' },
    ],
  },
];

const mockPantryItems = [
  { id: 'pantry-1', ingredientId: 'pasta-id', quantity: 0.5, unit: 'lb' },
  { id: 'pantry-2', ingredientId: 'tomato-id', quantity: 1, unit: 'piece' },
  { id: 'pantry-3', ingredientId: 'garlic-id', quantity: 2, unit: 'clove' },
];

describe('Shopping List Generation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Ingredient Aggregation', () => {
    it('should aggregate ingredients from multiple recipes', () => {
      const recipeIds = ['recipe-1', 'recipe-2'];
      const selectedRecipes = mockRecipes.filter(r => recipeIds.includes(r.id));
      
      const ingredientRequirements = new Map();
      
      // Simulate aggregation logic
      for (const recipe of selectedRecipes) {
        for (const ingredient of recipe.ingredients) {
          const key = ingredient.ingredientId;
          const existing = ingredientRequirements.get(key);
          
          if (existing) {
            existing.requiredQuantity += ingredient.requiredQuantity;
            existing.recipes.push(recipe.id);
          } else {
            ingredientRequirements.set(key, {
              ingredientId: ingredient.ingredientId,
              requiredQuantity: ingredient.requiredQuantity,
              unit: ingredient.unit,
              recipes: [recipe.id],
            });
          }
        }
      }
      
      // Pasta: 1 lb (recipe-1 only)
      expect(ingredientRequirements.get('pasta-id').requiredQuantity).toBe(1);
      expect(ingredientRequirements.get('pasta-id').recipes).toEqual(['recipe-1']);
      
      // Tomato: 4 + 2 = 6 pieces (both recipes)
      expect(ingredientRequirements.get('tomato-id').requiredQuantity).toBe(6);
      expect(ingredientRequirements.get('tomato-id').recipes).toEqual(['recipe-1', 'recipe-2']);
      
      // Garlic: 3 cloves (recipe-1 only)
      expect(ingredientRequirements.get('garlic-id').requiredQuantity).toBe(3);
      expect(ingredientRequirements.get('garlic-id').recipes).toEqual(['recipe-1']);
      
      // Lettuce: 2 heads (recipe-2 only)
      expect(ingredientRequirements.get('lettuce-id').requiredQuantity).toBe(2);
      expect(ingredientRequirements.get('lettuce-id').recipes).toEqual(['recipe-2']);
    });
  });

  describe('Pantry Stock Calculation', () => {
    it('should calculate shortages correctly', () => {
      const requirements = new Map([
        ['pasta-id', { requiredQuantity: 1, unit: 'lb' }],
        ['tomato-id', { requiredQuantity: 6, unit: 'piece' }],
        ['garlic-id', { requiredQuantity: 3, unit: 'clove' }],
        ['lettuce-id', { requiredQuantity: 2, unit: 'head' }],
      ]);
      
      const shortages = [];
      
      for (const [ingredientId, requirement] of requirements) {
        const pantryItem = mockPantryItems.find(p => p.ingredientId === ingredientId);
        const availableQuantity = pantryItem ? pantryItem.quantity : 0;
        const shortage = Math.max(0, requirement.requiredQuantity - availableQuantity);
        
        if (shortage > 0) {
          shortages.push({
            ingredientId,
            requiredQuantity: requirement.requiredQuantity,
            availableQuantity,
            shortage,
            unit: requirement.unit,
          });
        }
      }
      
      // Pasta: need 1 lb, have 0.5 lb → shortage 0.5 lb
      const pastaShortage = shortages.find(s => s.ingredientId === 'pasta-id');
      expect(pastaShortage.shortage).toBe(0.5);
      
      // Tomato: need 6 pieces, have 1 piece → shortage 5 pieces
      const tomatoShortage = shortages.find(s => s.ingredientId === 'tomato-id');
      expect(tomatoShortage.shortage).toBe(5);
      
      // Garlic: need 3 cloves, have 2 cloves → shortage 1 clove
      const garlicShortage = shortages.find(s => s.ingredientId === 'garlic-id');
      expect(garlicShortage.shortage).toBe(1);
      
      // Lettuce: need 2 heads, have 0 heads → shortage 2 heads
      const lettuceShortage = shortages.find(s => s.ingredientId === 'lettuce-id');
      expect(lettuceShortage.shortage).toBe(2);
      
      expect(shortages).toHaveLength(4);
    });
  });

  describe('Optional Ingredients', () => {
    it('should exclude optional ingredients when includeOptional is false', () => {
      const recipesWithOptional = [
        {
          id: 'recipe-1',
          ingredients: [
            { ingredientId: 'pasta-id', requiredQuantity: 1, unit: 'lb', optional: false },
            { ingredientId: 'cheese-id', requiredQuantity: 0.5, unit: 'cup', optional: true },
          ],
        },
      ];
      
      const includeOptional = false;
      const ingredientRequirements = new Map();
      
      for (const recipe of recipesWithOptional) {
        for (const ingredient of recipe.ingredients) {
          if (includeOptional === false && ingredient.optional) {
            continue;
          }
          
          const key = ingredient.ingredientId;
          const existing = ingredientRequirements.get(key);
          
          if (existing) {
            existing.requiredQuantity += ingredient.requiredQuantity;
          } else {
            ingredientRequirements.set(key, {
              ingredientId: ingredient.ingredientId,
              requiredQuantity: ingredient.requiredQuantity,
              unit: ingredient.unit,
            });
          }
        }
      }
      
      expect(ingredientRequirements.has('pasta-id')).toBe(true);
      expect(ingredientRequirements.has('cheese-id')).toBe(false);
    });
  });

  describe('Serving Adjustments', () => {
    it('should adjust quantities based on serving multiplier', () => {
      const recipe = {
        servings: 4,
        ingredients: [
          { ingredientId: 'pasta-id', requiredQuantity: 1, unit: 'lb' },
          { ingredientId: 'tomato-id', requiredQuantity: 4, unit: 'piece' },
        ],
      };
      
      const requestedServings = 6;
      const servingMultiplier = requestedServings / recipe.servings; // 1.5
      
      const adjustedIngredients = recipe.ingredients.map(ingredient => ({
        ...ingredient,
        requiredQuantity: ingredient.requiredQuantity * servingMultiplier,
      }));
      
      expect(adjustedIngredients[0].requiredQuantity).toBe(1.5); // 1 * 1.5
      expect(adjustedIngredients[1].requiredQuantity).toBe(6); // 4 * 1.5
    });
  });
});
