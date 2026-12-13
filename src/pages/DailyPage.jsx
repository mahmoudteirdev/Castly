import React from 'react';
import { useCastly } from '../context/CastlyContext';
import { cover, fmt, mono } from '../utils/format';

export default function DailyPage() {
  const { podById, episodes, decoPod, openPod, openEp, go } = useCastly();

  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const dailyPods = [
    ['tokyo', 'Because you follow AI shows, this Tokyo tech scene pick is trending.'],
    ['maple', 'Founders you save keep recommending this Canadian venture show.'],
    ['mindgap', 'A high-rated psychology show matched to your saved episodes.'],
  ]
    .map(([id, reason]) => {
      const p = decoPod(podById[id]);
      return p ? { ...p, reason } : null;
    })
    .filter(Boolean);

  const dailyEps = [
    ['agents', 'Artificial Intelligence'],
    ['startups', 'Startups'],
    ['llm', 'Machine Learning'],
    ['ml_plain', 'Science'],
    ['dealmemo_week', 'Venture Capital'],
  ]
    .map(([eid, topic]) => {
      const e = episodes[eid];
      if (!e) return null;
      const p = podById[e.podId];
      const c = cover(p?._i ?? 0);
      return {
        id: eid,
        title: e.title,
        podName: p.name,
        durLabel: fmt(e.dur),
        topic,
        mono: mono(p.name),
        coverBg: c.bg,
        coverFg: c.fg,
      };
    })
    .filter(Boolean);

  return (
    <div className="pa-screen pa-page">
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <div className="card-kicker">{todayLabel}</div>
          <h2 style={{ margin: 0 }}>Your Daily Discovery</h2>
        </div>
        <span className="text-muted" style={{ fontSize: 14 }}>
          Refreshed every morning · a reason to come back
        </span>
      </div>
      <div className="hr" />

      <div style={{ marginBottom: 32 }}>
        <h4 style={{ marginBottom: 14 }}>3 recommended shows</h4>
        <div className="pa-grid-3">
          {dailyPods.map((item) => (
            <button
              key={item.id}
              type="button"
              className="card elev-sm pa-btn-reset"
              style={{ textAlign: 'left' }}
              onClick={() => openPod(item.id)}
            >
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <div style={{ width: 52, height: 52, flex: 'none', display: 'grid', placeItems: 'center', background: item.coverBg }}>
                  <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 18, color: item.coverFg }}>{item.mono}</span>
                </div>
                <div>
                  <div className="card-kicker">{item.category}</div>
                  <div className="card-title">{item.name}</div>
                </div>
              </div>
              <p className="card-body">{item.reason}</p>
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 32 }}>
        <h4 style={{ marginBottom: 14 }}>5 recommended episodes</h4>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {dailyEps.map((ep) => (
            <button
              key={ep.id}
              type="button"
              className="pa-btn-reset"
              style={{
                display: 'flex',
                gap: 16,
                padding: '14px 0',
                borderBottom: '1px solid var(--color-divider)',
                alignItems: 'center',
                textAlign: 'left',
              }}
              onClick={() => openEp(ep.id)}
            >
              <div style={{ width: 44, height: 44, flex: 'none', display: 'grid', placeItems: 'center', background: ep.coverBg }}>
                <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 14, color: ep.coverFg }}>{ep.mono}</span>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 15 }}>{ep.title}</div>
                <div className="text-muted" style={{ fontSize: 13 }}>
                  {ep.podName} · {ep.durLabel}
                </div>
              </div>
              <span className="tag tag-neutral" style={{ flex: 'none' }}>
                {ep.topic}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="pa-grid-3">
        <button
          type="button"
          className="card pa-btn-reset"
          style={{ borderLeft: '3px solid var(--color-accent)', textAlign: 'left' }}
          onClick={() => openPod('ramallah')}
        >
          <div className="card-kicker">Hidden gem of the day</div>
          <div className="card-title">Ramallah Voices</div>
          <p className="card-body">Gem score 93 — everyday stories and enterprise from Palestine.</p>
        </button>

        <button type="button" className="card pa-btn-reset" style={{ textAlign: 'left' }} onClick={() => openPod('paris')}>
          <div className="card-kicker">New creator</div>
          <div className="card-title">Élise Moreau</div>
          <p className="card-body">Just joined — host of Paris Tech, the European view on deep tech.</p>
        </button>

        <button type="button" className="card pa-btn-reset" style={{ textAlign: 'left' }} onClick={() => go('learning')}>
          <div className="card-kicker">Learning recommendation</div>
          <div className="card-title">Learn Artificial Intelligence</div>
          <p className="card-body">A 9-episode structured path, beginner to advanced. Continue where you left off.</p>
        </button>
      </div>
    </div>
  );
}
