import React from 'react';
import { useCastly } from '../../context/CastlyContext';
import { createPhrase } from '../../i18n/phrases';
import { localizeLanguage } from '../../utils/languageUtils';
import { LEARNING_LEVELS } from '../../data/learning';

export default function RoadmapFeature({ route }) {
  const {
    lang,
    episodes,
    openEp,
    openPod,
    pods,
    streak,
    done,
    toast,
    interests,
    history,
    defaultSpeed,
    setPlaySpeed,
    smartSkipEnabled,
    setSmartSkipEnabled,
    topicAlerts,
    setTopicAlerts,
    joinedChallenges,
    setJoinedChallenges,
    eventRsvps,
    setEventRsvps,
  } = useCastly();
  const tr = createPhrase(lang);

  if (route === 'smartskip') {
    const skips = [
      { seg: '00:00 – 01:45', label: 'Sponsor read & intro music', saved: '1m 45s' },
      { seg: '14:10 – 15:40', label: 'Mid-roll promo', saved: '1m 30s' },
      { seg: '36:20 – 38:00', label: 'Off-topic banter & outro', saved: '1m 40s' },
    ];
    return (
      <div className="pa-page" style={{ maxWidth: 860 }}>
        <h2 style={{ margin: '0 0 4px' }}>{tr('Smart Skip')}</h2>
        <p className="text-muted" style={{ marginBottom: 20 }}>
          {tr('Auto-detected ads, intros, and tangents on "How AI Agents Actually Work" — saving 4m 55s.')}
        </p>
        <div style={{ borderTop: '2px solid var(--color-text)' }}>
          {skips.map((s) => (
            <div key={s.seg} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--color-divider)' }}>
              <div>
                <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700 }}>{tr(s.label)}</div>
                <div className="text-muted" style={{ fontSize: 'var(--text-sm)' }}>
                  {s.seg}
                </div>
              </div>
              <span className="tag tag-accent">{tr('Skipped {time}', { time: tr(s.saved) })}</span>
            </div>
          ))}
          <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setSmartSkipEnabled(true);
                openEp('agents');
              }}
            >
              {tr('Listen with Smart Skip →')}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setSmartSkipEnabled(!smartSkipEnabled);
                toast(!smartSkipEnabled ? 'Smart Skip enabled' : 'Smart Skip disabled');
              }}
            >
              {tr(smartSkipEnabled ? '✓ Smart Skip Active' : 'Enable Smart Skip')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (route === 'timemachine') {
    const eras = [
      { year: '2021', thesis: 'Prompt crafting & single-turn completion', show: 'LLM Foundations' },
      { year: '2023', thesis: 'Chatbots + retrieval plugins enter daily work', show: 'Signal & Noise' },
      { year: '2026', thesis: 'Bounded multi-step agents with verification loops', show: 'Berlin Bytes' },
    ];
    return (
      <div className="pa-page" style={{ maxWidth: 920 }}>
        <h2 style={{ margin: '0 0 4px' }}>{tr('Podcast Time Machine')}</h2>
        <p className="text-muted" style={{ marginBottom: 24 }}>
          {tr('How Artificial Intelligence & Agents were discussed over five years.')}
        </p>
        <div className="pa-grid-3-tight">
          {eras.map((e) => (
            <div key={e.year} style={{ background: 'var(--color-bg)', padding: 22 }}>
              <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-md)' }}>{e.year}</div>
              <div className="card-kicker" style={{ margin: '8px 0' }} dir="auto">
                {e.show}
              </div>
              <p style={{ margin: 0, fontSize: 'var(--text-base)' }}>{tr(e.thesis)}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (route === 'clips' || route === 'moments') {
    const isClips = route === 'clips';
    return (
      <div className="pa-page" style={{ maxWidth: 860 }}>
        <h2 style={{ margin: '0 0 4px' }}>{tr(isClips ? 'Castly Clips' : 'Podcast Moments')}</h2>
        <p className="text-muted" style={{ marginBottom: 20 }}>
          {tr(
            isClips
              ? 'Shareable audio highlights extracted from top episodes.'
              : 'The single highest-signal 60 seconds from each episode.'
          )}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {['agents', 'startups', 'llm'].map((id) => {
            const ep = episodes[id];
            return (
              <div key={id} className="card">
                <div className="card-kicker" dir="auto">{ep.title}</div>
                <p style={{ margin: 0, fontSize: 'var(--text-base)' }} dir="auto">&ldquo;{ep.transcript[0]?.text}&rdquo;</p>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button type="button" className="btn btn-primary" onClick={() => openEp(id)}>
                    {tr('Play moment →')}
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => toast('Clip link copied')}>
                    {tr('Share clip')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (route === 'speed') {
    const suggestions = [
      { show: 'Langsam Deutsch', lang: 'German', ideal: '0.9x', reason: 'Language learning clarity' },
      { show: 'Signal & Noise', lang: 'English', ideal: '1.25x', reason: 'Measured interview pacing' },
      { show: 'The Operator', lang: 'English', ideal: '1.5x', reason: 'Fast conversational recap' },
    ];
    return (
      <div className="pa-page" style={{ maxWidth: 860 }}>
        <h2 style={{ margin: '0 0 4px' }}>{tr('Listening Speed Intelligence')}</h2>
        <p className="text-muted" style={{ marginBottom: 20 }}>
          {tr('Recommended playback speed per show based on speech density and your goals.')}
        </p>
        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          {[0.9, 1, 1.25, 1.5].map((sp) => {
            const label = `${sp}x`;
            return (
              <button
                key={label}
                type="button"
                className="pa-chip"
                style={{
                  borderColor: defaultSpeed === sp ? 'var(--color-accent)' : 'var(--color-divider)',
                  background: defaultSpeed === sp ? 'var(--color-accent-100)' : 'var(--color-surface)',
                }}
                onClick={() => {
                  setPlaySpeed(sp);
                  toast('Default playback speed set to {speed}', { speed: label });
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
        <div className="pa-grid-3">
          {suggestions.map((s) => (
            <div key={s.show} className="card">
              <div className="card-kicker">{localizeLanguage(lang, s.lang)}</div>
              <div className="card-title" dir="auto">{s.show}</div>
              <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-md)' }}>{s.ideal}</div>
              <p className="card-body">{tr(s.reason)}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (route === 'streaks' || route === 'challenges') {
    return (
      <div className="pa-page" style={{ maxWidth: 860 }}>
        <h2 style={{ margin: '0 0 4px' }}>{tr(route === 'streaks' ? 'Learning Streaks' : 'Podcast Challenges')}</h2>
        <div className="pa-grid-2" style={{ marginTop: 20 }}>
          <div className="card">
            <div className="card-kicker">{tr('Current streak')}</div>
            <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-2xl)' }}>{tr('{n} days', { n: streak })}</div>
            <p className="card-body">{tr('{n} learning-path episodes completed.', { n: Object.keys(done).length })}</p>
          </div>
          <div className="card">
            <div className="card-kicker">{tr('Weekly challenge')}</div>
            <div className="card-title">{tr('3 Countries in 7 Days')}</div>
            <p className="card-body">{tr('Listen to one episode each from Germany, Japan, and Palestine.')}</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                const next = !joinedChallenges['3-countries'];
                setJoinedChallenges((prev) => ({ ...prev, '3-countries': next }));
                toast(next ? 'Joined 3 Countries challenge!' : 'Left challenge');
              }}
            >
              {tr(joinedChallenges['3-countries'] ? '✓ Joined' : 'Join challenge')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (route === 'dna') {
    const picked = Object.keys(interests);
    const dnaBars = [
      { label: 'AI & Systems', v: picked.includes('Artificial Intelligence') ? 92 : 76 },
      { label: 'Startups & Strategy', v: picked.includes('Startups') ? 88 : 64 },
      { label: 'Global Voices', v: 70 },
      { label: 'Deep Science', v: 58 },
    ];
    return (
      <div className="pa-page" style={{ maxWidth: 820 }}>
        <h2 style={{ margin: '0 0 4px' }}>{tr('Podcast DNA')}</h2>
        <p className="text-muted" style={{ marginBottom: 24 }}>
          {tr('Your taste fingerprint across {n} listened episodes and {m} core topics.', { n: history.length, m: picked.length || 3 })}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {dnaBars.map((b) => (
            <div key={b.label}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontFamily: 'var(--font-heading)', fontWeight: 700 }}>
                <span>{tr(b.label)}</span>
                <span>{b.v}%</span>
              </div>
              <div style={{ height: 12, background: 'var(--color-neutral-300)' }}>
                <div style={{ height: '100%', background: 'var(--color-text)', width: `${b.v}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (route === 'collab') {
    return (
      <div className="pa-page" style={{ maxWidth: 920 }}>
        <h2 style={{ margin: '0 0 4px' }}>{tr('Creator Collaboration Discovery')}</h2>
        <p className="text-muted" style={{ marginBottom: 24 }}>
          {tr('Hosts and guests bridging multiple shows across the atlas.')}
        </p>
        <div className="pa-grid-2">
          {[
            { pair: 'Dana Whitfield × Dr. Chen Wu', shows: ['signal', 'aisimply'], note: 'Co-appearances on LLM fundamentals and production agents.' },
            { pair: 'Marcus Reed × Sofia Alvarez', shows: ['operator', 'maple'], note: 'Cross-border startup funding & bootstrapping perspectives.' },
          ].map((c) => (
            <div key={c.pair} className="card">
              <div className="card-title" dir="auto">{c.pair}</div>
              <p className="card-body">{tr(c.note)}</p>
              <div style={{ display: 'flex', gap: 8 }}>
                {c.shows.map((id) => (
                  <button key={id} type="button" className="btn btn-secondary" onClick={() => openPod(id)}>
                    {pods.find((p) => p.id === id)?.name} {lang === 'ar' ? '←' : '→'}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (route === 'alerts') {
    const topics = ['Artificial Intelligence', 'Startups', 'Science', 'Language', 'Society'];
    return (
      <div className="pa-page" style={{ maxWidth: 760 }}>
        <h2 style={{ margin: '0 0 4px' }}>{tr('Smart Topic Alerts')}</h2>
        <p className="text-muted" style={{ marginBottom: 20 }}>
          {tr('Get notified only when a high-signal episode drops in your selected topics.')}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {topics.map((t) => {
            const on = !!topicAlerts[t];
            return (
              <div key={t} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', border: '1px solid var(--color-divider)' }}>
                <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700 }}>{tr(t)}</span>
                <button
                  type="button"
                  className={on ? 'btn btn-primary' : 'btn btn-secondary'}
                  onClick={() => {
                    setTopicAlerts((m) => ({ ...m, [t]: !m[t] }));
                    toast(on ? '{topic} alerts paused' : '{topic} alerts enabled', { topic: tr(t) });
                  }}
                >
                  {tr(on ? '✓ Active' : 'Enable alert')}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (route === 'journeys' || route === 'actionable') {
    const firstLevel = LEARNING_LEVELS[0].steps;
    return (
      <div className="pa-page" style={{ maxWidth: 880 }}>
        <h2 style={{ margin: '0 0 4px' }}>{tr(route === 'journeys' ? 'Guided Podcast Journeys' : 'Actionable Learning')}</h2>
        <p className="text-muted" style={{ marginBottom: 20 }}>
          {tr(
            route === 'journeys'
              ? 'Curated multi-show paths through one big idea.'
              : 'Concrete takeaways and next steps distilled from every episode.'
          )}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {firstLevel.map((st) => (
            <button
              key={st.id}
              type="button"
              className="card pa-btn-reset"
              style={{ textAlign: 'start' }}
              onClick={() => openEp(st.ep)}
            >
              <div className="card-title" dir="auto">{st.title}</div>
              <div className="card-meta">{st.podcast}</div>
              <p className="card-body" dir="auto">{episodes[st.ep]?.takeaways[0]}</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Podcast Events
  const events = [
    { id: 'ev1', title: 'Signal & Noise Live Recording', city: 'San Francisco · Oct 12', host: 'Dana Whitfield' },
    { id: 'ev2', title: 'Berlin Bytes Founder Meetup', city: 'Berlin · Oct 19', host: 'Sophie Wagner' },
    { id: 'ev3', title: 'Ramallah Voices Story Night', city: 'Ramallah · Oct 26', host: 'Layla Haddad' },
  ];
  return (
    <div className="pa-page" style={{ maxWidth: 880 }}>
      <h2 style={{ margin: '0 0 4px' }}>{tr('Podcast Events')}</h2>
      <p className="text-muted" style={{ marginBottom: 20 }}>
        {tr('Live recordings, listening clubs, and creator meetups.')}
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {events.map((ev) => {
          const going = !!eventRsvps[ev.id];
          return (
            <div key={ev.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 18, border: '1px solid var(--color-divider)', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <div className="card-kicker">{tr(ev.city)}</div>
                <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-md)' }}>{tr(ev.title)}</div>
                <div className="text-muted" style={{ fontSize: 'var(--text-sm)' }}>
                  {tr('Hosted by {name}', { name: ev.host })}
                </div>
              </div>
              <button
                type="button"
                className={going ? 'btn btn-primary' : 'btn btn-secondary'}
                onClick={() => {
                  setEventRsvps((r) => ({ ...r, [ev.id]: !r[ev.id] }));
                  toast(going ? 'RSVP cancelled' : 'RSVP confirmed for {title}', { title: tr(ev.title) });
                }}
              >
                {tr(going ? '✓ Going' : 'RSVP')}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
