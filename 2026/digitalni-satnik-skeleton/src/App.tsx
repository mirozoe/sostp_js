import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, ArrowDown, ArrowRight, Check, CloudRain, Layers3, Plus, Sparkles, Sun, Thermometer, Wind } from 'lucide-react';
import { CITIES, STARTER_ITEMS, categoryLabel, isClothingCategory } from './data';
import { fetchWeather } from './api/weatherApi';
import { suggestOutfit } from './business/suggestOutfit';
import ClothingForm from './components/ClothingForm';
import WeatherCard from './components/WeatherCard';
import Wardrobe, { ClothingIcon, categoryColor } from './components/Wardrobe';
import type { CategoryFilter, City, ClothingInput, ClothingItem, ManualWeather, Weather } from './types';

const STORAGE_KEY = 'vrstvy-wardrobe-v1';

function isClothingItem(value: unknown): value is ClothingItem {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === 'string' && typeof item.name === 'string' && typeof item.color === 'string'
    && typeof item.category === 'string' && isClothingCategory(item.category)
    && typeof item.minTemp === 'number' && Number.isFinite(item.minTemp)
    && typeof item.maxTemp === 'number' && Number.isFinite(item.maxTemp)
    && item.minTemp <= item.maxTemp && typeof item.waterproof === 'boolean'
    && (item.note === undefined || typeof item.note === 'string')
    && (item.example === undefined || typeof item.example === 'boolean');
}

function readWardrobe(): { items: ClothingItem[]; canPersist: boolean; error: string } {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === null) return { items: STARTER_ITEMS, canPersist: true, error: '' };
    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed) || !parsed.every(isClothingItem)) {
      throw new Error('Neplatná uložená data.');
    }
    return { items: parsed, canPersist: true, error: '' };
  } catch {
    // Poškozená či nedostupná data automaticky nepřepisujeme.
    return { items: [], canPersist: false, error: 'Uložený šatník se nepodařilo načíst. Původní data jsme nepřepsali; změny se během této návštěvy neuloží.' };
  }
}

function makeId() {
  return globalThis.crypto?.randomUUID?.() ?? `item-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function formatToday() {
  return new Intl.DateTimeFormat('cs-CZ', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
}

function OutfitCard({ items, weather, loading }: { items: ClothingItem[]; weather: ManualWeather | null; loading: boolean }) {
  const suggestion = useMemo(() => weather ? suggestOutfit(items, weather.temperature, weather.rainProbability) : null, [items, weather]);
  const description = weather
    ? weather.rainProbability >= 50 ? 'Dnes to vypadá na déšť. Přibal něco nepromokavého.'
      : weather.temperature < 10 ? 'Venku je chladno. Vezmi si něco navíc.'
        : weather.temperature < 20 ? 'Na lehkou vrstvu je dnes ideální den.' : 'Dnes můžeš vyrazit nalehko.'
    : 'Nejdřív načti nebo zadej počasí.';

  return (
    <section className="outfit-card" aria-labelledby="outfit-heading">
      <div className="outfit-header">
        <div><span className="eyebrow green-eyebrow"><Sparkles size={14} /> MALÁ INSPIRACE</span><h2 id="outfit-heading">Co dnes na sebe?</h2><p>{loading && !weather ? 'Chvilku, dívám se na počasí…' : description}</p></div>
        <span className="outfit-symbol" aria-hidden="true"><Sparkles size={22} /></span>
      </div>
      {!weather ? (
        <div className="suggestion-empty"><CloudRain size={21} /><span>Pro návrh outfitu potřebujeme předpověď.</span></div>
      ) : !suggestion || suggestion.items.length === 0 ? (
        <div className="suggestion-empty"><Layers3 size={21} /><span>V šatníku zatím nemáš kousky vhodné pro {Math.round(weather.temperature)} °C.</span></div>
      ) : (
        <div className="suggestion-list">
          {suggestion.items.map((item) => <div className="suggestion-item" key={item.id}><span className={`suggestion-icon ${categoryColor(item.category)}`}><ClothingIcon category={item.category} size={22} /></span><span className="suggestion-text"><strong>{item.name}</strong><small>{categoryLabel(item.category)}</small></span><Check className="suggestion-check" size={17} /></div>)}
        </div>
      )}
      {suggestion && suggestion.warnings.length > 0 && <div className="suggestion-warnings"><AlertCircle size={16} /><div>{suggestion.warnings.map((warning) => <p key={warning}>{warning}</p>)}</div></div>}
      <div className="outfit-footnote"><span><span className="footnote-dot" /> Jen návrh, poslední slovo máš ty.</span><span>{weather ? `${Math.round(weather.temperature)} °C` : '—'}</span></div>
    </section>
  );
}

export default function App() {
  const [initial] = useState(readWardrobe);
  const [items, setItems] = useState(initial.items);
  const [storageError, setStorageError] = useState(initial.error);
  const [city, setCity] = useState(CITIES[0]);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [manualWeather, setManualWeather] = useState<ManualWeather | null>(null);
  const [loading, setLoading] = useState(true);
  const [weatherError, setWeatherError] = useState('');
  const [retry, setRetry] = useState(0);
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [form, setForm] = useState<{ item: ClothingItem | null } | null>(null);
  const formTrigger = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!initial.canPersist) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); }
    catch { setStorageError('Šatník se nepodařilo uložit. Změny mohou po zavření stránky zmizet.'); }
  }, [items, initial.canPersist]);

  useEffect(() => {
    if (manualWeather) return undefined;
    const controller = new AbortController();
    setWeather(null);
    setWeatherError('');
    setLoading(true);
    fetchWeather(city, { signal: controller.signal })
      .then((result) => { if (!controller.signal.aborted) setWeather(result); })
      .catch((error: unknown) => { if (!controller.signal.aborted) setWeatherError(error instanceof Error ? error.message : 'Počasí se nepodařilo načíst.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [city, manualWeather, retry]);

  const closeForm = useCallback(() => {
    setForm(null);
    requestAnimationFrame(() => formTrigger.current?.focus());
  }, []);

  function openForm(item: ClothingItem | null = null) {
    formTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setForm({ item });
  }

  function saveItem(values: ClothingInput) {
    if (form?.item) {
      const itemId = form.item.id;
      setItems((current) => current.map((item) => item.id === itemId ? { ...values, id: item.id } : item));
    } else {
      setItems((current) => [...current, { ...values, id: makeId() }]);
      setCategory('all');
    }
    closeForm();
  }

  function deleteItem(item: ClothingItem) {
    if (window.confirm(`Opravdu chceš smazat „${item.name}“?`)) setItems((current) => current.filter((entry) => entry.id !== item.id));
  }

  function changeCity(nextCity: City) {
    setManualWeather(null);
    setCity(nextCity);
  }

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#domu" aria-label="Vrstvy – úvod"><span className="brand-mark"><Layers3 size={20} /></span><span>vrstvy<span className="brand-dot">.</span></span></a>
          <nav aria-label="Hlavní navigace"><a className="nav-active" href="#domu">Přehled</a><a href="#satnik">Můj šatník</a></nav>
          <span className="header-tag"><span /> TVŮJ DIGITÁLNÍ ŠATNÍK</span>
        </div>
      </header>

      <main className="page" id="domu">
        {storageError && <div className="storage-alert" role="alert"><AlertCircle size={18} /> {storageError}</div>}
        <div className="intro">
          <div className="intro-copy"><span className="date-label"><span className="date-dot" /> {formatToday()}</span><h1>Dobré ráno,<br /><em>dobrý outfit.</em></h1><p>Oblečení, které máš rád/a. Počasí, které tě nepřekvapí. Všechno pěkně na jednom místě.</p><a className="intro-link" href="#satnik">Prozkoumat šatník <ArrowDown size={16} /></a></div>
          <div className="intro-decoration" aria-hidden="true"><span className="deco-star star-one">✳</span><span className="deco-star star-two">✦</span><span className="deco-line line-one" /><span className="deco-line line-two" /><div className="hero-stamp"><span>KAŽDÝ DEN<br />PO SVÉM</span><ArrowRight size={22} /></div></div>
        </div>

        <div className="dashboard-grid">
          <WeatherCard city={city} onCityChange={changeCity} weather={weather} loading={loading} error={weatherError} onRetry={() => setRetry((current) => current + 1)} manual={manualWeather} onManualChange={setManualWeather} />
          <OutfitCard items={items} weather={manualWeather ?? weather} loading={loading} />
        </div>

        <div className="quick-notes" aria-label="Jak to funguje"><span><Thermometer size={16} /> Podle teploty</span><span><CloudRain size={16} /> Myslíme i na déšť</span><span><Wind size={16} /> Žádný zbytečný stres</span></div>
        <div id="satnik"><Wardrobe items={items} selectedCategory={category} onFilter={setCategory} onAdd={() => openForm()} onEdit={openForm} onDelete={deleteItem} /></div>
        <section className="bottom-note"><span className="bottom-note-icon"><Sun size={21} /></span><div><strong>Tvůj šatník, tvoje pravidla.</strong><p>Oblečení zůstává uložené jen v tomto prohlížeči.</p></div><button type="button" className="text-action" onClick={() => openForm()}><Plus size={16} /> Přidat kousek</button></section>
      </main>
      <footer className="footer"><span>vrstvy<span className="brand-dot">.</span></span><p>Trochu méně přemýšlení. Trochu víc života.</p><small>POČASÍ OD <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">OPEN-METEO</a></small></footer>
      {form && <ClothingForm item={form.item} onSave={saveItem} onClose={closeForm} />}
    </>
  );
}
