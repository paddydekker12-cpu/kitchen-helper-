import { Unit } from '../validation/pantry';

// Unit groups for conversion validation
export const UNIT_GROUPS = {
  MASS: ['g', 'kg', 'mg', 'oz', 'lb'] as const,
  VOLUME: ['ml', 'l', 'fl oz', 'pt', 'qt', 'gal'] as const,
  SPOONS: ['tsp', 'tbsp', 'cup'] as const,
  PIECE: ['piece', 'pcs'] as const,
} as const;

export type UnitGroup = keyof typeof UNIT_GROUPS;

// Conversion rates to base units (g for mass, ml for volume, tsp for spoons, piece for piece)
const CONVERSION_RATES: Record<string, number> = {
  // Mass (base: g)
  'mg': 0.001,
  'g': 1,
  'kg': 1000,
  'oz': 28.3495,
  'lb': 453.592,
  
  // Volume (base: ml)
  'ml': 1,
  'l': 1000,
  'fl oz': 29.5735,
  'pt': 473.176,
  'qt': 946.353,
  'gal': 3785.41,
  
  // Spoons (base: tsp)
  'tsp': 1,
  'tbsp': 3,
  'cup': 48,
  
  // Piece (base: piece)
  'piece': 1,
  'pcs': 1,
};

export class ConversionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConversionError';
  }
}

/**
 * Check if two units can be converted between each other
 */
export function canConvert(from: Unit, to: Unit): boolean {
  return getUnitGroup(from) === getUnitGroup(to);
}

/**
 * Get the unit group for a given unit
 */
export function getUnitGroup(unit: Unit): UnitGroup | null {
  for (const [groupName, units] of Object.entries(UNIT_GROUPS)) {
    if (units.includes(unit as any)) {
      return groupName as UnitGroup;
    }
  }
  return null;
}

/**
 * Convert quantity from one unit to another
 * Throws ConversionError if units are incompatible
 */
export function convert(quantity: number, from: Unit, to: Unit): number {
  if (from === to) {
    return quantity;
  }
  
  if (!canConvert(from, to)) {
    throw new ConversionError(
      `Cannot convert from ${from} to ${to} - incompatible unit groups`
    );
  }
  
  const fromRate = CONVERSION_RATES[from];
  const toRate = CONVERSION_RATES[to];
  
  if (fromRate === undefined || toRate === undefined) {
    throw new ConversionError(`Unknown unit: ${from} or ${to}`);
  }
  
  // Convert to base unit, then to target unit
  const baseQuantity = quantity * fromRate;
  const convertedQuantity = baseQuantity / toRate;
  
  return convertedQuantity;
}

/**
 * Round quantity to reasonable precision based on unit
 */
export function roundQuantity(quantity: number, unit: Unit): number {
  const group = getUnitGroup(unit);
  
  switch (group) {
    case 'MASS':
      // Round to 1 decimal for mass
      return Math.round(quantity * 10) / 10;
    case 'VOLUME':
      // Round to 1 decimal for volume
      return Math.round(quantity * 10) / 10;
    case 'SPOONS':
      // Round to 2 decimals for spoons (more precise)
      return Math.round(quantity * 100) / 100;
    case 'PIECE':
      // Round to whole numbers for pieces
      return Math.round(quantity);
    default:
      return Math.round(quantity * 100) / 100;
  }
}

/**
 * Convert and round quantity
 */
export function convertAndRound(quantity: number, from: Unit, to: Unit): number {
  const converted = convert(quantity, from, to);
  return roundQuantity(converted, to);
}

/**
 * Normalize unit to a standard form within its group
 */
export function normalizeUnit(unit: Unit): Unit {
  const group = getUnitGroup(unit);
  
  switch (group) {
    case 'MASS':
      return 'g';
    case 'VOLUME':
      return 'ml';
    case 'SPOONS':
      return 'tsp';
    case 'PIECE':
      return 'piece';
    default:
      return unit;
  }
}

/**
 * Get display-friendly unit name
 */
export function getUnitDisplayName(unit: Unit): string {
  const displayNames: Record<Unit, string> = {
    'g': 'grams',
    'kg': 'kilograms',
    'mg': 'milligrams',
    'ml': 'milliliters',
    'l': 'liters',
    'tsp': 'teaspoons',
    'tbsp': 'tablespoons',
    'cup': 'cups',
    'piece': 'pieces',
    'pcs': 'pieces',
    'oz': 'ounces',
    'lb': 'pounds',
    'fl oz': 'fluid ounces',
    'pt': 'pints',
    'qt': 'quarts',
    'gal': 'gallons',
  };
  
  return displayNames[unit] || unit;
}