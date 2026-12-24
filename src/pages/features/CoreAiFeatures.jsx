import React from 'react';
import { useCastly } from '../../context/CastlyContext';
import { CMP_META } from '../../data/episodes';
import { DEBATES_LIST, MOODS_LIST, PEOPLE_LIST } from '../../data/intelligence';
import { createPhrase } from '../../i18n/phrases';
import { cover, fmt, mono } from '../../utils/format';
import { localizeCountry, localizeFrequency, localizeLanguage } from '../../utils/languageUtils';

const SAMPLE_QUESTIONS = [
  'Will AI replace knowledge jobs?',
  'What actually makes a startup defensible now?',
  'How do large language models really work?',
];

export function CrossShowFeature() {
  const { lang, crossQ, setCrossQ, askCrossShow, crossBusy, crossAnswer, crossCites, openEp } = useCastly();
  const tr = createPhrase(lang);

  return (
    <div className="pa-page">
      <h2 style={{ margin: '0 0 4px' }}>{tr('Ask the Podcast-verse')}</h2>
      <p className="text-muted" style={{ fontSize: 'var(--text-base)', marginBottom: 20, maxWidth: 660 }}>
        {tr("Don't pick a show — ask a question. Castly answers by synthesising across episodes in the atlas and shows you the exact sources.")}
      </p>
      <div style={{ display: 'flex', gap: 0, border: '2px solid var(--color-text)', marginBottom: 14 }}>
        <input
          className="input"
          aria-label={tr('Ask across all podcasts')}
          style={{ border: 0, flex: 1, height: 56, fontSize: 'var(--text-md)', paddingInlineStart: 16 }}
          placeholder={tr('Ask anything — e.g. Will AI replace knowledge jobs?')}
          value={SAMPLE_QUESTIONS.includes(crossQ) ? tr(crossQ) : crossQ}
          onChange={(e) => setCrossQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') askCrossShow();
          }}
        />
        <button type="button" className="btn btn-primary" style={{ padding: '0 26px' }} onClick={() => askCrossShow()}>
          {tr('Ask →')}
        </button>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 28 }}>
        {SAMPLE_QUESTIONS.map((q) => (
          <button key={q} type="button" className="pa-chip" onClick={() => askCrossShow(q)}>
            {tr(q)}
          </button>
        ))}
      </div>
      {crossBusy && !crossAnswer && (
        <p className="text-muted" style={{ fontSize: 'var(--text-base)' }}>
          {tr('Reading across the atlas…')}
        </p>
      )}
      {crossAnswer && (
        <div className="pa-atlas-layout">
          <div style={{ background: 'var(--color-bg)', padding: 26 }}>
            <p style={{ fontSize: 'var(--text-md)', lineHeight: 1.5, margin: 0, whiteSpace: 'pre-line' }} dir="auto">{crossAnswer}</p>
          </div>
          <div style={{ background: 'var(--color-surface)', padding: 22 }}>
            <h4>{tr('Sourced from')}</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {crossCites.map((c) => {
                const cv = cover(c.pod._i);
                return (
                  <button
                    key={c.id}
                    type="button"
                    className="pa-btn-reset"
                    style={{ display: 'flex', gap: 12, padding: '14px 0', borderBottom: '1px solid var(--color-divider)', alignItems: 'flex-start', textAlign: 'start' }}
                    onClick={() => openEp(c.id)}
                  >
                    <div style={{ width: 40, height: 40, flex: 'none', display: 'grid', placeItems: 'center', background: cv.bg }}>
                      <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-sm)', color: cv.fg }}>{mono(c.pod.name)}</span>
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)', lineHeight: 1.2 }} dir="auto">{c.episode.title}</div>
                      <div className="text-muted" style={{ fontSize: 'var(--text-sm)', marginBottom: 4 }} dir="auto">
                        {c.pod.name}
                      </div>
                      <p className="card-body" style={{ margin: 0, fontSize: 'var(--text-sm)' }} dir="auto">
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
  const { lang, pods, decoPod, mood, setMood, openPod } = useCastly();
  const tr = createPhrase(lang);
  const moodObj = MOODS_LIST.find((m) => m.id === mood);
  const moodResults = moodObj
    ? pods
        .filter((p) => p.topics.includes(moodObj.topic) || p.category === moodObj.topic)
        .slice(0, 6)
        .map(decoPod)
    : [];

  return (
    <div className="pa-page">
      <h2 style={{ margin: '0 0 4px' }}>{tr('Mood-Based Discovery')}</h2>
      <p className="text-muted" style={{ fontSize: 'var(--text-base)', marginBottom: 20 }}>
        {tr('How do you want to feel right now? Castly matches the listen to the mood.')}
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
                fontSize: 'var(--text-base)',
                padding: '10px 18px',
                borderColor: on ? 'var(--color-accent)' : 'var(--color-divider)',
                background: on ? 'var(--color-accent-100)' : 'var(--color-surface)',
                color: on ? 'var(--color-accent-700)' : 'var(--color-text)',
              }}
              onClick={() => setMood(m.id)}
            >
              {tr(m.label)}
            </button>
          );
        })}
      </div>
      {moodObj && (
        <div>
          <p style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-md)', marginBottom: 16 }}>{tr(moodObj.blurb)}</p>
          <div className="pa-grid-3">
            {moodResults.map((item) => (
              <button key={item.id} type="button" className="card pa-btn-reset" style={{ textAlign: 'start' }} onClick={() => openPod(item.id)}>
                <div className="card-title" dir="auto">{item.name}</div>
                <p className="card-body" dir="auto">{item.desc}</p>
                <div className="card-meta">
                  {tr(item.category)} · {item.durLabel}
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
  const { lang, personId, setPersonId, episodes, podById, openEp, following, toggleFollow } = useCastly();
  const tr = createPhrase(lang);
  const person = PEOPLE_LIST.find((p) => p.id === personId) || PEOPLE_LIST[0];
  const isFollowing = !!following[`person:${person.id}`];

  return (
    <div className="pa-page">
      <h2 style={{ margin: '0 0 4px' }}>{tr('Follow a Person Across Podcasts')}</h2>
      <p className="text-muted" style={{ fontSize: 'var(--text-base)', marginBottom: 20 }}>
        {tr('Track a guest or host everywhere they appear — across every show in the atlas.')}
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
          <h4>{tr('Appearances')}</h4>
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
                  style={{ display: 'flex', gap: 16, padding: '16px 0', borderBottom: '1px solid var(--color-divider)', alignItems: 'center', textAlign: 'start' }}
                  onClick={() => openEp(a.ep)}
                >
                  <div style={{ width: 44, height: 44, flex: 'none', display: 'grid', placeItems: 'center', background: cv.bg }}>
                    <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)', color: cv.fg }}>{mono(pd.name)}</span>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)' }} dir="auto">{e.title}</div>
                    <div className="text-muted" style={{ fontSize: 'var(--text-sm)' }} dir="auto">
                      {pd.name} · {fmt(e.dur)}
                    </div>
                    <p className="card-body" style={{ margin: '4px 0 0' }}>
                      {tr(a.note)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div style={{ width: 72, height: 72, display: 'grid', placeItems: 'center', background: 'var(--color-neutral-700)', color: 'var(--color-bg)', fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-lg)' }}>
            {person.mono}
          </div>
          <div className="card-title" style={{ fontSize: 'var(--text-lg)' }} dir="auto">
            {person.name}
          </div>
          <div className="card-kicker">{tr(person.role)}</div>
          <p className="card-body">{tr(person.bio)}</p>
          <button type="button" className="btn btn-primary btn-block" onClick={() => toggleFollow(`person:${person.id}`)}>
            {tr(isFollowing ? '✓ Following' : '+ Follow this person')}
          </button>
        </div>
      </div>
    </div>
  );
}

export function DebateFeature() {
  const { lang, debateId, setDebateId, openEp } = useCastly();
  const tr = createPhrase(lang);
  const debate = DEBATES_LIST.find((d) => d.id === debateId) || DEBATES_LIST[0];

  return (
    <div className="pa-page">
      <h2 style={{ margin: '0 0 4px' }}>{tr('Debate Mode')}</h2>
      <p className="text-muted" style={{ fontSize: 'var(--text-base)', marginBottom: 20 }}>
        {tr('One question, two opposing episodes. Hear both sides before you decide.')}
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
              {tr(d.q)}
            </button>
          );
        })}
      </div>

      <h3 style={{ marginBottom: 20 }}>{tr(debate.q)}</h3>
      <div className="pa-grid-2-tight">
        {[
          debate.a,
          debate.b,
        ].map((data) => (
          <div key={data.stance} style={{ background: 'var(--color-bg)', padding: 24 }}>
            <h4 style={{ marginBottom: 16 }}>{tr(data.stance)}</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginBottom: 18 }}>
              {data.points.map((pt) => (
                <div key={pt} style={{ display: 'flex', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--color-divider)', fontSize: 'var(--text-base)' }}>
                  {tr(pt)}
                </div>
              ))}
            </div>
            <button type="button" className="btn btn-secondary" onClick={() => openEp(data.ep)}>
              {tr('Listen · {name} →', { name: data.pod })}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RouletteFeature() {
  const { lang, podById, decoPod, rouletteId, rouletteDisplay, spinning, spinRoulette, openPod } = useCastly();
  const tr = createPhrase(lang);
  const pod = rouletteId ? decoPod(podById[rouletteId]) : null;

  return (
    <div className="pa-page" style={{ maxWidth: 820 }}>
      <h2 style={{ margin: '0 0 4px' }}>{tr('Podcast Roulette')}</h2>
      <p className="text-muted" style={{ fontSize: 'var(--text-base)', marginBottom: 24 }}>
        {tr('One tap. One surprise show worth your time. No endless scrolling.')}
      </p>
      <div style={{ border: '2px solid var(--color-text)', padding: '48px 32px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
        <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-xl)', lineHeight: 1.05, minHeight: '2.1em', display: 'grid', placeItems: 'center' }}>
          <span key={spinning ? rouletteDisplay : 'result'} className={spinning ? 'pa-reel' : undefined}>
            {spinning ? rouletteDisplay : pod ? pod.name : tr('Ready to spin')}
          </span>
        </div>
        {spinning && (
          <div className="text-muted" style={{ fontSize: 'var(--text-sm)' }}>
            {tr('Finding something worth your time…')}
          </div>
        )}
        {!spinning && pod && (
          <div className="pa-screen">
            <div style={{ display: 'flex', gap: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
              <div style={{ width: 64, height: 64, display: 'grid', placeItems: 'center', background: pod.coverBg }}>
                <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-lg)', color: pod.coverFg }}>{pod.mono}</span>
              </div>
              <div style={{ textAlign: 'start' }}>
                <div className="card-kicker">{tr(pod.category)}</div>
                <div className="text-muted" style={{ fontSize: 'var(--text-base)' }}>
                  {pod.countryLabel} · {pod.durLabel} · {tr(pod.difficulty)}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-primary" onClick={() => openPod(pod.id)}>
                {tr('Open show →')}
              </button>
              <button type="button" className="btn btn-secondary" onClick={spinRoulette}>
                {tr('Spin again')}
              </button>
            </div>
          </div>
        )}
        {!spinning && !pod && (
          <button type="button" className="btn btn-primary" style={{ fontSize: 'var(--text-base)', padding: '14px 32px' }} onClick={spinRoulette}>
            {tr('Spin the wheel →')}
          </button>
        )}
      </div>
    </div>
  );
}

export function CompareEpFeature() {
  const { lang, episodes, podById, cmpA, setCmpA, cmpB, setCmpB, openEp } = useCastly();
  const tr = createPhrase(lang);
  const ids = Object.keys(CMP_META).filter((id) => episodes[id]);
  const cA = episodes[cmpA] || episodes.agents;
  const cB = episodes[cmpB] || episodes.startups;

  const rows = [
    { k: 'Podcast', a: podById[cA.podId]?.name, b: podById[cB.podId]?.name },
    { k: 'Difficulty', a: tr(cA.difficulty), b: tr(cB.difficulty) },
    { k: 'Duration', a: fmt(cA.dur), b: fmt(cB.dur) },
    { k: 'Format', a: tr(CMP_META[cA.id]?.format || 'Episode'), b: tr(CMP_META[cB.id]?.format || 'Episode') },
    { k: 'Best for', a: tr(CMP_META[cA.id]?.bestFor || 'Curious listeners'), b: tr(CMP_META[cB.id]?.bestFor || 'Curious listeners') },
    { k: 'Key angle', a: tr(CMP_META[cA.id]?.angle || cA.takeaways[0]), b: tr(CMP_META[cB.id]?.angle || cB.takeaways[0]) },
  ];

  return (
    <div className="pa-page" style={{ maxWidth: 980 }}>
      <h2 style={{ margin: '0 0 4px' }}>{tr('AI Episode Comparison')}</h2>
      <p className="text-muted" style={{ fontSize: 'var(--text-base)', marginBottom: 24 }}>
        {tr('Compare two episodes side by side before you commit an hour to either.')}
      </p>
      <div className="pa-grid-2" style={{ marginBottom: 24 }}>
        {[
          ['Episode A', cmpA, setCmpA],
          ['Episode B', cmpB, setCmpB],
        ].map(([label, current, setter]) => (
          <div key={label}>
            <div className="card-kicker" style={{ marginBottom: 8 }}>
              {tr(label)}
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
                    <span dir="auto">{episodes[id].title}</span>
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
              <th dir="auto">{cA.title}</th>
              <th dir="auto">{cB.title}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.k}>
                <td style={{ fontFamily: 'var(--font-heading)', fontWeight: 700 }}>{tr(r.k)}</td>
                <td>{r.a}</td>
                <td>{r.b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
        <button type="button" className="btn btn-secondary" onClick={() => openEp(cA.id)}>
          {tr('Open A →')}
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => openEp(cB.id)}>
          {tr('Open B →')}
        </button>
      </div>
    </div>
  );
}

export function ComparePodsFeature() {
  const { lang, t, pods, podById, cmpPodA, setCmpPodA, cmpPodB, setCmpPodB, openPod, getPodRating, interests } = useCastly();
  const tr = createPhrase(lang);
  const pA = podById[cmpPodA] || pods[0];
  const pB = podById[cmpPodB] || pods[1];
  const rA = Number(getPodRating(pA.id));
  const rB = Number(getPodRating(pB.id));
  const userInterests = Object.keys(interests);

  const rows = [
    { k: 'Category', a: tr(pA.category), b: tr(pB.category) },
    { k: 'Country', a: localizeCountry(lang, pA.countryLabel), b: localizeCountry(lang, pB.countryLabel) },
    { k: t('search.language'), a: localizeLanguage(lang, pA.language), b: localizeLanguage(lang, pB.language) },
    { k: 'Difficulty', a: tr(pA.difficulty), b: tr(pB.difficulty) },
    { k: 'Avg length', a: tr('{n} min', { n: pA.dur }), b: tr('{n} min', { n: pB.dur }) },
    { k: 'Frequency', a: localizeFrequency(lang, pA.freq), b: localizeFrequency(lang, pB.freq) },
    { k: 'Episodes', a: String(pA.episodes), b: String(pB.episodes) },
    { k: 'Rating', a: `${rA} ★`, b: `${rB} ★` },
  ];

  let verdict = '';
  if (pA.id === pB.id) {
    verdict = tr('You selected {name} on both sides — pick a second show above to compare head to head.', { name: pA.name });
  } else {
    const scoreA = rA + (pA.topics.some((t) => userInterests.includes(t)) ? 0.4 : 0);
    const scoreB = rB + (pB.topics.some((t) => userInterests.includes(t)) ? 0.4 : 0);
    const winner = scoreA >= scoreB ? pA : pB;
    const runner = winner.id === pA.id ? pB : pA;
    verdict =
      lang === 'ar'
        ? `بحسب ذوقك، يتقدّم \u2068${winner.name}\u2069 (${winner.rating}★، ${tr('{n} min', { n: winner.dur })}، ${localizeFrequency(lang, winner.freq)}). اختر \u2068${runner.name}\u2069 إن كنت تفضّل: ${tr(runner.category)}، ${tr(runner.difficulty)}.`
        : `For your taste, ${winner.name} edges ahead (${winner.rating}★, ${winner.dur} min ${winner.freq.toLowerCase()} episodes). Choose ${runner.name} if you specifically want ${runner.difficulty.toLowerCase()} ${runner.category.toLowerCase()} coverage.`;
  }

  return (
    <div className="pa-page" style={{ maxWidth: 980 }}>
      <h2 style={{ margin: '0 0 4px' }}>{tr('Podcast vs Podcast')}</h2>
      <p className="text-muted" style={{ fontSize: 'var(--text-base)', marginBottom: 24 }}>
        {tr('Two shows head to head — which is the better fit for you?')}
      </p>
      <div className="pa-grid-2" style={{ marginBottom: 24 }}>
        {[
          ['Show A', cmpPodA, setCmpPodA],
          ['Show B', cmpPodB, setCmpPodB],
        ].map(([label, val, setter]) => (
          <div key={label}>
            <div className="card-kicker" style={{ marginBottom: 8 }}>
              {tr(label)}
            </div>
            <select className="input" aria-label={tr(label)} value={val} onChange={(e) => setter(e.target.value)}>
              {pods.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({tr(p.category)} · {localizeLanguage(lang, p.language)})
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
              <th dir="auto">{pA.name}</th>
              <th dir="auto">{pB.name}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.k}>
                <td style={{ fontFamily: 'var(--font-heading)', fontWeight: 700 }}>{tr(r.k)}</td>
                <td>{r.a}</td>
                <td>{r.b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: 28 }}>
        <h3>{tr('Which is better for you?')}</h3>
        <p style={{ margin: 0, fontSize: 'var(--text-base)' }} dir="auto">{verdict}</p>
      </div>

      <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-secondary" onClick={() => openPod(pA.id)}>
          {tr('Open {name} →', { name: pA.name })}
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => openPod(pB.id)}>
          {tr('Open {name} →', { name: pB.name })}
        </button>
      </div>
    </div>
  );
}
