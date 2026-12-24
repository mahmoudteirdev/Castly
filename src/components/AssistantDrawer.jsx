import React, { useEffect } from 'react';
import { X } from './icons';
import { useCastly } from '../context/CastlyContext';
import { createPhrase } from '../i18n/phrases';
import { usePresence } from '../utils/motion';

export default function AssistantDrawer() {
  const {
    lang,
    t,
    asstOpen,
    setAsstOpen,
    asst,
    asstDraft,
    setAsstDraft,
    asstBusy,
    sendAsst,
    go,
    openPod,
    setFeature,
    setScreen,
  } = useCastly();
  const tr = createPhrase(lang);

  const suggestions = t('assistant.suggestions');

  useEffect(() => {
    if (!asstOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setAsstOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [asstOpen, setAsstOpen]);

  const { mounted, closing } = usePresence(asstOpen);
  if (!mounted) return null;

  const handleAction = (nav) => {
    setAsstOpen(false);
    if (!nav) return;
    if (nav.podId) {
      openPod(nav.podId);
      return;
    }
    if (nav.feature) {
      setScreen('features');
      setFeature(nav.feature);
      return;
    }
    if (nav.screen) go(nav.screen);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={tr('Castly Assistant')}
      className="pa-overlay"
      data-closing={String(closing)}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        background: 'color-mix(in srgb, var(--color-neutral-900) 45%, transparent)',
        display: 'flex',
        justifyContent: 'flex-end',
      }}
      onClick={() => setAsstOpen(false)}
    >
      <div
        className="pa-drawer"
        style={{
          width: 440,
          maxWidth: '100%',
          height: '100%',
          background: 'var(--color-bg)',
          borderInlineStart: '2px solid var(--color-text)',
          display: 'flex',
          flexDirection: 'column',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '18px 20px', borderBottom: '1px solid var(--color-divider)' }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)' }}>{t('assistant.title')}</div>
          </div>
          <button type="button" className="btn btn-icon btn-secondary" aria-label={t('assistant.close')} onClick={() => setAsstOpen(false)}>
            <X size={16} />
          </button>
        </div>

        <div style={{ flex: 1, overflow: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {asst.map((m, idx) => {
            const align = m.role === 'user' ? 'flex-end' : 'flex-start';
            return (
              <div key={idx} style={{ alignSelf: align, maxWidth: '88%', display: 'flex', flexDirection: 'column', gap: 8, alignItems: align }}>
                <div
                  style={{
                    background: m.role === 'user' ? 'var(--color-text)' : 'var(--color-surface)',
                    color: m.role === 'user' ? 'var(--color-bg)' : 'var(--color-text)',
                    padding: '11px 13px',
                    fontSize: 'var(--text-base)',
                    lineHeight: 1.5,
                  }}
                >
                  {m.text}
                </div>
                {m.actionLabel && (
                  <button type="button" className="btn btn-secondary" style={{ fontSize: 'var(--text-sm)' }} onClick={() => handleAction(m.nav)}>
                    {m.actionLabel}
                  </button>
                )}
              </div>
            );
          })}
          {asstBusy && asst[asst.length - 1]?.role !== 'bot' && (
            <div style={{ alignSelf: 'flex-start', background: 'var(--color-surface)', color: 'var(--color-neutral-600)', padding: '11px 13px', fontSize: 'var(--text-sm)' }}>
              {t('assistant.thinking')}
            </div>
          )}
        </div>

        <div style={{ padding: '14px 20px', borderTop: '1px solid var(--color-divider)' }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
            {(Array.isArray(suggestions) ? suggestions : []).map((s) => (
              <button key={s} type="button" className="pa-chip" style={{ fontSize: 'var(--text-sm)' }} onClick={() => sendAsst(s)}>
                {s}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 0, border: '2px solid var(--color-text)' }}>
            <input
              className="input"
              aria-label={t('assistant.placeholder')}
              style={{ border: 0 }}
              placeholder={t('assistant.placeholder')}
              value={asstDraft}
              onChange={(e) => setAsstDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') sendAsst();
              }}
            />
            <button type="button" className="btn btn-primary" onClick={() => sendAsst()}>
              {t('assistant.send')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
