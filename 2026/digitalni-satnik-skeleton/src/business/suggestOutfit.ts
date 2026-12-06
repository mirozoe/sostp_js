import type { ClothingCategory, ClothingItem } from '../types';

export interface OutfitSuggestion {
  items: ClothingItem[];
  warnings: string[];
  layer: 'bunda' | 'mikina' | null;
}

// Cvičení: pravidla můžete změnit nebo napsat celou funkci znovu.
// Teplotní rozsahy jsou včetně obou mezí a déšť znamená alespoň 50 %.
export function suggestOutfit(items: ClothingItem[], temperature: number, rainProbability = 0): OutfitSuggestion {
  if (!Number.isFinite(temperature)) return { items: [], warnings: ['Nejdřív vyber počasí.'], layer: null };

  const suitable = items.filter((item) => Number.isFinite(item.minTemp) && Number.isFinite(item.maxTemp)
    && temperature >= item.minTemp && temperature <= item.maxTemp);
  const rainy = Number.isFinite(rainProbability) && rainProbability >= 50;
  const chosen: ClothingItem[] = [];
  const warnings: string[] = [];

  const basics: [ClothingCategory, string][] = [['tricko', 'top'], ['kalhoty', 'spodní díl'], ['boty', 'boty']];
  for (const [category, label] of basics) {
    const item = suitable.find((candidate) => candidate.category === category);
    if (item) chosen.push(item);
    else warnings.push(`Pro tuto teplotu nemáš vhodný ${label}.`);
  }

  const layer = temperature < 10 ? 'bunda' : temperature < 20 ? 'mikina' : null;
  const layers = suitable.filter((item) => item.category === 'bunda' || item.category === 'mikina');
  let outer: ClothingItem | null = null;
  if (rainy) outer = layers.find((item) => item.waterproof) ?? null;
  if (!outer && layer) outer = layers.find((item) => item.category === layer)
    ?? layers.find((item) => item.category !== layer) ?? null;
  if (outer) chosen.push(outer);
  else if (layer) warnings.push('Pro tuto teplotu nemáš vhodnou vrchní vrstvu.');

  if (rainy && !chosen.some((item) => item.waterproof)) {
    const protection = suitable.find((item) => item.waterproof && !chosen.some((selected) => selected.id === item.id));
    if (protection) chosen.push(protection);
    else warnings.push('Může pršet. Vhodnou nepromokavou položku v šatníku nemáš.');
  }

  return { items: chosen, warnings, layer };
}
