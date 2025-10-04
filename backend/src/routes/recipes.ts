import { Router } from "express";
import axios from "axios";
import { z } from "zod";
import { env } from "../config/env";

export const router = Router();

const GenerateSchema = z.object({
  ingredients: z.array(z.string().min(1)),
  limit: z.number().int().positive().max(20).optional(),
});

router.post("/generate", async (req, res, next) => {
  try {
    const { ingredients, limit } = GenerateSchema.parse(req.body);
    const response = await axios.get(env.RECIPE_API_BASE + "/search", {
      params: { ingredients: ingredients.join(","), number: limit ?? 5, apiKey: env.RECIPE_API_KEY },
    });
    res.json(response.data);
  } catch (err) {
    next(err);
  }
});

