import type express from "express";
import { Router } from "express";
import { prisma } from "../lib/prisma";
import { router as itemsRouter } from "./items";
import { router as recipesRouter } from "./recipes";
import { router as mealPlansRouter } from "./mealPlans";
import { router as shoppingListRouter } from "./shoppingList";
import { router as pantryRouter } from "./pantry";
import { router as notificationsRouter } from "./notifications";
import scanRouter from "./scan";
import inventoryRouter from "./inventory";

export const router = Router();

router.get("/ping", (_req: express.Request, res: express.Response) => {
  res.json({ status: "ok" });
});

router.get("/health/db", async (_req: express.Request, res: express.Response, next: express.NextFunction) => {
  try {
    // Simple connectivity check
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ok" });
  } catch (error) {
    next(error);
  }
});

router.use("/items", itemsRouter);
router.use("/recipes", recipesRouter);
router.use("/meal-plans", mealPlansRouter);
router.use("/shopping-list", shoppingListRouter);
router.use("/pantry", pantryRouter);
router.use("/notifications", notificationsRouter);
router.use("/scan", scanRouter);
router.use("/inventory", inventoryRouter);

