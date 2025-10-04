import { prisma } from "../lib/prisma";
import { addDays, isBefore, isEqual, parseISO } from "date-fns";
import type { CreatePantryItemInput, UpdatePantryItemInput } from "../validators/pantryValidators";

// Local type to avoid depending on generated @prisma/client types during lint/build
export interface PantryItemEntity {
	id: string;
	name: string;
	quantity: number;
	unit?: string | null;
	category?: string | null;
	expiryDate?: Date | null;
	userId: string;
	createdAt: Date;
	updatedAt: Date;
}

export function clampQuantity(qty: number): number {
	return Math.max(0, qty);
}

export function isUseFirst(expiryDate: Date | null | undefined): boolean {
	if (!expiryDate) return false;
	const now = new Date();
	const end = addDays(now, 3);
	return isBefore(expiryDate, end) || isEqual(expiryDate, end);
}

export async function listPantry(userId: string): Promise<{ items: Array<PantryItemEntity & { useFirst: boolean }>; expiringSoonCount: number }> {
	const items: PantryItemEntity[] = await prisma.pantryItem.findMany({
		where: { userId },
		orderBy: [
			{ expiryDate: "asc" },
			{ createdAt: "desc" },
		],
	});

	const expiringSoonCount = items.reduce<number>((count: number, item: PantryItemEntity) => count + (isUseFirst(item.expiryDate) ? 1 : 0), 0);

	return {
		items: items.map((i: PantryItemEntity) => ({ ...i, useFirst: isUseFirst(i.expiryDate) })),
		expiringSoonCount,
	};
}

export async function createPantryItem(data: CreatePantryItemInput): Promise<PantryItemEntity & { useFirst: boolean }> {
	const clampedQuantity = clampQuantity(data.quantity);
	const expiry: Date | null | undefined = data.expiryDate === undefined
		? undefined
		: data.expiryDate === null
			? null
			: parseISO(data.expiryDate);

	const created: PantryItemEntity = await prisma.pantryItem.create({
		data: {
			userId: data.userId,
			name: data.name,
			quantity: clampedQuantity,
			unit: data.unit ?? null,
			category: data.category ?? null,
			expiryDate: expiry ?? null,
		},
	});
	return { ...created, useFirst: isUseFirst(created.expiryDate) };
}

export async function updatePantryItem(id: string, patch: UpdatePantryItemInput): Promise<PantryItemEntity & { useFirst: boolean }> {
	const data: Record<string, unknown> = {};
	if (typeof patch.name === "string") data.name = patch.name;
	if (typeof patch.quantity === "number") data.quantity = clampQuantity(patch.quantity);
	if (patch.unit !== undefined) data.unit = patch.unit;
	if (patch.category !== undefined) data.category = patch.category;
	if (patch.expiryDate !== undefined) {
		data.expiryDate = patch.expiryDate === null ? null : parseISO(patch.expiryDate);
	}
	const updated: PantryItemEntity = await prisma.pantryItem.update({ where: { id }, data });
	return { ...updated, useFirst: isUseFirst(updated.expiryDate) };
}

export async function deletePantryItem(id: string): Promise<void> {
	await prisma.pantryItem.delete({ where: { id } });
}


