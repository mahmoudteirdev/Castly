import React, { useEffect } from 'react';
import { Sparkles, X } from 'lucide-react';
import { useCastly } from '../context/CastlyContext';

export default function AssistantDrawer() {
  const {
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

  const suggestions = t('assistant.suggestions');

  useEffect(() => {
    if (!asstOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setAsstOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [asstOpen, setAsstOpen]);

  if (!asstOpen) return null;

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
      aria-label="Castly Assistant"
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '18px 20px', borderBottom: '2px solid var(--color-divider)' }}>
          <span
            style={{
              display: 'inline-grid',
              placeItems: 'center',
              width: 26,
              height: 26,
              background: 'var(--color-accent)',
              color: 'var(--color-bg)',
            }}
          >
            <Sparkles size={14} aria-hidden="true" />
          </span>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 16 }}>{t('assistant.title')}</div>
            <div className="text-muted" style={{ fontSize: 12 }}>
              {t('assistant.subtitle')}
            </div>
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
                    background: m.role === 'user' ? 'var(--color-accent)' : 'var(--color-surface)',
                    color: m.role === 'user' ? 'var(--color-bg)' : 'var(--color-text)',
                    padding: '11px 13px',
                    fontSize: 14,
                    lineHeight: 1.5,
                  }}
                >
                  {m.text}
                </div>
                {m.actionLabel && (
                  <button type="button" className="btn btn-secondary" style={{ fontSize: 12 }} onClick={() => handleAction(m.nav)}>
                    {m.actionLabel}
                  </button>
                )}
              </div>
            );
          })}
          {asstBusy && (
            <div style={{ alignSelf: 'flex-start', background: 'var(--color-surface)', color: 'var(--color-neutral-600)', padding: '11px 13px', fontSize: 13 }}>
              {t('assistant.thinking')}
            </div>
          )}
        </div>

        <div style={{ padding: '14px 20px', borderTop: '2px solid var(--color-divider)' }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
            {(Array.isArray(suggestions) ? suggestions : []).map((s) => (
              <button key={s} type="button" className="pa-chip" style={{ fontSize: 12 }} onClick={() => sendAsst(s)}>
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
