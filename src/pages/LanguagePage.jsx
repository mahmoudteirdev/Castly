import React from 'react';
import { Check, Pause, Play, Plus } from '../components/icons';
import IconSwap from '../components/IconSwap';
import { useCastly } from '../context/CastlyContext';
import { createPhrase } from '../i18n/phrases';
import { LESSON_GLOSS_AR } from '../data/lessonsAr';
import { LANGUAGES_LIST, LESSONS_DATA } from '../data/languages';
import { translateCategory } from '../i18n/translations';
import { localizeLanguage } from '../utils/languageUtils';

const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

export default function LanguagePage() {
  const {
    lang,
    t,
    go,
    podById,
    decoPod,
    openPod,
    langId,
    setLangId,
    langLevel,
    setLangLevel,
    activeLine,
    setActiveLine,
    showTrans,
    setShowTrans,
    lessonPlaying,
    playLesson,
    vocab,
    toggleVocab,
  } = useCastly();
  const tr = createPhrase(lang);

  const gloss = (text) => (lang === 'ar' && LESSON_GLOSS_AR[text]) || text;

  const curLang = LANGUAGES_LIST.find((l) => l.id === langId) || LANGUAGES_LIST[0];
  const lesson = (LESSONS_DATA[langId] || {})[langLevel] || LESSONS_DATA[langId]?.Beginner;
  const focusLine = lesson.dialogue[activeLine] || lesson.dialogue[0];
  const compPct = Math.round(((activeLine + 1) / lesson.dialogue.length) * 100);
  const li = LEVELS.indexOf(langLevel);
  const hasNextLevel = li < LEVELS.length - 1;
  const nextLevel = LEVELS[Math.min(2, li + 1)];
  const practiceShow = curLang.showId ? decoPod(podById[curLang.showId]) : null;

  return (
    <div className="pa-screen pa-page">
      <div style={{ display: 'inline-flex', border: '2px solid var(--color-text)', marginBottom: 28 }}>
        <button
          type="button"
          className="pa-btn-reset"
          style={{ padding: '9px 18px', fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-sm)', borderInlineEnd: '2px solid var(--color-text)' }}
          onClick={() => go('learning')}
        >
          {lang === 'ar' ? 'مسارات التعلّم' : 'Learning Paths'}
        </button>
        <div style={{ padding: '9px 18px', fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-sm)', background: 'var(--color-text)', color: 'var(--color-bg)' }}>
          {lang === 'ar' ? 'تعلّم اللغات' : 'Language Learning'}
        </div>
      </div>

      <h1 style={{ fontSize: 'var(--text-xl)', margin: '0 0 8px' }}>
        {lang === 'ar' ? `تعلّم ${localizeLanguage(lang, curLang.label)} عبر البودكاست` : `Learn ${curLang.label} through podcasts`}
      </h1>
      <p className="text-muted" style={{ fontSize: 'var(--text-base)', maxWidth: 600, marginBottom: 24 }}>
        {t('language.title')}
      </p>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
        {LANGUAGES_LIST.map((l) => {
          const on = l.id === langId;
          return (
            <button
              key={l.id}
              type="button"
              className="pa-chip"
              style={{
                borderColor: on ? 'var(--color-accent)' : 'var(--color-divider)',
                background: on ? 'var(--color-accent-100)' : 'var(--color-surface)',
                color: on ? 'var(--color-accent-700)' : 'var(--color-text)',
              }}
              onClick={() => setLangId(l.id)}
            >
              {localizeLanguage(lang, l.label)} · {l.native}
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 28 }}>
        {LEVELS.map((lv) => {
          const on = lv === langLevel;
          return (
            <button
              key={lv}
              type="button"
              className="pa-chip"
              style={{
                borderColor: on ? 'var(--color-accent)' : 'var(--color-divider)',
                background: on ? 'var(--color-accent-100)' : 'var(--color-surface)',
                color: on ? 'var(--color-accent-700)' : 'var(--color-text)',
              }}
              onClick={() => setLangLevel(lv)}
            >
              {translateCategory(lang, lv)}
            </button>
          );
        })}
      </div>

      <div className="pa-split-aside-lg">
        <div>
          <div style={{ border: '2px solid var(--color-text)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px', borderBottom: '1px solid var(--color-divider)', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-primary btn-icon"
                style={{ width: 40, height: 40 }}
                aria-label={tr(lessonPlaying ? 'Pause lesson audio' : 'Play lesson audio')}
                onClick={playLesson}
              >
                <IconSwap on={lessonPlaying} onIcon={<Pause weight="fill" size={16} />} offIcon={<Play weight="fill" size={16} />} />
              </button>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)' }} dir="auto">{gloss(lesson.title)}</div>
                <div className="card-kicker">{lang === 'ar' ? `الدرس · ${translateCategory(lang, langLevel)}` : `Lesson · ${langLevel}`}</div>
              </div>
              <button type="button" className="btn btn-secondary" style={{ fontSize: 'var(--text-sm)' }} onClick={() => setShowTrans((v) => !v)}>
                {showTrans ? t('language.hideTranslation') : t('language.showTranslation')}
              </button>
            </div>

            <div style={{ padding: '8px 0' }}>
              {lesson.dialogue.map((line, i) => {
                const on = i === activeLine;
                return (
                  <button
                    key={i}
                    type="button"
                    className="pa-btn-reset"
                    style={{
                      width: '100%',
                      display: 'flex',
                      gap: 14,
                      padding: '14px 18px',
                      background: on ? 'var(--color-surface)' : 'transparent',
                      textAlign: 'start',
                    }}
                    onClick={() => setActiveLine(i)}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)', lineHeight: 1.4 }} dir="auto">{line.t}</div>
                      {(showTrans || on) && (
                        <div className="text-muted" style={{ fontSize: 'var(--text-sm)', marginTop: 3 }} dir="auto">
                          {gloss(line.e)}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div style={{ padding: '12px 18px', borderTop: '1px solid var(--color-divider)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)', marginBottom: 6 }}>
                <span className="card-kicker" style={{ margin: 0 }}>
                  {tr('Comprehension')}
                </span>
                <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700 }}>{compPct}%</span>
              </div>
              <div style={{ height: 8, background: 'var(--color-neutral-300)' }}>
                <div style={{ height: '100%', background: 'var(--color-accent)', width: `${compPct}%` }} />
              </div>
            </div>
          </div>

          <p className="text-muted" style={{ fontSize: 'var(--text-sm)', marginTop: 12 }} dir="auto">
            {gloss(lesson.note)}
          </p>

          <h4 style={{ margin: '28px 0 12px' }}>{tr('Vocabulary from this lesson')}</h4>
          <div className="pa-grid-2-tight">
            {lesson.vocab.map((v) => {
              const saved = !!vocab[v.term];
              return (
                <div key={v.term} style={{ background: 'var(--color-bg)', padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)' }} dir="auto">{v.term}</div>
                    <div className="text-muted" style={{ fontSize: 'var(--text-sm)' }} dir="auto">
                      {gloss(v.tr)}
                    </div>
                  </div>
                  <button type="button" className="pa-chip" style={{ fontSize: 'var(--text-sm)', whiteSpace: 'nowrap' }} onClick={() => toggleVocab(v.term)}>
                    {tr(saved ? '✓ Saved' : '+ Save')}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <aside style={{ position: 'sticky', top: 80 }}>
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-kicker">{tr('Focus — active line')}</div>
            <p style={{ fontSize: 'var(--text-base)', margin: '0 0 12px' }} dir="auto">{gloss(focusLine.e)}</p>
            <div className="card-kicker" style={{ marginBottom: 8 }}>
              {tr('Key words')}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {(focusLine.key || []).map((k) => {
                const isSaved = !!vocab[k.w];
                return (
                  <div key={k.w} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--text-sm)' }}>
                    <button
                      type="button"
                      aria-label={tr('Save word {word}', { word: k.w })}
                      className="pa-btn-reset"
                      style={{
                        width: 22,
                        height: 22,
                        flex: 'none',
                        display: 'grid',
                        placeItems: 'center',
                        border: '1px solid var(--color-divider)',
                        color: 'var(--color-accent)',
                      }}
                      onClick={() => toggleVocab(k.w)}
                    >
                      {isSaved ? <Check size={16} /> : <Plus size={16} />}
                    </button>
                    <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700 }}>{k.w}</span>
                    <span className="text-muted">— {gloss(k.tr)}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card" style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
              <div className="card-kicker" style={{ margin: 0 }}>
                {tr('Your progression')}
              </div>
              <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-sm)' }}>{tr('{n} words saved', { n: Object.keys(vocab).length })}</span>
            </div>
            <div style={{ display: 'flex', gap: 2, marginBottom: 12 }}>
              {LEVELS.map((lv, i) => (
                <div
                  key={lv}
                  style={{
                    flex: 1,
                    textAlign: 'center',
                    padding: '8px 4px',
                    fontFamily: 'var(--font-heading)',
                    fontWeight: 700,
                    fontSize: 'var(--text-sm)',
                    background: i === li ? 'var(--color-text)' : i < li ? 'var(--color-neutral-300)' : 'var(--color-surface)',
                    color: i === li ? 'var(--color-bg)' : 'var(--color-text)',
                  }}
                >
                  {translateCategory(lang, lv)}
                </div>
              ))}
            </div>
            {hasNextLevel ? (
              <button type="button" className="btn btn-secondary btn-block" onClick={() => setLangLevel(nextLevel)}>
                {lang === 'ar' ? `انتقل إلى ${translateCategory(lang, nextLevel)} ←` : `Advance to ${nextLevel} →`}
              </button>
            ) : (
              <div className="tag tag-accent">{lang === 'ar' ? 'وصلت لأعلى مستوى' : 'Highest level reached'}</div>
            )}
          </div>

          <div className="card-kicker" style={{ marginBottom: 8 }}>
            {tr('Key phrases')}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginBottom: 20 }}>
            {lesson.phrases.map((p) => (
              <div key={p.p} style={{ padding: '9px 0', borderBottom: '1px solid var(--color-divider)' }}>
                <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)' }} dir="auto">{p.p}</div>
                <div className="text-muted" style={{ fontSize: 'var(--text-sm)' }} dir="auto">
                  {gloss(p.tr)}
                </div>
              </div>
            ))}
          </div>

          {practiceShow && (
            <button
              type="button"
              className="card pa-btn-reset"
              style={{ width: '100%', textAlign: 'start' }}
              onClick={() => openPod(practiceShow.id)}
            >
              <div className="card-kicker">{tr('Practice with')}</div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <div style={{ width: 40, height: 40, flex: 'none', display: 'grid', placeItems: 'center', background: practiceShow.coverBg }}>
                  <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-sm)', color: practiceShow.coverFg }}>
                    {practiceShow.mono}
                  </span>
                </div>
                <div>
                  <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)' }} dir="auto">{practiceShow.name}</div>
                  <div className="text-muted" style={{ fontSize: 'var(--text-sm)' }}>
                    {practiceShow.durLabel} · {translateCategory(lang, practiceShow.difficulty)}
                  </div>
                </div>
              </div>
            </button>
          )}
        </aside>
      </div>
    </div>
  );
}
