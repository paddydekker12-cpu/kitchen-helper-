import { PrismaClient } from '@prisma/client';
import { NotificationService } from '../services/notificationService';

const prisma = new PrismaClient();

async function testNotifications() {
  console.log('🧪 Testing notification system...\n');

  try {
    // Create a test household and user
    const testHousehold = await prisma.household.create({
      data: {
        name: 'Test Household',
        description: 'For testing notifications',
      },
    });

    const testUserId = 'test-user-123';
    
    // Add user as household member
    await prisma.householdMember.create({
      data: {
        householdId: testHousehold.id,
        userId: testUserId,
        role: 'OWNER',
      },
    });

    console.log('✅ Created test household and user');

    // Test 1: Create a basic notification
    const basicNotification = await NotificationService.createNotification({
      householdId: testHousehold.id,
      userId: testUserId,
      type: 'TEST_NOTIFICATION',
      title: 'Test Notification',
      message: 'This is a test notification to verify the system works.',
      priority: 'NORMAL',
    });

    console.log('✅ Created basic notification:', basicNotification.id);

    // Test 2: Create expiry warning notifications
    const testIngredient = await prisma.ingredientMaster.create({
      data: {
        name: 'Test Milk',
        defaultUnit: 'ml',
        category: 'Dairy',
        shelfLifeDays: 7,
      },
    });

    const expiringItem = await prisma.pantryItem.create({
      data: {
        householdId: testHousehold.id,
        ingredientId: testIngredient.id,
        freeTextName: 'Test Milk',
        quantity: 500,
        unit: 'ml',
        location: 'FRIDGE',
        expiryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
      },
    });

    const expiryNotifications = await NotificationService.createExpiryWarningNotifications(
      testHousehold.id,
      3 // 3 days before expiry
    );

    console.log(`✅ Created ${expiryNotifications.length} expiry warning notifications`);

    // Test 3: Create shopping list update notifications
    const testShoppingList = await prisma.shoppingList.create({
      data: {
        householdId: testHousehold.id,
        name: 'Test Shopping List',
        description: 'For testing notifications',
      },
    });

    const shoppingNotifications = await NotificationService.createShoppingListUpdateNotification(
      testHousehold.id,
      testShoppingList.id,
      'created',
      testUserId,
      'Test Item'
    );

    console.log(`✅ Created ${shoppingNotifications.length} shopping list notifications`);

    // Test 4: Create low stock notifications
    const lowStockItem = await prisma.pantryItem.create({
      data: {
        householdId: testHousehold.id,
        ingredientId: testIngredient.id,
        freeTextName: 'Low Stock Milk',
        quantity: 0.5,
        unit: 'ml',
        location: 'FRIDGE',
      },
    });

    const lowStockNotifications = await NotificationService.createLowStockNotifications(
      testHousehold.id,
      1
    );

    console.log(`✅ Created ${lowStockNotifications.length} low stock notifications`);

    // Test 5: Get notification statistics
    const stats = await NotificationService.getNotificationStats(testHousehold.id, testUserId);
    console.log('📊 Notification statistics:', stats);

    // Test 6: List all notifications
    const allNotifications = await prisma.notification.findMany({
      where: {
        householdId: testHousehold.id,
        userId: testUserId,
      },
      orderBy: { createdAt: 'desc' },
    });

    console.log(`\n📋 All notifications for user:`);
    allNotifications.forEach((notification: any, index: number) => {
      console.log(`${index + 1}. [${notification.priority}] ${notification.title}`);
      console.log(`   ${notification.message}`);
      console.log(`   Type: ${notification.type}, Read: ${notification.isRead}`);
      console.log('');
    });

    console.log('🎉 All notification tests passed!');

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the test
testNotifications();
