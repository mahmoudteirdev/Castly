import React from 'react';
import { useCastly } from '../../context/CastlyContext';
import { CMP_META } from '../../data/episodes';
import { DEBATES_LIST, MOODS_LIST, PEOPLE_LIST } from '../../data/intelligence';
import { cover, fmt, mono } from '../../utils/format';

export function CrossShowFeature() {
  const { crossQ, setCrossQ, askCrossShow, crossBusy, crossAnswer, crossCites, openEp } = useCastly();

  return (
    <div className="pa-page">
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 4, flexWrap: 'wrap' }}>
        <h2 style={{ margin: 0 }}>Ask the Podcast-verse</h2>
        <span className="tag tag-accent">Cross-show answers</span>
      </div>
      <p className="text-muted" style={{ fontSize: 15, marginBottom: 20, maxWidth: 660 }}>
        Don&apos;t pick a show — ask a question. Castly answers by synthesising across episodes in the atlas and shows you the exact sources.
      </p>
      <div style={{ display: 'flex', gap: 0, border: '2px solid var(--color-text)', marginBottom: 14 }}>
        <input
          className="input"
          aria-label="Ask across all podcasts"
          style={{ border: 0, flex: 1, height: 56, fontSize: 17, paddingLeft: 16 }}
          placeholder="Ask anything — e.g. Will AI replace knowledge jobs?"
          value={crossQ}
          onChange={(e) => setCrossQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') askCrossShow();
          }}
        />
        <button type="button" className="btn btn-primary" style={{ padding: '0 26px' }} onClick={() => askCrossShow()}>
          Ask →
        </button>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 28 }}>
        {[
          'Will AI replace knowledge jobs?',
          'What actually makes a startup defensible now?',
          'How do large language models really work?',
        ].map((q) => (
          <button key={q} type="button" className="pa-chip" onClick={() => askCrossShow(q)}>
            {q}
          </button>
        ))}
      </div>
      {crossBusy && (
        <p className="text-muted" style={{ fontSize: 15 }}>
          Reading across the atlas…
        </p>
      )}
      {crossAnswer && (
        <div className="pa-atlas-layout">
          <div style={{ background: 'var(--color-bg)', padding: 26 }}>
            <div className="card-kicker" style={{ marginBottom: 10 }}>
              The answer
            </div>
            <p style={{ fontSize: 19, lineHeight: 1.5, margin: 0 }}>{crossAnswer}</p>
          </div>
          <div style={{ background: 'var(--color-surface)', padding: 22 }}>
            <div className="card-kicker" style={{ marginBottom: 12 }}>
              Sourced from
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {crossCites.map((c) => {
                const cv = cover(c.pod._i);
                return (
                  <button
                    key={c.id}
                    type="button"
                    className="pa-btn-reset"
                    style={{ display: 'flex', gap: 12, padding: '14px 0', borderBottom: '1px solid var(--color-divider)', alignItems: 'flex-start', textAlign: 'left' }}
                    onClick={() => openEp(c.id)}
                  >
                    <div style={{ width: 40, height: 40, flex: 'none', display: 'grid', placeItems: 'center', background: cv.bg }}>
                      <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 13, color: cv.fg }}>{mono(c.pod.name)}</span>
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 14, lineHeight: 1.2 }}>{c.episode.title}</div>
                      <div className="text-muted" style={{ fontSize: 12, marginBottom: 4 }}>
                        {c.pod.name}
                      </div>
                      <p className="card-body" style={{ margin: 0, fontSize: 12 }}>
                        {c.snippet}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function MoodFeature() {
  const { pods, decoPod, mood, setMood, openPod } = useCastly();
  const moodObj = MOODS_LIST.find((m) => m.id === mood);
  const moodResults = moodObj
    ? pods
        .filter((p) => p.topics.includes(moodObj.topic) || p.category === moodObj.topic)
        .slice(0, 6)
        .map(decoPod)
    : [];

  return (
    <div className="pa-page">
      <h2 style={{ margin: '0 0 4px' }}>Mood-Based Discovery</h2>
      <p className="text-muted" style={{ fontSize: 15, marginBottom: 20 }}>
        How do you want to feel right now? Castly matches the listen to the mood.
      </p>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 24 }}>
        {MOODS_LIST.map((m) => {
          const on = m.id === mood;
          return (
            <button
              key={m.id}
              type="button"
              className="pa-chip"
              style={{
                fontSize: 15,
                padding: '10px 18px',
                borderColor: on ? 'var(--color-accent)' : 'var(--color-divider)',
                background: on ? 'var(--color-accent-100)' : 'var(--color-surface)',
                color: on ? 'var(--color-accent-700)' : 'var(--color-text)',
              }}
              onClick={() => setMood(m.id)}
            >
              {m.label}
            </button>
          );
        })}
      </div>
      {moodObj && (
        <div>
          <p style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 18, marginBottom: 16 }}>{moodObj.blurb}</p>
          <div className="pa-grid-3">
            {moodResults.map((item) => (
              <button key={item.id} type="button" className="card elev-sm pa-btn-reset" style={{ textAlign: 'left' }} onClick={() => openPod(item.id)}>
                <div className="card-kicker">{item.category}</div>
                <div className="card-title">{item.name}</div>
                <p className="card-body">{item.desc}</p>
                <div className="card-meta">
                  {item.countryLabel} · {item.durLabel}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function PersonFeature() {
  const { personId, setPersonId, episodes, podById, openEp, following, toggleFollow } = useCastly();
  const person = PEOPLE_LIST.find((p) => p.id === personId) || PEOPLE_LIST[0];
  const isFollowing = !!following[`person:${person.id}`];

  return (
    <div className="pa-page">
      <h2 style={{ margin: '0 0 4px' }}>Follow a Person Across Podcasts</h2>
      <p className="text-muted" style={{ fontSize: 15, marginBottom: 20 }}>
        Track a guest or host everywhere they appear — across every show in the atlas.
      </p>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 28 }}>
        {PEOPLE_LIST.map((p) => {
          const on = p.id === person.id;
          return (
            <button
              key={p.id}
              type="button"
              className="pa-chip"
              style={{
                borderColor: on ? 'var(--color-accent)' : 'var(--color-divider)',
                background: on ? 'var(--color-accent-100)' : 'var(--color-surface)',
                color: on ? 'var(--color-accent-700)' : 'var(--color-text)',
              }}
              onClick={() => setPersonId(p.id)}
            >
              {p.name}
            </button>
          );
        })}
      </div>

      <div className="pa-split-aside">
        <div>
          <div className="card-kicker" style={{ marginBottom: 12 }}>
            Appearances
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {person.appearances.map((a) => {
              const e = episodes[a.ep];
              const pd = podById[a.pod];
              if (!e || !pd) return null;
              const cv = cover(pd._i);
              return (
                <button
                  key={a.ep}
                  type="button"
                  className="pa-btn-reset"
                  style={{ display: 'flex', gap: 16, padding: '16px 0', borderBottom: '1px solid var(--color-divider)', alignItems: 'center', textAlign: 'left' }}
                  onClick={() => openEp(a.ep)}
                >
                  <div style={{ width: 44, height: 44, flex: 'none', display: 'grid', placeItems: 'center', background: cv.bg }}>
                    <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 14, color: cv.fg }}>{mono(pd.name)}</span>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 16 }}>{e.title}</div>
                    <div className="text-muted" style={{ fontSize: 13 }}>
                      {pd.name} · {fmt(e.dur)}
                    </div>
                    <p className="card-body" style={{ margin: '4px 0 0' }}>
                      {a.note}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="card elev-md">
          <div style={{ width: 72, height: 72, display: 'grid', placeItems: 'center', background: 'var(--color-accent)', color: 'var(--color-bg)', fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 26 }}>
            {person.mono}
          </div>
          <div className="card-title" style={{ fontSize: 22 }}>
            {person.name}
          </div>
          <div className="card-kicker">{person.role}</div>
          <p className="card-body">{person.bio}</p>
          <button type="button" className="btn btn-primary btn-block" onClick={() => toggleFollow(`person:${person.id}`)}>
            {isFollowing ? '✓ Following' : '+ Follow this person'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function DebateFeature() {
  const { debateId, setDebateId, openEp } = useCastly();
  const debate = DEBATES_LIST.find((d) => d.id === debateId) || DEBATES_LIST[0];

  return (
    <div className="pa-page">
      <h2 style={{ margin: '0 0 4px' }}>Debate Mode</h2>
      <p className="text-muted" style={{ fontSize: 15, marginBottom: 20 }}>
        One question, two opposing episodes. Hear both sides before you decide.
      </p>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 28 }}>
        {DEBATES_LIST.map((d) => {
          const on = d.id === debate.id;
          return (
            <button
              key={d.id}
              type="button"
              className="pa-chip"
              style={{
                borderColor: on ? 'var(--color-accent)' : 'var(--color-divider)',
                background: on ? 'var(--color-accent-100)' : 'var(--color-surface)',
                color: on ? 'var(--color-accent-700)' : 'var(--color-text)',
              }}
              onClick={() => setDebateId(d.id)}
            >
              {d.q}
            </button>
          );
        })}
      </div>

      <h3 style={{ marginBottom: 20 }}>{debate.q}</h3>
      <div className="pa-grid-2-tight">
        {[
          { tag: 'Perspective A', cls: 'tag-neutral', data: debate.a },
          { tag: 'Perspective B', cls: 'tag-accent', data: debate.b },
        ].map(({ tag, cls, data }) => (
          <div key={tag} style={{ background: 'var(--color-bg)', padding: 24 }}>
            <div className={`tag ${cls}`} style={{ marginBottom: 12 }}>
              {tag}
            </div>
            <h4 style={{ marginBottom: 16 }}>{data.stance}</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginBottom: 18 }}>
              {data.points.map((pt) => (
                <div key={pt} style={{ display: 'flex', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--color-divider)', fontSize: 14 }}>
                  <span style={{ color: 'var(--color-accent)', fontFamily: 'var(--font-heading)', fontWeight: 800 }}>—</span>
                  {pt}
                </div>
              ))}
            </div>
            <button type="button" className="btn btn-secondary" onClick={() => openEp(data.ep)}>
              Listen · {data.pod} →
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RouletteFeature() {
  const { podById, decoPod, rouletteId, rouletteDisplay, spinning, spinRoulette, openPod } = useCastly();
  const pod = rouletteId ? decoPod(podById[rouletteId]) : null;

  return (
    <div className="pa-page" style={{ maxWidth: 820 }}>
      <h2 style={{ margin: '0 0 4px' }}>Podcast Roulette</h2>
      <p className="text-muted" style={{ fontSize: 15, marginBottom: 24 }}>
        One tap. One surprise show worth your time. No endless scrolling.
      </p>
      <div style={{ border: '2px solid var(--color-text)', padding: '48px 32px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
        <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 38, lineHeight: 1.05 }}>
          {spinning ? rouletteDisplay : pod ? pod.name : 'Ready to spin'}
        </div>
        {spinning && (
          <div className="text-muted" style={{ fontSize: 13 }}>
            Finding something worth your time…
          </div>
        )}
        {!spinning && pod && (
          <div>
            <div style={{ display: 'flex', gap: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
              <div style={{ width: 64, height: 64, display: 'grid', placeItems: 'center', background: pod.coverBg }}>
                <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 22, color: pod.coverFg }}>{pod.mono}</span>
              </div>
              <div style={{ textAlign: 'left' }}>
                <div className="card-kicker">{pod.category}</div>
                <div className="text-muted" style={{ fontSize: 14 }}>
                  {pod.countryLabel} · {pod.durLabel} · {pod.difficulty}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-primary" onClick={() => openPod(pod.id)}>
                Open show →
              </button>
              <button type="button" className="btn btn-secondary" onClick={spinRoulette}>
                Spin again
              </button>
            </div>
          </div>
        )}
        {!spinning && !pod && (
          <button type="button" className="btn btn-primary" style={{ fontSize: 16, padding: '14px 32px' }} onClick={spinRoulette}>
            Spin the wheel →
          </button>
        )}
      </div>
    </div>
  );
}

export function CompareEpFeature() {
  const { episodes, podById, cmpA, setCmpA, cmpB, setCmpB, openEp } = useCastly();
  const ids = Object.keys(CMP_META).filter((id) => episodes[id]);
  const cA = episodes[cmpA] || episodes.agents;
  const cB = episodes[cmpB] || episodes.startups;

  const rows = [
    { k: 'Podcast', a: podById[cA.podId]?.name, b: podById[cB.podId]?.name },
    { k: 'Difficulty', a: cA.difficulty, b: cB.difficulty },
    { k: 'Duration', a: fmt(cA.dur), b: fmt(cB.dur) },
    { k: 'Format', a: CMP_META[cA.id]?.format || 'Episode', b: CMP_META[cB.id]?.format || 'Episode' },
    { k: 'Best for', a: CMP_META[cA.id]?.bestFor || 'Curious listeners', b: CMP_META[cB.id]?.bestFor || 'Curious listeners' },
    { k: 'Key angle', a: CMP_META[cA.id]?.angle || cA.takeaways[0], b: CMP_META[cB.id]?.angle || cB.takeaways[0] },
  ];

  return (
    <div className="pa-page" style={{ maxWidth: 980 }}>
      <h2 style={{ margin: '0 0 4px' }}>AI Episode Comparison</h2>
      <p className="text-muted" style={{ fontSize: 15, marginBottom: 24 }}>
        Compare two episodes side by side before you commit an hour to either.
      </p>
      <div className="pa-grid-2" style={{ marginBottom: 24 }}>
        {[
          ['Episode A', cmpA, setCmpA],
          ['Episode B', cmpB, setCmpB],
        ].map(([label, current, setter]) => (
          <div key={label}>
            <div className="card-kicker" style={{ marginBottom: 8 }}>
              {label}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {ids.map((id) => {
                const on = id === current;
                return (
                  <button
                    key={id}
                    type="button"
                    className="pa-chip"
                    style={{
                      borderColor: on ? 'var(--color-accent)' : 'var(--color-divider)',
                      background: on ? 'var(--color-accent-100)' : 'var(--color-surface)',
                      color: on ? 'var(--color-accent-700)' : 'var(--color-text)',
                    }}
                    onClick={() => setter(id)}
                  >
                    {episodes[id].title}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table className="table">
          <thead>
            <tr>
              <th style={{ width: 140 }} />
              <th>{cA.title}</th>
              <th>{cB.title}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.k}>
                <td style={{ fontFamily: 'var(--font-heading)', fontWeight: 800 }}>{r.k}</td>
                <td>{r.a}</td>
                <td>{r.b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
        <button type="button" className="btn btn-secondary" onClick={() => openEp(cA.id)}>
          Open A →
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => openEp(cB.id)}>
          Open B →
        </button>
      </div>
    </div>
  );
}

export function ComparePodsFeature() {
  const { pods, podById, cmpPodA, setCmpPodA, cmpPodB, setCmpPodB, openPod, getPodRating, interests } = useCastly();
  const pA = podById[cmpPodA] || pods[0];
  const pB = podById[cmpPodB] || pods[1];
  const rA = Number(getPodRating(pA.id));
  const rB = Number(getPodRating(pB.id));
  const userInterests = Object.keys(interests);

  const rows = [
    { k: 'Category', a: pA.category, b: pB.category },
    { k: 'Country', a: pA.countryLabel, b: pB.countryLabel },
    { k: 'Language', a: pA.language, b: pB.language },
    { k: 'Difficulty', a: pA.difficulty, b: pB.difficulty },
    { k: 'Avg length', a: `${pA.dur} min`, b: `${pB.dur} min` },
    { k: 'Frequency', a: pA.freq, b: pB.freq },
    { k: 'Episodes', a: String(pA.episodes), b: String(pB.episodes) },
    { k: 'Rating', a: `${rA} ★`, b: `${rB} ★` },
  ];

  let verdict = '';
  if (pA.id === pB.id) {
    verdict = `You selected ${pA.name} on both sides — pick a second show above to compare head to head.`;
  } else {
    const scoreA = rA + (pA.topics.some((t) => userInterests.includes(t)) ? 0.4 : 0);
    const scoreB = rB + (pB.topics.some((t) => userInterests.includes(t)) ? 0.4 : 0);
    const winner = scoreA >= scoreB ? pA : pB;
    const runner = winner.id === pA.id ? pB : pA;
    verdict = `For your taste, ${winner.name} edges ahead (${winner.rating}★, ${winner.dur} min ${winner.freq.toLowerCase()} episodes). Choose ${runner.name} if you specifically want ${runner.difficulty.toLowerCase()} ${runner.category.toLowerCase()} coverage.`;
  }

  return (
    <div className="pa-page" style={{ maxWidth: 980 }}>
      <h2 style={{ margin: '0 0 4px' }}>Podcast vs Podcast</h2>
      <p className="text-muted" style={{ fontSize: 15, marginBottom: 24 }}>
        Two shows head to head — which is the better fit for you?
      </p>
      <div className="pa-grid-2" style={{ marginBottom: 24 }}>
        {[
          ['Show A', cmpPodA, setCmpPodA],
          ['Show B', cmpPodB, setCmpPodB],
        ].map(([label, val, setter]) => (
          <div key={label}>
            <div className="card-kicker" style={{ marginBottom: 8 }}>
              {label}
            </div>
            <select className="input" aria-label={label} value={val} onChange={(e) => setter(e.target.value)}>
              {pods.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.category} · {p.language})
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table className="table">
          <thead>
            <tr>
              <th style={{ width: 130 }} />
              <th>{pA.name}</th>
              <th>{pB.name}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.k}>
                <td style={{ fontFamily: 'var(--font-heading)', fontWeight: 800 }}>{r.k}</td>
                <td>{r.a}</td>
                <td>{r.b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ border: '2px solid var(--color-accent)', padding: '16px 18px', marginTop: 20 }}>
        <div className="card-kicker" style={{ marginBottom: 4 }}>
          Which is better for you?
        </div>
        <p style={{ margin: 0, fontSize: 16 }}>{verdict}</p>
      </div>

      <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-secondary" onClick={() => openPod(pA.id)}>
          Open {pA.name} →
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => openPod(pB.id)}>
          Open {pB.name} →
        </button>
      </div>
    </div>
  );
}
