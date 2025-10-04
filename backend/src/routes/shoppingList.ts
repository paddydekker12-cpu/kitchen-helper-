import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";

export const router = Router();

const CreateSchema = z.object({
  ownerId: z.string().uuid(),
  name: z.string().min(1),
  quantity: z.number().positive().optional(),
  unit: z.string().optional(),
  sourceRecipeId: z.string().uuid().optional(),
});

router.get("/", async (req, res, next) => {
  try {
    const { ownerId } = req.query as { ownerId?: string };
    const where = ownerId ? { ownerId } : {};
    const items = await prisma.shoppingListItem.findMany({ where, orderBy: { createdAt: "desc" } });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const data = CreateSchema.parse(req.body);
    const created = await prisma.shoppingListItem.create({ data });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.patch("/:id/toggle", async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await prisma.shoppingListItem.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: "Not found" });
    const updated = await prisma.shoppingListItem.update({ where: { id }, data: { checked: !existing.checked } });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.shoppingListItem.delete({ where: { id } });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

