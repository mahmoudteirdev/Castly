import React from 'react';
import { useCastly } from '../context/CastlyContext';
import { createPhrase } from '../i18n/phrases';

export default function LandingPage() {
  const { lang, t, go, setAuthMode, setSelectedPlan, openStory } = useCastly();
  const tr = createPhrase(lang);

  const startSignup = () => {
    setSelectedPlan('Free');
    setAuthMode('signup');
    go('auth');
  };

  return (
    <div className="pa-screen">
      <section style={{ background: 'var(--color-text)', color: 'var(--color-bg)' }}>
        <div className="pa-container" style={{ paddingTop: 80, paddingBottom: 80 }}>
          <h1 style={{ color: 'var(--color-bg)', fontSize: 'var(--text-2xl)', maxWidth: 900, margin: '0 0 20px' }}>
            {lang === 'ar' ? t('home.kicker') : 'The Intelligence Layer for Podcasts.'}
          </h1>
          <p style={{ opacity: 0.78, fontSize: 'var(--text-md)', maxWidth: 600, margin: '0 0 28px' }}>
            {lang === 'ar' ? t('landing.title') : 'Discover by what you want to know. Understand any episode in seconds. Learn along structured paths. Castly turns podcasts into knowledge you can actually use.'}
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary" style={{ fontSize: 'var(--text-base)', padding: '14px 28px' }} onClick={startSignup}>
              {t('landing.ctaDiscover')}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ borderColor: 'var(--color-neutral-500)', color: 'var(--color-bg)', fontSize: 'var(--text-base)', padding: '14px 28px' }}
              onClick={openStory}
            >
              <span>{t('footer.tour')}</span>
            </button>
          </div>
        </div>
      </section>

      <section className="pa-container" style={{ paddingTop: 48, paddingBottom: 48 }}>
        <div className="pa-grid-3-tight">
          {[
            { title: "Explore the world's scenes", body: 'A living atlas of podcasts. Click a region, find its voices.', screen: 'map' },
            { title: 'AI episode intelligence', body: 'Summaries, takeaways, timelines and chat — grounded in the transcript.', screen: 'features' },
            { title: 'Structured learning paths', body: 'Zero to advanced on any subject, built from the best episodes in order.', screen: 'learning' },
          ].map((card) => (
            <button
              key={card.title}
              type="button"
              className="pa-btn-reset"
              style={{ background: 'var(--color-bg)', padding: 28, textAlign: 'start' }}
              onClick={() => go(card.screen)}
            >
              <h3 style={{ margin: '0 0 8px' }}>{tr(card.title)}</h3>
              <p className="card-body" style={{ margin: 0 }}>
                {tr(card.body)}
              </p>
            </button>
          ))}
        </div>
      </section>

      <section style={{ background: 'var(--color-surface)' }}>
        <div className="pa-container" style={{ paddingTop: 64, paddingBottom: 64 }}>
          <h2 style={{ fontSize: 'var(--text-2xl)', maxWidth: 760, margin: '0 0 18px' }}>
            {tr('Search by what you want to know — not only what you already know exists.')}
          </h2>
          <button
            type="button"
            className="btn btn-primary"
            style={{ fontSize: 'var(--text-base)', padding: '14px 28px' }}
            onClick={startSignup}
          >
            {tr('Create your free account →')}
          </button>
        </div>
      </section>
    </div>
  );
}
