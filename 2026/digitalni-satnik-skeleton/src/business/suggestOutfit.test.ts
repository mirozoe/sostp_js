import test from 'node:test';
import assert from 'node:assert/strict';
import { suggestOutfit } from './suggestOutfit';
import type { ClothingCategory, ClothingItem } from '../types';

const item = (id: string, category: ClothingCategory, minTemp: number, maxTemp: number, waterproof = false): ClothingItem => ({ id, category, minTemp, maxTemp, waterproof, name: id, color: '', note: '' });
const items = [item('top', 'tricko', 0, 40), item('pants', 'kalhoty', -10, 40), item('shoes', 'boty', -10, 40), item('sweater', 'mikina', 5, 20), item('coat', 'bunda', -10, 20, true)];

test('pro chladno doporučí bundu, pro mírné počasí mikinu', () => {
  assert.deepEqual(suggestOutfit(items, 9.9).items.map((entry) => entry.id), ['top', 'pants', 'shoes', 'coat']);
  assert.deepEqual(suggestOutfit(items, 10).items.map((entry) => entry.id), ['top', 'pants', 'shoes', 'sweater']);
  assert.deepEqual(suggestOutfit(items, 20).items.map((entry) => entry.id), ['top', 'pants', 'shoes']);
});

test('za deště upřednostní nepromokavou vrstvu', () => {
  assert.deepEqual(suggestOutfit(items, 15, 50).items.map((entry) => entry.id), ['top', 'pants', 'shoes', 'coat']);
  assert.deepEqual(suggestOutfit(items, 15, 49).items.map((entry) => entry.id), ['top', 'pants', 'shoes', 'sweater']);
});

test('teplotní rozsahy zahrnují obě hranice', () => {
  assert.ok(suggestOutfit([item('x', 'tricko', 5, 10)], 5).items.some((entry) => entry.id === 'x'));
  assert.ok(suggestOutfit([item('x', 'tricko', 5, 10)], 10).items.some((entry) => entry.id === 'x'));
  assert.equal(suggestOutfit([item('x', 'tricko', 5, 10)], 10.1).items.length, 0);
});

test('upozorní na chybějící položky i ochranu před deštěm', () => {
  const result = suggestOutfit([], 5, 80);
  assert.equal(result.items.length, 0);
  assert.equal(result.warnings.length, 5);
  assert.match(result.warnings.at(-1) ?? '', /pršet/);
});

test('nepromokavý doplněk se nepřidá dvakrát a neplatnou teplotu odmítne', () => {
  const umbrella = item('umbrella', 'doplnek', 0, 30, true);
  assert.equal(suggestOutfit([...items, umbrella], 25, 70).items.filter((entry) => entry.id === 'umbrella').length, 1);
  assert.deepEqual(suggestOutfit(items, NaN), { items: [], warnings: ['Nejdřív vyber počasí.'], layer: null });
});
