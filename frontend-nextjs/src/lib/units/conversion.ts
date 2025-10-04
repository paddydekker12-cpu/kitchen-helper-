import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export type UnitGroup = 'MASS' | 'VOLUME' | 'LENGTH' | 'COUNT' | 'TEMPERATURE';

export interface ConversionResult {
  convertedQuantity: number;
  unit: string;
  factor: number;
  success: boolean;
  error?: string;
}

export interface ConversionOptions {
  allowCrossGroup?: boolean;
  precision?: number;
}

/**
 * Convert a quantity from one unit to another
 * @param quantity - The quantity to convert
 * @param fromUnit - The source unit
 * @param toUnit - The target unit
 * @param options - Conversion options
 * @returns ConversionResult with converted quantity and metadata
 */
export async function convertUnit(
  quantity: number,
  fromUnit: string,
  toUnit: string,
  options: ConversionOptions = {}
): Promise<ConversionResult> {
  const { allowCrossGroup = false, precision = 3 } = options;

  // Same unit - no conversion needed
  if (fromUnit === toUnit) {
    return {
      convertedQuantity: quantity,
      unit: toUnit,
      factor: 1,
      success: true,
    };
  }

  try {
    // Look up conversion in database
    const conversion = await prisma.unitConversion.findUnique({
      where: {
        fromUnit_toUnit: {
          fromUnit,
          toUnit,
        },
      },
    });

    if (conversion) {
      const convertedQuantity = Number((quantity * conversion.factor).toFixed(precision));
      return {
        convertedQuantity,
        unit: toUnit,
        factor: Number(conversion.factor),
        success: true,
      };
    }

    // Try reverse conversion
    const reverseConversion = await prisma.unitConversion.findUnique({
      where: {
        fromUnit_toUnit: {
          fromUnit: toUnit,
          toUnit: fromUnit,
        },
      },
    });

    if (reverseConversion) {
      const convertedQuantity = Number((quantity / reverseConversion.factor).toFixed(precision));
      return {
        convertedQuantity,
        unit: toUnit,
        factor: Number(1 / reverseConversion.factor),
        success: true,
      };
    }

    // Check if units are in different groups (safety check)
    const fromGroup = await getUnitGroup(fromUnit);
    const toGroup = await getUnitGroup(toUnit);

    if (fromGroup && toGroup && fromGroup !== toGroup && !allowCrossGroup) {
      return {
        convertedQuantity: 0,
        unit: toUnit,
        factor: 0,
        success: false,
        error: `Cannot convert between different unit groups: ${fromGroup} to ${toGroup}`,
      };
    }

    return {
      convertedQuantity: 0,
      unit: toUnit,
      factor: 0,
      success: false,
      error: `No conversion found from ${fromUnit} to ${toUnit}`,
    };
  } catch (error) {
    return {
      convertedQuantity: 0,
      unit: toUnit,
      factor: 0,
      success: false,
      error: `Conversion error: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}

/**
 * Get the unit group for a given unit
 * @param unit - The unit to check
 * @returns The unit group or null if not found
 */
export async function getUnitGroup(unit: string): Promise<UnitGroup | null> {
  try {
    const conversion = await prisma.unitConversion.findFirst({
      where: {
        OR: [
          { fromUnit: unit },
          { toUnit: unit },
        ],
      },
      select: {
        group: true,
      },
    });

    return conversion?.group || null;
  } catch {
    return null;
  }
}

/**
 * Get all available units for a given group
 * @param group - The unit group
 * @returns Array of available units
 */
export async function getUnitsForGroup(group: UnitGroup): Promise<string[]> {
  try {
    const conversions = await prisma.unitConversion.findMany({
      where: { group },
      select: {
        fromUnit: true,
        toUnit: true,
      },
    });

    const units = new Set<string>();
    conversions.forEach(conv => {
      units.add(conv.fromUnit);
      units.add(conv.toUnit);
    });

    return Array.from(units);
  } catch {
    return [];
  }
}

/**
 * Check if two units can be converted
 * @param fromUnit - Source unit
 * @param toUnit - Target unit
 * @returns True if conversion is possible
 */
export async function canConvert(fromUnit: string, toUnit: string): Promise<boolean> {
  if (fromUnit === toUnit) return true;

  const result = await convertUnit(1, fromUnit, toUnit, { allowCrossGroup: false });
  return result.success;
}

/**
 * Convert multiple quantities to a common unit
 * @param quantities - Array of {quantity, unit} objects
 * @param targetUnit - The target unit to convert to
 * @returns Array of converted quantities
 */
export async function convertToCommonUnit(
  quantities: Array<{ quantity: number; unit: string }>,
  targetUnit: string
): Promise<Array<{ quantity: number; unit: string; originalQuantity: number; originalUnit: string }>> {
  const results = await Promise.all(
    quantities.map(async (q) => {
      const conversion = await convertUnit(q.quantity, q.unit, targetUnit);
      return {
        quantity: conversion.success ? conversion.convertedQuantity : q.quantity,
        unit: targetUnit,
        originalQuantity: q.quantity,
        originalUnit: q.unit,
      };
    })
  );

  return results;
}

/**
 * Find the best common unit for a set of quantities
 * @param quantities - Array of {quantity, unit} objects
 * @returns The most common unit or the first unit if no common unit found
 */
export async function findBestCommonUnit(
  quantities: Array<{ quantity: number; unit: string }>
): Promise<string> {
  if (quantities.length === 0) return 'piece';
  if (quantities.length === 1) return quantities[0].unit;

  // Group by unit
  const unitCounts = new Map<string, number>();
  quantities.forEach(q => {
    unitCounts.set(q.unit, (unitCounts.get(q.unit) || 0) + 1);
  });

  // Find the most common unit
  let bestUnit = quantities[0].unit;
  let maxCount = 0;

  for (const [unit, count] of unitCounts) {
    if (count > maxCount) {
      maxCount = count;
      bestUnit = unit;
    }
  }

  return bestUnit;
}

/**
 * Validate that a unit exists in the conversion system
 * @param unit - The unit to validate
 * @returns True if the unit exists
 */
export async function isValidUnit(unit: string): Promise<boolean> {
  try {
    const exists = await prisma.unitConversion.findFirst({
      where: {
        OR: [
          { fromUnit: unit },
          { toUnit: unit },
        ],
      },
    });

    return !!exists;
  } catch {
    return false;
  }
}

/**
 * Get all available units
 * @returns Array of all available units
 */
export async function getAllUnits(): Promise<string[]> {
  try {
    const conversions = await prisma.unitConversion.findMany({
      select: {
        fromUnit: true,
        toUnit: true,
      },
    });

    const units = new Set<string>();
    conversions.forEach(conv => {
      units.add(conv.fromUnit);
      units.add(conv.toUnit);
    });

    return Array.from(units).sort();
  } catch {
    return [];
  }
}
