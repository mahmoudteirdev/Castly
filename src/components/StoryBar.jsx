import React from 'react';
import { CaretLeft, CaretRight, X } from './icons';
import { useCastly } from '../context/CastlyContext';
import { createPhrase } from '../i18n/phrases';
import { STORY_STEPS } from '../data/intelligence';

export default function StoryBar() {
  const { lang, storyOpen, storyStep, storyNav, closeStory } = useCastly();
  const tr = createPhrase(lang);
  if (!storyOpen) return null;

  const step = STORY_STEPS[Math.min(storyStep, STORY_STEPS.length - 1)];
  const progress = Math.round(((storyStep + 1) / STORY_STEPS.length) * 100);

  return (
    <div
      style={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 58,
        background: 'var(--color-text)',
        color: 'var(--color-bg)',
      }}
    >
      <div style={{ height: 3, background: 'var(--color-accent)', width: `${progress}%` }} />
      <div
        className="pa-container"
        style={{
          paddingTop: 14,
          paddingBottom: 14,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-sm)', color: 'var(--color-neutral-400)' }}>
            {storyStep + 1}/{STORY_STEPS.length}
          </span>
        </div>

        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)' }}>{lang === 'ar' && step.labelAr ? step.labelAr : step.label}</div>
          <div style={{ opacity: 0.75, fontSize: 'var(--text-sm)' }}>{lang === 'ar' && step.noteAr ? step.noteAr : step.note}</div>
        </div>

        <div style={{ flex: 'none', display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ borderColor: 'var(--color-neutral-500)', color: 'var(--color-bg)' }}
            disabled={storyStep === 0}
            onClick={() => storyNav(-1)}
          >
            <CaretLeft size={16} style={{ transform: lang === 'ar' ? 'scaleX(-1)' : 'none' }} />
            <span>{lang === 'ar' ? 'السابق' : 'Prev'}</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={storyStep >= STORY_STEPS.length - 1}
            onClick={() => storyNav(1)}
          >
            <span>{lang === 'ar' ? 'التالي' : 'Next'}</span>
            <CaretRight size={16} style={{ transform: lang === 'ar' ? 'scaleX(-1)' : 'none' }} />
          </button>
          <button
            type="button"
            className="btn btn-icon btn-secondary"
            style={{ borderColor: 'var(--color-neutral-500)', color: 'var(--color-bg)' }}
            aria-label={tr('Close tour')}
            onClick={closeStory}
          >
            <X size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
