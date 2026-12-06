import type { City, Weather } from '../types';

export const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

type WeatherFetch = (url: URL, options: { signal?: AbortSignal }) => Promise<{
  ok: boolean;
  json: () => Promise<unknown>;
}>;

interface WeatherOptions {
  signal?: AbortSignal;
  fetchImpl?: WeatherFetch;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function firstValue(value: unknown): unknown {
  return Array.isArray(value) ? value[0] : undefined;
}

// Cvičení: zkuste znovu napsat načtení i kontrolu odpovědi. fetchImpl lze
// v testech nahradit, takže testy nevolají skutečné API.
export async function fetchWeather(city: Pick<City, 'latitude' | 'longitude'>, { signal, fetchImpl = globalThis.fetch }: WeatherOptions = {}): Promise<Weather> {
  const url = new URL(WEATHER_URL);
  url.search = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    current: 'temperature_2m,weather_code',
    daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    timezone: 'Europe/Prague',
    forecast_days: '1',
  }).toString();
  const response = await fetchImpl(url, { signal });
  if (!response.ok) throw new Error('Počasí se nepodařilo načíst.');
  const data = await response.json();
  const current = isRecord(data) && isRecord(data.current) ? data.current : {};
  const daily = isRecord(data) && isRecord(data.daily) ? data.daily : {};
  const temperature = current.temperature_2m;
  const weatherCode = current.weather_code;
  const rainProbability = firstValue(daily.precipitation_probability_max);
  const minTemp = firstValue(daily.temperature_2m_min);
  const maxTemp = firstValue(daily.temperature_2m_max);
  if (!isFiniteNumber(temperature) || !isFiniteNumber(weatherCode) || !isFiniteNumber(rainProbability)
      || !isFiniteNumber(minTemp) || !isFiniteNumber(maxTemp)
      || rainProbability < 0 || rainProbability > 100) {
    throw new Error('Předpověď neobsahuje všechna potřebná data.');
  }
  return { temperature, weatherCode, rainProbability, minTemp, maxTemp };
}

export function describeWeather(code: number): string {
  if (code === 0) return 'Jasno';
  if (code <= 3) return 'Polojasno až oblačno';
  if (code === 45 || code === 48) return 'Mlha';
  if ([51, 53, 55, 56, 57].includes(code)) return 'Mrholení';
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'Déšť';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'Sněžení';
  if (code >= 95 && code <= 99) return 'Bouřka';
  return 'Proměnlivé počasí';
}
