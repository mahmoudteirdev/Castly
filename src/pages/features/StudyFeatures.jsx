import React, { useState } from 'react';
import { Check, Copy, DownloadSimple, Pause, Play } from '../../components/icons';
import IconSwap from '../../components/IconSwap';
import { useCastly } from '../../context/CastlyContext';
import { GUESTS_LIST, JOBS_LIST, RADAR_LIST } from '../../data/intelligence';
import { createPhrase } from '../../i18n/phrases';
import { explainText } from '../../utils/aiClient';
import { fmt } from '../../utils/format';

export function NotesFeature() {
  const { lang, episodes, podById, notesEp, setNotesEp, notesChecks, toggleNoteCheck, toast } = useCastly();
  const tr = createPhrase(lang);
  const opts = ['agents', 'llm', 'startups', 'ai_zero', 'mind_decide'].filter((id) => episodes[id]);
  const ep = episodes[notesEp] || episodes.agents;
  const pod = podById[ep.podId];
  const actions = [
    tr('Save "{title}" to your learning path', { title: ep.title }),
    tr('Explore {topic} in the Topic Universe', { topic: tr(ep.topics[0]) }),
    tr('Share the key takeaway with your team'),
  ];
  const quote = ep.transcript?.[0] ? `"${ep.transcript[0].text}" — ${ep.transcript[0].who}` : '';

  const buildMarkdown = () =>
    [
      `# ${ep.title} (${pod.name})`,
      '',
      `## ${tr('TL;DR')}`,
      ep.summary,
      '',
      `## ${tr('Key points')}`,
      ...ep.takeaways.map((t, i) => `${i + 1}. ${t}`),
      '',
      `## ${tr('Action items')}`,
      ...actions.map((a, i) => `- [${notesChecks[`${ep.id}:${i}`] ? 'x' : ' '}] ${a}`),
      '',
      `> ${quote}`,
    ].join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildMarkdown());
      toast('Notes copied to clipboard');
    } catch {
      toast('Notes ready to copy');
    }
  };

  const handleExport = () => {
    const blob = new Blob([buildMarkdown()], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${ep.id}-notes.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Exported {file}', { file: `${ep.id}-notes.md` });
  };

  return (
    <div className="pa-page" style={{ maxWidth: 900 }}>
      <h2 style={{ margin: '0 0 4px' }}>{tr('Podcast-to-Notes')}</h2>
      <p className="text-muted" style={{ fontSize: 'var(--text-base)', marginBottom: 20 }}>
        {tr('Turn any episode into clean, structured notes you can keep, search and share.')}
      </p>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 24 }}>
        {opts.map((id) => {
          const on = id === ep.id;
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
              onClick={() => setNotesEp(id)}
            >
              <span dir="auto">{episodes[id].title}</span>
            </button>
          );
        })}
      </div>

      <div style={{ border: '2px solid var(--color-text)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '16px 20px', borderBottom: '1px solid var(--color-divider)', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-md)' }} dir="auto">{ep.title}</div>
            <div className="card-kicker">{pod.name}</div>
          </div>
          <div style={{ marginInlineStart: 'auto', display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={handleCopy}>
              <Copy size={16} aria-hidden="true" />
              <span>{tr('Copy')}</span>
            </button>
            <button type="button" className="btn btn-secondary" onClick={handleExport}>
              <DownloadSimple size={16} aria-hidden="true" />
              <span>{tr('Export')}</span>
            </button>
          </div>
        </div>

        <div style={{ padding: 24 }}>
          <h4>{tr('TL;DR')}</h4>
          <p style={{ fontSize: 'var(--text-base)', marginBottom: 22 }} dir="auto">{ep.summary}</p>
          <h4>{tr('Key points')}</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginBottom: 22 }}>
            {ep.takeaways.map((k, i) => (
              <div key={i} style={{ display: 'flex', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--color-divider)', fontSize: 'var(--text-base)' }}>
                <span dir="auto">{k}</span>
              </div>
            ))}
          </div>

          <div className="pa-grid-2">
            <div>
              <h4>{tr('Action items')}</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {actions.map((a, idx) => {
                  const key = `${ep.id}:${idx}`;
                  const checked = !!notesChecks[key];
                  return (
                    <button
                      key={a}
                      type="button"
                      className="pa-btn-reset"
                      style={{ display: 'flex', gap: 10, fontSize: 'var(--text-base)', alignItems: 'center', textAlign: 'start' }}
                      onClick={() => toggleNoteCheck(key)}
                    >
                      <span
                        style={{
                          width: 18,
                          height: 18,
                          flex: 'none',
                          display: 'grid',
                          placeItems: 'center',
                          border: `2px solid ${checked ? 'var(--color-accent)' : 'var(--color-divider)'}`,
                          background: checked ? 'var(--color-accent)' : 'transparent',
                          color: 'var(--color-bg)',
                        }}
                      >
                        {checked && <Check size={16} />}
                      </span>
                      <span style={{ textDecoration: checked ? 'line-through' : 'none', opacity: checked ? 0.65 : 1 }}>{a}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h4>{tr('Topics')}</h4>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 18 }}>
                {ep.topics.map((t) => (
                  <span key={t} className="tag tag-neutral">
                    {tr(t)}
                  </span>
                ))}
              </div>
              <h4>{tr('Notable quote')}</h4>
              <p style={{ fontSize: 'var(--text-base)', margin: 0 }} dir="auto">{quote}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function MultiPerspectiveFeature() {
  const { lang, pods, mpTopic, setMpTopic, openPod } = useCastly();
  const tr = createPhrase(lang);
  const topics = ['Artificial Intelligence', 'Startups', 'Science'];
  const matching = pods.filter((p) => p.topics.includes(mpTopic) || p.category === mpTopic);
  const angles = [
    { lens: 'The optimist', take: 'Sees {topic} as a step-change — more capability, more access, more upside.', pod: matching[0] || pods[0] },
    { lens: 'The skeptic', take: 'Warns the hype outruns reality; reliability and second-order effects lag.', pod: matching[1] || pods[1] },
    { lens: 'The practitioner', take: 'Cuts to what actually ships today and what is still a demo.', pod: matching[2] || pods[0] },
  ];

  return (
    <div className="pa-page" style={{ maxWidth: 1000 }}>
      <h2 style={{ margin: '0 0 4px' }}>{tr('Multi-Perspective Topic Explorer')}</h2>
      <p className="text-muted" style={{ fontSize: 'var(--text-base)', marginBottom: 20 }}>
        {tr('Every angle on a topic, from every show that covers it — so you hear more than one worldview.')}
      </p>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 28 }}>
        {topics.map((t) => {
          const on = t === mpTopic;
          return (
            <button
              key={t}
              type="button"
              className="pa-chip"
              style={{
                borderColor: on ? 'var(--color-accent)' : 'var(--color-divider)',
                background: on ? 'var(--color-accent-100)' : 'var(--color-surface)',
                color: on ? 'var(--color-accent-700)' : 'var(--color-text)',
              }}
              onClick={() => setMpTopic(t)}
            >
              {tr(t)}
            </button>
          );
        })}
      </div>
      <div className="pa-grid-3-tight">
        {angles.map((a) => (
          <div key={a.lens} style={{ background: 'var(--color-bg)', padding: 22, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h4 style={{ margin: 0 }}>{tr(a.lens)}</h4>
            <p style={{ fontSize: 'var(--text-base)', margin: 0, flex: 1 }}>{tr(a.take, { topic: tr(mpTopic) })}</p>
            <button type="button" className="btn btn-secondary" onClick={() => openPod(a.pod.id)}>
              {a.pod.name} {lang === 'ar' ? '←' : '→'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function GraphFeature() {
  const { lang, interests, history, runSearch } = useCastly();
  const tr = createPhrase(lang);
  const list = Object.keys(interests);
  const gNodes = list.length ? list.slice(0, 5) : ['Artificial Intelligence', 'Startups', 'Science'];
  const graphNodes = gNodes.map((t, i) => {
    const ang = (i / Math.max(1, gNodes.length)) * 2 * Math.PI - Math.PI / 2;
    return { label: t, x: 50 + 34 * Math.cos(ang), y: 50 + 34 * Math.sin(ang) };
  });

  return (
    <div className="pa-page" style={{ maxWidth: 1000 }}>
      <h2 style={{ margin: '0 0 4px' }}>{tr('Personal Knowledge Graph')}</h2>
      <p className="text-muted" style={{ fontSize: 'var(--text-base)', marginBottom: 20 }}>
        {tr("Everything you've explored, connected into a living map of what you know. Click any node to explore shows.")}
      </p>
      <div className="pa-split-aside" style={{ alignItems: 'center' }}>
        <div style={{ border: '1px solid var(--color-divider)', background: 'var(--color-surface)', aspectRatio: '1 / 0.72' }}>
          <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%', display: 'block' }}>
            {graphNodes.map((n) => (
              <line key={n.label} x1="50" y1="50" x2={n.x} y2={n.y} stroke="var(--color-neutral-400)" strokeWidth="0.4" />
            ))}
            <circle cx="50" cy="50" r="6" fill="var(--color-accent)" />
            <text x="50" y="51" textAnchor="middle" fontSize="2.4" fill="var(--color-bg)" fontFamily="var(--font-heading)" fontWeight="800">
              {tr('YOU')}
            </text>
            {graphNodes.map((n) => (
              <g
                key={n.label}
                style={{ cursor: 'pointer' }}
                onClick={() => runSearch(n.label, { topic: n.label, difficulty: null, language: null, duration: null })}
              >
                <circle cx={n.x} cy={n.y} r="4.4" fill="var(--color-text)" />
                <text x={n.x} y={n.y} textAnchor="middle" dy="7" fontSize="2.6" fill="var(--color-text)" fontFamily="var(--font-heading)" fontWeight="800">
                  {tr(n.label)}
                </text>
              </g>
            ))}
          </svg>
        </div>
        <div>
          <div className="card-kicker">{tr('Nodes mapped')}</div>
          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-xl)', lineHeight: 1 }}>{gNodes.length}</div>
          <p className="text-muted" style={{ fontSize: 'var(--text-sm)', marginBottom: 16 }}>
            {tr('Topics connected to your listening.')}
          </p>
          <div className="card-kicker">{tr('Episodes learned from')}</div>
          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-xl)', lineHeight: 1 }}>{history.length}</div>
          <p className="text-muted" style={{ fontSize: 'var(--text-sm)' }}>
            {tr('Grows every time you open an episode.')}
          </p>
        </div>
      </div>
    </div>
  );
}

export function ExplainFeature() {
  const { lang, episodes, explainEp, setExplainEp, explainLevel, setExplainLevel } = useCastly();
  const tr = createPhrase(lang);
  const opts = ['agents', 'llm', 'startups', 'ai_zero', 'mind_decide'].filter((id) => episodes[id]);
  const ep = episodes[explainEp] || episodes.agents;

  return (
    <div className="pa-page" style={{ maxWidth: 860 }}>
      <h2 style={{ margin: '0 0 4px' }}>{tr('Explain For Any Skill Level')}</h2>
      <p className="text-muted" style={{ fontSize: 'var(--text-base)', marginBottom: 20 }}>
        {tr('Re-summarise any episode for exactly where you are — beginner, intermediate or expert.')}
      </p>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
        {opts.map((id) => {
          const on = id === ep.id;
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
              onClick={() => setExplainEp(id)}
            >
              <span dir="auto">{episodes[id].title}</span>
            </button>
          );
        })}
      </div>
      <div style={{ display: 'flex', gap: 0, border: '1px solid var(--color-divider)', marginBottom: 24 }}>
        {['Beginner', 'Intermediate', 'Expert'].map((lv) => {
          const on = lv === explainLevel;
          return (
            <button
              key={lv}
              type="button"
              className="pa-btn-reset"
              style={{
                flex: 1,
                textAlign: 'center',
                padding: 12,
                fontFamily: 'var(--font-heading)',
                fontWeight: 700,
                fontSize: 'var(--text-sm)',
                background: on ? 'var(--color-text)' : 'transparent',
                color: on ? 'var(--color-bg)' : 'var(--color-text)',
              }}
              onClick={() => setExplainLevel(lv)}
            >
              {tr(lv)}
            </button>
          );
        })}
      </div>
      <div>
        <p style={{ fontSize: 'var(--text-md)', margin: 0, whiteSpace: 'pre-line' }} dir="auto">{explainText(ep, explainLevel, lang)}</p>
      </div>
    </div>
  );
}

export function AudioSumFeature() {
  const { lang, episodes, audioEp, setAudioEp, audioPos, audioPlaying, playAudioSum } = useCastly();
  const tr = createPhrase(lang);
  const opts = ['agents', 'llm', 'startups'].filter((id) => episodes[id]);
  const ep = episodes[audioEp] || episodes.agents;
  const pct = Math.round((audioPos / 180) * 100);

  return (
    <div className="pa-page" style={{ maxWidth: 760 }}>
      <h2 style={{ margin: '0 0 4px' }}>{tr('AI Audio Summaries')}</h2>
      <p className="text-muted" style={{ fontSize: 'var(--text-base)', marginBottom: 20 }}>
        {tr('A spoken three-minute version of any episode — the whole argument, none of the padding.')}
      </p>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 20 }}>
        {opts.map((id) => {
          const on = id === ep.id;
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
              onClick={() => setAudioEp(id)}
            >
              <span dir="auto">{episodes[id].title}</span>
            </button>
          );
        })}
      </div>
      <div style={{ border: '2px solid var(--color-text)', padding: 24 }}>
        <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-md)', marginBottom: 18 }} dir="auto">{ep.title}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button
            type="button"
            className="btn btn-primary btn-icon"
            style={{ width: 52, height: 52 }}
            aria-label={tr(audioPlaying ? 'Pause audio summary' : 'Play audio summary')}
            onClick={playAudioSum}
          >
            <IconSwap on={audioPlaying} onIcon={<Pause weight="fill" size={20} />} offIcon={<Play weight="fill" size={20} />} />
          </button>
          <div style={{ flex: 1, height: 8, background: 'var(--color-neutral-300)', position: 'relative' }}>
            <div style={{ position: 'absolute', insetInlineStart: 0, top: 0, bottom: 0, background: 'var(--color-accent)', width: `${pct}%` }} />
          </div>
          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-sm)', whiteSpace: 'nowrap' }}>
            {fmt(audioPos)} / 3:00
          </div>
        </div>
      </div>
    </div>
  );
}

export function BriefingFeature() {
  const { lang, episodes, podById, openEp, briefingPlaying, briefingPos, toggleBriefingPlay } = useCastly();
  const tr = createPhrase(lang);
  const briefDate = new Date().toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const briefItems = [
    ['agents', 'signal'],
    ['startups', 'operator'],
    ['llm', 'signal'],
  ]
    .map(([eid, pid]) => ({
      id: eid,
      title: episodes[eid].title,
      podName: podById[pid].name,
      line: episodes[eid].takeaways[0],
    }));

  const pct = Math.round((briefingPos / 360) * 100);

  return (
    <div className="pa-page" style={{ maxWidth: 760 }}>
      <div className="card-kicker">{briefDate}</div>
      <h2 style={{ margin: '0 0 4px' }}>{tr('Your Daily Audio Briefing')}</h2>
      <p className="text-muted" style={{ fontSize: 'var(--text-base)', marginBottom: 20 }}>
        {tr('Your whole feed, condensed and read to you every morning. Tap play, listen while you get ready.')}
      </p>
      <div style={{ border: '2px solid var(--color-text)', padding: 20, marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button
            type="button"
            className="btn btn-primary btn-icon"
            style={{ width: 48, height: 48 }}
            aria-label={tr(briefingPlaying ? 'Pause briefing' : 'Play briefing')}
            onClick={() => toggleBriefingPlay(briefItems)}
          >
            <IconSwap on={briefingPlaying} onIcon={<Pause weight="fill" size={20} />} offIcon={<Play weight="fill" size={20} />} />
          </button>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)' }}>{tr("Play today's 6-minute briefing")}</div>
            <div className="text-muted" style={{ fontSize: 'var(--text-sm)' }}>
              {tr('3 stories · generated from your follows ·')} {fmt(briefingPos)} / 6:00
            </div>
          </div>
        </div>
        <div style={{ height: 4, background: 'var(--color-neutral-300)', marginTop: 14 }}>
          <div style={{ height: '100%', background: 'var(--color-accent)', width: `${pct}%` }} />
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {briefItems.map((b) => (
          <button
            key={b.id}
            type="button"
            className="pa-btn-reset"
            style={{ display: 'flex', gap: 14, padding: '16px 0', borderBottom: '1px solid var(--color-divider)', textAlign: 'start' }}
            onClick={() => openEp(b.id)}
          >
            <div>
              <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)' }} dir="auto">{b.title}</div>
              <div className="text-muted" style={{ fontSize: 'var(--text-sm)', marginBottom: 4 }} dir="auto">
                {b.podName}
              </div>
              <p className="card-body" style={{ margin: 0 }} dir="auto">
                {b.line}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export function RadarFeature() {
  const { lang, radarFilter, setRadarFilter, openPod } = useCastly();
  const tr = createPhrase(lang);
  const cats = ['All', 'Artificial Intelligence', 'Startups', 'Society', 'Language'];
  const rows = RADAR_LIST.filter((r) => radarFilter === 'All' || r.cat === radarFilter);

  return (
    <div className="pa-page" style={{ maxWidth: 1000 }}>
      <h2 style={{ margin: '0 0 4px' }}>{tr('Podcast Radar')}</h2>
      <p className="text-muted" style={{ fontSize: 'var(--text-base)', marginBottom: 20 }}>
        {tr("Catch shows before they blow up — ranked by momentum and quality signal, not by who's already big.")}
      </p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        {cats.map((c) => {
          const on = c === radarFilter;
          return (
            <button
              key={c}
              type="button"
              className="pa-chip"
              style={{
                borderColor: on ? 'var(--color-accent)' : 'var(--color-divider)',
                background: on ? 'var(--color-accent-100)' : 'var(--color-surface)',
                color: on ? 'var(--color-accent-700)' : 'var(--color-text)',
              }}
              onClick={() => setRadarFilter(c)}
            >
              {tr(c)}
            </button>
          );
        })}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {rows.map((r) => (
          <button
            key={r.id}
            type="button"
            className="pa-btn-reset"
            style={{ display: 'flex', gap: 16, padding: '16px 0', borderBottom: '1px solid var(--color-divider)', alignItems: 'center', textAlign: 'start' }}
            onClick={() => openPod(r.id)}
          >
            <div style={{ width: 52, flex: 'none', fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-md)' }}>
              {r.signal}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)' }} dir="auto">{r.name}</div>
              <div className="text-muted" style={{ fontSize: 'var(--text-sm)', marginBottom: 4 }}>
                {tr(r.cat)} · {tr(r.age)}
              </div>
              <p className="card-body" style={{ margin: 0 }}>
                {tr(r.reason)}
              </p>
            </div>
            <span className="tag tag-accent" style={{ flex: 'none' }} dir="ltr">
              {r.growth}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function GuestsFeature() {
  const { lang, bookings, bookGuest } = useCastly();
  const tr = createPhrase(lang);
  const [activeGuest, setActiveGuest] = useState(null);
  const [note, setNote] = useState('');

  return (
    <div className="pa-page" style={{ maxWidth: 1000 }}>
      <h2 style={{ margin: '0 0 4px' }}>{tr('Guest Marketplace')}</h2>
      <p className="text-muted" style={{ fontSize: 'var(--text-base)', marginBottom: 20 }}>
        {tr('Match great guests with the right shows. Browse availability, topics and booking terms.')}
      </p>
      <div className="pa-grid-2">
        {GUESTS_LIST.map((g) => {
          const booked = bookings[g.id];
          const isAsking = activeGuest === g.id;
          return (
            <div key={g.id} className="card">
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <div style={{ width: 52, height: 52, flex: 'none', display: 'grid', placeItems: 'center', background: 'var(--color-neutral-300)', fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)' }}>
                  {g.mono}
                </div>
                <div>
                  <div className="card-title" style={{ fontSize: 'var(--text-md)' }}>
                    {g.name}
                  </div>
                  <div className="card-kicker">{tr(g.topic)}</div>
                </div>
                <span className="tag tag-accent" style={{ marginInlineStart: 'auto' }}>
                  {tr(g.rate)}
                </span>
              </div>
              <p className="card-body">{tr(g.pitch)}</p>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <span className="text-muted" style={{ fontSize: 'var(--text-sm)' }}>
                  {tr('Fee: {fee}', { fee: tr(g.fee) })}
                </span>
                {booked ? (
                  <span className="tag tag-accent">{tr('✓ Requested ({date})', { date: booked.date })}</span>
                ) : (
                  <button type="button" className="btn btn-secondary" onClick={() => setActiveGuest(isAsking ? null : g.id)}>
                    {tr('Request booking')}
                  </button>
                )}
              </div>
              {isAsking && !booked && (
                <div style={{ marginTop: 10, display: 'flex', gap: 0, border: '2px solid var(--color-text)' }}>
                  <input
                    className="input"
                    style={{ border: 0 }}
                    placeholder={tr('Your show name & proposed dates…')}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      bookGuest(g.id, note || 'Podcast interview request');
                      setNote('');
                      setActiveGuest(null);
                    }}
                  >
                    {tr('Send')}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function JobsFeature() {
  const { lang, applications, applyJob } = useCastly();
  const tr = createPhrase(lang);
  const [activeJob, setActiveJob] = useState(null);
  const [note, setNote] = useState('');

  return (
    <div className="pa-page" style={{ maxWidth: 900 }}>
      <h2 style={{ margin: '0 0 4px' }}>{tr('Podcast Jobs Marketplace')}</h2>
      <p className="text-muted" style={{ fontSize: 'var(--text-base)', marginBottom: 20 }}>
        {tr('Open roles across the podcast industry — production, editing, booking, growth.')}
      </p>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {JOBS_LIST.map((j) => {
          const applied = applications[j.id];
          const isApplying = activeJob === j.id;
          return (
            <div key={j.id} style={{ padding: '18px 0', borderBottom: '1px solid var(--color-divider)' }}>
              <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 220 }}>
                  <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-md)' }}>{tr(j.title)}</div>
                  <div className="text-muted" style={{ fontSize: 'var(--text-sm)', marginBottom: 6 }}>
                    {j.org} · {tr(j.loc)} · {tr(j.type)}
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {j.tags.map((t) => (
                      <span key={t} className="tag tag-neutral">
                        {tr(t)}
                      </span>
                    ))}
                  </div>
                </div>
                <div style={{ textAlign: 'end' }}>
                  <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)' }}>{tr(j.pay)}</div>
                  {applied ? (
                    <span className="tag tag-accent" style={{ marginTop: 8 }}>
                      {tr('✓ Applied ({date})', { date: applied.date })}
                    </span>
                  ) : (
                    <button type="button" className="btn btn-secondary" style={{ marginTop: 8 }} onClick={() => setActiveJob(isApplying ? null : j.id)}>
                      {tr('Apply')}
                    </button>
                  )}
                </div>
              </div>
              {isApplying && !applied && (
                <div style={{ marginTop: 12, display: 'flex', gap: 0, border: '2px solid var(--color-text)' }}>
                  <input
                    className="input"
                    style={{ border: 0 }}
                    placeholder={tr('Portfolio / reel link or short note…')}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      applyJob(j.id, note || 'Application submitted');
                      setNote('');
                      setActiveJob(null);
                    }}
                  >
                    {tr('Submit')}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
