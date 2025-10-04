import { prisma } from "../lib/prisma";

export interface CreateNotificationData {
  householdId: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  data?: any;
  priority?: "LOW" | "NORMAL" | "HIGH" | "URGENT";
  expiresAt?: Date;
}

export class NotificationService {
  /**
   * Create a new notification
   */
  static async createNotification(data: CreateNotificationData) {
    return prisma.notification.create({
      data: {
        householdId: data.householdId,
        userId: data.userId,
        type: data.type,
        title: data.title,
        message: data.message,
        data: data.data ? JSON.stringify(data.data) : null,
        priority: data.priority || "NORMAL",
        expiresAt: data.expiresAt || null,
      },
    });
  }

  /**
   * Create expiry warning notifications for pantry items
   */
  static async createExpiryWarningNotifications(householdId: string, daysBeforeExpiry: number = 3) {
    const expiryThreshold = new Date();
    expiryThreshold.setDate(expiryThreshold.getDate() + daysBeforeExpiry);

    // Find pantry items expiring soon
    const expiringItems = await prisma.pantryItem.findMany({
      where: {
        householdId,
        expiryDate: {
          lte: expiryThreshold,
          gte: new Date(), // Not already expired
        },
        isDeleted: false,
      },
      include: {
        ingredient: true,
        household: {
          include: {
            members: true,
          },
        },
      },
    });

    const notifications = [];

    for (const item of expiringItems) {
      // Create notification for each household member
      for (const member of item.household.members) {
        const daysUntilExpiry = item.expiryDate
          ? Math.ceil((item.expiryDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
          : 0;

        const priority = daysUntilExpiry <= 1 ? "URGENT" : daysUntilExpiry <= 3 ? "HIGH" : "NORMAL";
        const title = daysUntilExpiry <= 0 
          ? "Item Expired!" 
          : daysUntilExpiry === 1 
            ? "Item Expires Tomorrow!" 
            : `Item Expires in ${daysUntilExpiry} Days`;

        const notification = await this.createNotification({
          householdId,
          userId: member.userId,
          type: "EXPIRY_WARNING",
          title,
          message: `${item.freeTextName || item.ingredient?.name} expires ${daysUntilExpiry <= 0 ? 'today' : daysUntilExpiry === 1 ? 'tomorrow' : `in ${daysUntilExpiry} days`}. Consider using it soon!`,
          data: {
            pantryItemId: item.id,
            itemName: item.freeTextName || item.ingredient?.name,
            expiryDate: item.expiryDate,
            daysUntilExpiry,
          },
          priority,
        });

        notifications.push(notification);
      }
    }

    return notifications;
  }

  /**
   * Create shopping list update notifications
   */
  static async createShoppingListUpdateNotification(
    householdId: string,
    shoppingListId: string,
    action: "created" | "updated" | "item_added" | "item_removed" | "item_purchased",
    actorUserId: string,
    itemName?: string
  ) {
    const shoppingList = await prisma.shoppingList.findUnique({
      where: { id: shoppingListId },
      include: {
        household: {
          include: {
            members: {
              where: {
                userId: { not: actorUserId }, // Don't notify the person who made the change
              },
            },
          },
        },
      },
    });

    if (!shoppingList) return [];

    const notifications = [];
    let title = "";
    let message = "";

    switch (action) {
      case "created":
        title = "New Shopping List Created";
        message = `A new shopping list "${shoppingList.name}" has been created.`;
        break;
      case "updated":
        title = "Shopping List Updated";
        message = `The shopping list "${shoppingList.name}" has been updated.`;
        break;
      case "item_added":
        title = "Item Added to Shopping List";
        message = `"${itemName}" has been added to "${shoppingList.name}".`;
        break;
      case "item_removed":
        title = "Item Removed from Shopping List";
        message = `"${itemName}" has been removed from "${shoppingList.name}".`;
        break;
      case "item_purchased":
        title = "Item Purchased";
        message = `"${itemName}" has been marked as purchased in "${shoppingList.name}".`;
        break;
    }

    for (const member of shoppingList.household.members) {
      const notification = await this.createNotification({
        householdId,
        userId: member.userId,
        type: "SHOPPING_LIST_UPDATED",
        title,
        message,
        data: {
          shoppingListId,
          shoppingListName: shoppingList.name,
          action,
          itemName,
          actorUserId,
        },
        priority: "NORMAL",
      });

      notifications.push(notification);
    }

    return notifications;
  }

  /**
   * Create pantry item low stock notifications
   */
  static async createLowStockNotifications(householdId: string, threshold: number = 1) {
    const lowStockItems = await prisma.pantryItem.findMany({
      where: {
        householdId,
        quantity: { lte: threshold },
        isDeleted: false,
      },
      include: {
        ingredient: true,
        household: {
          include: {
            members: true,
          },
        },
      },
    });

    const notifications = [];

    for (const item of lowStockItems) {
      for (const member of item.household.members) {
        const notification = await this.createNotification({
          householdId,
          userId: member.userId,
          type: "LOW_STOCK_WARNING",
          title: "Low Stock Alert",
          message: `${item.freeTextName || item.ingredient?.name} is running low (${item.quantity} ${item.unit} remaining). Consider adding it to your shopping list.`,
          data: {
            pantryItemId: item.id,
            itemName: item.freeTextName || item.ingredient?.name,
            currentQuantity: item.quantity,
            unit: item.unit,
          },
          priority: "NORMAL",
        });

        notifications.push(notification);
      }
    }

    return notifications;
  }

  /**
   * Clean up expired notifications
   */
  static async cleanupExpiredNotifications() {
    return prisma.notification.deleteMany({
      where: {
        expiresAt: {
          lt: new Date(),
        },
      },
    });
  }

  /**
   * Get notification statistics for a user
   */
  static async getNotificationStats(householdId: string, userId: string) {
    const [total, unread, urgent] = await Promise.all([
      prisma.notification.count({
        where: { householdId, userId },
      }),
      prisma.notification.count({
        where: { householdId, userId, isRead: false },
      }),
      prisma.notification.count({
        where: { householdId, userId, isRead: false, priority: "URGENT" },
      }),
    ]);

    return {
      total,
      unread,
      urgent,
    };
  }
}
