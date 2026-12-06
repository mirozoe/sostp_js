import { useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowDown, ArrowUp, CloudRain, CloudSun, Droplets, MapPin, RotateCw, SlidersHorizontal, X } from 'lucide-react';
import { CITIES } from '../data';
import { describeWeather } from '../api/weatherApi';
import type { City, ManualWeather, Weather } from '../types';

interface WeatherCardProps {
  city: City;
  onCityChange: (city: City) => void;
  weather: Weather | null;
  loading: boolean;
  error: string;
  onRetry: () => void;
  manual: ManualWeather | null;
  onManualChange: (weather: ManualWeather | null) => void;
}

export default function WeatherCard({ city, onCityChange, weather, loading, error, onRetry, manual, onManualChange }: WeatherCardProps) {
  const [manualOpen, setManualOpen] = useState(false);
  const [temperature, setTemperature] = useState('15');
  const [rain, setRain] = useState('0');
  const [manualError, setManualError] = useState('');

  function submitManual(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const t = Number(temperature);
    const r = Number(rain);
    if (!temperature.trim() || !rain.trim() || !Number.isFinite(t) || t < -50 || t > 60 || !Number.isFinite(r) || r < 0 || r > 100) {
      setManualError('Zadej teplotu od −50 do 60 °C a pravděpodobnost od 0 do 100 %.');
      return;
    }
    setManualError('');
    onManualChange({ temperature: t, rainProbability: r });
    setManualOpen(false);
  }

  const shown = manual ?? weather;

  return (
    <section className="weather-card" aria-labelledby="weather-heading">
      <h2 className="sr-only" id="weather-heading">Předpověď počasí</h2>
      <div className="weather-topline">
        <div className="weather-label"><span className="weather-label-icon"><CloudSun size={16} /></span> TVOJE POČASÍ</div>
        <span className="weather-live"><span /> {manual ? 'VLASTNÍ' : 'DNES'}</span>
      </div>
      <div className="weather-location">
        <MapPin size={15} />
        <label className="sr-only" htmlFor="city">Město pro předpověď</label>
        <select id="city" value={city.name} onChange={(event) => { const selected = CITIES.find((entry) => entry.name === event.target.value); if (selected) onCityChange(selected); }}>
          {CITIES.map((entry) => <option key={entry.name} value={entry.name}>{entry.name}</option>)}
        </select>
      </div>
      {loading && !manual && <div className="weather-message" role="status">Načítám předpověď…</div>}
      {error && !manual && (
        <div className="weather-message" role="alert">
          <strong>Počasí se nepodařilo načíst.</strong><p>Zkus to znovu nebo zadej hodnoty ručně.</p>
          <button type="button" className="text-action light-action" onClick={onRetry}><RotateCw size={14} /> Zkusit znovu</button>
        </div>
      )}
      {shown && (
        <>
          <div className="weather-main">
            <div>
              <div className="weather-temperature">{Math.round(shown.temperature)}<span>°</span></div>
              <div className="weather-description">{manual ? 'Ručně zadané počasí' : weather ? describeWeather(weather.weatherCode) : ''}</div>
            </div>
            <div className="weather-art" aria-hidden="true"><CloudSun size={92} strokeWidth={1.1} /></div>
          </div>
          <div className="weather-details">
            {!manual && weather && <span><ArrowUp size={14} /> {Math.round(weather.maxTemp)}° <ArrowDown size={14} /> {Math.round(weather.minTemp)}°</span>}
            <span><Droplets size={15} /> {Math.round(shown.rainProbability)} % déšť{!manual && ' dnes'}</span>
          </div>
        </>
      )}
      <div className="weather-divider" />
      <div className="weather-footer">
        <span>{manual ? 'Používáš vlastní hodnoty' : 'Data od Open-Meteo'}</span>
        <button type="button" className="weather-setting" onClick={() => setManualOpen((open) => !open)} aria-expanded={manualOpen}>
          {manualOpen ? <X size={15} /> : <SlidersHorizontal size={15} />} {manualOpen ? 'Zavřít' : 'Zadat ručně'}
        </button>
      </div>
      {manual && !manualOpen && <button type="button" className="reset-weather" onClick={() => onManualChange(null)}>Vrátit živou předpověď</button>}
      {manualOpen && (
        <form className="manual-weather" onSubmit={submitManual} noValidate>
          <div className="manual-grid">
            <label>Teplota (°C)<input type="number" min="-50" max="60" step="any" value={temperature} onChange={(event) => setTemperature(event.target.value)} /></label>
            <label>Pravděpodobnost deště (%)<input type="number" min="0" max="100" step="any" value={rain} onChange={(event) => setRain(event.target.value)} /></label>
          </div>
          {manualError && <p className="manual-error" role="alert">{manualError}</p>}
          <button type="submit" className="button manual-submit"><CloudRain size={15} /> Použít hodnoty</button>
          {manual && <button type="button" className="reset-weather" onClick={() => { onManualChange(null); setManualOpen(false); }}>Vrátit živou předpověď</button>}
        </form>
      )}
    </section>
  );
}
