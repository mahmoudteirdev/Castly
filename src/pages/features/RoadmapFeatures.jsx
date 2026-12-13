import React from 'react';
import { useCastly } from '../../context/CastlyContext';
import { LEARNING_LEVELS } from '../../data/learning';

export default function RoadmapFeature({ route }) {
  const {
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

  if (route === 'smartskip') {
    const skips = [
      { seg: '00:00 – 01:45', label: 'Sponsor read & intro music', saved: '1m 45s' },
      { seg: '14:10 – 15:40', label: 'Mid-roll promo', saved: '1m 30s' },
      { seg: '36:20 – 38:00', label: 'Off-topic banter & outro', saved: '1m 40s' },
    ];
    return (
      <div className="pa-page" style={{ maxWidth: 860 }}>
        <h2 style={{ margin: '0 0 4px' }}>Smart Skip</h2>
        <p className="text-muted" style={{ marginBottom: 20 }}>
          Auto-detected ads, intros, and tangents on &quot;How AI Agents Actually Work&quot; — saving 4m 55s.
        </p>
        <div style={{ border: '2px solid var(--color-text)', padding: 20 }}>
          {skips.map((s) => (
            <div key={s.seg} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--color-divider)' }}>
              <div>
                <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800 }}>{s.label}</div>
                <div className="text-muted" style={{ fontSize: 12 }}>
                  {s.seg}
                </div>
              </div>
              <span className="tag tag-accent">Skipped {s.saved}</span>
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
              Listen with Smart Skip →
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setSmartSkipEnabled(!smartSkipEnabled);
                toast(`Smart Skip ${!smartSkipEnabled ? 'enabled' : 'disabled'}`);
              }}
            >
              {smartSkipEnabled ? '✓ Smart Skip Active' : 'Enable Smart Skip'}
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
        <h2 style={{ margin: '0 0 4px' }}>Podcast Time Machine</h2>
        <p className="text-muted" style={{ marginBottom: 24 }}>
          How Artificial Intelligence &amp; Agents were discussed over five years.
        </p>
        <div className="pa-grid-3-tight">
          {eras.map((e) => (
            <div key={e.year} style={{ background: 'var(--color-bg)', padding: 22 }}>
              <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 32, color: 'var(--color-accent)' }}>{e.year}</div>
              <div className="card-kicker" style={{ margin: '8px 0' }}>
                {e.show}
              </div>
              <p style={{ margin: 0, fontSize: 15 }}>{e.thesis}</p>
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
        <h2 style={{ margin: '0 0 4px' }}>{isClips ? 'Castly Clips' : 'Podcast Moments'}</h2>
        <p className="text-muted" style={{ marginBottom: 20 }}>
          {isClips
            ? 'Shareable audio highlights extracted from top episodes.'
            : 'The single highest-signal 60 seconds from each episode.'}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {['agents', 'startups', 'llm'].map((id) => {
            const ep = episodes[id];
            return (
              <div key={id} className="card elev-sm">
                <div className="card-kicker">{ep.title}</div>
                <p style={{ margin: 0, fontSize: 15 }}>&ldquo;{ep.transcript[0]?.text}&rdquo;</p>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button type="button" className="btn btn-primary" onClick={() => openEp(id)}>
                    Play moment →
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => toast('Clip link copied')}>
                    Share clip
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
        <h2 style={{ margin: '0 0 4px' }}>Listening Speed Intelligence</h2>
        <p className="text-muted" style={{ marginBottom: 20 }}>
          Recommended playback speed per show based on speech density and your goals.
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
                  toast(`Default playback speed set to ${label}`);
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
              <div className="card-kicker">{s.lang}</div>
              <div className="card-title">{s.show}</div>
              <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 28, color: 'var(--color-accent)' }}>{s.ideal}</div>
              <p className="card-body">{s.reason}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (route === 'streaks' || route === 'challenges') {
    return (
      <div className="pa-page" style={{ maxWidth: 860 }}>
        <h2 style={{ margin: '0 0 4px' }}>{route === 'streaks' ? 'Learning Streaks' : 'Podcast Challenges'}</h2>
        <div className="pa-grid-2" style={{ marginTop: 20 }}>
          <div className="card elev-md">
            <div className="card-kicker">Current streak</div>
            <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 48, color: 'var(--color-accent)' }}>{streak} days</div>
            <p className="card-body">{Object.keys(done).length} learning-path episodes completed.</p>
          </div>
          <div className="card elev-md">
            <div className="card-kicker">Weekly challenge</div>
            <div className="card-title">3 Countries in 7 Days</div>
            <p className="card-body">Listen to one episode each from Germany, Japan, and Palestine.</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                const next = !joinedChallenges['3-countries'];
                setJoinedChallenges((prev) => ({ ...prev, '3-countries': next }));
                toast(next ? 'Joined 3 Countries challenge!' : 'Left challenge');
              }}
            >
              {joinedChallenges['3-countries'] ? '✓ Joined' : 'Join challenge'}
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
        <h2 style={{ margin: '0 0 4px' }}>Podcast DNA</h2>
        <p className="text-muted" style={{ marginBottom: 24 }}>
          Your taste fingerprint across {history.length} listened episodes and {picked.length || 3} core topics.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {dnaBars.map((b) => (
            <div key={b.label}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontFamily: 'var(--font-heading)', fontWeight: 800 }}>
                <span>{b.label}</span>
                <span>{b.v}%</span>
              </div>
              <div style={{ height: 12, background: 'var(--color-neutral-300)' }}>
                <div style={{ height: '100%', background: 'var(--color-accent)', width: `${b.v}%` }} />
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
        <h2 style={{ margin: '0 0 4px' }}>Creator Collaboration Discovery</h2>
        <p className="text-muted" style={{ marginBottom: 24 }}>
          Hosts and guests bridging multiple shows across the atlas.
        </p>
        <div className="pa-grid-2">
          {[
            { pair: 'Dana Whitfield × Dr. Chen Wu', shows: ['signal', 'aisimply'], note: 'Co-appearances on LLM fundamentals and production agents.' },
            { pair: 'Marcus Reed × Sofia Alvarez', shows: ['operator', 'maple'], note: 'Cross-border startup funding & bootstrapping perspectives.' },
          ].map((c) => (
            <div key={c.pair} className="card elev-sm">
              <div className="card-kicker">Shared episodes</div>
              <div className="card-title">{c.pair}</div>
              <p className="card-body">{c.note}</p>
              <div style={{ display: 'flex', gap: 8 }}>
                {c.shows.map((id) => (
                  <button key={id} type="button" className="btn btn-secondary" onClick={() => openPod(id)}>
                    {pods.find((p) => p.id === id)?.name} →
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
        <h2 style={{ margin: '0 0 4px' }}>Smart Topic Alerts</h2>
        <p className="text-muted" style={{ marginBottom: 20 }}>
          Get notified only when a high-signal episode drops in your selected topics.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {topics.map((t) => {
            const on = !!topicAlerts[t];
            return (
              <div key={t} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', border: '1px solid var(--color-divider)' }}>
                <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800 }}>{t}</span>
                <button
                  type="button"
                  className={on ? 'btn btn-primary' : 'btn btn-secondary'}
                  onClick={() => {
                    setTopicAlerts((m) => ({ ...m, [t]: !m[t] }));
                    toast(`${t} alerts ${on ? 'paused' : 'enabled'}`);
                  }}
                >
                  {on ? '✓ Active' : 'Enable alert'}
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
        <h2 style={{ margin: '0 0 4px' }}>{route === 'journeys' ? 'Guided Podcast Journeys' : 'Actionable Learning'}</h2>
        <p className="text-muted" style={{ marginBottom: 20 }}>
          {route === 'journeys'
            ? 'Curated multi-show paths through one big idea.'
            : 'Concrete takeaways and next steps distilled from every episode.'}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {firstLevel.map((st, idx) => (
            <button
              key={st.id}
              type="button"
              className="card elev-sm pa-btn-reset"
              style={{ textAlign: 'left' }}
              onClick={() => openEp(st.ep)}
            >
              <div className="card-kicker">
                Step {idx + 1} · {st.podcast}
              </div>
              <div className="card-title">{st.title}</div>
              <p className="card-body">{episodes[st.ep]?.takeaways[0]}</p>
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
      <h2 style={{ margin: '0 0 4px' }}>Podcast Events</h2>
      <p className="text-muted" style={{ marginBottom: 20 }}>
        Live recordings, listening clubs, and creator meetups.
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {events.map((ev) => {
          const going = !!eventRsvps[ev.id];
          return (
            <div key={ev.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 18, border: '1px solid var(--color-divider)', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <div className="card-kicker">{ev.city}</div>
                <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 17 }}>{ev.title}</div>
                <div className="text-muted" style={{ fontSize: 13 }}>
                  Hosted by {ev.host}
                </div>
              </div>
              <button
                type="button"
                className={going ? 'btn btn-primary' : 'btn btn-secondary'}
                onClick={() => {
                  setEventRsvps((r) => ({ ...r, [ev.id]: !r[ev.id] }));
                  toast(going ? 'RSVP cancelled' : `RSVP confirmed for ${ev.title}`);
                }}
              >
                {going ? '✓ Going' : 'RSVP'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
