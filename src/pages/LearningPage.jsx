import React from 'react';
import { Check } from 'lucide-react';
import { useCastly } from '../context/CastlyContext';
import { LEARNING_LEVELS } from '../data/learning';
import { translateCategory } from '../i18n/translations';

export default function LearningPage() {
  const { lang, t, go, done, setDone, openEp } = useCastly();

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
        <div style={{ padding: '9px 18px', fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 13, background: 'var(--color-accent)', color: 'var(--color-bg)' }}>
          {lang === 'ar' ? 'مسارات التعلّم' : 'Learning Paths'}
        </div>
        <button
          type="button"
          className="pa-btn-reset"
          style={{ padding: '9px 18px', fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 13, borderInlineStart: '2px solid var(--color-text)' }}
          onClick={() => go('language')}
        >
          {lang === 'ar' ? 'تعلّم اللغات' : 'Language Learning'}
        </button>
      </div>

      <div className="pa-split-aside">
        <div>
          <div className="tag tag-accent" style={{ marginBottom: 12 }}>
            {t('learning.kicker')}
          </div>
          <h1 style={{ fontSize: 44, margin: '0 0 10px' }}>{t('learning.title')}</h1>
          <p className="text-muted" style={{ fontSize: 16, maxWidth: 560, marginBottom: 24 }}>
            {t('learning.sub')}
          </p>

          {LEARNING_LEVELS.map((lv) => (
            <div key={lv.n} style={{ marginBottom: 28 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 12 }}>
                <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 13, color: 'var(--color-accent)' }}>
                  {lang === 'ar' ? `المستوى ${lv.n}` : `LEVEL ${lv.n}`}
                </span>
                <h4 style={{ margin: 0 }}>{translateCategory(lang, lv.name)}</h4>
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
                        padding: '14px 16px',
                        border: '1px solid var(--color-divider)',
                        background: isDone ? 'var(--color-surface)' : 'var(--color-bg)',
                      }}
                    >
                      <button
                        type="button"
                        aria-label={`Mark "${s.title}" as ${isDone ? 'incomplete' : 'complete'}`}
                        className="pa-btn-reset"
                        style={{
                          width: 24,
                          height: 24,
                          flex: 'none',
                          border: `2px solid ${isDone ? 'var(--color-accent)' : 'var(--color-divider)'}`,
                          background: isDone ? 'var(--color-accent)' : 'transparent',
                          display: 'grid',
                          placeItems: 'center',
                          color: 'var(--color-bg)',
                        }}
                        onClick={() => toggleStep(s.id)}
                      >
                        {isDone && <Check size={14} />}
                      </button>

                      <button type="button" className="pa-btn-reset" style={{ flex: 1, minWidth: 0, textAlign: 'start' }} onClick={() => openEp(s.ep)}>
                        <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 15, textDecoration: isDone ? 'line-through' : 'none' }}>
                          {s.title}
                        </div>
                        <div className="text-muted" style={{ fontSize: 12 }}>
                          {s.podcast} · {s.dur}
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
          <div className="card elev-md">
            <div className="card-kicker">{lang === 'ar' ? 'تقدّمك' : 'Your progress'}</div>
            <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 40, lineHeight: 1 }}>{progressPct}%</div>
            <div style={{ height: 8, background: 'var(--color-neutral-300)', margin: '4px 0 6px' }}>
              <div style={{ height: '100%', background: 'var(--color-accent)', width: `${progressPct}%` }} />
            </div>
            <div className="text-muted" style={{ fontSize: 13 }}>
              {t('learning.completed', { done: completed, total })}
            </div>
            <div className="hr" style={{ margin: '14px 0' }} />
            <div className="card-kicker">{lang === 'ar' ? 'الحلقة التالية' : 'Up next'}</div>
            <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 15 }}>{next.title}</div>
            <div className="text-muted" style={{ fontSize: 12, marginBottom: 12 }}>
              {next.podcast}
            </div>
            <button type="button" className="btn btn-primary btn-block" onClick={() => openEp(next.ep)}>
              {lang === 'ar' ? 'متابعة ←' : 'Continue →'}
            </button>
          </div>

          <div style={{ marginTop: 20, padding: 16, border: '2px solid var(--color-divider)' }}>
            <div className="card-kicker" style={{ marginBottom: 6 }}>
              {lang === 'ar' ? 'يشمل المسار' : 'Path includes'}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
              {(lang === 'ar'
                ? ['تتبّع التقدم', 'مستويات متدرجة', 'ملاحظات شخصية', 'ملخصات محفوظة']
                : ['Progress tracking', 'Difficulty levels', 'Personal notes', 'Saved highlights']
              ).map((item) => (
                <div key={item} style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>{item}</span>
                  <span style={{ color: 'var(--color-accent)' }}>✓</span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
