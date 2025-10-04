import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";

export const router = Router();

const ItemCreateSchema = z.object({
  ownerId: z.string().uuid(),
  name: z.string().min(1),
  quantity: z.number().positive().optional(),
  unit: z.string().optional(),
  barcode: z.string().optional(),
  expiresAt: z.string().datetime().optional(),
  location: z.string().optional(),
});

router.get("/", async (req, res, next) => {
  try {
    const { ownerId } = req.query as { ownerId?: string };
    const where = ownerId ? { ownerId } : {};
    const items = await prisma.item.findMany({ where, orderBy: { createdAt: "desc" } });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const parsed = ItemCreateSchema.parse(req.body);
    const item = await prisma.item.create({ data: { ...parsed, quantity: parsed.quantity ?? 1 } });
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const data = ItemCreateSchema.partial().omit({ ownerId: true }).parse(req.body);
    const updated = await prisma.item.update({ where: { id }, data });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.item.delete({ where: { id } });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

