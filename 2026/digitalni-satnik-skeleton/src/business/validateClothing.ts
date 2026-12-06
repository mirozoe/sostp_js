import { isClothingCategory } from '../data';
import type { ClothingErrors, ClothingFormValues, ClothingInput } from '../types';

// Cvičení: zkuste tuto funkci napsat znovu. Testy najdete vedle ní.
export function validateClothing(values: ClothingFormValues): ClothingErrors {
}

export function normalizeClothing(values: ClothingFormValues): ClothingInput {
  if (!isClothingCategory(values.category)) throw new Error('Neplatná kategorie oblečení.');
  return {
    name: String(values.name).trim(),
    category: values.category,
    color: String(values.color).trim(),
    minTemp: Number(values.minTemp),
    maxTemp: Number(values.maxTemp),
    waterproof: Boolean(values.waterproof),
    note: String(values.note ?? '').trim(),
  };
}
