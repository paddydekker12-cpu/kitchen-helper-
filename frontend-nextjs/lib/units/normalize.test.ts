import { describe, it, expect } from 'vitest';
import {
  convertUnit,
  getUnitCategory,
  getUnitsInCategory,
  canConvertUnits,
  getBaseUnit,
  convertToBaseUnit,
  convertFromBaseUnit,
  gramsToKilograms,
  kilogramsToGrams,
  millilitersToLiters,
  litersToMilliliters,
  teaspoonsToTablespoons,
  tablespoonsToCups,
  teaspoonsToCups,
} from './normalize';

describe('Unit Normalization', () => {
  describe('convertUnit', () => {
    it('should convert between weight units correctly', () => {
      // Grams to kilograms
      const result1 = convertUnit(1500, 'g', 'kg');
      expect(result1.value).toBe(1.5);
      expect(result1.unit).toBe('kg');

      // Kilograms to grams
      const result2 = convertUnit(2.5, 'kg', 'g');
      expect(result2.value).toBe(2500);
      expect(result2.unit).toBe('g');

      // Grams to ounces
      const result3 = convertUnit(100, 'g', 'oz');
      expect(result3.value).toBe(3.53);
      expect(result3.unit).toBe('oz');

      // Pounds to kilograms
      const result4 = convertUnit(1, 'lb', 'kg');
      expect(result4.value).toBe(0.45);
      expect(result4.unit).toBe('kg');
    });

    it('should convert between volume units correctly', () => {
      // Milliliters to liters
      const result1 = convertUnit(1500, 'ml', 'l');
      expect(result1.value).toBe(1.5);
      expect(result1.unit).toBe('l');

      // Liters to milliliters
      const result2 = convertUnit(2.5, 'l', 'ml');
      expect(result2.value).toBe(2500);
      expect(result2.unit).toBe('ml');

      // Teaspoons to tablespoons
      const result3 = convertUnit(6, 'tsp', 'Tbsp');
      expect(result3.value).toBe(2);
      expect(result3.unit).toBe('Tbsp');

      // Tablespoons to cups
      const result4 = convertUnit(16, 'Tbsp', 'cup');
      expect(result4.value).toBe(1);
      expect(result4.unit).toBe('cup');

      // Cups to milliliters
      const result5 = convertUnit(1, 'cup', 'ml');
      expect(result5.value).toBe(236.59);
      expect(result5.unit).toBe('ml');
    });

    it('should handle count units (no conversion)', () => {
      const result = convertUnit(5, 'count', 'piece');
      expect(result.value).toBe(5);
      expect(result.unit).toBe('piece');
    });

    it('should handle same unit conversion', () => {
      const result = convertUnit(100, 'g', 'g');
      expect(result.value).toBe(100);
      expect(result.unit).toBe('g');
    });

    it('should throw error for incompatible units', () => {
      expect(() => {
        convertUnit(100, 'g', 'ml');
      }).toThrow('Cannot convert between different categories');
    });

    it('should throw error for unknown units', () => {
      expect(() => {
        convertUnit(100, 'unknown', 'g');
      }).toThrow('Unknown unit');
    });

    it('should preserve original values in result', () => {
      const result = convertUnit(1000, 'g', 'kg');
      expect(result.originalValue).toBe(1000);
      expect(result.originalUnit).toBe('g');
    });
  });

  describe('getUnitCategory', () => {
    it('should return correct categories', () => {
      expect(getUnitCategory('g')).toBe('weight');
      expect(getUnitCategory('kg')).toBe('weight');
      expect(getUnitCategory('ml')).toBe('volume');
      expect(getUnitCategory('l')).toBe('volume');
      expect(getUnitCategory('count')).toBe('count');
      expect(getUnitCategory('slice')).toBe('count');
      expect(getUnitCategory('mm')).toBe('length');
    });

    it('should handle case insensitive input', () => {
      expect(getUnitCategory('G')).toBe('weight');
      expect(getUnitCategory('KG')).toBe('weight');
      expect(getUnitCategory('Gram')).toBe('weight');
    });

    it('should return null for unknown units', () => {
      expect(getUnitCategory('unknown')).toBeNull();
      expect(getUnitCategory('xyz')).toBeNull();
    });
  });

  describe('getUnitsInCategory', () => {
    it('should return all units in weight category', () => {
      const weightUnits = getUnitsInCategory('weight');
      expect(weightUnits).toContain('g');
      expect(weightUnits).toContain('kg');
      expect(weightUnits).toContain('oz');
      expect(weightUnits).toContain('lb');
    });

    it('should return all units in volume category', () => {
      const volumeUnits = getUnitsInCategory('volume');
      expect(volumeUnits).toContain('ml');
      expect(volumeUnits).toContain('l');
      expect(volumeUnits).toContain('tsp');
      expect(volumeUnits).toContain('Tbsp');
      expect(volumeUnits).toContain('cup');
    });

    it('should return all units in count category', () => {
      const countUnits = getUnitsInCategory('count');
      expect(countUnits).toContain('count');
      expect(countUnits).toContain('piece');
      expect(countUnits).toContain('slice');
      expect(countUnits).toContain('clove');
    });
  });

  describe('canConvertUnits', () => {
    it('should return true for compatible units', () => {
      expect(canConvertUnits('g', 'kg')).toBe(true);
      expect(canConvertUnits('ml', 'l')).toBe(true);
      expect(canConvertUnits('tsp', 'Tbsp')).toBe(true);
      expect(canConvertUnits('count', 'piece')).toBe(true);
    });

    it('should return false for incompatible units', () => {
      expect(canConvertUnits('g', 'ml')).toBe(false);
      expect(canConvertUnits('kg', 'tsp')).toBe(false);
      expect(canConvertUnits('count', 'g')).toBe(false);
    });

    it('should return false for unknown units', () => {
      expect(canConvertUnits('unknown', 'g')).toBe(false);
      expect(canConvertUnits('g', 'unknown')).toBe(false);
      expect(canConvertUnits('unknown', 'unknown')).toBe(false);
    });
  });

  describe('getBaseUnit', () => {
    it('should return correct base units', () => {
      expect(getBaseUnit('g')).toBe('g');
      expect(getBaseUnit('kg')).toBe('g');
      expect(getBaseUnit('ml')).toBe('ml');
      expect(getBaseUnit('l')).toBe('ml');
      expect(getBaseUnit('count')).toBe('count');
      expect(getBaseUnit('slice')).toBe('count');
    });

    it('should return null for unknown units', () => {
      expect(getBaseUnit('unknown')).toBeNull();
    });
  });

  describe('convertToBaseUnit', () => {
    it('should convert to base units correctly', () => {
      expect(convertToBaseUnit(1, 'kg')).toBe(1000);
      expect(convertToBaseUnit(2.5, 'l')).toBe(2500);
      expect(convertToBaseUnit(1, 'g')).toBe(1);
      expect(convertToBaseUnit(1, 'ml')).toBe(1);
    });
  });

  describe('convertFromBaseUnit', () => {
    it('should convert from base units correctly', () => {
      expect(convertFromBaseUnit(1000, 'kg')).toBe(1);
      expect(convertFromBaseUnit(2500, 'l')).toBe(2.5);
      expect(convertFromBaseUnit(1, 'g')).toBe(1);
      expect(convertFromBaseUnit(1, 'ml')).toBe(1);
    });
  });

  describe('Convenience Functions', () => {
    describe('gramsToKilograms', () => {
      it('should convert correctly', () => {
        expect(gramsToKilograms(1500)).toBe(1.5);
        expect(gramsToKilograms(1000)).toBe(1);
        expect(gramsToKilograms(500)).toBe(0.5);
      });
    });

    describe('kilogramsToGrams', () => {
      it('should convert correctly', () => {
        expect(kilogramsToGrams(1.5)).toBe(1500);
        expect(kilogramsToGrams(1)).toBe(1000);
        expect(kilogramsToGrams(0.5)).toBe(500);
      });
    });

    describe('millilitersToLiters', () => {
      it('should convert correctly', () => {
        expect(millilitersToLiters(1500)).toBe(1.5);
        expect(millilitersToLiters(1000)).toBe(1);
        expect(millilitersToLiters(500)).toBe(0.5);
      });
    });

    describe('litersToMilliliters', () => {
      it('should convert correctly', () => {
        expect(litersToMilliliters(1.5)).toBe(1500);
        expect(litersToMilliliters(1)).toBe(1000);
        expect(litersToMilliliters(0.5)).toBe(500);
      });
    });

    describe('teaspoonsToTablespoons', () => {
      it('should convert correctly', () => {
        expect(teaspoonsToTablespoons(6)).toBe(2);
        expect(teaspoonsToTablespoons(3)).toBe(1);
        expect(teaspoonsToTablespoons(9)).toBe(3);
      });
    });

    describe('tablespoonsToCups', () => {
      it('should convert correctly', () => {
        expect(tablespoonsToCups(16)).toBe(1);
        expect(tablespoonsToCups(8)).toBe(0.5);
        expect(tablespoonsToCups(32)).toBe(2);
      });
    });

    describe('teaspoonsToCups', () => {
      it('should convert correctly', () => {
        expect(teaspoonsToCups(48)).toBe(1);
        expect(teaspoonsToCups(24)).toBe(0.5);
        expect(teaspoonsToCups(96)).toBe(2);
      });
    });
  });

  describe('Edge Cases', () => {
    it('should handle zero values', () => {
      const result = convertUnit(0, 'g', 'kg');
      expect(result.value).toBe(0);
    });

    it('should handle very small values', () => {
      const result = convertUnit(0.001, 'kg', 'g');
      expect(result.value).toBe(1);
    });

    it('should handle very large values', () => {
      const result = convertUnit(1000000, 'g', 'kg');
      expect(result.value).toBe(1000);
    });

    it('should round to specified decimal places', () => {
      const result = convertUnit(1, 'g', 'oz', 4);
      expect(result.value).toBe(0.0353);
    });
  });
});
