import React from 'react';
import { Play } from 'lucide-react';
import { useCastly } from '../context/CastlyContext';

export default function LandingPage() {
  const { lang, t, go, setAuthMode, setSelectedPlan, openStory } = useCastly();

  const startSignup = () => {
    setSelectedPlan('Free');
    setAuthMode('signup');
    go('auth');
  };

  return (
    <div className="pa-screen">
      <section style={{ background: 'var(--color-text)', color: 'var(--color-bg)' }}>
        <div className="pa-container" style={{ paddingTop: 80, paddingBottom: 80 }}>
          <div className="tag" style={{ background: 'var(--color-accent)', color: 'var(--color-bg)', marginBottom: 22 }}>
            {t('landing.kicker')}
          </div>
          <h1 className="pa-landing-title" style={{ color: 'var(--color-bg)', fontSize: 72, lineHeight: 1.02, letterSpacing: '-0.02em', maxWidth: 900, margin: '0 0 20px' }}>
            {lang === 'ar' ? t('home.kicker') : 'The Intelligence Layer for Podcasts.'}
          </h1>
          <p style={{ opacity: 0.78, fontSize: 20, maxWidth: 600, margin: '0 0 28px' }}>
            {lang === 'ar' ? t('landing.title') : 'Discover by what you want to know. Understand any episode in seconds. Learn along structured paths. Castly turns 18,400 shows into knowledge you can actually use.'}
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary" style={{ fontSize: 16, padding: '14px 28px' }} onClick={startSignup}>
              {t('landing.ctaDiscover')}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ borderColor: 'var(--color-neutral-500)', color: 'var(--color-bg)', fontSize: 16, padding: '14px 28px' }}
              onClick={openStory}
            >
              <Play size={15} aria-hidden="true" />
              <span>{t('footer.tour')}</span>
            </button>
          </div>
        </div>
      </section>

      <section className="pa-container">
        <div className="pa-meta-4">
          {[
            ['18,400', 'shows mapped'],
            ['92', 'countries'],
            ['41', 'languages'],
            ['31', 'AI features'],
          ].map(([num, label]) => (
            <div key={label} style={{ padding: '28px 0' }}>
              <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 38 }}>{num}</div>
              <div className="text-muted" style={{ fontSize: 13 }}>
                {label}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="pa-container" style={{ paddingTop: 48, paddingBottom: 48 }}>
        <div className="pa-grid-3-tight">
          {[
            { tag: 'Discover', title: "Explore the world's scenes", body: 'A living atlas of podcasts across 92 countries. Click a region, find its voices.', screen: 'map' },
            { tag: 'Understand', title: 'AI episode intelligence', body: 'Summaries, takeaways, timelines and chat — grounded in the transcript.', screen: 'features' },
            { tag: 'Learn', title: 'Structured learning paths', body: 'Zero to advanced on any subject, built from the best episodes in order.', screen: 'learning' },
          ].map((card) => (
            <button
              key={card.tag}
              type="button"
              className="pa-btn-reset"
              style={{ background: 'var(--color-bg)', padding: 28, textAlign: 'start' }}
              onClick={() => go(card.screen)}
            >
              <div className="tag tag-accent" style={{ marginBottom: 12 }}>
                {card.tag}
              </div>
              <h3 style={{ margin: '0 0 8px' }}>{card.title}</h3>
              <p className="card-body" style={{ margin: 0 }}>
                {card.body}
              </p>
            </button>
          ))}
        </div>
      </section>

      <section style={{ background: 'var(--color-accent)', color: 'var(--color-bg)' }}>
        <div className="pa-container" style={{ paddingTop: 64, paddingBottom: 64 }}>
          <h2 style={{ color: 'var(--color-bg)', fontSize: 48, maxWidth: 760, margin: '0 0 18px' }}>
            Search by what you want to know — not only what you already know exists.
          </h2>
          <button
            type="button"
            className="btn"
            style={{ background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: 16, padding: '14px 28px' }}
            onClick={startSignup}
          >
            Create your free account →
          </button>
        </div>
      </section>
    </div>
  );
}
