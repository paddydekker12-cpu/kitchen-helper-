import { describe, it, expect, vi, beforeEach } from 'vitest';
import { convertUnit, canConvert, findBestCommonUnit } from '../conversion';

// Mock Prisma client
const mockPrisma = {
  unitConversion: {
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    findMany: vi.fn(),
  },
};

vi.mock('@prisma/client', () => ({
  PrismaClient: vi.fn(() => mockPrisma),
}));

describe('Unit Conversion', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('convertUnit', () => {
    it('should return same quantity for identical units', async () => {
      const result = await convertUnit(5, 'kg', 'kg');
      
      expect(result.success).toBe(true);
      expect(result.convertedQuantity).toBe(5);
      expect(result.unit).toBe('kg');
      expect(result.factor).toBe(1);
    });

    it('should convert between compatible units', async () => {
      mockPrisma.unitConversion.findUnique.mockResolvedValue({
        fromUnit: 'kg',
        toUnit: 'g',
        factor: 1000,
        group: 'MASS',
      });

      const result = await convertUnit(2, 'kg', 'g');
      
      expect(result.success).toBe(true);
      expect(result.convertedQuantity).toBe(2000);
      expect(result.unit).toBe('g');
      expect(result.factor).toBe(1000);
    });

    it('should handle reverse conversions', async () => {
      mockPrisma.unitConversion.findUnique
        .mockResolvedValueOnce(null) // No direct conversion
        .mockResolvedValueOnce({
          fromUnit: 'g',
          toUnit: 'kg',
          factor: 0.001,
          group: 'MASS',
        });

      const result = await convertUnit(1500, 'g', 'kg');
      
      expect(result.success).toBe(true);
      expect(result.convertedQuantity).toBe(1.5);
      expect(result.unit).toBe('kg');
      expect(result.factor).toBe(1000); // 1 / 0.001
    });

    it('should reject cross-group conversions by default', async () => {
      mockPrisma.unitConversion.findUnique.mockResolvedValue(null);
      mockPrisma.unitConversion.findFirst
        .mockResolvedValueOnce({ group: 'MASS' })
        .mockResolvedValueOnce({ group: 'VOLUME' });

      const result = await convertUnit(1, 'kg', 'L');
      
      expect(result.success).toBe(false);
      expect(result.error).toContain('Cannot convert between different unit groups');
    });

    it('should allow cross-group conversions when explicitly allowed', async () => {
      mockPrisma.unitConversion.findUnique.mockResolvedValue(null);
      mockPrisma.unitConversion.findFirst
        .mockResolvedValueOnce({ group: 'MASS' })
        .mockResolvedValueOnce({ group: 'VOLUME' });

      const result = await convertUnit(1, 'kg', 'L', { allowCrossGroup: true });
      
      expect(result.success).toBe(false);
      expect(result.error).toContain('No conversion found');
    });

    it('should handle precision correctly', async () => {
      mockPrisma.unitConversion.findUnique.mockResolvedValue({
        fromUnit: 'tsp',
        toUnit: 'tbsp',
        factor: 0.333333,
        group: 'VOLUME',
      });

      const result = await convertUnit(1, 'tsp', 'tbsp', { precision: 2 });
      
      expect(result.success).toBe(true);
      expect(result.convertedQuantity).toBe(0.33);
    });
  });

  describe('canConvert', () => {
    it('should return true for identical units', async () => {
      const result = await canConvert('kg', 'kg');
      expect(result).toBe(true);
    });

    it('should return true for convertible units', async () => {
      mockPrisma.unitConversion.findUnique.mockResolvedValue({
        fromUnit: 'kg',
        toUnit: 'g',
        factor: 1000,
        group: 'MASS',
      });

      const result = await canConvert('kg', 'g');
      expect(result).toBe(true);
    });

    it('should return false for non-convertible units', async () => {
      mockPrisma.unitConversion.findUnique.mockResolvedValue(null);
      mockPrisma.unitConversion.findFirst.mockResolvedValue(null);

      const result = await canConvert('kg', 'invalid');
      expect(result).toBe(false);
    });
  });

  describe('findBestCommonUnit', () => {
    it('should return the most common unit', async () => {
      const quantities = [
        { quantity: 2, unit: 'kg' },
        { quantity: 1, unit: 'kg' },
        { quantity: 3, unit: 'g' },
        { quantity: 1, unit: 'kg' },
      ];

      const result = await findBestCommonUnit(quantities);
      expect(result).toBe('kg');
    });

    it('should return the first unit if no common unit exists', async () => {
      const quantities = [
        { quantity: 2, unit: 'kg' },
        { quantity: 1, unit: 'L' },
        { quantity: 3, unit: 'cup' },
      ];

      const result = await findBestCommonUnit(quantities);
      expect(result).toBe('kg');
    });

    it('should handle empty array', async () => {
      const result = await findBestCommonUnit([]);
      expect(result).toBe('piece');
    });

    it('should handle single item', async () => {
      const quantities = [{ quantity: 5, unit: 'kg' }];
      const result = await findBestCommonUnit(quantities);
      expect(result).toBe('kg');
    });
  });
});
