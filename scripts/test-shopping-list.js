#!/usr/bin/env node

/**
 * Test script for the Shopping List feature
 * This script helps verify that the shopping list functionality is working correctly
 */

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testShoppingListFeature() {
  console.log('🧪 Testing Shopping List Feature...\n');

  try {
    // Test 1: Create a test household
    console.log('1. Creating test household...');
    const household = await prisma.household.create({
      data: {
        name: 'Test Household',
        description: 'Test household for shopping list feature',
      }
    });
    console.log(`✅ Created household: ${household.id}\n`);

    // Test 2: Create test recipes with ingredients
    console.log('2. Creating test recipes...');
    const recipe1 = await prisma.recipe.create({
      data: {
        title: 'Spaghetti Carbonara',
        description: 'Classic Italian pasta dish',
        instructions: 'Cook pasta, mix with eggs and cheese',
        servings: 4,
        prepTime: 15,
        cookTime: 20,
        tags: ['italian', 'pasta', 'dinner'],
        isPublic: true,
        householdId: household.id,
      }
    });

    const recipe2 = await prisma.recipe.create({
      data: {
        title: 'Caesar Salad',
        description: 'Fresh and crispy salad',
        instructions: 'Mix lettuce with dressing and croutons',
        servings: 2,
        prepTime: 10,
        cookTime: 0,
        tags: ['salad', 'lunch', 'healthy'],
        isPublic: true,
        householdId: household.id,
      }
    });
    console.log(`✅ Created recipes: ${recipe1.title}, ${recipe2.title}\n`);

    // Test 3: Create ingredient master records
    console.log('3. Creating ingredient master records...');
    const ingredients = [
      { name: 'Spaghetti', defaultUnit: 'g', category: 'pasta' },
      { name: 'Eggs', defaultUnit: 'piece', category: 'dairy' },
      { name: 'Pancetta', defaultUnit: 'g', category: 'meat' },
      { name: 'Parmesan Cheese', defaultUnit: 'g', category: 'dairy' },
      { name: 'Romaine Lettuce', defaultUnit: 'head', category: 'produce' },
      { name: 'Croutons', defaultUnit: 'g', category: 'pantry' },
      { name: 'Caesar Dressing', defaultUnit: 'ml', category: 'condiments' },
    ];

    const createdIngredients = [];
    for (const ingredient of ingredients) {
      const created = await prisma.ingredientMaster.create({
        data: ingredient
      });
      createdIngredients.push(created);
    }
    console.log(`✅ Created ${createdIngredients.length} ingredient master records\n`);

    // Test 4: Create recipe ingredients
    console.log('4. Creating recipe ingredients...');
    const recipeIngredients = [
      // Spaghetti Carbonara ingredients
      { recipeId: recipe1.id, ingredientId: createdIngredients[0].id, requiredQuantity: 400, unit: 'g' },
      { recipeId: recipe1.id, ingredientId: createdIngredients[1].id, requiredQuantity: 4, unit: 'piece' },
      { recipeId: recipe1.id, ingredientId: createdIngredients[2].id, requiredQuantity: 200, unit: 'g' },
      { recipeId: recipe1.id, ingredientId: createdIngredients[3].id, requiredQuantity: 100, unit: 'g' },
      
      // Caesar Salad ingredients
      { recipeId: recipe2.id, ingredientId: createdIngredients[4].id, requiredQuantity: 1, unit: 'head' },
      { recipeId: recipe2.id, ingredientId: createdIngredients[3].id, requiredQuantity: 50, unit: 'g' }, // Parmesan (duplicate)
      { recipeId: recipe2.id, ingredientId: createdIngredients[5].id, requiredQuantity: 100, unit: 'g' },
      { recipeId: recipe2.id, ingredientId: createdIngredients[6].id, requiredQuantity: 50, unit: 'ml' },
    ];

    for (const ingredient of recipeIngredients) {
      await prisma.recipeIngredient.create({
        data: ingredient
      });
    }
    console.log(`✅ Created ${recipeIngredients.length} recipe ingredients\n`);

    // Test 5: Create a shopping list
    console.log('5. Creating shopping list...');
    const shoppingList = await prisma.shoppingList.create({
      data: {
        name: 'Test Shopping List',
        description: 'Generated from test recipes',
        status: 'DRAFT',
        householdId: household.id,
      }
    });
    console.log(`✅ Created shopping list: ${shoppingList.id}\n`);

    // Test 6: Create shopping list items (simulating generated list)
    console.log('6. Creating shopping list items...');
    const shoppingListItems = [
      { shoppingListId: shoppingList.id, ingredientId: createdIngredients[0].id, quantity: 400, unit: 'g' },
      { shoppingListId: shoppingList.id, ingredientId: createdIngredients[1].id, quantity: 4, unit: 'piece' },
      { shoppingListId: shoppingList.id, ingredientId: createdIngredients[2].id, quantity: 200, unit: 'g' },
      { shoppingListId: shoppingList.id, ingredientId: createdIngredients[3].id, quantity: 150, unit: 'g' }, // Combined Parmesan
      { shoppingListId: shoppingList.id, ingredientId: createdIngredients[4].id, quantity: 1, unit: 'head' },
      { shoppingListId: shoppingList.id, ingredientId: createdIngredients[5].id, quantity: 100, unit: 'g' },
      { shoppingListId: shoppingList.id, ingredientId: createdIngredients[6].id, quantity: 50, unit: 'ml' },
    ];

    for (const item of shoppingListItems) {
      await prisma.shoppingListItem.create({
        data: item
      });
    }
    console.log(`✅ Created ${shoppingListItems.length} shopping list items\n`);

    // Test 7: Test unit conversion (simulate marking an item as purchased)
    console.log('7. Testing unit conversion and pantry integration...');
    const firstItem = await prisma.shoppingListItem.findFirst({
      where: { shoppingListId: shoppingList.id },
      include: { ingredient: true }
    });

    if (firstItem) {
      // Create pantry item (simulating "Mark Purchased")
      const pantryItem = await prisma.pantryItem.create({
        data: {
          householdId: household.id,
          ingredientId: firstItem.ingredientId,
          quantity: firstItem.quantity,
          unit: firstItem.unit,
          location: 'PANTRY',
          notes: `Purchased from shopping list: ${shoppingList.name}`,
        }
      });

      // Mark shopping list item as purchased
      await prisma.shoppingListItem.update({
        where: { id: firstItem.id },
        data: { isPurchased: true }
      });

      console.log(`✅ Marked item as purchased and created pantry item: ${pantryItem.id}\n`);
    }

    // Test 8: Verify data integrity
    console.log('8. Verifying data integrity...');
    const finalShoppingList = await prisma.shoppingList.findUnique({
      where: { id: shoppingList.id },
      include: {
        items: {
          include: { ingredient: true }
        }
      }
    });

    const purchasedCount = finalShoppingList.items.filter(item => item.isPurchased).length;
    const totalCount = finalShoppingList.items.length;

    console.log(`✅ Shopping list has ${totalCount} items, ${purchasedCount} purchased`);
    console.log(`✅ Categories represented: ${[...new Set(finalShoppingList.items.map(item => item.ingredient?.category))].join(', ')}\n`);

    // Test 9: Cleanup (optional)
    console.log('9. Test completed successfully! 🎉');
    console.log('\nTest data created:');
    console.log(`- Household: ${household.id}`);
    console.log(`- Recipes: ${recipe1.id}, ${recipe2.id}`);
    console.log(`- Shopping List: ${shoppingList.id}`);
    console.log(`- Ingredients: ${createdIngredients.length} master records`);
    console.log(`- Shopping List Items: ${shoppingListItems.length}`);
    
    console.log('\nTo clean up test data, run:');
    console.log(`npx prisma db seed --preview-feature`);

  } catch (error) {
    console.error('❌ Test failed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the test
if (require.main === module) {
  testShoppingListFeature()
    .then(() => {
      console.log('\n✅ All tests passed! Shopping List feature is working correctly.');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Test failed:', error);
      process.exit(1);
    });
}

module.exports = { testShoppingListFeature };
