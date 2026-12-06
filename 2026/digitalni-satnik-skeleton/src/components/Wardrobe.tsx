import { CloudRain, Footprints, Pencil, Plus, Shirt, Sparkles, Trash2 } from 'lucide-react';
import { CATEGORIES, categoryLabel } from '../data';
import type { CategoryFilter, ClothingCategory, ClothingItem } from '../types';

export function ClothingIcon({ category, size = 26 }: { category: ClothingCategory; size?: number }) {
  if (category === 'boty') return <Footprints size={size} strokeWidth={1.5} />;
  if (category === 'doplnek') return <Sparkles size={size} strokeWidth={1.5} />;
  return <Shirt size={size} strokeWidth={1.5} />;
}

const categoryColors: Record<ClothingCategory, string> = { tricko: 'sand', kalhoty: 'blue', mikina: 'rose', bunda: 'sage', boty: 'lavender', doplnek: 'peach' };
export function categoryColor(category: ClothingCategory): string { return categoryColors[category] ?? 'sand'; }

interface WardrobeProps {
  items: ClothingItem[];
  selectedCategory: CategoryFilter;
  onFilter: (category: CategoryFilter) => void;
  onAdd: () => void;
  onEdit: (item: ClothingItem) => void;
  onDelete: (item: ClothingItem) => void;
}

export default function Wardrobe({ items, selectedCategory, onFilter, onAdd, onEdit, onDelete }: WardrobeProps) {
  const filtered = selectedCategory === 'all' ? items : items.filter((item) => item.category === selectedCategory);

  return (
    <section className="wardrobe-section" aria-labelledby="wardrobe-heading">
      <div className="section-heading wardrobe-heading">
        <div><span className="eyebrow">VŠECHNO NA JEDNOM MÍSTĚ</span><h2 id="wardrobe-heading">Tvůj šatník <span className="count-badge">{items.length}</span></h2><p>Kousky, které znáš a máš rád/a.</p></div>
        <button type="button" className="button button-primary add-desktop" onClick={onAdd}><Plus size={17} /> Přidat kousek</button>
      </div>
      <div className="filter-list" aria-label="Filtrovat podle kategorie">
        <button type="button" className={`filter-chip ${selectedCategory === 'all' ? 'active' : ''}`} onClick={() => onFilter('all')} aria-pressed={selectedCategory === 'all'}>Vše <span>{items.length}</span></button>
        {CATEGORIES.map((category) => <button key={category.value} type="button" className={`filter-chip ${selectedCategory === category.value ? 'active' : ''}`} onClick={() => onFilter(category.value)} aria-pressed={selectedCategory === category.value}>{category.short}</button>)}
      </div>
      {filtered.length === 0 ? (
        <div className="empty-state"><span className="empty-icon"><Shirt size={27} /></span><h3>{items.length ? 'Tady je zatím prázdno' : 'Tvůj šatník čeká na první kousek'}</h3><p>{items.length ? 'V této kategorii zatím nic nemáš.' : 'Začni přidáním oblíbeného oblečení.'}</p><button type="button" className="button button-primary" onClick={onAdd}><Plus size={16} /> Přidat kousek</button></div>
      ) : (
        <div className="clothing-grid">
          {filtered.map((item) => (
            <article key={item.id} className="clothing-card">
              <div className={`clothing-visual ${categoryColor(item.category)}`}>
                {item.example && <span className="example-label">UKÁZKA</span>}
                <ClothingIcon category={item.category} size={48} />
                {item.waterproof && <span className="rain-label" title="Hodí se do deště"><CloudRain size={14} /></span>}
              </div>
              <div className="clothing-content">
                <div className="clothing-meta">{categoryLabel(item.category)}</div>
                <h3>{item.name}</h3>
                <p>{item.color} <span>·</span> {item.minTemp} až {item.maxTemp} °C</p>
                {item.note && <p className="clothing-note">{item.note}</p>}
                <div className="card-actions">
                  <button type="button" onClick={() => onEdit(item)} aria-label={`Upravit ${item.name}`}><Pencil size={14} /> Upravit</button>
                  <button type="button" onClick={() => onDelete(item)} aria-label={`Smazat ${item.name}`}><Trash2 size={14} /> Smazat</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      <button type="button" className="button button-primary add-mobile" onClick={onAdd}><Plus size={17} /> Přidat kousek</button>
    </section>
  );
}
