import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";

export const router = Router();

const CreateSchema = z.object({
  householdId: z.string().uuid(),
  date: z.string().datetime(),
  mealType: z.enum(['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK']),
  recipeId: z.string().uuid().optional(),
  recipeTitle: z.string().optional(),
  servings: z.number().int().positive().default(1),
  notes: z.string().optional(),
});

const UpdateSchema = CreateSchema.partial();

router.get("/", async (req, res, next) => {
  try {
    const { householdId, date, mealType } = req.query as { 
      householdId?: string; 
      date?: string; 
      mealType?: string; 
    };
    
    const where: any = {};
    if (householdId) where.householdId = householdId;
    if (date) where.date = new Date(date);
    if (mealType) where.mealType = mealType;
    
    const results = await prisma.mealPlan.findMany({ 
      where, 
      include: { recipe: true }, 
      orderBy: { date: "asc" } 
    });
    res.json(results);
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const data = CreateSchema.parse(req.body);
    const created = await prisma.mealPlan.create({ 
      data: {
        ...data,
        date: new Date(data.date),
      },
      include: { recipe: true }
    });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const data = UpdateSchema.parse(req.body);
    const updated = await prisma.mealPlan.update({ 
      where: { id },
      data: {
        ...data,
        date: data.date ? new Date(data.date) : undefined,
      },
      include: { recipe: true }
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.mealPlan.delete({ where: { id } });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

