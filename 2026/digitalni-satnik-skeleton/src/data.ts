import type { City, ClothingCategory, ClothingItem } from './types';

export const CATEGORIES: { value: ClothingCategory; label: string; short: string }[] = [
  { value: 'tricko', label: 'Tričko / top', short: 'Topy' },
  { value: 'kalhoty', label: 'Kalhoty / sukně', short: 'Spodní díly' },
  { value: 'mikina', label: 'Mikina / svetr', short: 'Mikiny' },
  { value: 'bunda', label: 'Bunda / kabát', short: 'Bundy' },
  { value: 'boty', label: 'Boty', short: 'Boty' },
  { value: 'doplnek', label: 'Doplněk', short: 'Doplňky' },
];

export const CITIES: [City, ...City[]] = [
  { name: 'Praha', latitude: 50.0755, longitude: 14.4378 },
  { name: 'Brno', latitude: 49.1951, longitude: 16.6068 },
  { name: 'Ostrava', latitude: 49.8209, longitude: 18.2625 },
  { name: 'Plzeň', latitude: 49.7384, longitude: 13.3736 },
  { name: 'Liberec', latitude: 50.7671, longitude: 15.0562 },
  { name: 'Olomouc', latitude: 49.5938, longitude: 17.2509 },
];

// Ukázkové položky lze upravit nebo smazat. Uloží se pouze při prvním spuštění.
export const STARTER_ITEMS: ClothingItem[] = [
  { id: 'example-1', name: 'Bílé tričko', category: 'tricko', color: 'Bílá', minTemp: 10, maxTemp: 35, waterproof: false, note: '', example: true },
  { id: 'example-2', name: 'Oblíbené džíny', category: 'kalhoty', color: 'Modrá', minTemp: -5, maxTemp: 27, waterproof: false, note: '', example: true },
  { id: 'example-3', name: 'Pohodlná mikina', category: 'mikina', color: 'Béžová', minTemp: 5, maxTemp: 20, waterproof: false, note: '', example: true },
  { id: 'example-4', name: 'Lehká bunda', category: 'bunda', color: 'Zelená', minTemp: -5, maxTemp: 18, waterproof: true, note: '', example: true },
  { id: 'example-5', name: 'Každodenní tenisky', category: 'boty', color: 'Bílá', minTemp: 0, maxTemp: 32, waterproof: false, note: '', example: true },
];

export function isClothingCategory(value: string): value is ClothingCategory {
  return CATEGORIES.some((category) => category.value === value);
}

export function categoryLabel(value: ClothingCategory): string {
  return CATEGORIES.find((category) => category.value === value)?.label ?? 'Ostatní';
}
