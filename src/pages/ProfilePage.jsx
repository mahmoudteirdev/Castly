import React from 'react';
import { useCastly } from '../context/CastlyContext';
import { cover, fmt, mono } from '../utils/format';

export default function ProfilePage() {
  const {
    userName,
    userEmail,
    setSignedIn,
    go,
    setOnbStep,
    streak,
    saved,
    following,
    collections,
    history,
    interests,
    episodes,
    podById,
    openEp,
    toast,
  } = useCastly();

  const displayName = userName.trim() || (userEmail ? userEmail.split('@')[0] : 'Castly Listener');
  const initials = displayName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'CL';

  const savedEpCount = Object.keys(saved).filter((k) => k.startsWith('ep:')).length;
  const savedPodIds = Object.keys(saved).filter((k) => k.startsWith('pod:')).map((k) => k.slice(4));
  const followIds = Object.keys(following).filter((k) => !k.startsWith('person:'));
  const followingCount = new Set([...followIds, ...savedPodIds]).size;

  const interestList = Object.keys(interests);
  const interestTags = interestList.length ? interestList : ['Add interests in your profile'];

  const historyEps = history
    .map((id) => {
      const e = episodes[id];
      if (!e) return null;
      const p = podById[e.podId];
      const cv = cover(p?._i ?? 0);
      return {
        id,
        title: e.title,
        podName: p.name,
        durLabel: fmt(e.dur),
        mono: mono(p.name),
        coverBg: cv.bg,
        coverFg: cv.fg,
      };
    })
    .filter(Boolean);

  return (
    <div className="pa-screen">
      <section style={{ background: 'var(--color-text)', color: 'var(--color-bg)' }}>
        <div className="pa-container" style={{ paddingTop: 40, paddingBottom: 40, display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
          <div
            style={{
              width: 88,
              height: 88,
              flex: 'none',
              display: 'grid',
              placeItems: 'center',
              background: 'var(--color-accent)',
              color: 'var(--color-bg)',
              fontFamily: 'var(--font-heading)',
              fontWeight: 800,
              fontSize: 32,
            }}
          >
            {initials}
          </div>
          <div style={{ flex: 1, minWidth: 200 }}>
            <div style={{ color: 'var(--color-accent-400)', fontSize: 12, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6 }}>
              Member since 2026
            </div>
            <h1 style={{ color: 'var(--color-bg)', fontSize: 38, margin: '0 0 4px' }}>{displayName}</h1>
            <div style={{ opacity: 0.72, fontSize: 14 }}>{userEmail || 'Local session'}</div>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ borderColor: 'var(--color-neutral-500)', color: 'var(--color-bg)' }}
            onClick={() => {
              setSignedIn(false);
              go('home');
              toast('Signed out');
            }}
          >
            Sign out
          </button>
        </div>
      </section>

      <section className="pa-container">
        <div className="pa-meta-5">
          {[
            { k: 'Day streak', v: streak },
            { k: 'Saved', v: savedEpCount },
            { k: 'Following', v: followingCount },
            { k: 'Collections', v: collections.length },
            { k: 'Listened', v: historyEps.length },
          ].map((stat) => (
            <div key={stat.k} style={{ padding: '18px 0' }}>
              <div className="card-kicker">{stat.k}</div>
              <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 24 }}>{stat.v}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="pa-container pa-split-aside" style={{ paddingTop: 32, paddingBottom: 48 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <h4 style={{ margin: 0 }}>Your interests</h4>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ fontSize: 12 }}
              onClick={() => {
                setOnbStep(0);
                go('onboarding');
              }}
            >
              Edit
            </button>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 32 }}>
            {interestTags.map((t) => (
              <span key={t} className="tag tag-neutral" style={{ fontSize: 14, padding: '8px 14px' }}>
                {t}
              </span>
            ))}
          </div>

          <h4 style={{ marginBottom: 14 }}>Continue listening</h4>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {historyEps.map((ep) => (
              <button
                key={ep.id}
                type="button"
                className="pa-btn-reset"
                style={{ display: 'flex', gap: 14, padding: '14px 0', borderBottom: '1px solid var(--color-divider)', alignItems: 'center', textAlign: 'left' }}
                onClick={() => openEp(ep.id)}
              >
                <div style={{ width: 40, height: 40, flex: 'none', display: 'grid', placeItems: 'center', background: ep.coverBg }}>
                  <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 13, color: ep.coverFg }}>{ep.mono}</span>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 15 }}>{ep.title}</div>
                  <div className="text-muted" style={{ fontSize: 12 }}>
                    {ep.podName} · {ep.durLabel}
                  </div>
                </div>
              </button>
            ))}
            {historyEps.length === 0 && (
              <p className="text-muted" style={{ fontSize: 14 }}>
                Nothing yet — play an episode and it shows up here.
              </p>
            )}
          </div>
        </div>

        <aside>
          <button type="button" className="card elev-sm pa-btn-reset" style={{ width: '100%', textAlign: 'left' }} onClick={() => go('library')}>
            <div className="card-kicker">Your library</div>
            <div className="card-title">Saved, following &amp; collections</div>
            <div className="btn btn-ghost" style={{ fontSize: 13, alignSelf: 'flex-start', paddingLeft: 0 }}>
              Open →
            </div>
          </button>

          <button
            type="button"
            className="card elev-sm pa-btn-reset"
            style={{ width: '100%', marginTop: 16, textAlign: 'left' }}
            onClick={() => go('learning')}
          >
            <div className="card-kicker">In progress</div>
            <div className="card-title">Learn Artificial Intelligence</div>
            <div className="text-muted" style={{ fontSize: 13 }}>
              Structured path · continue where you left off
            </div>
          </button>
        </aside>
      </section>
    </div>
  );
}
