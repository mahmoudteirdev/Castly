import React from 'react';
import { useCastly } from '../context/CastlyContext';
import { createPhrase } from '../i18n/phrases';
import { FEATURES_LIST, FEATURES_LIST_AR } from '../data/intelligence';
import {
  CompareEpFeature,
  ComparePodsFeature,
  CrossShowFeature,
  DebateFeature,
  MoodFeature,
  PersonFeature,
  RouletteFeature,
} from './features/CoreAiFeatures';
import {
  AudioSumFeature,
  BriefingFeature,
  ExplainFeature,
  GraphFeature,
  GuestsFeature,
  JobsFeature,
  MultiPerspectiveFeature,
  NotesFeature,
  RadarFeature,
} from './features/StudyFeatures';
import RoadmapFeature from './features/RoadmapFeatures';

export default function IntelligencePage() {
  const { lang, t, feature, setFeature, openFeature, go } = useCastly();
  const tr = createPhrase(lang);

  const renderSubFeature = () => {
    if (feature === 'crossshow') return <CrossShowFeature />;
    if (feature === 'mood') return <MoodFeature />;
    if (feature === 'person') return <PersonFeature />;
    if (feature === 'debate') return <DebateFeature />;
    if (feature === 'roulette') return <RouletteFeature />;
    if (feature === 'compare') return <CompareEpFeature />;
    if (feature === 'comparepods') return <ComparePodsFeature />;
    if (feature === 'notes') return <NotesFeature />;
    if (feature === 'multiperspective') return <MultiPerspectiveFeature />;
    if (feature === 'graph') return <GraphFeature />;
    if (feature === 'explain') return <ExplainFeature />;
    if (feature === 'audiosum') return <AudioSumFeature />;
    if (feature === 'briefing') return <BriefingFeature />;
    if (feature === 'radar') return <RadarFeature />;
    if (feature === 'guests') return <GuestsFeature />;
    if (feature === 'jobs') return <JobsFeature />;
    if (feature === 'creatordash') {
      return (
        <div className="pa-page" style={{ maxWidth: 1000 }}>
          <h2 style={{ margin: '0 0 4px' }}>{tr('Podcast Growth Dashboard')}</h2>
          <p className="text-muted" style={{ fontSize: 'var(--text-base)', marginBottom: 20 }}>
            {tr('Creator analytics that actually explain growth — where listeners come from and what makes them stay.')}
          </p>
          <button type="button" className="btn btn-primary" onClick={() => go('creator')}>
            {tr('Open the full Creator Studio →')}
          </button>
        </div>
      );
    }
    return <RoadmapFeature route={feature} />;
  };

  if (feature) {
    return (
      <div className="pa-screen">
        <div className="pa-container" style={{ paddingTop: 28 }}>
          <button type="button" className="btn btn-ghost" style={{ fontSize: 'var(--text-sm)' }} onClick={() => setFeature(null)}>
            {t('intelligence.allTools')}
          </button>
        </div>
        {renderSubFeature()}
      </div>
    );
  }

  const allFeatures = FEATURES_LIST.map((ff) => {
    const arPair = FEATURES_LIST_AR[ff[2]];
    return {
      name: lang === 'ar' && arPair ? arPair[0] : ff[0],
      desc: lang === 'ar' && arPair ? arPair[1] : ff[1],
      route: ff[2],
    };
  });

  const featuredHighlights = allFeatures.filter((f) =>
    ['chat', 'crossshow', 'person', 'debate', 'graph', 'notes'].includes(f.route)
  );

  return (
    <div className="pa-screen">
      <section style={{ background: 'var(--color-text)', color: 'var(--color-bg)' }}>
        <div className="pa-container" style={{ paddingTop: 56, paddingBottom: 56 }}>
          <h1 style={{ color: 'var(--color-bg)', fontSize: 'var(--text-2xl)', maxWidth: 820, margin: '0 0 16px' }}>
            {lang === 'ar' ? t('intelligence.title') : 'The Intelligence Layer for Podcasts.'}
          </h1>
          <p style={{ opacity: 0.78, fontSize: 'var(--text-md)', maxWidth: 620 }}>
            {t('intelligence.sub')}
          </p>
          <button type="button" className="btn btn-primary" style={{ marginTop: 22 }} onClick={() => openFeature('assistant')}>
            <span>{t('home.askCastly')}</span>
          </button>
        </div>
      </section>

      <section className="pa-container" style={{ paddingTop: 40, paddingBottom: 40 }}>
        <h2 style={{ marginBottom: 20 }}>{lang === 'ar' ? 'أدوات مختارة' : 'Featured tools'}</h2>
        <div className="pa-grid-3">
          {featuredHighlights.map((f) => (
            <button
              key={f.route}
              type="button"
              className="card pa-btn-reset"
              style={{ textAlign: 'start' }}
              onClick={() => openFeature(f.route)}
            >
              <div className="card-title">{f.name}</div>
              <p className="card-body">{f.desc}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="pa-container" style={{ paddingTop: 24, paddingBottom: 64 }}>
        <h2 style={{ marginBottom: 20 }}>{lang === 'ar' ? 'جميع الميزات التفاعلية (31 أداة)' : 'All 31 intelligence features'}</h2>
        <div className="pa-grid-4-tight">
          {allFeatures.map((f) => (
            <button
              key={f.route}
              type="button"
              className="pa-btn-reset"
              style={{
                background: 'var(--color-bg)',
                padding: 16,
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                textAlign: 'start',
              }}
              onClick={() => openFeature(f.route)}
            >
              <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)', lineHeight: 1.15 }}>{f.name}</span>
              <span className="text-muted" style={{ fontSize: 'var(--text-sm)' }}>
                {f.desc}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
