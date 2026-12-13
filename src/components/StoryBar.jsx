import React from 'react';
import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react';
import { useCastly } from '../context/CastlyContext';
import { STORY_STEPS } from '../data/intelligence';

export default function StoryBar() {
  const { lang, storyOpen, storyStep, storyNav, closeStory } = useCastly();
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
        borderTop: '2px solid var(--color-accent)',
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
          <span style={{ display: 'inline-grid', placeItems: 'center', width: 26, height: 26, background: 'var(--color-accent)', color: 'var(--color-bg)' }}>
            <Play size={13} />
          </span>
          <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 12, letterSpacing: '0.06em', opacity: 0.7 }}>
            STORY {storyStep + 1}/{STORY_STEPS.length}
          </span>
        </div>

        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 16 }}>{lang === 'ar' && step.labelAr ? step.labelAr : step.label}</div>
          <div style={{ opacity: 0.75, fontSize: 13 }}>{lang === 'ar' && step.noteAr ? step.noteAr : step.note}</div>
        </div>

        <div style={{ flex: 'none', display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ borderColor: 'var(--color-neutral-500)', color: 'var(--color-bg)' }}
            disabled={storyStep === 0}
            onClick={() => storyNav(-1)}
          >
            <ChevronLeft size={14} style={{ transform: lang === 'ar' ? 'scaleX(-1)' : 'none' }} />
            <span>{lang === 'ar' ? 'السابق' : 'Prev'}</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={storyStep >= STORY_STEPS.length - 1}
            onClick={() => storyNav(1)}
          >
            <span>{lang === 'ar' ? 'التالي' : 'Next'}</span>
            <ChevronRight size={14} style={{ transform: lang === 'ar' ? 'scaleX(-1)' : 'none' }} />
          </button>
          <button
            type="button"
            className="btn btn-icon btn-secondary"
            style={{ borderColor: 'var(--color-neutral-500)', color: 'var(--color-bg)' }}
            aria-label="Close tour"
            onClick={closeStory}
          >
            <X size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
