/**
 * Inventory Routes - Handle bulk upsert operations and progress tracking
 * Manages pantry inventory updates from scanner results
 */

import { Router } from 'express';
import { z } from 'zod';
import { validateItemDraft } from '../lib/normalizers';
import { prisma } from '../lib/prisma';

const router = Router();

// Validation schemas
const itemDraftSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  quantity: z.number().min(0.1, 'Quantity must be positive'),
  unit: z.string().min(1, 'Unit is required'),
  category: z.string().optional(),
  expiryDate: z.string().nullable().optional(),
  barcode: z.string().optional(),
  imageUrl: z.string().optional()
});

const bulkUpsertSchema = z.object({
  items: z.array(itemDraftSchema).min(1, 'At least one item is required')
});

// Baseline pantry staples for progress calculation
const BASELINE_STAPLES = [
  'milk', 'bread', 'eggs', 'cheese', 'yogurt', 'butter', 'chicken', 'beef',
  'rice', 'pasta', 'tomatoes', 'onions', 'potatoes', 'carrots', 'lettuce',
  'apples', 'bananas', 'oranges', 'strawberries', 'cereal', 'oatmeal',
  'flour', 'sugar', 'oil', 'salt', 'pepper', 'garlic', 'onion powder',
  'canned beans', 'canned tomatoes'
];

/**
 * POST /inventory/bulk-upsert
 * Upsert multiple items to pantry inventory
 */
router.post('/bulk-upsert', async (req, res) => {
  try {
    const { items } = bulkUpsertSchema.parse(req.body);
    
    // Validate all items
    const validatedItems = items.map(validateItemDraft);
    
    // For demo purposes, use a default user ID
    // In production, this would come from authentication
    const userId = 'demo-user-id';
    
    const upsertedItems = [];
    const errors = [];
    
    // Process each item
    for (const item of validatedItems) {
      try {
        // Check if item already exists (by name and unit)
        const existingItem = await prisma.pantryItem.findFirst({
          where: {
            userId,
            name: item.name,
            unit: item.unit
          }
        });
        
        if (existingItem) {
          // Update existing item
          const updatedItem = await prisma.pantryItem.update({
            where: { id: existingItem.id },
            data: {
              quantity: existingItem.quantity + item.quantity,
              category: item.category || existingItem.category,
              expiryDate: item.expiryDate ? new Date(item.expiryDate) : existingItem.expiryDate,
              barcode: item.barcode || existingItem.barcode,
              imageUrl: item.imageUrl || existingItem.imageUrl,
              updatedAt: new Date()
            }
          });
          upsertedItems.push(updatedItem);
        } else {
          // Create new item
          const newItem = await prisma.pantryItem.create({
            data: {
              name: item.name,
              quantity: item.quantity,
              unit: item.unit,
              category: item.category,
              expiryDate: item.expiryDate ? new Date(item.expiryDate) : null,
              barcode: item.barcode,
              imageUrl: item.imageUrl,
              userId
            }
          });
          upsertedItems.push(newItem);
        }
        
        // Update or create purchase hint
        await prisma.purchaseHint.upsert({
          where: {
            itemName: item.name
          },
          update: {
            lastSeenAt: new Date()
          },
          create: {
            itemName: item.name,
            avgShelfLifeDays: item.expiryDate ? 
              Math.ceil((new Date(item.expiryDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) : 
              null,
            userId
          }
        });
        
      } catch (error) {
        console.error(`Error upserting item ${item.name}:`, error);
        errors.push({
          item: item.name,
          error: 'Failed to upsert item'
        });
      }
    }
    
    // Calculate pantry progress
    const progress = await calculatePantryProgress(userId);
    
    res.json({
      updated: upsertedItems,
      errors,
      progress,
      message: `Successfully updated ${upsertedItems.length} items`,
      totalProcessed: validatedItems.length
    });
    
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Invalid input',
        details: error.errors
      });
    }
    
    console.error('Bulk upsert error:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

/**
 * GET /inventory/progress
 * Get current pantry progress percentage
 */
router.get('/progress', async (req, res) => {
  try {
    const userId = 'demo-user-id'; // In production, get from auth
    const progress = await calculatePantryProgress(userId);
    
    res.json({
      progress,
      baselineItems: BASELINE_STAPLES.length,
      currentItems: Math.round((progress / 100) * BASELINE_STAPLES.length)
    });
    
  } catch (error) {
    console.error('Progress calculation error:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

/**
 * GET /inventory/items
 * Get all pantry items
 */
router.get('/items', async (req, res) => {
  try {
    const userId = 'demo-user-id'; // In production, get from auth
    const category = req.query.category as string;
    const search = req.query.search as string;
    
    const where: any = { userId };
    
    if (category) {
      where.category = category;
    }
    
    if (search) {
      where.name = {
        contains: search,
        mode: 'insensitive'
      };
    }
    
    const items = await prisma.pantryItem.findMany({
      where,
      orderBy: [
        { category: 'asc' },
        { name: 'asc' }
      ]
    });
    
    res.json({
      items,
      total: items.length
    });
    
  } catch (error) {
    console.error('Get items error:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

/**
 * DELETE /inventory/items/:id
 * Delete a pantry item
 */
router.delete('/items/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = 'demo-user-id'; // In production, get from auth
    
    const item = await prisma.pantryItem.findFirst({
      where: { id, userId }
    });
    
    if (!item) {
      return res.status(404).json({
        error: 'Item not found'
      });
    }
    
    await prisma.pantryItem.delete({
      where: { id }
    });
    
    // Recalculate progress
    const progress = await calculatePantryProgress(userId);
    
    res.json({
      message: 'Item deleted successfully',
      progress
    });
    
  } catch (error) {
    console.error('Delete item error:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

/**
 * Calculate pantry progress percentage based on baseline staples
 * @param userId - User ID
 * @returns Progress percentage (0-100)
 */
async function calculatePantryProgress(userId: string): Promise<number> {
  try {
    const pantryItems = await prisma.pantryItem.findMany({
      where: { userId },
      select: { name: true, quantity: true }
    });
    
    // Normalize item names for comparison
    const normalizedPantryItems = pantryItems.map(item => 
      item.name.toLowerCase().trim()
    );
    
    // Count how many baseline staples are present
    let staplesPresent = 0;
    
    for (const staple of BASELINE_STAPLES) {
      const normalizedStaple = staple.toLowerCase().trim();
      
      // Check for exact match or partial match
      const hasStaple = normalizedPantryItems.some(itemName => 
        itemName.includes(normalizedStaple) || normalizedStaple.includes(itemName)
      );
      
      if (hasStaple) {
        staplesPresent++;
      }
    }
    
    // Calculate percentage
    const progress = (staplesPresent / BASELINE_STAPLES.length) * 100;
    return Math.round(progress);
    
  } catch (error) {
    console.error('Error calculating pantry progress:', error);
    return 0;
  }
}

export default router;
