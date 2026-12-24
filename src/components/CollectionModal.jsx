import React, { useEffect, useRef } from 'react';
import { Check, Plus, X } from './icons';
import { useCastly } from '../context/CastlyContext';
import { createPhrase } from '../i18n/phrases';
import { usePresence } from '../utils/motion';
import IconSwap from './IconSwap';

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
  const tr = createPhrase(lang);

  useEffect(() => {
    if (!colPickerOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeColPicker();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [colPickerOpen, closeColPicker]);

  const { mounted, closing } = usePresence(colPickerOpen);
  // Keep the ticks steady while the dialog fades out
  const shownEp = useRef(colPickerEp);
  if (colPickerOpen) shownEp.current = colPickerEp;

  if (!mounted) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tr('Add to collection')}
      className="pa-overlay"
      data-closing={String(closing)}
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
        className="pa-dialog"
        style={{ width: 420, maxWidth: '100%', background: 'var(--color-bg)', border: '2px solid var(--color-text)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid var(--color-divider)' }}>
          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)' }}>{t('collectionModal.title')}</div>
          <button type="button" className="btn btn-icon btn-secondary" style={{ marginInlineStart: 'auto' }} aria-label={tr('Close')} onClick={closeColPicker}>
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: '12px 20px', maxHeight: 280, overflow: 'auto' }}>
          {collections.map((c) => {
            const has = shownEp.current ? c.items.includes(shownEp.current) : false;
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
                  toast(has ? 'Removed from {name}' : 'Added to {name}', { name: c.name });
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
                  <IconSwap on={has} onIcon={<Check size={16} />} offIcon={<Plus size={16} />} />
                </span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)' }}>{c.name}</div>
                  <div className="text-muted" style={{ fontSize: 'var(--text-sm)' }}>
                    {tr('{n} episodes', { n: c.items.length })}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div style={{ padding: '16px 20px', borderTop: '1px solid var(--color-divider)' }}>
          <div style={{ display: 'flex', gap: 0, border: '2px solid var(--color-text)' }}>
            <input
              className="input"
              aria-label={tr('New collection name')}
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
