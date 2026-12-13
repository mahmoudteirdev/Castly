import React, { useEffect } from 'react';
import { Check, Plus, X } from 'lucide-react';
import { useCastly } from '../context/CastlyContext';

export default function CollectionModal() {
  const {
    lang,
    t,
    colPickerOpen,
    colPickerEp,
    closeColPicker,
    collections,
    toggleEpInCol,
    newColName,
    setNewColName,
    createCollection,
    toast,
  } = useCastly();

  useEffect(() => {
    if (!colPickerOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeColPicker();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [colPickerOpen, closeColPicker]);

  if (!colPickerOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Add to collection"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 55,
        background: 'color-mix(in srgb, var(--color-neutral-900) 45%, transparent)',
        display: 'grid',
        placeItems: 'center',
        padding: 24,
      }}
      onClick={closeColPicker}
    >
      <div
        style={{ width: 420, maxWidth: '100%', background: 'var(--color-bg)', border: '2px solid var(--color-text)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', padding: '16px 20px', borderBottom: '2px solid var(--color-divider)' }}>
          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 16 }}>{t('collectionModal.title')}</div>
          <button type="button" className="btn btn-icon btn-secondary" style={{ marginInlineStart: 'auto' }} aria-label="Close" onClick={closeColPicker}>
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: '12px 20px', maxHeight: 280, overflow: 'auto' }}>
          {collections.map((c) => {
            const has = colPickerEp ? c.items.includes(colPickerEp) : false;
            return (
              <button
                key={c.id}
                type="button"
                className="pa-btn-reset"
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 0',
                  borderBottom: '1px solid var(--color-divider)',
                }}
                onClick={() => {
                  toggleEpInCol(c.id, colPickerEp);
                  toast(has ? `Removed from ${c.name}` : `Added to ${c.name}`);
                }}
              >
                <span
                  style={{
                    width: 24,
                    height: 24,
                    flex: 'none',
                    display: 'grid',
                    placeItems: 'center',
                    border: `2px solid ${has ? 'var(--color-accent)' : 'var(--color-divider)'}`,
                    background: has ? 'var(--color-accent)' : 'transparent',
                    color: has ? 'var(--color-bg)' : 'var(--color-text)',
                  }}
                >
                  {has ? <Check size={14} /> : <Plus size={14} />}
                </span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 15 }}>{c.name}</div>
                  <div className="text-muted" style={{ fontSize: 12 }}>
                    {c.items.length} episodes
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div style={{ padding: '16px 20px', borderTop: '2px solid var(--color-divider)' }}>
          <div className="card-kicker" style={{ marginBottom: 8 }}>
            {t('collectionModal.title')}
          </div>
          <div style={{ display: 'flex', gap: 0, border: '2px solid var(--color-text)' }}>
            <input
              className="input"
              aria-label="New collection name"
              style={{ border: 0 }}
              placeholder={t('collectionModal.createPlaceholder')}
              value={newColName}
              onChange={(e) => setNewColName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') createCollection(newColName, colPickerEp);
              }}
            />
            <button type="button" className="btn btn-primary" onClick={() => createCollection(newColName, colPickerEp)}>
              {lang === 'ar' ? 'إنشاء' : 'Create'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
