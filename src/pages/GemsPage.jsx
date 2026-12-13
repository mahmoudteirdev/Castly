import React from 'react';
import { useCastly } from '../context/CastlyContext';

export default function GemsPage() {
  const { lang, t, pods, decoPod, gemsSort, setGemsSort, openPod } = useCastly();

  const gemsSorted = pods
    .filter((p) => p.gem)
    .slice()
    .sort((a, b) => {
      if (gemsSort === 'gem') return b.gem - a.gem;
      return Number(b.growth.replace(/[^0-9]/g, '')) - Number(a.growth.replace(/[^0-9]/g, ''));
    })
    .map((p) => {
      const d = decoPod(p);
      return {
        ...d,
        gemBars: [
          { label: lang === 'ar' ? 'الجودة' : 'Quality', v: Math.min(100, p.gem + 6) },
          { label: lang === 'ar' ? 'التجدد' : 'Freshness', v: Math.min(100, parseInt(p.growth, 10) || 40) },
          { label: lang === 'ar' ? 'نادر الشهرة' : 'Under-the-radar', v: Math.max(40, 100 - Math.round(p.episodes / 10)) },
        ],
      };
    });

  return (
    <div className="pa-screen pa-page">
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginBottom: 6, flexWrap: 'wrap' }}>
        <h2 style={{ margin: 0 }}>{t('home.gemsTitle')}</h2>
        <span className="tag tag-accent">{t('home.gemsTag')}</span>
      </div>
      <p className="text-muted" style={{ fontSize: 15, marginBottom: 20, maxWidth: 640 }}>
        {t('gems.sub')}
      </p>

      <div style={{ display: 'inline-flex', border: '2px solid var(--color-divider)', marginBottom: 24 }}>
        <button
          type="button"
          className="pa-btn-reset"
          style={{
            padding: '8px 18px',
            fontFamily: 'var(--font-heading)',
            fontWeight: 800,
            fontSize: 13,
            background: gemsSort === 'gem' ? 'var(--color-text)' : 'transparent',
            color: gemsSort === 'gem' ? 'var(--color-bg)' : 'var(--color-text)',
          }}
          onClick={() => setGemsSort('gem')}
        >
          {t('gems.sortGem')}
        </button>
        <button
          type="button"
          className="pa-btn-reset"
          style={{
            padding: '8px 18px',
            fontFamily: 'var(--font-heading)',
            fontWeight: 800,
            fontSize: 13,
            background: gemsSort === 'growth' ? 'var(--color-text)' : 'transparent',
            color: gemsSort === 'growth' ? 'var(--color-bg)' : 'var(--color-text)',
          }}
          onClick={() => setGemsSort('growth')}
        >
          {lang === 'ar' ? 'الأسرع نمواً' : 'Fastest growing'}
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {gemsSorted.map((item) => (
          <button
            key={item.id}
            type="button"
            className="pa-btn-reset"
            style={{
              display: 'flex',
              gap: 20,
              padding: '20px 0',
              borderBottom: '1px solid var(--color-divider)',
              alignItems: 'center',
              flexWrap: 'wrap',
              textAlign: 'start',
            }}
            onClick={() => openPod(item.id)}
          >
            <div
              style={{
                width: 56,
                height: 56,
                flex: 'none',
                display: 'grid',
                placeItems: 'center',
                background: 'var(--color-accent)',
                color: 'var(--color-bg)',
                fontFamily: 'var(--font-heading)',
                fontWeight: 800,
                fontSize: 20,
              }}
            >
              {item.gem}
            </div>
            <div style={{ flex: 1, minWidth: 220 }}>
              <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 18 }}>{item.name}</div>
              <div className="text-muted" style={{ fontSize: 13, marginBottom: 6 }}>
                {item.countryLabel} · {item.language} · {item.difficulty}
              </div>
              <p className="card-body" style={{ margin: 0 }}>
                {item.desc}
              </p>
            </div>
            <div style={{ width: 220, flex: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {item.gemBars.map((b) => (
                <div key={b.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="text-muted" style={{ fontSize: 11, width: 96, textAlign: 'right' }}>
                    {b.label}
                  </span>
                  <div style={{ flex: 1, height: 6, background: 'var(--color-neutral-300)' }}>
                    <div style={{ height: '100%', background: 'var(--color-accent)', width: `${b.v}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
