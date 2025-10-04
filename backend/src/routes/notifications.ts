import type express from "express";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";

export const router = Router();

// Validation schemas
const getNotificationsSchema = z.object({
  householdId: z.string().min(1),
  userId: z.string().min(1),
  limit: z.coerce.number().min(1).max(100).default(50),
  offset: z.coerce.number().min(0).default(0),
  unreadOnly: z.coerce.boolean().default(false),
});

const markAsReadSchema = z.object({
  notificationId: z.string().min(1),
});

const markAllAsReadSchema = z.object({
  householdId: z.string().min(1),
  userId: z.string().min(1),
});

// GET /api/notifications - Get notifications for a user in a household
router.get("/", async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  try {
    const { householdId, userId, limit, offset, unreadOnly } = getNotificationsSchema.parse(req.query);

    const where: any = {
      householdId,
      userId,
      ...(unreadOnly && { isRead: false }),
    };

    const [notifications, totalCount] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: limit,
        skip: offset,
      }),
      prisma.notification.count({ where }),
    ]);

    res.json({
      notifications,
      pagination: {
        total: totalCount,
        limit,
        offset,
        hasMore: offset + limit < totalCount,
      },
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/notifications/:id/read - Mark a specific notification as read
router.patch("/:id/read", async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  try {
    const { notificationId } = markAsReadSchema.parse({ notificationId: req.params.id });

    const notification = await prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true },
    });

    res.json({ notification });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/notifications/read-all - Mark all notifications as read for a user in a household
router.patch("/read-all", async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  try {
    const { householdId, userId } = markAllAsReadSchema.parse(req.body);

    const result = await prisma.notification.updateMany({
      where: {
        householdId,
        userId,
        isRead: false,
      },
      data: { isRead: true },
    });

    res.json({ updatedCount: result.count });
  } catch (error) {
    next(error);
  }
});

// GET /api/notifications/unread-count - Get count of unread notifications
router.get("/unread-count", async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  try {
    const { householdId, userId } = z.object({
      householdId: z.string().min(1),
      userId: z.string().min(1),
    }).parse(req.query);

    const count = await prisma.notification.count({
      where: {
        householdId,
        userId,
        isRead: false,
      },
    });

    res.json({ unreadCount: count });
  } catch (error) {
    next(error);
  }
});

// POST /api/notifications - Create a new notification (internal use)
router.post("/", async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  try {
    const createNotificationSchema = z.object({
      householdId: z.string().min(1),
      userId: z.string().min(1),
      type: z.string().min(1),
      title: z.string().min(1),
      message: z.string().min(1),
      data: z.string().optional(),
      priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT"]).default("NORMAL"),
      expiresAt: z.string().datetime().optional(),
    });

    const notificationData = createNotificationSchema.parse(req.body);

    const notification = await prisma.notification.create({
      data: {
        ...notificationData,
        expiresAt: notificationData.expiresAt ? new Date(notificationData.expiresAt) : null,
      },
    });

    res.status(201).json({ notification });
  } catch (error) {
    next(error);
  }
});
