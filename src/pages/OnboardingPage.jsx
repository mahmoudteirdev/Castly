import React from 'react';
import { useCastly } from '../context/CastlyContext';
import { createPhrase } from '../i18n/phrases';
import { localizeLanguage } from '../utils/languageUtils';

const INTEREST_OPTS = [
  'Artificial Intelligence', 'Startups', 'Science', 'Psychology', 'News', 'True Crime',
  'Comedy', 'Technology', 'Business', 'Culture', 'Health', 'Finance',
];
const LANG_OPTS = ['English', 'German', 'Japanese', 'Spanish', 'French', 'Portuguese', 'Arabic'];
const GOAL_OPTS = ['Learn something new', 'Stay informed', 'Grow professionally', 'Learn a language', 'Just entertain me'];

export default function OnboardingPage() {
  const {
    lang,
    t,
    onbStep,
    setOnbStep,
    interests,
    setInterests,
    langsPref,
    setLangsPref,
    goals,
    setGoals,
    userName,
    go,
  } = useCastly();
  const tr = createPhrase(lang);

  const toggleMap = (setter, key) => {
    setter((prev) => {
      const next = { ...prev };
      if (next[key]) delete next[key];
      else next[key] = true;
      return next;
    });
  };

  const greetName = userName.trim().split(' ')[0] || tr('friend');
  const interestTags = Object.keys(interests);

  return (
    <div className="pa-screen" style={{ maxWidth: 760, margin: '0 auto', padding: '44px 32px 64px' }}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ flex: 1, height: 4, background: onbStep >= i ? 'var(--color-accent)' : 'var(--color-divider)' }} />
        ))}
      </div>
      <div className="card-kicker" style={{ marginBottom: 24 }}>
        {tr('Step {n} of 4', { n: onbStep + 1 })}
      </div>

      {onbStep === 0 && (
        <div>
          <h1 style={{ fontSize: 'var(--text-xl)', margin: '0 0 8px' }}>{tr('What are you into?')}</h1>
          <p className="text-muted" style={{ fontSize: 'var(--text-base)', marginBottom: 24 }}>
            {tr("Pick a few topics — we'll tune your feed around them.")}
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {INTEREST_OPTS.map((t) => {
              const on = !!interests[t];
              return (
                <button
                  key={t}
                  type="button"
                  className="pa-chip"
                  style={{
                    fontSize: 'var(--text-base)',
                    padding: '10px 16px',
                    borderColor: on ? 'var(--color-accent)' : 'var(--color-divider)',
                    background: on ? 'var(--color-accent-100)' : 'var(--color-surface)',
                    color: on ? 'var(--color-accent-700)' : 'var(--color-text)',
                  }}
                  onClick={() => toggleMap(setInterests, t)}
                >
                  {tr(t)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {onbStep === 1 && (
        <div>
          <h1 style={{ fontSize: 'var(--text-xl)', margin: '0 0 8px' }}>{tr('Which languages?')}</h1>
          <p className="text-muted" style={{ fontSize: 'var(--text-base)', marginBottom: 24 }}>
            {tr('We map 41 languages across 92 countries.')}
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {LANG_OPTS.map((l) => {
              const on = !!langsPref[l];
              return (
                <button
                  key={l}
                  type="button"
                  className="pa-chip"
                  style={{
                    fontSize: 'var(--text-base)',
                    padding: '10px 16px',
                    borderColor: on ? 'var(--color-accent)' : 'var(--color-divider)',
                    background: on ? 'var(--color-accent-100)' : 'var(--color-surface)',
                    color: on ? 'var(--color-accent-700)' : 'var(--color-text)',
                  }}
                  onClick={() => toggleMap(setLangsPref, l)}
                >
                  {localizeLanguage(lang, l)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {onbStep === 2 && (
        <div>
          <h1 style={{ fontSize: 'var(--text-xl)', margin: '0 0 8px' }}>{tr("What's your goal?")}</h1>
          <p className="text-muted" style={{ fontSize: 'var(--text-base)', marginBottom: 24 }}>
            {tr('This shapes what Castly recommends first.')}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {GOAL_OPTS.map((g) => {
              const on = !!goals[g];
              return (
                <button
                  key={g}
                  type="button"
                  className="pa-chip"
                  style={{
                    fontSize: 'var(--text-base)',
                    padding: '14px 18px',
                    borderColor: on ? 'var(--color-accent)' : 'var(--color-divider)',
                    background: on ? 'var(--color-accent-100)' : 'var(--color-surface)',
                    color: on ? 'var(--color-accent-700)' : 'var(--color-text)',
                  }}
                  onClick={() => toggleMap(setGoals, g)}
                >
                  {tr(g)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {onbStep === 3 && (
        <div>
          <h1 style={{ fontSize: 'var(--text-xl)', margin: '0 0 8px' }}>{tr("You're all set, {name}.", { name: greetName })}</h1>
          <p className="text-muted" style={{ fontSize: 'var(--text-base)', marginBottom: 24 }}>
            {tr('Your feed is tuned to your interests. You can change these anytime in your profile.')}
          </p>
          <div className="card">
            <div className="card-kicker">{tr('Your interests')}</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {(interestTags.length ? interestTags : ['No topics selected yet']).map((t) => (
                <span key={t} className="tag tag-accent">
                  {tr(t)}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 10, marginTop: 32 }}>
        {onbStep > 0 && (
          <button type="button" className="btn btn-secondary" onClick={() => setOnbStep((s) => Math.max(0, s - 1))}>
            {t('onboarding.back')}
          </button>
        )}
        <button
          type="button"
          className="btn btn-primary"
          style={{ marginInlineStart: 'auto' }}
          onClick={() => {
            if (onbStep >= 3) {
              setOnbStep(0);
              go('home');
            } else {
              setOnbStep((s) => s + 1);
            }
          }}
        >
          {onbStep >= 3 ? (lang === 'ar' ? 'ابدأ الاستماع ←' : 'Enter Castly →') : lang === 'ar' ? 'متابعة ←' : 'Continue →'}
        </button>
      </div>
    </div>
  );
}
