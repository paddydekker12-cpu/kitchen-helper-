// =============================================================================
// Unit Normalization Utilities
// =============================================================================
// These utilities help convert between different units for consistent storage
// and display across the Kitchen Helper app

// =============================================================================
// TYPES
// =============================================================================

export interface ConversionResult {
  value: number;
  unit: string;
  originalValue: number;
  originalUnit: string;
}

export type UnitCategory = 'weight' | 'volume' | 'count' | 'length' | 'temperature';

// =============================================================================
// UNIT DEFINITIONS
// =============================================================================

const UNIT_CONVERSIONS: Record<string, {
  category: UnitCategory;
  baseUnit: string;
  factor: number;
}> = {
  // Weight units (base: grams)
  'g': { category: 'weight', baseUnit: 'g', factor: 1 },
  'gram': { category: 'weight', baseUnit: 'g', factor: 1 },
  'grams': { category: 'weight', baseUnit: 'g', factor: 1 },
  'kg': { category: 'weight', baseUnit: 'g', factor: 1000 },
  'kilogram': { category: 'weight', baseUnit: 'g', factor: 1000 },
  'kilograms': { category: 'weight', baseUnit: 'g', factor: 1000 },
  'oz': { category: 'weight', baseUnit: 'g', factor: 28.3495 },
  'ounce': { category: 'weight', baseUnit: 'g', factor: 28.3495 },
  'ounces': { category: 'weight', baseUnit: 'g', factor: 28.3495 },
  'lb': { category: 'weight', baseUnit: 'g', factor: 453.592 },
  'pound': { category: 'weight', baseUnit: 'g', factor: 453.592 },
  'pounds': { category: 'weight', baseUnit: 'g', factor: 453.592 },

  // Volume units (base: milliliters)
  'ml': { category: 'volume', baseUnit: 'ml', factor: 1 },
  'milliliter': { category: 'volume', baseUnit: 'ml', factor: 1 },
  'milliliters': { category: 'volume', baseUnit: 'ml', factor: 1 },
  'l': { category: 'volume', baseUnit: 'ml', factor: 1000 },
  'liter': { category: 'volume', baseUnit: 'ml', factor: 1000 },
  'liters': { category: 'volume', baseUnit: 'ml', factor: 1000 },
  'tsp': { category: 'volume', baseUnit: 'ml', factor: 4.92892 },
  'teaspoon': { category: 'volume', baseUnit: 'ml', factor: 4.92892 },
  'teaspoons': { category: 'volume', baseUnit: 'ml', factor: 4.92892 },
  'Tbsp': { category: 'volume', baseUnit: 'ml', factor: 14.7868 },
  'tbsp': { category: 'volume', baseUnit: 'ml', factor: 14.7868 },
  'tablespoon': { category: 'volume', baseUnit: 'ml', factor: 14.7868 },
  'tablespoons': { category: 'volume', baseUnit: 'ml', factor: 14.7868 },
  'cup': { category: 'volume', baseUnit: 'ml', factor: 236.588 },
  'cups': { category: 'volume', baseUnit: 'ml', factor: 236.588 },
  'fl oz': { category: 'volume', baseUnit: 'ml', factor: 29.5735 },
  'fluid ounce': { category: 'volume', baseUnit: 'ml', factor: 29.5735 },
  'fluid ounces': { category: 'volume', baseUnit: 'ml', factor: 29.5735 },
  'pint': { category: 'volume', baseUnit: 'ml', factor: 473.176 },
  'pints': { category: 'volume', baseUnit: 'ml', factor: 473.176 },
  'quart': { category: 'volume', baseUnit: 'ml', factor: 946.353 },
  'quarts': { category: 'volume', baseUnit: 'ml', factor: 946.353 },

  // Count units (no conversion needed)
  'count': { category: 'count', baseUnit: 'count', factor: 1 },
  'piece': { category: 'count', baseUnit: 'count', factor: 1 },
  'pieces': { category: 'count', baseUnit: 'count', factor: 1 },
  'item': { category: 'count', baseUnit: 'count', factor: 1 },
  'items': { category: 'count', baseUnit: 'count', factor: 1 },
  'slice': { category: 'count', baseUnit: 'count', factor: 1 },
  'slices': { category: 'count', baseUnit: 'count', factor: 1 },
  'clove': { category: 'count', baseUnit: 'count', factor: 1 },
  'cloves': { category: 'count', baseUnit: 'count', factor: 1 },

  // Length units (base: millimeters)
  'mm': { category: 'length', baseUnit: 'mm', factor: 1 },
  'millimeter': { category: 'length', baseUnit: 'mm', factor: 1 },
  'millimeters': { category: 'length', baseUnit: 'mm', factor: 1 },
  'cm': { category: 'length', baseUnit: 'mm', factor: 10 },
  'centimeter': { category: 'length', baseUnit: 'mm', factor: 10 },
  'centimeters': { category: 'length', baseUnit: 'mm', factor: 10 },
  'm': { category: 'length', baseUnit: 'mm', factor: 1000 },
  'meter': { category: 'length', baseUnit: 'mm', factor: 1000 },
  'meters': { category: 'length', baseUnit: 'mm', factor: 1000 },
};

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

function normalizeUnit(unit: string): string {
  return unit.toLowerCase().trim();
}

function roundToDecimals(value: number, decimals: number = 2): number {
  return Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals);
}

// =============================================================================
// MAIN CONVERSION FUNCTIONS
// =============================================================================

/**
 * Convert a value from one unit to another within the same category
 * @param value - The numeric value to convert
 * @param fromUnit - The source unit
 * @param toUnit - The target unit
 * @param decimals - Number of decimal places to round to (default: 2)
 * @returns ConversionResult with the converted value and metadata
 */
export function convertUnit(
  value: number,
  fromUnit: string,
  toUnit: string,
  decimals: number = 2
): ConversionResult {
  const normalizedFrom = normalizeUnit(fromUnit);
  const normalizedTo = normalizeUnit(toUnit);

  // Handle same unit
  if (normalizedFrom === normalizedTo) {
    return {
      value: roundToDecimals(value, decimals),
      unit: toUnit,
      originalValue: value,
      originalUnit: fromUnit,
    };
  }

  const fromDef = UNIT_CONVERSIONS[normalizedFrom];
  const toDef = UNIT_CONVERSIONS[normalizedTo];

  if (!fromDef || !toDef) {
    throw new Error(`Unknown unit: ${fromUnit} or ${toUnit}`);
  }

  if (fromDef.category !== toDef.category) {
    throw new Error(`Cannot convert between different categories: ${fromDef.category} and ${toDef.category}`);
  }

  // Convert to base unit, then to target unit
  const baseValue = value * fromDef.factor;
  const convertedValue = baseValue / toDef.factor;

  return {
    value: roundToDecimals(convertedValue, decimals),
    unit: toUnit,
    originalValue: value,
    originalUnit: fromUnit,
  };
}

/**
 * Get the category of a unit
 * @param unit - The unit to categorize
 * @returns The category of the unit
 */
export function getUnitCategory(unit: string): UnitCategory | null {
  const normalized = normalizeUnit(unit);
  const definition = UNIT_CONVERSIONS[normalized];
  return definition?.category || null;
}

/**
 * Get all units in a specific category
 * @param category - The category to get units for
 * @returns Array of unit names in the category
 */
export function getUnitsInCategory(category: UnitCategory): string[] {
  return Object.entries(UNIT_CONVERSIONS)
    .filter(([_, def]) => def.category === category)
    .map(([unit, _]) => unit);
}

/**
 * Check if two units can be converted between each other
 * @param unit1 - First unit
 * @param unit2 - Second unit
 * @returns True if conversion is possible
 */
export function canConvertUnits(unit1: string, unit2: string): boolean {
  const category1 = getUnitCategory(unit1);
  const category2 = getUnitCategory(unit2);
  return category1 !== null && category1 === category2;
}

/**
 * Get the base unit for a given unit
 * @param unit - The unit to get base unit for
 * @returns The base unit or null if not found
 */
export function getBaseUnit(unit: string): string | null {
  const normalized = normalizeUnit(unit);
  const definition = UNIT_CONVERSIONS[normalized];
  return definition?.baseUnit || null;
}

/**
 * Convert to the base unit for a category
 * @param value - The value to convert
 * @param unit - The source unit
 * @returns The value in base units
 */
export function convertToBaseUnit(value: number, unit: string): number {
  const normalized = normalizeUnit(unit);
  const definition = UNIT_CONVERSIONS[normalized];
  
  if (!definition) {
    throw new Error(`Unknown unit: ${unit}`);
  }

  return value * definition.factor;
}

/**
 * Convert from base unit to a specific unit
 * @param value - The value in base units
 * @param unit - The target unit
 * @returns The value in the target unit
 */
export function convertFromBaseUnit(value: number, unit: string): number {
  const normalized = normalizeUnit(unit);
  const definition = UNIT_CONVERSIONS[normalized];
  
  if (!definition) {
    throw new Error(`Unknown unit: ${unit}`);
  }

  return value / definition.factor;
}

// =============================================================================
// CONVENIENCE FUNCTIONS FOR COMMON CONVERSIONS
// =============================================================================

/**
 * Convert grams to kilograms
 */
export function gramsToKilograms(grams: number): number {
  return roundToDecimals(grams / 1000, 3);
}

/**
 * Convert kilograms to grams
 */
export function kilogramsToGrams(kilograms: number): number {
  return Math.round(kilograms * 1000);
}

/**
 * Convert milliliters to liters
 */
export function millilitersToLiters(ml: number): number {
  return roundToDecimals(ml / 1000, 3);
}

/**
 * Convert liters to milliliters
 */
export function litersToMilliliters(liters: number): number {
  return Math.round(liters * 1000);
}

/**
 * Convert teaspoons to tablespoons
 */
export function teaspoonsToTablespoons(tsp: number): number {
  return roundToDecimals(tsp / 3, 2);
}

/**
 * Convert tablespoons to cups
 */
export function tablespoonsToCups(tbsp: number): number {
  return roundToDecimals(tbsp / 16, 2);
}

/**
 * Convert teaspoons to cups
 */
export function teaspoonsToCups(tsp: number): number {
  return roundToDecimals(tsp / 48, 2);
}
