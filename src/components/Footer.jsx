import React from 'react';
import { useCastly } from '../context/CastlyContext';

export default function Footer() {
  const { go, openStory, t } = useCastly();

  return (
    <footer
      className="pa-footer"
      style={{
        borderTop: '1px solid var(--color-divider)',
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
        style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-sm)' }}
        onClick={() => go('landing')}
      >
        {t('footer.tagline')}
      </button>
      <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        <button type="button" className="pa-navlink" style={{ fontSize: 'var(--text-sm)' }} onClick={() => go('landing')}>
          {t('footer.landing')}
        </button>
        <button type="button" className="pa-navlink" style={{ fontSize: 'var(--text-sm)' }} onClick={() => go('pricing')}>
          {t('footer.pricing')}
        </button>
        <button type="button" className="pa-navlink" style={{ fontSize: 'var(--text-sm)' }} onClick={() => go('gems')}>
          {t('footer.gems')}
        </button>
        <button type="button" className="btn btn-secondary" style={{ fontSize: 'var(--text-sm)' }} onClick={openStory}>
          <span>{t('footer.tour')}</span>
        </button>
      </div>
    </footer>
  );
}
