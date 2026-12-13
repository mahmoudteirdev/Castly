import React from 'react';
import { Play } from 'lucide-react';
import { useCastly } from '../context/CastlyContext';

export default function Footer() {
  const { go, openStory, t } = useCastly();

  return (
    <footer
      style={{
        borderTop: '2px solid var(--color-divider)',
        padding: '24px 32px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 10,
      }}
    >
      <button
        type="button"
        className="pa-btn-reset"
        style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 13 }}
        onClick={() => go('landing')}
      >
        {t('footer.tagline')}
      </button>
      <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        <button type="button" className="pa-navlink" style={{ fontSize: 12 }} onClick={() => go('landing')}>
          {t('footer.landing')}
        </button>
        <button type="button" className="pa-navlink" style={{ fontSize: 12 }} onClick={() => go('pricing')}>
          {t('footer.pricing')}
        </button>
        <button type="button" className="pa-navlink" style={{ fontSize: 12 }} onClick={() => go('gems')}>
          {t('footer.gems')}
        </button>
        <button type="button" className="btn btn-secondary" style={{ fontSize: 12 }} onClick={openStory}>
          <Play size={13} aria-hidden="true" />
          <span>{t('footer.tour')}</span>
        </button>
      </div>
    </footer>
  );
}
