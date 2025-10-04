import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // ============================================================================
  // CLEAN EXISTING DATA
  // ============================================================================
  
  console.log('🧹 Cleaning existing data...');
  await prisma.consumptionLog.deleteMany();
  await prisma.shoppingListItem.deleteMany();
  await prisma.shoppingList.deleteMany();
  await prisma.pantryItem.deleteMany();
  await prisma.recipeIngredient.deleteMany();
  await prisma.recipe.deleteMany();
  await prisma.householdMember.deleteMany();
  await prisma.household.deleteMany();
  await prisma.ingredientMaster.deleteMany();
  await prisma.unitConversion.deleteMany();
  await prisma.scanEvent.deleteMany();
  await prisma.purchaseHint.deleteMany();

  // ============================================================================
  // UNIT CONVERSIONS
  // ============================================================================
  
  console.log('📏 Creating unit conversions...');
  const unitConversions = [
    // Mass conversions
    { fromUnit: 'G', toUnit: 'KG', factor: 0.001, category: 'mass' },
    { fromUnit: 'KG', toUnit: 'G', factor: 1000, category: 'mass' },
    { fromUnit: 'G', toUnit: 'LB', factor: 0.00220462, category: 'mass' },
    { fromUnit: 'LB', toUnit: 'G', factor: 453.592, category: 'mass' },
    { fromUnit: 'G', toUnit: 'OZ', factor: 0.035274, category: 'mass' },
    { fromUnit: 'OZ', toUnit: 'G', factor: 28.3495, category: 'mass' },
    
    // Volume conversions
    { fromUnit: 'ML', toUnit: 'L', factor: 0.001, category: 'volume' },
    { fromUnit: 'L', toUnit: 'ML', factor: 1000, category: 'volume' },
    { fromUnit: 'ML', toUnit: 'CUP', factor: 0.00422675, category: 'volume' },
    { fromUnit: 'CUP', toUnit: 'ML', factor: 236.588, category: 'volume' },
    { fromUnit: 'ML', toUnit: 'TSP', factor: 0.202884, category: 'volume' },
    { fromUnit: 'TSP', toUnit: 'ML', factor: 4.92892, category: 'volume' },
    { fromUnit: 'ML', toUnit: 'TBSP', factor: 0.067628, category: 'volume' },
    { fromUnit: 'TBSP', toUnit: 'ML', factor: 14.7868, category: 'volume' },
    { fromUnit: 'TSP', toUnit: 'TBSP', factor: 0.333333, category: 'volume' },
    { fromUnit: 'TBSP', toUnit: 'TSP', factor: 3, category: 'volume' },
    { fromUnit: 'TBSP', toUnit: 'CUP', factor: 0.0625, category: 'volume' },
    { fromUnit: 'CUP', toUnit: 'TBSP', factor: 16, category: 'volume' },
    { fromUnit: 'FL_OZ', toUnit: 'ML', factor: 29.5735, category: 'volume' },
    { fromUnit: 'ML', toUnit: 'FL_OZ', factor: 0.033814, category: 'volume' },
  ];

  for (const conversion of unitConversions) {
    await prisma.unitConversion.create({ data: conversion });
  }

  // ============================================================================
  // INGREDIENT MASTER
  // ============================================================================
  
  console.log('🥕 Creating ingredient master data...');
  const ingredients = [
    // Vegetables
    { name: 'Onion', defaultUnit: 'PIECE', category: 'Vegetables', aliases: JSON.stringify(['Yellow Onion', 'White Onion']), shelfLifeDays: 14 },
    { name: 'Garlic', defaultUnit: 'CLOVE', category: 'Vegetables', aliases: JSON.stringify(['Garlic Clove']), shelfLifeDays: 30 },
    { name: 'Carrot', defaultUnit: 'PIECE', category: 'Vegetables', aliases: JSON.stringify(['Carrots']), shelfLifeDays: 21 },
    { name: 'Celery', defaultUnit: 'STALK', category: 'Vegetables', aliases: JSON.stringify(['Celery Stalk']), shelfLifeDays: 14 },
    { name: 'Tomato', defaultUnit: 'PIECE', category: 'Vegetables', aliases: JSON.stringify(['Tomatoes', 'Fresh Tomato']), shelfLifeDays: 7 },
    { name: 'Potato', defaultUnit: 'PIECE', category: 'Vegetables', aliases: JSON.stringify(['Potatoes', 'Russet Potato']), shelfLifeDays: 30 },
    { name: 'Bell Pepper', defaultUnit: 'PIECE', category: 'Vegetables', aliases: JSON.stringify(['Red Bell Pepper', 'Green Bell Pepper']), shelfLifeDays: 7 },
    { name: 'Spinach', defaultUnit: 'BUNCH', category: 'Vegetables', aliases: JSON.stringify(['Fresh Spinach', 'Baby Spinach']), shelfLifeDays: 5 },
    { name: 'Mushroom', defaultUnit: 'G', category: 'Vegetables', aliases: JSON.stringify(['Mushrooms', 'Button Mushrooms']), shelfLifeDays: 7 },
    { name: 'Broccoli', defaultUnit: 'HEAD', category: 'Vegetables', aliases: JSON.stringify(['Broccoli Head']), shelfLifeDays: 7 },

    // Proteins
    { name: 'Chicken Breast', defaultUnit: 'G', category: 'Proteins', aliases: JSON.stringify(['Chicken', 'Boneless Chicken Breast']), shelfLifeDays: 3 },
    { name: 'Ground Beef', defaultUnit: 'G', category: 'Proteins', aliases: JSON.stringify(['Beef', 'Minced Beef']), shelfLifeDays: 2 },
    { name: 'Salmon', defaultUnit: 'G', category: 'Proteins', aliases: JSON.stringify(['Salmon Fillet', 'Fresh Salmon']), shelfLifeDays: 2 },
    { name: 'Eggs', defaultUnit: 'PIECE', category: 'Proteins', aliases: JSON.stringify(['Large Eggs', 'Fresh Eggs']), shelfLifeDays: 28, barcode: '123456789024' },
    { name: 'Bacon', defaultUnit: 'G', category: 'Proteins', aliases: JSON.stringify(['Smoked Bacon']), shelfLifeDays: 7 },
    { name: 'Tofu', defaultUnit: 'G', category: 'Proteins', aliases: JSON.stringify(['Firm Tofu', 'Silken Tofu']), shelfLifeDays: 7 },

    // Dairy
    { name: 'Milk', defaultUnit: 'ML', category: 'Dairy', aliases: JSON.stringify(['Whole Milk', '2% Milk']), shelfLifeDays: 7, barcode: '123456789012' },
    { name: 'Butter', defaultUnit: 'G', category: 'Dairy', aliases: JSON.stringify(['Unsalted Butter', 'Salted Butter']), shelfLifeDays: 30 },
    { name: 'Cheese', defaultUnit: 'G', category: 'Dairy', aliases: JSON.stringify(['Cheddar Cheese', 'Mozzarella']), shelfLifeDays: 14 },
    { name: 'Yogurt', defaultUnit: 'ML', category: 'Dairy', aliases: JSON.stringify(['Greek Yogurt', 'Plain Yogurt']), shelfLifeDays: 14, barcode: '123456789013' },
    { name: 'Cream', defaultUnit: 'ML', category: 'Dairy', aliases: JSON.stringify(['Heavy Cream', 'Whipping Cream']), shelfLifeDays: 7 },

    // Grains & Starches
    { name: 'Rice', defaultUnit: 'G', category: 'Grains', aliases: JSON.stringify(['White Rice', 'Brown Rice', 'Jasmine Rice']), shelfLifeDays: 365 },
    { name: 'Pasta', defaultUnit: 'G', category: 'Grains', aliases: JSON.stringify(['Spaghetti', 'Penne', 'Fettuccine']), shelfLifeDays: 365 },
    { name: 'Bread', defaultUnit: 'SLICE', category: 'Grains', aliases: JSON.stringify(['White Bread', 'Whole Wheat Bread']), shelfLifeDays: 5, barcode: '123456789023' },
    { name: 'Flour', defaultUnit: 'G', category: 'Grains', aliases: JSON.stringify(['All-Purpose Flour', 'Plain Flour']), shelfLifeDays: 365 },
    { name: 'Oats', defaultUnit: 'G', category: 'Grains', aliases: JSON.stringify(['Rolled Oats', 'Old-Fashioned Oats']), shelfLifeDays: 365 },

    // Pantry Staples
    { name: 'Olive Oil', defaultUnit: 'ML', category: 'Pantry', aliases: JSON.stringify(['Extra Virgin Olive Oil']), shelfLifeDays: 730 },
    { name: 'Salt', defaultUnit: 'TSP', category: 'Pantry', aliases: JSON.stringify(['Table Salt', 'Sea Salt']), shelfLifeDays: 3650 },
    { name: 'Black Pepper', defaultUnit: 'TSP', category: 'Pantry', aliases: JSON.stringify(['Ground Black Pepper']), shelfLifeDays: 365 },
    { name: 'Sugar', defaultUnit: 'G', category: 'Pantry', aliases: JSON.stringify(['White Sugar', 'Granulated Sugar']), shelfLifeDays: 1825 },
    { name: 'Honey', defaultUnit: 'ML', category: 'Pantry', aliases: JSON.stringify(['Raw Honey']), shelfLifeDays: 1825 },
    { name: 'Vinegar', defaultUnit: 'ML', category: 'Pantry', aliases: JSON.stringify(['White Vinegar', 'Balsamic Vinegar']), shelfLifeDays: 1095 },
    { name: 'Soy Sauce', defaultUnit: 'ML', category: 'Pantry', aliases: JSON.stringify(['Light Soy Sauce']), shelfLifeDays: 1095 },
    { name: 'Tomato Paste', defaultUnit: 'G', category: 'Pantry', aliases: JSON.stringify(['Canned Tomato Paste']), shelfLifeDays: 365 },
    { name: 'Chicken Stock', defaultUnit: 'ML', category: 'Pantry', aliases: JSON.stringify(['Chicken Broth']), shelfLifeDays: 365 },
    { name: 'Coconut Milk', defaultUnit: 'ML', category: 'Pantry', aliases: JSON.stringify(['Canned Coconut Milk']), shelfLifeDays: 365 },
  ];

  for (const ingredient of ingredients) {
    await prisma.ingredientMaster.create({ data: ingredient });
  }

  // ============================================================================
  // HOUSEHOLDS & MEMBERS
  // ============================================================================
  
  console.log('🏠 Creating households...');
  const household1 = await prisma.household.create({
    data: {
      name: 'Smith Family Kitchen',
      description: 'Main family household with well-stocked pantry',
    },
  });

  const household2 = await prisma.household.create({
    data: {
      name: 'Johnson Household',
      description: 'Minimal pantry for testing shopping list generation',
    },
  });

  // Note: In a real app, these would be actual Supabase user IDs
  // For seeding, we'll use placeholder IDs
  const mockUserIds = [
    'user_1234567890abcdef',
    'user_abcdef1234567890',
    'user_9876543210fedcba',
  ];

  await prisma.householdMember.createMany({
    data: [
      { householdId: household1.id, userId: mockUserIds[0], role: 'OWNER' },
      { householdId: household1.id, userId: mockUserIds[1], role: 'MEMBER' },
      { householdId: household2.id, userId: mockUserIds[2], role: 'OWNER' },
    ],
  });

  // ============================================================================
  // PANTRY ITEMS
  // ============================================================================
  
  console.log('🏪 Creating pantry items...');
  const onion = await prisma.ingredientMaster.findFirst({ where: { name: 'Onion' } });
  const garlic = await prisma.ingredientMaster.findFirst({ where: { name: 'Garlic' } });
  const carrot = await prisma.ingredientMaster.findFirst({ where: { name: 'Carrot' } });
  const chicken = await prisma.ingredientMaster.findFirst({ where: { name: 'Chicken Breast' } });
  const rice = await prisma.ingredientMaster.findFirst({ where: { name: 'Rice' } });
  const oliveOil = await prisma.ingredientMaster.findFirst({ where: { name: 'Olive Oil' } });
  const salt = await prisma.ingredientMaster.findFirst({ where: { name: 'Salt' } });
  const pepper = await prisma.ingredientMaster.findFirst({ where: { name: 'Black Pepper' } });
  const milk = await prisma.ingredientMaster.findFirst({ where: { name: 'Milk' } });
  const eggs = await prisma.ingredientMaster.findFirst({ where: { name: 'Eggs' } });
  const bread = await prisma.ingredientMaster.findFirst({ where: { name: 'Bread' } });
  const yogurt = await prisma.ingredientMaster.findFirst({ where: { name: 'Yogurt' } });

  const pantryItems = [
    // Household 1 pantry items - well stocked
    { householdId: household1.id, ingredientId: onion!.id, quantity: 3, unit: 'PIECE', location: 'PANTRY', expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
    { householdId: household1.id, ingredientId: garlic!.id, quantity: 8, unit: 'CLOVE', location: 'PANTRY', expiryDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) },
    { householdId: household1.id, ingredientId: carrot!.id, quantity: 5, unit: 'PIECE', location: 'FRIDGE', expiryDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000) },
    { householdId: household1.id, ingredientId: chicken!.id, quantity: 500, unit: 'G', location: 'FREEZER', expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
    { householdId: household1.id, ingredientId: rice!.id, quantity: 1000, unit: 'G', location: 'PANTRY' },
    { householdId: household1.id, ingredientId: oliveOil!.id, quantity: 500, unit: 'ML', location: 'PANTRY' },
    { householdId: household1.id, ingredientId: salt!.id, quantity: 50, unit: 'G', location: 'PANTRY' },
    { householdId: household1.id, ingredientId: pepper!.id, quantity: 20, unit: 'G', location: 'PANTRY' },
    { householdId: household1.id, ingredientId: milk!.id, quantity: 1000, unit: 'ML', location: 'FRIDGE', expiryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000) },
    { householdId: household1.id, ingredientId: eggs!.id, quantity: 12, unit: 'PIECE', location: 'FRIDGE', expiryDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) },
    { householdId: household1.id, ingredientId: bread!.id, quantity: 1, unit: 'PIECE', location: 'COUNTER', expiryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) },
    { householdId: household1.id, ingredientId: yogurt!.id, quantity: 2, unit: 'CUP', location: 'FRIDGE', expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },

    // Household 2 pantry items - minimal for testing gaps
    { householdId: household2.id, ingredientId: onion!.id, quantity: 1, unit: 'PIECE', location: 'PANTRY', expiryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) },
    { householdId: household2.id, ingredientId: garlic!.id, quantity: 3, unit: 'CLOVE', location: 'PANTRY', expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
    { householdId: household2.id, ingredientId: rice!.id, quantity: 500, unit: 'G', location: 'PANTRY' },
    { householdId: household2.id, ingredientId: oliveOil!.id, quantity: 250, unit: 'ML', location: 'PANTRY' },
  ];

  for (const item of pantryItems) {
    await prisma.pantryItem.create({ data: item });
  }

  // ============================================================================
  // RECIPES
  // ============================================================================
  
  console.log('🍳 Creating recipes...');
  
  // Get ingredients for recipes
  const tomato = await prisma.ingredientMaster.findFirst({ where: { name: 'Tomato' } });
  const bellPepper = await prisma.ingredientMaster.findFirst({ where: { name: 'Bell Pepper' } });
  const mushroom = await prisma.ingredientMaster.findFirst({ where: { name: 'Mushroom' } });
  const butter = await prisma.ingredientMaster.findFirst({ where: { name: 'Butter' } });
  const flour = await prisma.ingredientMaster.findFirst({ where: { name: 'Flour' } });
  const sugar = await prisma.ingredientMaster.findFirst({ where: { name: 'Sugar' } });
  const honey = await prisma.ingredientMaster.findFirst({ where: { name: 'Honey' } });

  // Recipe 1: Chicken Stir Fry (Household 1)
  const chickenStirFry = await prisma.recipe.create({
    data: {
      title: 'Chicken Stir Fry',
      description: 'A quick and healthy chicken stir fry with vegetables',
      instructions: `# Chicken Stir Fry

## Ingredients
- 500g chicken breast, sliced
- 2 bell peppers, sliced
- 1 onion, sliced
- 200g mushrooms, sliced
- 3 cloves garlic, minced
- 2 tbsp olive oil
- Salt and pepper to taste

## Instructions
1. Heat olive oil in a large pan over medium-high heat
2. Add chicken and cook until golden brown, about 5-7 minutes
3. Add garlic and cook for 1 minute
4. Add vegetables and stir-fry for 5-7 minutes until tender
5. Season with salt and pepper
6. Serve over rice`,
      servings: 4,
      prepTime: 15,
      cookTime: 20,
      tags: JSON.stringify(['quick', 'healthy', 'dinner']),
      isPublic: false,
      householdId: household1.id,
    },
  });

  // Recipe 2: Simple Pancakes (Public recipe)
  const pancakes = await prisma.recipe.create({
    data: {
      title: 'Simple Pancakes',
      description: 'Fluffy homemade pancakes perfect for breakfast',
      instructions: `# Simple Pancakes

## Ingredients
- 200g flour
- 2 eggs
- 300ml milk
- 2 tbsp sugar
- 1 tsp salt
- 2 tbsp butter, melted

## Instructions
1. Mix dry ingredients in a bowl
2. Whisk eggs and milk in another bowl
3. Combine wet and dry ingredients
4. Add melted butter and mix until smooth
5. Cook on a hot griddle until bubbles form
6. Flip and cook until golden brown`,
      servings: 4,
      prepTime: 10,
      cookTime: 15,
      tags: JSON.stringify(['breakfast', 'sweet', 'easy']),
      isPublic: true,
      householdId: null,
    },
  });

  // Recipe 3: Garlic Butter Rice (Household 2)
  const garlicRice = await prisma.recipe.create({
    data: {
      title: 'Garlic Butter Rice',
      description: 'Simple and flavorful rice dish',
      instructions: `# Garlic Butter Rice

## Ingredients
- 1 cup rice
- 2 cups water
- 3 cloves garlic, minced
- 2 tbsp butter
- Salt to taste

## Instructions
1. Rinse rice until water runs clear
2. Melt butter in a pot and add garlic
3. Add rice and stir for 1 minute
4. Add water and salt, bring to boil
5. Reduce heat, cover and simmer for 18 minutes
6. Let rest for 5 minutes before serving`,
      servings: 4,
      prepTime: 5,
      cookTime: 25,
      tags: JSON.stringify(['side-dish', 'simple', 'garlic']),
      isPublic: false,
      householdId: household2.id,
    },
  });

  // ============================================================================
  // RECIPE INGREDIENTS
  // ============================================================================
  
  console.log('🥘 Creating recipe ingredients...');
  
  // Chicken Stir Fry ingredients
  const chickenStirFryIngredients = [
    { recipeId: chickenStirFry.id, ingredientId: chicken!.id, requiredQuantity: 500, unit: 'G', isOptional: false, order: 1 },
    { recipeId: chickenStirFry.id, ingredientId: bellPepper!.id, requiredQuantity: 2, unit: 'PIECE', isOptional: false, order: 2 },
    { recipeId: chickenStirFry.id, ingredientId: onion!.id, requiredQuantity: 1, unit: 'PIECE', isOptional: false, order: 3 },
    { recipeId: chickenStirFry.id, ingredientId: mushroom!.id, requiredQuantity: 200, unit: 'G', isOptional: true, order: 4 },
    { recipeId: chickenStirFry.id, ingredientId: garlic!.id, requiredQuantity: 3, unit: 'CLOVE', isOptional: false, order: 5 },
    { recipeId: chickenStirFry.id, ingredientId: oliveOil!.id, requiredQuantity: 30, unit: 'ML', isOptional: false, order: 6 },
    { recipeId: chickenStirFry.id, ingredientId: salt!.id, requiredQuantity: 1, unit: 'TSP', isOptional: false, order: 7 },
    { recipeId: chickenStirFry.id, ingredientId: pepper!.id, requiredQuantity: 0.5, unit: 'TSP', isOptional: false, order: 8 },
  ];

  // Pancakes ingredients
  const pancakeIngredients = [
    { recipeId: pancakes.id, ingredientId: flour!.id, requiredQuantity: 200, unit: 'G', isOptional: false, order: 1 },
    { recipeId: pancakes.id, ingredientId: eggs!.id, requiredQuantity: 2, unit: 'PIECE', isOptional: false, order: 2 },
    { recipeId: pancakes.id, ingredientId: milk!.id, requiredQuantity: 300, unit: 'ML', isOptional: false, order: 3 },
    { recipeId: pancakes.id, ingredientId: sugar!.id, requiredQuantity: 30, unit: 'G', isOptional: false, order: 4 },
    { recipeId: pancakes.id, ingredientId: salt!.id, requiredQuantity: 1, unit: 'TSP', isOptional: false, order: 5 },
    { recipeId: pancakes.id, ingredientId: butter!.id, requiredQuantity: 30, unit: 'G', isOptional: false, order: 6 },
  ];

  // Garlic Rice ingredients
  const garlicRiceIngredients = [
    { recipeId: garlicRice.id, ingredientId: rice!.id, requiredQuantity: 200, unit: 'G', isOptional: false, order: 1 },
    { recipeId: garlicRice.id, ingredientId: garlic!.id, requiredQuantity: 3, unit: 'CLOVE', isOptional: false, order: 2 },
    { recipeId: garlicRice.id, ingredientId: butter!.id, requiredQuantity: 30, unit: 'G', isOptional: false, order: 3 },
    { recipeId: garlicRice.id, ingredientId: salt!.id, requiredQuantity: 0.5, unit: 'TSP', isOptional: false, order: 4 },
  ];

  const allIngredients = [
    ...chickenStirFryIngredients,
    ...pancakeIngredients,
    ...garlicRiceIngredients,
  ];

  for (const ingredient of allIngredients) {
    await prisma.recipeIngredient.create({ data: ingredient });
  }

  // ============================================================================
  // SHOPPING LISTS
  // ============================================================================
  
  console.log('🛒 Creating shopping lists...');
  
  const shoppingList1 = await prisma.shoppingList.create({
    data: {
      householdId: household1.id,
      name: 'Weekly Groceries',
      description: 'Regular weekly shopping list',
      status: 'ACTIVE',
    },
  });

  const shoppingList2 = await prisma.shoppingList.create({
    data: {
      householdId: household2.id,
      name: 'Dinner Ingredients',
      description: 'Ingredients needed for dinner recipes',
      status: 'DRAFT',
    },
  });

  // Shopping list items
  const shoppingItems = [
    { shoppingListId: shoppingList1.id, ingredientId: bellPepper!.id, quantity: 3, unit: 'PIECE', isPurchased: false, store: 'Whole Foods', aisle: 'Produce', order: 1 },
    { shoppingListId: shoppingList1.id, ingredientId: mushroom!.id, quantity: 300, unit: 'G', isPurchased: true, store: 'Whole Foods', aisle: 'Produce', order: 2 },
    { shoppingListId: shoppingList1.id, freeTextName: 'Granola', quantity: 1, unit: 'CUSTOM', isPurchased: false, store: 'Whole Foods', aisle: 'Cereals', order: 3 },
    { shoppingListId: shoppingList2.id, ingredientId: chicken!.id, quantity: 1, unit: 'KG', isPurchased: false, order: 1 },
    { shoppingListId: shoppingList2.id, ingredientId: rice!.id, quantity: 500, unit: 'G', isPurchased: false, order: 2 },
  ];

  for (const item of shoppingItems) {
    await prisma.shoppingListItem.create({ data: item });
  }

  // ============================================================================
  // CONSUMPTION LOGS
  // ============================================================================
  
  console.log('📊 Creating consumption logs...');
  
  // Get some pantry items for consumption logs
  const household1PantryItems = await prisma.pantryItem.findMany({
    where: { householdId: household1.id },
    take: 3,
  });

  if (household1PantryItems.length > 0) {
    await prisma.consumptionLog.create({
      data: {
        householdId: household1.id,
        recipeId: chickenStirFry.id,
        pantryItemId: household1PantryItems[0].id,
        quantityUsed: 100,
        unit: 'G',
        reason: 'COOK',
        notes: 'Used for chicken stir fry dinner',
      },
    });
  }

  // ============================================================================
  // SCAN EVENTS
  // ============================================================================
  
  console.log('📱 Creating scan events...');
  
  const scanEvents = [
    {
      householdId: household1.id,
      type: 'BARCODE',
      rawPayload: JSON.stringify({ barcode: '123456789012', quantity: 1 }),
      parsedItems: JSON.stringify([{
        name: 'Milk',
        quantity: 1,
        unit: 'L',
        category: 'Dairy',
        barcode: '123456789012',
      }]),
      confidence: 0.95,
    },
    {
      householdId: household1.id,
      type: 'RECEIPT',
      rawPayload: JSON.stringify({ ocrText: 'Sample receipt text...' }),
      parsedItems: JSON.stringify([
        { name: 'Bread', quantity: 1, unit: 'PIECE', category: 'Grains' },
        { name: 'Eggs', quantity: 1, unit: 'DOZEN', category: 'Proteins' },
      ]),
      confidence: 0.87,
    },
    {
      householdId: household2.id,
      type: 'PHOTO',
      rawPayload: JSON.stringify({ imageData: 'sample_image_data' }),
      parsedItems: JSON.stringify([{
        name: 'Spinach',
        quantity: 1,
        unit: 'BUNCH',
        category: 'Vegetables',
      }]),
      confidence: 0.92,
    },
  ];

  for (const event of scanEvents) {
    await prisma.scanEvent.create({ data: event });
  }

  // ============================================================================
  // PURCHASE HINTS
  // ============================================================================
  
  console.log('💡 Creating purchase hints...');
  
  const purchaseHints = [
    {
      householdId: household1.id,
      itemName: 'Milk',
      avgShelfLifeDays: 7,
      frequency: 3,
    },
    {
      householdId: household1.id,
      itemName: 'Bread',
      avgShelfLifeDays: 5,
      frequency: 2,
    },
    {
      householdId: household1.id,
      itemName: 'Eggs',
      avgShelfLifeDays: 28,
      frequency: 2,
    },
    {
      householdId: household2.id,
      itemName: 'Onion',
      avgShelfLifeDays: 14,
      frequency: 1,
    },
  ];

  for (const hint of purchaseHints) {
    await prisma.purchaseHint.create({ data: hint });
  }

  console.log('✅ Database seeded successfully!');
  console.log(`
📊 Seed Summary:
- ${unitConversions.length} unit conversions
- ${ingredients.length} ingredients
- 2 households with 3 members
- ${pantryItems.length} pantry items
- 3 recipes with ${allIngredients.length} ingredients
- 2 shopping lists with ${shoppingItems.length} items
- 1 consumption log
- ${scanEvents.length} scan events
- ${purchaseHints.length} purchase hints

🏠 Household 1 (Smith Family): Well-stocked pantry
🏠 Household 2 (Johnson): Minimal pantry for testing gaps

🍳 Recipes:
- Chicken Stir Fry (Household 1, private)
- Simple Pancakes (Public)
- Garlic Butter Rice (Household 2, private)

🧪 Test Scenarios:
- Generate shopping list for Chicken Stir Fry (should show missing bell peppers, mushrooms)
- Cook Garlic Butter Rice (should work with available ingredients)
- Check cookability scores for different households
- Test barcode scanning with seeded barcodes
  `);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });