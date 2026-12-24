import React, { Suspense, lazy, useState } from 'react';
import { CaretRight, Cube, List } from '../components/icons';
import { useCastly } from '../context/CastlyContext';
import { createPhrase } from '../i18n/phrases';
import { TOPIC_TREE, topicNorm } from '../data/topics';
import { translateCategory } from '../i18n/translations';
import ErrorBoundary from '../components/ErrorBoundary';
const TopicUniverse3D = lazy(() => import('../components/TopicUniverse3D'));

export default function TopicsPage() {
  const { lang, t, pods, decoPod, topicL1, setTopicL1, topicL2, setTopicL2, openPod, runSearch } = useCastly();
  const tr = createPhrase(lang);
  const [viewMode, setViewMode] = useState('index');

  const l1Keys = Object.keys(TOPIC_TREE);
  const l2Obj = TOPIC_TREE[topicL1] || {};
  const l2Keys = Object.keys(l2Obj);
  const leaves = l2Obj[topicL2] || [];

  const topicPods = pods
    .filter((p) => {
      const norm = topicNorm(topicL2);
      return (
        p.topics.includes(topicL2) ||
        p.topics.includes(norm) ||
        p.category === topicL2 ||
        p.category === norm ||
        p.language === topicL2 ||
        (topicL1 === 'Language' && p.language === topicL2)
      );
    })
    .slice(0, 6)
    .map(decoPod);

  return (
    <div className="pa-screen pa-page">
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 4 }}>
        <h2 style={{ margin: 0 }}>{t('topics.title')}</h2>
        <div style={{ display: 'inline-flex', border: '1px solid var(--color-divider)' }}>
          <button
            type="button"
            className="pa-btn-reset"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              fontSize: 'var(--text-sm)',
              fontWeight: 700,
              background: viewMode === 'index' ? 'var(--color-text)' : 'var(--color-bg)',
              color: viewMode === 'index' ? 'var(--color-bg)' : 'var(--color-text)',
            }}
            onClick={() => setViewMode('index')}
          >
            <List size={16} aria-hidden="true" />
            <span>{lang === 'ar' ? 'الفهرس' : 'Index View'}</span>
          </button>
          <button
            type="button"
            className="pa-btn-reset"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              fontSize: 'var(--text-sm)',
              fontWeight: 700,
              background: viewMode === '3d' ? 'var(--color-text)' : 'var(--color-bg)',
              color: viewMode === '3d' ? 'var(--color-bg)' : 'var(--color-text)',
            }}
            onClick={() => setViewMode('3d')}
          >
            <Cube size={16} aria-hidden="true" />
            <span>{lang === 'ar' ? 'مجرة المواضيع 3D' : '3D Universe'}</span>
          </button>
        </div>
      </div>
      <p className="text-muted" style={{ fontSize: 'var(--text-base)', margin: '8px 0 24px', maxWidth: 620 }}>
        {t('topics.sub')}
      </p>

      {viewMode === '3d' && (
        <ErrorBoundary
          fallback={null}
          onReset={() => setViewMode('index')}
        >
          <Suspense
            fallback={
              <div style={{ background: 'var(--color-surface)', height: 420, marginBottom: 24, display: 'grid', placeItems: 'center' }}>
                <span className="text-muted">{lang === 'ar' ? 'جاري تحميل مجرة المواضيع…' : 'Loading 3D Topic Universe…'}</span>
              </div>
            }
          >
            <TopicUniverse3D
              lang={lang}
              topicL1={topicL1}
              topicL2={topicL2}
              onSelectTopic={(nextL1, nextL2) => {
                setTopicL1(nextL1);
                setTopicL2(nextL2);
              }}
            />
          </Suspense>
        </ErrorBoundary>
      )}

      <div className="pa-topics-3col">
        <div style={{ background: 'var(--color-bg)', padding: '6px 0' }}>
          <div className="card-kicker" style={{ padding: '10px 16px' }}>
            {t('topics.field')}
          </div>
          {l1Keys.map((k) => {
            const on = k === topicL1;
            return (
              <button
                key={k}
                type="button"
                className="pa-btn-reset"
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  fontFamily: 'var(--font-heading)',
                  fontWeight: 700,
                  fontSize: 'var(--text-base)',
                  background: on ? 'var(--color-text)' : 'transparent',
                  color: on ? 'var(--color-bg)' : 'var(--color-text)',
                  textAlign: 'start',
                }}
                onClick={() => {
                  const firstL2 = Object.keys(TOPIC_TREE[k])[0];
                  setTopicL1(k);
                  setTopicL2(firstL2);
                }}
              >
                {translateCategory(lang, k)}
              </button>
            );
          })}
        </div>

        <div style={{ background: 'var(--color-bg)', padding: '6px 0' }}>
          <div className="card-kicker" style={{ padding: '10px 16px' }}>
            {t('topics.area')}
          </div>
          {l2Keys.map((k) => {
            const on = k === topicL2;
            return (
              <button
                key={k}
                type="button"
                className="pa-btn-reset"
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  fontSize: 'var(--text-base)',
                  fontFamily: 'var(--font-heading)',
                  fontWeight: 700,
                  background: on ? 'var(--color-accent-100)' : 'transparent',
                  color: on ? 'var(--color-accent-700)' : 'var(--color-text)',
                  textAlign: 'start',
                }}
                onClick={() => setTopicL2(k)}
              >
                {translateCategory(lang, k)}
              </button>
            );
          })}
        </div>

        <div style={{ background: 'var(--color-bg)', padding: '6px 0' }}>
          <div className="card-kicker" style={{ padding: '10px 16px' }}>
            {t('topics.subject')}
          </div>
          {leaves.map((leaf) => (
            <button
              key={leaf}
              type="button"
              className="pa-btn-reset"
              style={{
                width: '100%',
                padding: '11px 16px',
                fontSize: 'var(--text-base)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
              onClick={() =>
                runSearch(topicL1 === 'Language' ? `${topicL2} ${leaf}` : leaf, {
                  topic: topicL1 === 'Language' ? 'Language' : topicNorm(topicL2),
                  difficulty: ['Beginner', 'Intermediate', 'Advanced'].includes(leaf) ? leaf : null,
                  language: topicL1 === 'Language' ? topicL2 : null,
                  duration: null,
                })
              }
            >
              <span>{translateCategory(lang, leaf)}</span>
              <CaretRight size={16} aria-hidden="true" style={{ color: 'var(--color-muted)', transform: lang === 'ar' ? 'scaleX(-1)' : 'none' }} />
            </button>
          ))}
        </div>
      </div>

      {topicPods.length > 0 && (
        <div style={{ marginTop: 28 }}>
          <h3 style={{ marginBottom: 14 }}>{tr('Shows in {topic}', { topic: translateCategory(lang, topicL2) })}</h3>
          <div className="pa-grid-3">
            {topicPods.map((item) => (
              <button
                key={item.id}
                type="button"
                className="card pa-btn-reset"
                style={{ textAlign: 'start' }}
                onClick={() => openPod(item.id)}
              >
                <div className="card-title" dir="auto">{item.name}</div>
                <p className="card-body" dir="auto">{item.desc}</p>
                <div className="card-meta">
                  {translateCategory(lang, item.category)} · {item.countryLabel} · {translateCategory(lang, item.difficulty)}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
