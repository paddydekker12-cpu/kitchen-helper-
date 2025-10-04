import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Create users
  const user1 = await prisma.user.upsert({
    where: { email: 'alice@example.com' },
    update: {},
    create: {
      email: 'alice@example.com',
      name: 'Alice Johnson',
    },
  });

  const user2 = await prisma.user.upsert({
    where: { email: 'bob@example.com' },
    update: {},
    create: {
      email: 'bob@example.com',
      name: 'Bob Smith',
    },
  });

  const user3 = await prisma.user.upsert({
    where: { email: 'charlie@example.com' },
    update: {},
    create: {
      email: 'charlie@example.com',
      name: 'Charlie Brown',
    },
  });

  console.log('✅ Created users');

  // Create households
  const household1 = await prisma.household.upsert({
    where: { id: 'household-1' },
    update: {},
    create: {
      id: 'household-1',
      name: 'Johnson Family',
      description: 'Main family household',
      createdBy: user1.id,
    },
  });

  const household2 = await prisma.household.upsert({
    where: { id: 'household-2' },
    update: {},
    create: {
      id: 'household-2',
      name: 'Smith Apartment',
      description: 'Bob\'s apartment',
      createdBy: user2.id,
    },
  });

  console.log('✅ Created households');

  // Create household memberships
  await prisma.householdMember.upsert({
    where: { id: 'membership-1' },
    update: {},
    create: {
      id: 'membership-1',
      userId: user1.id,
      householdId: household1.id,
      role: 'OWNER',
    },
  });

  await prisma.householdMember.upsert({
    where: { id: 'membership-2' },
    update: {},
    create: {
      id: 'membership-2',
      userId: user2.id,
      householdId: household1.id,
      role: 'MEMBER',
    },
  });

  await prisma.householdMember.upsert({
    where: { id: 'membership-3' },
    update: {},
    create: {
      id: 'membership-3',
      userId: user2.id,
      householdId: household2.id,
      role: 'OWNER',
    },
  });

  console.log('✅ Created household memberships');

  // Create ingredient master data
  const ingredients = [
    { name: 'Chicken Breast', defaultUnit: 'lb', category: 'Meat' },
    { name: 'Ground Beef', defaultUnit: 'lb', category: 'Meat' },
    { name: 'Salmon Fillet', defaultUnit: 'lb', category: 'Seafood' },
    { name: 'Milk', defaultUnit: 'cup', category: 'Dairy' },
    { name: 'Greek Yogurt', defaultUnit: 'cup', category: 'Dairy' },
    { name: 'Cheddar Cheese', defaultUnit: 'cup', category: 'Dairy' },
    { name: 'Eggs', defaultUnit: 'piece', category: 'Dairy' },
    { name: 'Butter', defaultUnit: 'tbsp', category: 'Dairy' },
    { name: 'Onion', defaultUnit: 'piece', category: 'Vegetables' },
    { name: 'Garlic', defaultUnit: 'clove', category: 'Vegetables' },
    { name: 'Tomato', defaultUnit: 'piece', category: 'Vegetables' },
    { name: 'Spinach', defaultUnit: 'cup', category: 'Vegetables' },
    { name: 'Carrot', defaultUnit: 'piece', category: 'Vegetables' },
    { name: 'Potato', defaultUnit: 'piece', category: 'Vegetables' },
    { name: 'Bell Pepper', defaultUnit: 'piece', category: 'Vegetables' },
    { name: 'Banana', defaultUnit: 'piece', category: 'Fruits' },
    { name: 'Apple', defaultUnit: 'piece', category: 'Fruits' },
    { name: 'Lemon', defaultUnit: 'piece', category: 'Fruits' },
    { name: 'Olive Oil', defaultUnit: 'tbsp', category: 'Pantry' },
    { name: 'Salt', defaultUnit: 'tsp', category: 'Pantry' },
    { name: 'Black Pepper', defaultUnit: 'tsp', category: 'Pantry' },
    { name: 'Rice', defaultUnit: 'cup', category: 'Grains' },
    { name: 'Pasta', defaultUnit: 'cup', category: 'Grains' },
    { name: 'Bread', defaultUnit: 'slice', category: 'Bakery' },
    { name: 'Flour', defaultUnit: 'cup', category: 'Bakery' },
  ];

  const createdIngredients = [];
  for (const ingredient of ingredients) {
    const created = await prisma.ingredientMaster.upsert({
      where: { name: ingredient.name },
      update: {},
      create: ingredient,
    });
    createdIngredients.push(created);
  }

  console.log('✅ Created ingredient master data');

  // Create pantry items for household 1
  const pantryItems = [
    {
      householdId: household1.id,
      ingredientId: createdIngredients.find(i => i.name === 'Chicken Breast')?.id,
      quantity: 2.5,
      unit: 'lb',
      location: 'FRIDGE' as const,
      expiryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days
    },
    {
      householdId: household1.id,
      ingredientId: createdIngredients.find(i => i.name === 'Milk')?.id,
      quantity: 1,
      unit: 'gallon',
      location: 'FRIDGE' as const,
      expiryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days
    },
    {
      householdId: household1.id,
      ingredientId: createdIngredients.find(i => i.name === 'Greek Yogurt')?.id,
      quantity: 2,
      unit: 'cup',
      location: 'FRIDGE' as const,
      expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    },
    {
      householdId: household1.id,
      ingredientId: createdIngredients.find(i => i.name === 'Onion')?.id,
      quantity: 3,
      unit: 'piece',
      location: 'PANTRY' as const,
      expiryDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days
    },
    {
      householdId: household1.id,
      ingredientId: createdIngredients.find(i => i.name === 'Garlic')?.id,
      quantity: 1,
      unit: 'head',
      location: 'PANTRY' as const,
      expiryDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days
    },
    {
      householdId: household1.id,
      ingredientId: createdIngredients.find(i => i.name === 'Tomato')?.id,
      quantity: 4,
      unit: 'piece',
      location: 'COUNTER' as const,
      expiryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days
    },
    {
      householdId: household1.id,
      ingredientId: createdIngredients.find(i => i.name === 'Spinach')?.id,
      quantity: 1,
      unit: 'bag',
      location: 'FRIDGE' as const,
      expiryDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), // 1 day
    },
    {
      householdId: household1.id,
      ingredientId: createdIngredients.find(i => i.name === 'Rice')?.id,
      quantity: 5,
      unit: 'cup',
      location: 'PANTRY' as const,
    },
    {
      householdId: household1.id,
      ingredientId: createdIngredients.find(i => i.name === 'Olive Oil')?.id,
      quantity: 1,
      unit: 'bottle',
      location: 'PANTRY' as const,
    },
    {
      householdId: household1.id,
      ingredientId: createdIngredients.find(i => i.name === 'Salt')?.id,
      quantity: 1,
      unit: 'container',
      location: 'PANTRY' as const,
    },
  ];

  for (const item of pantryItems) {
    await prisma.pantryItem.create({
      data: item,
    });
  }

  console.log('✅ Created pantry items');

  // Create recipes
  const recipe1 = await prisma.recipe.create({
    data: {
      householdId: household1.id,
      title: 'Grilled Chicken with Rice',
      description: 'Simple grilled chicken served with seasoned rice',
      instructions: `1. Season chicken breast with salt and pepper
2. Heat grill to medium-high
3. Grill chicken for 6-7 minutes per side
4. Let rest for 5 minutes
5. Cook rice according to package instructions
6. Season rice with salt and olive oil
7. Serve chicken over rice`,
      servings: 4,
      tags: ['dinner', 'healthy', 'grilled'],
      isPublic: true,
    },
  });

  const recipe2 = await prisma.recipe.create({
    data: {
      householdId: household1.id,
      title: 'Greek Yogurt Parfait',
      description: 'Healthy breakfast parfait with Greek yogurt and fresh fruit',
      instructions: `1. Layer Greek yogurt in serving glasses
2. Add sliced bananas and berries
3. Drizzle with honey
4. Top with granola
5. Serve immediately`,
      servings: 2,
      tags: ['breakfast', 'healthy', 'quick'],
      isPublic: true,
    },
  });

  const recipe3 = await prisma.recipe.create({
    data: {
      householdId: household1.id,
      title: 'Spinach Salad',
      description: 'Fresh spinach salad with tomatoes and onions',
      instructions: `1. Wash and dry spinach leaves
2. Chop tomatoes and onions
3. Combine in large bowl
4. Drizzle with olive oil
5. Season with salt and pepper
6. Toss and serve`,
      servings: 4,
      tags: ['lunch', 'salad', 'healthy'],
      isPublic: true,
    },
  });

  const recipe4 = await prisma.recipe.create({
    data: {
      householdId: household2.id,
      title: 'Pasta with Tomato Sauce',
      description: 'Classic pasta with homemade tomato sauce',
      instructions: `1. Boil pasta according to package instructions
2. Heat olive oil in pan
3. Add chopped garlic and onions
4. Add diced tomatoes
5. Simmer for 15 minutes
6. Season with salt and pepper
7. Toss with cooked pasta`,
      servings: 4,
      tags: ['dinner', 'pasta', 'italian'],
      isPublic: true,
    },
  });

  console.log('✅ Created recipes');

  // Create recipe ingredients
  const recipeIngredients = [
    // Recipe 1: Grilled Chicken with Rice
    {
      recipeId: recipe1.id,
      ingredientId: createdIngredients.find(i => i.name === 'Chicken Breast')?.id,
      requiredQuantity: 2,
      unit: 'lb',
    },
    {
      recipeId: recipe1.id,
      ingredientId: createdIngredients.find(i => i.name === 'Rice')?.id,
      requiredQuantity: 2,
      unit: 'cup',
    },
    {
      recipeId: recipe1.id,
      ingredientId: createdIngredients.find(i => i.name === 'Olive Oil')?.id,
      requiredQuantity: 2,
      unit: 'tbsp',
    },
    {
      recipeId: recipe1.id,
      ingredientId: createdIngredients.find(i => i.name === 'Salt')?.id,
      requiredQuantity: 1,
      unit: 'tsp',
    },
    {
      recipeId: recipe1.id,
      ingredientId: createdIngredients.find(i => i.name === 'Black Pepper')?.id,
      requiredQuantity: 0.5,
      unit: 'tsp',
    },
    // Recipe 2: Greek Yogurt Parfait
    {
      recipeId: recipe2.id,
      ingredientId: createdIngredients.find(i => i.name === 'Greek Yogurt')?.id,
      requiredQuantity: 2,
      unit: 'cup',
    },
    {
      recipeId: recipe2.id,
      ingredientId: createdIngredients.find(i => i.name === 'Banana')?.id,
      requiredQuantity: 2,
      unit: 'piece',
    },
    // Recipe 3: Spinach Salad
    {
      recipeId: recipe3.id,
      ingredientId: createdIngredients.find(i => i.name === 'Spinach')?.id,
      requiredQuantity: 4,
      unit: 'cup',
    },
    {
      recipeId: recipe3.id,
      ingredientId: createdIngredients.find(i => i.name === 'Tomato')?.id,
      requiredQuantity: 2,
      unit: 'piece',
    },
    {
      recipeId: recipe3.id,
      ingredientId: createdIngredients.find(i => i.name === 'Onion')?.id,
      requiredQuantity: 0.5,
      unit: 'piece',
    },
    {
      recipeId: recipe3.id,
      ingredientId: createdIngredients.find(i => i.name === 'Olive Oil')?.id,
      requiredQuantity: 3,
      unit: 'tbsp',
    },
    {
      recipeId: recipe3.id,
      ingredientId: createdIngredients.find(i => i.name === 'Salt')?.id,
      requiredQuantity: 0.5,
      unit: 'tsp',
    },
    // Recipe 4: Pasta with Tomato Sauce
    {
      recipeId: recipe4.id,
      ingredientId: createdIngredients.find(i => i.name === 'Pasta')?.id,
      requiredQuantity: 1,
      unit: 'lb',
    },
    {
      recipeId: recipe4.id,
      ingredientId: createdIngredients.find(i => i.name === 'Tomato')?.id,
      requiredQuantity: 4,
      unit: 'piece',
    },
    {
      recipeId: recipe4.id,
      ingredientId: createdIngredients.find(i => i.name === 'Garlic')?.id,
      requiredQuantity: 3,
      unit: 'clove',
    },
    {
      recipeId: recipe4.id,
      ingredientId: createdIngredients.find(i => i.name === 'Onion')?.id,
      requiredQuantity: 1,
      unit: 'piece',
    },
    {
      recipeId: recipe4.id,
      ingredientId: createdIngredients.find(i => i.name === 'Olive Oil')?.id,
      requiredQuantity: 2,
      unit: 'tbsp',
    },
  ];

  for (const ingredient of recipeIngredients) {
    await prisma.recipeIngredient.create({
      data: ingredient,
    });
  }

  console.log('✅ Created recipe ingredients');

  // Create unit conversions
  const unitConversions = [
    // Mass conversions
    { fromUnit: 'g', toUnit: 'kg', factor: 0.001, group: 'MASS' as const },
    { fromUnit: 'kg', toUnit: 'g', factor: 1000, group: 'MASS' as const },
    { fromUnit: 'lb', toUnit: 'kg', factor: 0.453592, group: 'MASS' as const },
    { fromUnit: 'kg', toUnit: 'lb', factor: 2.20462, group: 'MASS' as const },
    { fromUnit: 'oz', toUnit: 'lb', factor: 0.0625, group: 'MASS' as const },
    { fromUnit: 'lb', toUnit: 'oz', factor: 16, group: 'MASS' as const },
    
    // Volume conversions
    { fromUnit: 'ml', toUnit: 'L', factor: 0.001, group: 'VOLUME' as const },
    { fromUnit: 'L', toUnit: 'ml', factor: 1000, group: 'VOLUME' as const },
    { fromUnit: 'cup', toUnit: 'ml', factor: 236.588, group: 'VOLUME' as const },
    { fromUnit: 'ml', toUnit: 'cup', factor: 0.00422675, group: 'VOLUME' as const },
    { fromUnit: 'tbsp', toUnit: 'ml', factor: 14.7868, group: 'VOLUME' as const },
    { fromUnit: 'ml', toUnit: 'tbsp', factor: 0.067628, group: 'VOLUME' as const },
    { fromUnit: 'tsp', toUnit: 'ml', factor: 4.92892, group: 'VOLUME' as const },
    { fromUnit: 'ml', toUnit: 'tsp', factor: 0.202884, group: 'VOLUME' as const },
    { fromUnit: 'tsp', toUnit: 'tbsp', factor: 0.333333, group: 'VOLUME' as const },
    { fromUnit: 'tbsp', toUnit: 'tsp', factor: 3, group: 'VOLUME' as const },
    { fromUnit: 'tbsp', toUnit: 'cup', factor: 0.0625, group: 'VOLUME' as const },
    { fromUnit: 'cup', toUnit: 'tbsp', factor: 16, group: 'VOLUME' as const },
    
    // Count conversions (1:1 for same items)
    { fromUnit: 'piece', toUnit: 'piece', factor: 1, group: 'COUNT' as const },
    { fromUnit: 'slice', toUnit: 'slice', factor: 1, group: 'COUNT' as const },
    { fromUnit: 'clove', toUnit: 'clove', factor: 1, group: 'COUNT' as const },
  ];

  for (const conversion of unitConversions) {
    await prisma.unitConversion.upsert({
      where: {
        fromUnit_toUnit: {
          fromUnit: conversion.fromUnit,
          toUnit: conversion.toUnit,
        },
      },
      update: {},
      create: conversion,
    });
  }

  console.log('✅ Created unit conversions');

  // Create a sample shopping list
  const shoppingList = await prisma.shoppingList.create({
    data: {
      householdId: household1.id,
      name: 'Weekly Groceries',
      status: 'ACTIVE',
    },
  });

  const shoppingListItems = [
    {
      listId: shoppingList.id,
      ingredientId: createdIngredients.find(i => i.name === 'Ground Beef')?.id,
      requiredQuantity: 1,
      unit: 'lb',
    },
    {
      listId: shoppingList.id,
      ingredientId: createdIngredients.find(i => i.name === 'Bell Pepper')?.id,
      requiredQuantity: 2,
      unit: 'piece',
    },
    {
      listId: shoppingList.id,
      ingredientId: createdIngredients.find(i => i.name === 'Apple')?.id,
      requiredQuantity: 6,
      unit: 'piece',
    },
    {
      listId: shoppingList.id,
      freeText: 'Granola',
      requiredQuantity: 1,
      unit: 'bag',
    },
  ];

  for (const item of shoppingListItems) {
    await prisma.shoppingListItem.create({
      data: item,
    });
  }

  console.log('✅ Created shopping list');

  console.log('🎉 Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
