export type ClothingCategory = 'tricko' | 'kalhoty' | 'mikina' | 'bunda' | 'boty' | 'doplnek';

export interface ClothingInput {
  name: string;
  category: ClothingCategory;
  color: string;
  minTemp: number;
  maxTemp: number;
  waterproof: boolean;
  note?: string;
}

export interface ClothingItem extends ClothingInput {
  id: string;
  example?: boolean;
}

// Formulář může obsahovat prázdnou kategorii nebo neplatnou teplotu.
export interface ClothingFormValues {
  name: string;
  category: string;
  color: string;
  minTemp: string;
  maxTemp: string;
  waterproof: boolean;
  note: string;
}

export type ClothingErrors = Partial<Record<keyof ClothingFormValues, string>>;
export type CategoryFilter = ClothingCategory | 'all';

export interface City {
  name: string;
  latitude: number;
  longitude: number;
}

export interface ManualWeather {
  temperature: number;
  rainProbability: number;
}

export interface Weather extends ManualWeather {
  weatherCode: number;
  minTemp: number;
  maxTemp: number;
}
