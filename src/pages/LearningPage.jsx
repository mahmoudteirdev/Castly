import React from 'react';
import { Check } from '../components/icons';
import { useCastly } from '../context/CastlyContext';
import { createPhrase } from '../i18n/phrases';
import { LEARNING_LEVELS } from '../data/learning';
import { translateCategory } from '../i18n/translations';

export default function LearningPage() {
  const { lang, t, go, done, setDone, openEp } = useCastly();
  const tr = createPhrase(lang);

  let total = 0;
  let completed = 0;
  let nextStep = null;

  LEARNING_LEVELS.forEach((lv) => {
    lv.steps.forEach((st) => {
      total += 1;
      if (done[st.id]) completed += 1;
      else if (!nextStep) nextStep = st;
    });
  });

  const progressPct = Math.round((completed / total) * 100);
  const next = nextStep || LEARNING_LEVELS[0].steps[0];

  const toggleStep = (id) => {
    setDone((prev) => {
      const copy = { ...prev };
      if (copy[id]) delete copy[id];
      else copy[id] = true;
      return copy;
    });
  };

  return (
    <div className="pa-screen pa-page">
      <div style={{ display: 'inline-flex', border: '2px solid var(--color-text)', marginBottom: 28 }}>
        <div style={{ padding: '9px 18px', fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-sm)', background: 'var(--color-text)', color: 'var(--color-bg)' }}>
          {lang === 'ar' ? 'مسارات التعلّم' : 'Learning Paths'}
        </div>
        <button
          type="button"
          className="pa-btn-reset"
          style={{ padding: '9px 18px', fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-sm)', borderInlineStart: '2px solid var(--color-text)' }}
          onClick={() => go('language')}
        >
          {lang === 'ar' ? 'تعلّم اللغات' : 'Language Learning'}
        </button>
      </div>

      <div className="pa-split-aside">
        <div>
          <h1 style={{ fontSize: 'var(--text-xl)', margin: '0 0 10px' }}>{t('learning.title')}</h1>
          <p className="text-muted" style={{ fontSize: 'var(--text-base)', maxWidth: 560, marginBottom: 24 }}>
            {t('learning.sub')}
          </p>

          {LEARNING_LEVELS.map((lv) => (
            <div key={lv.n} style={{ marginBottom: 28 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 12 }}>
                <h3 style={{ margin: 0 }}>{translateCategory(lang, lv.name)}</h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {lv.steps.map((s) => {
                  const isDone = !!done[s.id];
                  return (
                    <div
                      key={s.id}
                      style={{
                        display: 'flex',
                        gap: 14,
                        alignItems: 'center',
                        padding: '14px 0',
                        borderBottom: '1px solid var(--color-divider)',
                      }}
                    >
                      <button
                        type="button"
                        aria-label={tr(isDone ? 'Mark "{title}" as incomplete' : 'Mark "{title}" as complete', { title: s.title })}
                        className="pa-btn-reset"
                        style={{
                          width: 24,
                          height: 24,
                          flex: 'none',
                          border: `2px solid ${isDone ? 'var(--color-accent)' : 'var(--color-control)'}`,
                          background: isDone ? 'var(--color-accent)' : 'transparent',
                          display: 'grid',
                          placeItems: 'center',
                          color: 'var(--color-bg)',
                        }}
                        onClick={() => toggleStep(s.id)}
                      >
                        {isDone && <Check size={16} />}
                      </button>

                      <button type="button" className="pa-btn-reset" style={{ flex: 1, minWidth: 0, textAlign: 'start' }} onClick={() => openEp(s.ep)}>
                        <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)', textDecoration: isDone ? 'line-through' : 'none' }} dir="auto">
                          {s.title}
                        </div>
                        <div className="text-muted" style={{ fontSize: 'var(--text-sm)' }}>
                          <bdi>{s.podcast}</bdi> · {tr('{n} min', { n: parseInt(s.dur, 10) })}
                        </div>
                      </button>

                      <span className="tag tag-neutral" style={{ flex: 'none' }}>
                        {translateCategory(lang, s.badge)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <aside style={{ position: 'sticky', top: 80 }}>
          <div className="card">
            <div className="card-kicker">{lang === 'ar' ? 'تقدّمك' : 'Your progress'}</div>
            <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-xl)', lineHeight: 1 }}>{progressPct}%</div>
            <div style={{ height: 8, background: 'var(--color-neutral-300)', margin: '4px 0 6px' }}>
              <div style={{ height: '100%', background: 'var(--color-accent)', width: `${progressPct}%` }} />
            </div>
            <div className="text-muted" style={{ fontSize: 'var(--text-sm)' }}>
              {t('learning.completed', { done: completed, total })}
            </div>
            <div className="hr" style={{ margin: '14px 0' }} />
            <div className="card-kicker">{lang === 'ar' ? 'الحلقة التالية' : 'Up next'}</div>
            <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)' }} dir="auto">{next.title}</div>
            <div className="text-muted" style={{ fontSize: 'var(--text-sm)', marginBottom: 12 }}>
              {next.podcast}
            </div>
            <button type="button" className="btn btn-primary btn-block" onClick={() => openEp(next.ep)}>
              {lang === 'ar' ? 'متابعة ←' : 'Continue →'}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
