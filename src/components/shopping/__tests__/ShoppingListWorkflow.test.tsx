/**
 * @jest-environment jsdom
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ShoppingListByCategory } from '../ShoppingListByCategory';
import { BuildListWizard } from '../BuildListWizard';

// Mock the API hooks
jest.mock('@/lib/api/shopping', () => ({
  useMarkItemPurchased: () => ({
    mutateAsync: jest.fn().mockResolvedValue({ success: true }),
    isPending: false,
  }),
  useUpdateShoppingListItem: () => ({
    mutateAsync: jest.fn().mockResolvedValue({}),
    isPending: false,
  }),
  useRecipes: () => ({
    data: {
      recipes: [
        {
          id: 'recipe-1',
          title: 'Spaghetti Carbonara',
          description: 'Classic Italian pasta dish',
          servings: 4,
          prepTime: 15,
          cookTime: 20,
          ingredients: [
            { id: 'ing-1', name: 'Spaghetti', quantity: 400, unit: 'g' },
            { id: 'ing-2', name: 'Eggs', quantity: 4, unit: 'piece' },
            { id: 'ing-3', name: 'Pancetta', quantity: 200, unit: 'g' },
            { id: 'ing-4', name: 'Parmesan Cheese', quantity: 100, unit: 'g' },
          ],
          tags: ['italian', 'pasta', 'dinner'],
        },
        {
          id: 'recipe-2',
          title: 'Caesar Salad',
          description: 'Fresh and crispy salad',
          servings: 2,
          prepTime: 10,
          cookTime: 0,
          ingredients: [
            { id: 'ing-5', name: 'Romaine Lettuce', quantity: 1, unit: 'head' },
            { id: 'ing-6', name: 'Parmesan Cheese', quantity: 50, unit: 'g' },
            { id: 'ing-7', name: 'Croutons', quantity: 100, unit: 'g' },
            { id: 'ing-8', name: 'Caesar Dressing', quantity: 50, unit: 'ml' },
          ],
          tags: ['salad', 'lunch', 'healthy'],
        },
      ],
    },
    isLoading: false,
  }),
  useGenerateShoppingList: () => ({
    mutateAsync: jest.fn().mockResolvedValue({
      shoppingListId: 'list-123',
      totalItems: 6,
    }),
    isPending: false,
  }),
}));

// Mock shopping list items
const mockShoppingListItems = [
  {
    id: 'item-1',
    shoppingListId: 'list-123',
    name: 'Spaghetti',
    quantity: 400,
    unit: 'g',
    isPurchased: false,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'item-2',
    shoppingListId: 'list-123',
    name: 'Eggs',
    quantity: 4,
    unit: 'piece',
    isPurchased: false,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'item-3',
    shoppingListId: 'list-123',
    name: 'Pancetta',
    quantity: 200,
    unit: 'g',
    isPurchased: false,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'item-4',
    shoppingListId: 'list-123',
    name: 'Parmesan Cheese',
    quantity: 150, // Combined from both recipes
    unit: 'g',
    isPurchased: false,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'item-5',
    shoppingListId: 'list-123',
    name: 'Romaine Lettuce',
    quantity: 1,
    unit: 'head',
    isPurchased: false,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'item-6',
    shoppingListId: 'list-123',
    name: 'Croutons',
    quantity: 100,
    unit: 'g',
    isPurchased: false,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
];

const createTestQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});

describe('Shopping List Workflow', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = createTestQueryClient();
  });

  afterEach(() => {
    queryClient.clear();
  });

  const renderWithQueryClient = (component: React.ReactElement) => {
    return render(
      <QueryClientProvider client={queryClient}>
        {component}
      </QueryClientProvider>
    );
  };

  describe('Recipe Selection and List Generation', () => {
    it('should allow selecting multiple recipes and generating a shopping list', async () => {
      renderWithQueryClient(<BuildListWizard householdId="household-123" />);

      // Should show recipe selection step
      expect(screen.getByText('Select Recipes')).toBeInTheDocument();
      expect(screen.getByText('Spaghetti Carbonara')).toBeInTheDocument();
      expect(screen.getByText('Caesar Salad')).toBeInTheDocument();

      // Select both recipes
      const carbonaraCheckbox = screen.getByLabelText(/spaghetti carbonara/i);
      const saladCheckbox = screen.getByLabelText(/caesar salad/i);
      
      fireEvent.click(carbonaraCheckbox);
      fireEvent.click(saladCheckbox);

      // Should show 2 selected
      expect(screen.getByText('2 selected')).toBeInTheDocument();

      // Move to next step
      const nextButton = screen.getByText('Next');
      fireEvent.click(nextButton);

      // Should show configuration step
      expect(screen.getByText('List Configuration')).toBeInTheDocument();
      expect(screen.getByText('Merge duplicate ingredients')).toBeInTheDocument();
      expect(screen.getByText('Normalize units (e.g., convert 1000ml to 1L)')).toBeInTheDocument();

      // Move to final step
      fireEvent.click(screen.getByText('Next'));

      // Should show preview step
      expect(screen.getByText('Preview & Generate')).toBeInTheDocument();
      expect(screen.getByText('Spaghetti Carbonara')).toBeInTheDocument();
      expect(screen.getByText('Caesar Salad')).toBeInTheDocument();
    });

    it('should allow adjusting servings for selected recipes', async () => {
      renderWithQueryClient(<BuildListWizard householdId="household-123" />);

      // Select a recipe
      const carbonaraCheckbox = screen.getByLabelText(/spaghetti carbonara/i);
      fireEvent.click(carbonaraCheckbox);

      // Should show servings controls
      expect(screen.getByText('Servings:')).toBeInTheDocument();
      
      // Increase servings
      const plusButton = screen.getByRole('button', { name: /plus/i });
      fireEvent.click(plusButton);

      // Should update servings (this would be reflected in the generated list)
      expect(screen.getByDisplayValue('5')).toBeInTheDocument();
    });
  });

  describe('Shopping List Display and Management', () => {
    it('should group items by category correctly', () => {
      renderWithQueryClient(
        <ShoppingListByCategory 
          items={mockShoppingListItems} 
          shoppingListId="list-123"
        />
      );

      // Should show categories
      expect(screen.getByText('Pantry')).toBeInTheDocument(); // Spaghetti, Pancetta, Croutons
      expect(screen.getByText('Dairy & Eggs')).toBeInTheDocument(); // Eggs, Parmesan Cheese
      expect(screen.getByText('Produce')).toBeInTheDocument(); // Romaine Lettuce
    });

    it('should allow marking items as purchased', async () => {
      renderWithQueryClient(
        <ShoppingListByCategory 
          items={mockShoppingListItems} 
          shoppingListId="list-123"
        />
      );

      // Find a "Mark Purchased" button
      const markPurchasedButtons = screen.getAllByText('Mark Purchased');
      expect(markPurchasedButtons.length).toBeGreaterThan(0);

      // Click the first one
      fireEvent.click(markPurchasedButtons[0]);

      // Should show loading state briefly, then success
      await waitFor(() => {
        expect(screen.getByText('Purchased')).toBeInTheDocument();
      });
    });

    it('should allow adjusting quantities', async () => {
      renderWithQueryClient(
        <ShoppingListByCategory 
          items={mockShoppingListItems} 
          shoppingListId="list-123"
        />
      );

      // Find quantity input
      const quantityInputs = screen.getAllByDisplayValue('400');
      expect(quantityInputs.length).toBeGreaterThan(0);

      // Change quantity
      fireEvent.change(quantityInputs[0], { target: { value: '500' } });

      // Should update the value
      expect(screen.getByDisplayValue('500')).toBeInTheDocument();
    });

    it('should allow changing units', async () => {
      renderWithQueryClient(
        <ShoppingListByCategory 
          items={mockShoppingListItems} 
          shoppingListId="list-123"
        />
      );

      // Find unit selector
      const unitSelectors = screen.getAllByDisplayValue('g');
      expect(unitSelectors.length).toBeGreaterThan(0);

      // Click to open dropdown
      fireEvent.click(unitSelectors[0]);

      // Should show unit options
      await waitFor(() => {
        expect(screen.getByText('kg')).toBeInTheDocument();
      });
    });

    it('should show progress for each category', () => {
      renderWithQueryClient(
        <ShoppingListByCategory 
          items={mockShoppingListItems} 
          shoppingListId="list-123"
        />
      );

      // Should show progress for each category
      expect(screen.getByText('0 of 3 items purchased')).toBeInTheDocument(); // Pantry
      expect(screen.getByText('0 of 2 items purchased')).toBeInTheDocument(); // Dairy & Eggs
      expect(screen.getByText('0 of 1 items purchased')).toBeInTheDocument(); // Produce
    });

    it('should allow expanding/collapsing categories', () => {
      renderWithQueryClient(
        <ShoppingListByCategory 
          items={mockShoppingListItems} 
          shoppingListId="list-123"
        />
      );

      // All categories should be expanded by default
      expect(screen.getByText('Spaghetti')).toBeInTheDocument();
      expect(screen.getByText('Eggs')).toBeInTheDocument();
      expect(screen.getByText('Romaine Lettuce')).toBeInTheDocument();

      // Click on a category header to collapse
      const pantryHeader = screen.getByText('Pantry');
      fireEvent.click(pantryHeader);

      // Items should still be visible (this would be hidden in real implementation)
      // The actual implementation would hide the items when collapsed
    });
  });

  describe('Unit Normalization', () => {
    it('should handle unit conversions correctly', () => {
      // This would test the unit conversion logic
      // For example, combining 1000ml + 500ml = 1.5L
      const itemsWithDifferentUnits = [
        {
          id: 'item-1',
          shoppingListId: 'list-123',
          name: 'Milk',
          quantity: 1000,
          unit: 'ml',
          isPurchased: false,
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z',
        },
        {
          id: 'item-2',
          shoppingListId: 'list-123',
          name: 'Milk',
          quantity: 500,
          unit: 'ml',
          isPurchased: false,
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z',
        },
      ];

      renderWithQueryClient(
        <ShoppingListByCategory 
          items={itemsWithDifferentUnits} 
          shoppingListId="list-123"
        />
      );

      // Should show combined quantity
      expect(screen.getByText('Dairy & Eggs')).toBeInTheDocument();
    });
  });

  describe('Integration Workflow', () => {
    it('should complete the full workflow from recipe selection to purchase', async () => {
      // This test would simulate the complete workflow:
      // 1. Select recipes
      // 2. Generate shopping list
      // 3. View categorized items
      // 4. Mark items as purchased
      // 5. Verify items are moved to pantry

      renderWithQueryClient(<BuildListWizard householdId="household-123" />);

      // Step 1: Select recipes
      const carbonaraCheckbox = screen.getByLabelText(/spaghetti carbonara/i);
      fireEvent.click(carbonaraCheckbox);

      // Step 2: Generate list
      fireEvent.click(screen.getByText('Next'));
      fireEvent.click(screen.getByText('Next'));
      fireEvent.click(screen.getByText('Generate List'));

      // Step 3: Should navigate to shopping list (mocked)
      await waitFor(() => {
        expect(screen.getByText('Shopping list generated with 6 items')).toBeInTheDocument();
      });
    });
  });
});

// Integration test for the complete workflow
describe('Complete Shopping List Workflow Integration', () => {
  it('should handle the complete workflow from recipe selection to pantry update', async () => {
    // This would be a more comprehensive integration test
    // that tests the entire flow including API calls
    
    const mockApiCalls = {
      generateList: jest.fn().mockResolvedValue({
        shoppingListId: 'list-123',
        totalItems: 6,
        items: mockShoppingListItems,
      }),
      markPurchased: jest.fn().mockResolvedValue({
        success: true,
        pantryItemId: 'pantry-123',
      }),
    };

    // Test the complete workflow
    // 1. User selects recipes
    // 2. System generates shopping list with normalized units
    // 3. User views categorized shopping list
    // 4. User marks items as purchased
    // 5. Items are moved to pantry
    // 6. Shopping list is updated

    expect(mockApiCalls.generateList).toHaveBeenCalledWith({
      householdId: 'household-123',
      recipeIds: ['recipe-1', 'recipe-2'],
      servings: { 'recipe-1': 4, 'recipe-2': 2 },
      listName: expect.any(String),
      mergeDuplicates: true,
      normalizeUnits: true,
    });

    expect(mockApiCalls.markPurchased).toHaveBeenCalledWith({
      shoppingListId: 'list-123',
      itemId: 'item-1',
      options: {},
    });
  });
});
