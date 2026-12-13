import React from 'react';
import { Sparkles } from 'lucide-react';
import { useCastly } from '../context/CastlyContext';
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
          <h2 style={{ margin: '0 0 4px' }}>Podcast Growth Dashboard</h2>
          <p className="text-muted" style={{ fontSize: 15, marginBottom: 20 }}>
            Creator analytics that actually explain growth — where listeners come from and what makes them stay.
          </p>
          <button type="button" className="btn btn-primary" onClick={() => go('creator')}>
            Open the full Creator Studio →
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
          <button type="button" className="btn btn-ghost" style={{ fontSize: 13 }} onClick={() => setFeature(null)}>
            {t('intelligence.allTools')}
          </button>
        </div>
        {renderSubFeature()}
      </div>
    );
  }

  const allFeatures = FEATURES_LIST.map((ff, i) => {
    const arPair = FEATURES_LIST_AR[ff[2]];
    return {
      num: String(i + 1).padStart(2, '0'),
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
          <div className="tag" style={{ background: 'var(--color-accent)', color: 'var(--color-bg)', marginBottom: 18 }}>
            {t('intelligence.kicker')}
          </div>
          <h1 style={{ color: 'var(--color-bg)', fontSize: 56, lineHeight: 1.02, maxWidth: 820, margin: '0 0 16px' }}>
            {lang === 'ar' ? t('intelligence.title') : 'The Intelligence Layer for Podcasts.'}
          </h1>
          <p style={{ opacity: 0.78, fontSize: 18, maxWidth: 620 }}>
            {t('intelligence.sub')}
          </p>
          <button type="button" className="btn btn-primary" style={{ marginTop: 22 }} onClick={() => openFeature('assistant')}>
            <Sparkles size={15} aria-hidden="true" />
            <span>{t('home.askCastly')}</span>
          </button>
        </div>
      </section>

      <section className="pa-container" style={{ paddingTop: 40, paddingBottom: 40 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 20 }}>
          <h3 style={{ margin: 0 }}>Featured intelligence tools</h3>
          <span className="tag tag-accent">Interactive</span>
        </div>
        <div className="pa-grid-3">
          {featuredHighlights.map((f) => (
            <button
              key={f.num}
              type="button"
              className="card elev-sm pa-btn-reset"
              style={{ borderTop: '3px solid var(--color-accent)', textAlign: 'start' }}
              onClick={() => openFeature(f.route)}
            >
              <div className="card-kicker">{lang === 'ar' ? `أداة ${f.num}` : `Feature ${f.num}`}</div>
              <div className="card-title">{f.name}</div>
              <p className="card-body">{f.desc}</p>
              <div className="btn btn-ghost" style={{ fontSize: 13, alignSelf: 'flex-start', paddingInlineStart: 0 }}>
                {lang === 'ar' ? 'جرّب الآن ←' : 'Try it →'}
              </div>
            </button>
          ))}
        </div>
      </section>

      <hr className="hr pa-container" style={{ marginTop: 8, marginBottom: 8 }} />

      <section className="pa-container" style={{ paddingTop: 24, paddingBottom: 64 }}>
        <h3 style={{ marginBottom: 20 }}>{lang === 'ar' ? 'جميع الميزات التفاعلية (31 أداة)' : 'All 31 intelligence features'}</h3>
        <div className="pa-grid-4-tight">
          {allFeatures.map((f) => (
            <button
              key={f.num}
              type="button"
              className="pa-btn-reset"
              style={{
                background: 'var(--color-bg)',
                padding: 16,
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                minHeight: 118,
                textAlign: 'start',
              }}
              onClick={() => openFeature(f.route)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 12, color: 'var(--color-neutral-500)' }}>{f.num}</span>
                <span className="tag tag-accent">{lang === 'ar' ? 'مباشر' : 'Live'}</span>
              </div>
              <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 15, lineHeight: 1.15 }}>{f.name}</span>
              <span className="text-muted" style={{ fontSize: 12 }}>
                {f.desc}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
