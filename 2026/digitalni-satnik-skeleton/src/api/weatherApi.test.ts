import test from 'node:test';
import assert from 'node:assert/strict';
import { describeWeather, fetchWeather } from './weatherApi';

const city = { latitude: 50.0755, longitude: 14.4378 };
const payload = { current: { temperature_2m: 12.5, weather_code: 3 }, daily: { temperature_2m_min: [7], temperature_2m_max: [15], precipitation_probability_max: [70] } };

test('načte aktuální teplotu a denní pravděpodobnost srážek', async () => {
  let calledUrl: URL | undefined;
  const weather = await fetchWeather(city, { fetchImpl: async (url) => { calledUrl = url; return { ok: true, json: async () => payload }; } });
  assert.ok(calledUrl);
  assert.equal(calledUrl.hostname, 'api.open-meteo.com');
  assert.equal(calledUrl.searchParams.get('latitude'), '50.0755');
  assert.equal(calledUrl.searchParams.get('timezone'), 'Europe/Prague');
  assert.deepEqual(weather, { temperature: 12.5, weatherCode: 3, rainProbability: 70, minTemp: 7, maxTemp: 15 });
});

test('odmítne HTTP chybu a neúplnou nebo chybnou odpověď', async () => {
  await assert.rejects(fetchWeather(city, { fetchImpl: async () => ({ ok: false, json: async () => ({}) }) }), /nepodařilo/);
  await assert.rejects(fetchWeather(city, { fetchImpl: async () => ({ ok: true, json: async () => ({ current: {} }) }) }), /potřebná data/);
  await assert.rejects(fetchWeather(city, { fetchImpl: async () => ({ ok: true, json: async () => ({ ...payload, daily: { ...payload.daily, precipitation_probability_max: [101] } }) }) }), /potřebná data/);
});

test('předá signál pro zrušení požadavku', async () => {
  const controller = new AbortController();
  await fetchWeather(city, { signal: controller.signal, fetchImpl: async (_url, options) => { assert.equal(options.signal, controller.signal); return { ok: true, json: async () => payload }; } });
});

test('převede běžné kódy počasí na český popis', () => {
  assert.equal(describeWeather(0), 'Jasno');
  assert.equal(describeWeather(61), 'Déšť');
  assert.equal(describeWeather(95), 'Bouřka');
  assert.equal(describeWeather(999), 'Proměnlivé počasí');
});
