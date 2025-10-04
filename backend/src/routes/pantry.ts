import { Router } from "express";
import { z, ZodError } from "zod";
import { createPantryItemSchema, updatePantryItemSchema } from "../validators/pantryValidators";
import { createPantryItem, deletePantryItem, listPantry, updatePantryItem } from "../services/pantryService";

export const router = Router();

router.get("/", async (req, res, next) => {
	try {
		const userId = req.header("x-user-id");
		if (!userId) {
			return res.status(400).json({ error: "Missing x-user-id header" });
		}
		const result = await listPantry(userId);
		res.json(result);
	} catch (err) {
		next(err);
	}
});

router.post("/", async (req, res, next) => {
	try {
		const userId = req.header("x-user-id");
		if (!userId) {
			return res.status(400).json({ error: "Missing x-user-id header" });
		}
		const payload = createPantryItemSchema.parse({ ...req.body, userId });
		const item = await createPantryItem(payload);
		res.status(201).json(item);
	} catch (err) {
		if (err instanceof ZodError) {
			return res.status(400).json({ error: "ValidationError", details: err.flatten() });
		}
		next(err);
	}
});

router.patch("/:id", async (req, res, next) => {
	try {
		const params = z.object({ id: z.string() }).parse(req.params);
		const patch = updatePantryItemSchema.parse({ ...req.body, id: params.id });
		const item = await updatePantryItem(params.id, patch);
		res.json(item);
	} catch (err) {
		if (err instanceof ZodError) {
			return res.status(400).json({ error: "ValidationError", details: err.flatten() });
		}
		next(err);
	}
});

router.delete("/:id", async (req, res, next) => {
	try {
		const params = z.object({ id: z.string() }).parse(req.params);
		await deletePantryItem(params.id);
		res.status(204).send();
	} catch (err) {
		if (err instanceof ZodError) {
			return res.status(400).json({ error: "ValidationError", details: err.flatten() });
		}
		next(err);
	}
});


