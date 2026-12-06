import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { CloudRain, X } from 'lucide-react';
import { CATEGORIES } from '../data';
import { normalizeClothing, validateClothing } from '../business/validateClothing';
import type { ClothingErrors, ClothingFormValues, ClothingInput, ClothingItem } from '../types';

const emptyValues: ClothingFormValues = { name: '', category: '', color: '', minTemp: '', maxTemp: '', waterproof: false, note: '' };

interface ClothingFormProps {
  item: ClothingItem | null;
  onSave: (values: ClothingInput) => void;
  onClose: () => void;
}

export default function ClothingForm({ item, onSave, onClose }: ClothingFormProps) {
  const [values, setValues] = useState<ClothingFormValues>(() => item ? { ...item, note: item.note ?? '', minTemp: String(item.minTemp), maxTemp: String(item.maxTemp) } : emptyValues);
  const [errors, setErrors] = useState<ClothingErrors>({});
  const nameInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    nameInput.current?.focus();
    const handleKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  function update(event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateClothing(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) onSave(normalizeClothing(values));
  }

  const errorProps = (field: keyof ClothingFormValues) => ({ 'aria-invalid': Boolean(errors[field]), 'aria-describedby': errors[field] ? `${field}-error` : undefined });
  const error = (field: keyof ClothingFormValues) => errors[field] && <span className="field-error" id={`${field}-error`}>{errors[field]}</span>;

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="form-title">
        <div className="modal-heading">
          <div>
            <span className="eyebrow">TVŮJ ŠATNÍK</span>
            <h2 id="form-title">{item ? 'Upravit kousek' : 'Přidat nový kousek'}</h2>
            <p>{item ? 'Změň, co potřebuješ, a ulož úpravy.' : 'Pár detailů a je v šatníku.'}</p>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Zavřít formulář"><X size={20} /></button>
        </div>
        <form onSubmit={submit} noValidate>
          <div className="form-grid">
            <label className="field full-width">Název <span className="required">*</span>
              <input ref={nameInput} name="name" value={values.name} onChange={update} placeholder="Např. moje oblíbená mikina" maxLength={80} {...errorProps('name')} />
              {error('name')}
            </label>
            <label className="field">Kategorie <span className="required">*</span>
              <select name="category" value={values.category} onChange={update} {...errorProps('category')}>
                <option value="">Vyber kategorii</option>
                {CATEGORIES.map((category) => <option key={category.value} value={category.value}>{category.label}</option>)}
              </select>
              {error('category')}
            </label>
            <label className="field">Barva <span className="required">*</span>
              <input name="color" value={values.color} onChange={update} placeholder="Např. béžová" maxLength={40} {...errorProps('color')} />
              {error('color')}
            </label>
            <div className="full-width temperature-heading">
              <span>Vhodná teplota <span className="required">*</span></span>
              <small>Rozsah, ve kterém bys tento kousek nosil/a.</small>
            </div>
            <label className="field">Od °C
              <input type="number" name="minTemp" min="-50" max="60" step="any" value={values.minTemp} onChange={update} placeholder="Např. 5" {...errorProps('minTemp')} />
              {error('minTemp')}
            </label>
            <label className="field">Do °C
              <input type="number" name="maxTemp" min="-50" max="60" step="any" value={values.maxTemp} onChange={update} placeholder="Např. 20" {...errorProps('maxTemp')} />
              {error('maxTemp')}
            </label>
            <label className="waterproof-field full-width">
              <span className="waterproof-icon"><CloudRain size={19} /></span>
              <span><strong>Hodí se do deště</strong><small>Nepromokavý kousek nebo deštník</small></span>
              <input type="checkbox" name="waterproof" checked={values.waterproof} onChange={update} />
            </label>
            <label className="field full-width">Poznámka <span className="optional">nepovinné</span>
              <textarea name="note" value={values.note} onChange={update} placeholder="Cokoliv, co si chceš zapamatovat" maxLength={250} rows={2} {...errorProps('note')} />
              {error('note')}
            </label>
          </div>
          <div className="modal-actions">
            <button type="button" className="button button-secondary" onClick={onClose}>Zrušit</button>
            <button type="submit" className="button button-primary">{item ? 'Uložit změny' : 'Přidat do šatníku'}</button>
          </div>
        </form>
      </section>
    </div>
  );
}
