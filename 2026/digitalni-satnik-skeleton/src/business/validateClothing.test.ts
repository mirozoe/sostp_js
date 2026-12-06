import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeClothing, validateClothing } from './validateClothing';

const valid = { name: '  Mikina  ', category: 'mikina', color: ' Černá ', minTemp: '5', maxTemp: '18', waterproof: true, note: ' pohodlná ' };

test('přijme platný formulář a připraví čistá data', () => {
  assert.deepEqual(validateClothing(valid), {});
  assert.deepEqual(normalizeClothing(valid), { name: 'Mikina', category: 'mikina', color: 'Černá', minTemp: 5, maxTemp: 18, waterproof: true, note: 'pohodlná' });
});

test('odmítne chybějící údaje a neznámou kategorii', () => {
  const errors = validateClothing({ name: ' ', color: '', category: 'neznama', minTemp: '', maxTemp: '', waterproof: false, note: '' });
  assert.deepEqual(Object.keys(errors).sort(), ['category', 'color', 'maxTemp', 'minTemp', 'name']);
});

test('zkontroluje pořadí a hranice teplot', () => {
  assert.ok(validateClothing({ ...valid, minTemp: '19', maxTemp: '18' }).maxTemp);
  assert.ok(validateClothing({ ...valid, minTemp: '-51' }).minTemp);
  assert.ok(validateClothing({ ...valid, maxTemp: '61' }).maxTemp);
  assert.ok(validateClothing({ ...valid, maxTemp: 'necislo' }).maxTemp);
  assert.deepEqual(validateClothing({ ...valid, minTemp: '0', maxTemp: '0' }), {});
});

test('zkontroluje délku textových polí', () => {
  const errors = validateClothing({ ...valid, name: 'a'.repeat(81), color: 'b'.repeat(41), note: 'c'.repeat(251) });
  assert.ok(errors.name);
  assert.ok(errors.color);
  assert.ok(errors.note);
});
