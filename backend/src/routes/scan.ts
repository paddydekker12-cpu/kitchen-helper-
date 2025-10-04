/**
 * Scan Routes - Handle barcode, receipt OCR, and photo recognition
 * Provides endpoints for the Dynamic Pantry Scanner feature
 */

import { Router } from 'express';
import { z } from 'zod';
import { normalizeBarcode, normalizeReceiptOCR, normalizePhotoRecognition, validateItemDraft, mergeDuplicateItems } from '../lib/normalizers';
import { prisma } from '../lib/prisma';

const router = Router();

// Validation schemas
const barcodeSchema = z.object({
  barcode: z.string().min(1, 'Barcode is required'),
  quantity: z.number().min(0.1).optional().default(1)
});

const receiptSchema = z.object({
  ocrText: z.string().min(1, 'OCR text is required')
});

const photoSchema = z.object({
  imageData: z.string().min(1, 'Image data is required'),
  confidence: z.number().min(0).max(1).optional().default(0.5)
});

/**
 * POST /scan/barcode
 * Scan barcode and return normalized item data
 */
router.post('/barcode', async (req, res) => {
  try {
    const { barcode, quantity } = barcodeSchema.parse(req.body);
    
    const item = normalizeBarcode(barcode, quantity);
    if (!item) {
      return res.status(404).json({ 
        error: 'Barcode not found',
        barcode 
      });
    }
    
    const validatedItem = validateItemDraft(item);
    
    // Log scan event
    await prisma.scanEvent.create({
      data: {
        type: 'BARCODE',
        rawPayload: JSON.stringify({ barcode, quantity }),
        parsedItems: JSON.stringify([validatedItem])
      }
    });
    
    res.json({ 
      items: [validatedItem],
      message: 'Barcode scanned successfully'
    });
    
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ 
        error: 'Invalid input',
        details: error.errors 
      });
    }
    
    console.error('Barcode scan error:', error);
    res.status(500).json({ 
      error: 'Internal server error' 
    });
  }
});

/**
 * POST /scan/receipt
 * Process OCR text from receipt and return parsed items
 */
router.post('/receipt', async (req, res) => {
  try {
    const { ocrText } = receiptSchema.parse(req.body);
    
    const items = normalizeReceiptOCR(ocrText);
    const validatedItems = items.map(validateItemDraft);
    const mergedItems = mergeDuplicateItems(validatedItems);
    
    // Log scan event
    await prisma.scanEvent.create({
      data: {
        type: 'RECEIPT',
        rawPayload: JSON.stringify({ ocrText }),
        parsedItems: JSON.stringify(mergedItems)
      }
    });
    
    res.json({ 
      items: mergedItems,
      message: `Parsed ${mergedItems.length} items from receipt`,
      totalLines: ocrText.split('\n').length
    });
    
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ 
        error: 'Invalid input',
        details: error.errors 
      });
    }
    
    console.error('Receipt scan error:', error);
    res.status(500).json({ 
      error: 'Internal server error' 
    });
  }
});

/**
 * POST /scan/photo
 * Process photo for item recognition
 */
router.post('/photo', async (req, res) => {
  try {
    const { imageData, confidence } = photoSchema.parse(req.body);
    
    const item = normalizePhotoRecognition(imageData, confidence);
    if (!item) {
      return res.status(404).json({ 
        error: 'Unable to recognize item in photo',
        confidence 
      });
    }
    
    const validatedItem = validateItemDraft(item);
    
    // Log scan event
    await prisma.scanEvent.create({
      data: {
        type: 'PHOTO',
        rawPayload: JSON.stringify({ imageData: imageData.substring(0, 100) + '...', confidence }),
        parsedItems: JSON.stringify([validatedItem])
      }
    });
    
    res.json({ 
      items: [validatedItem],
      message: 'Photo processed successfully',
      confidence
    });
    
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ 
        error: 'Invalid input',
        details: error.errors 
      });
    }
    
    console.error('Photo scan error:', error);
    res.status(500).json({ 
      error: 'Internal server error' 
    });
  }
});

/**
 * GET /scan/history
 * Get recent scan events
 */
router.get('/history', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const type = req.query.type as string;
    
    const where = type ? { type } : {};
    
    const events = await prisma.scanEvent.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: Math.min(limit, 50),
      select: {
        id: true,
        type: true,
        createdAt: true,
        parsedItems: true
      }
    });
    
    const formattedEvents = events.map(event => ({
      ...event,
      parsedItems: JSON.parse(event.parsedItems),
      itemCount: JSON.parse(event.parsedItems).length
    }));
    
    res.json({ 
      events: formattedEvents,
      total: formattedEvents.length
    });
    
  } catch (error) {
    console.error('Scan history error:', error);
    res.status(500).json({ 
      error: 'Internal server error' 
    });
  }
});

export default router;
