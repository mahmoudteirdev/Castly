import React from 'react';
import { Bookmark, ExternalLink, FolderPlus, Pause, Play, Share2 } from 'lucide-react';
import { useCastly } from '../context/CastlyContext';
import { topicNorm } from '../data/topics';
import { buildOriginalLinks } from '../utils/podcastApi';
import { fmt } from '../utils/format';

export default function EpisodePage() {
  const {
    episodes,
    podById,
    epId,
    openPod,
    play,
    togglePlay,
    setPlaySpeed,
    smartSkipEnabled,
    setSmartSkipEnabled,
    seekChapter,
    seekTrack,
    transcriptExpanded,
    setTranscriptExpanded,
    saved,
    toggleSave,
    openColPicker,
    shareItem,
    runSearch,
    chat,
    chatDraft,
    setChatDraft,
    chatBusy,
    sendChat,
  } = useCastly();

  const ep = episodes[epId] || episodes.agents;
  const epPod = podById[ep.podId];
  const pct = Math.min(100, (play.pos / ep.dur) * 100);
  const savedEp = !!saved[`ep:${ep.id}`];
  const originalEpUrl = ep.originalEpisodeUrl || buildOriginalLinks(epPod).appleUrl;

  const handleTrackClick = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (!r.width) return;
    seekTrack((e.clientX - r.left) / r.width);
  };

  const visibleTranscript = transcriptExpanded ? ep.transcript : ep.transcript.slice(0, 2);

  return (
    <div className="pa-screen pa-page">
      <button type="button" className="btn btn-ghost" style={{ fontSize: 13, marginBottom: 16 }} onClick={() => openPod(ep.podId)}>
        ← {epPod.name}
      </button>

      <div className="pa-split-aside-lg">
        <div>
          <div className="card-kicker">
            {epPod.name} · {ep.date}
          </div>
          <h1 style={{ fontSize: 38, margin: '6px 0 14px' }}>{ep.title}</h1>

          <div style={{ border: '2px solid var(--color-text)', padding: '18px 20px', marginBottom: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
              <button
                type="button"
                className="btn btn-primary btn-icon"
                style={{ width: 44, height: 44 }}
                aria-label={play.playing ? 'Pause episode' : 'Play episode'}
                onClick={togglePlay}
              >
                {play.playing ? <Pause size={18} /> : <Play size={18} />}
              </button>

              <button
                type="button"
                aria-label="Seek episode timeline"
                className="pa-btn-reset"
                style={{ flex: 1, padding: '8px 0' }}
                onClick={handleTrackClick}
              >
                <div style={{ height: 8, background: 'var(--color-neutral-300)', position: 'relative' }}>
                  <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, background: 'var(--color-accent)', width: `${pct}%` }} />
                  <div style={{ position: 'absolute', top: '50%', left: `${pct}%`, transform: 'translate(-50%,-50%)', width: 14, height: 14, background: 'var(--color-accent)' }} />
                </div>
              </button>

              <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 13, whiteSpace: 'nowrap' }}>
                {fmt(play.pos)} / {fmt(ep.dur)}
              </div>

              <button
                type="button"
                className="pa-chip"
                style={{ fontSize: 12, fontWeight: 800 }}
                aria-label="Change playback speed"
                onClick={() => setPlaySpeed(play.speed === 1 ? 1.25 : play.speed === 1.25 ? 1.5 : 1)}
              >
                {play.speed}x
              </button>

              <button
                type="button"
                className="pa-chip"
                style={{
                  fontSize: 12,
                  borderColor: smartSkipEnabled ? 'var(--color-accent)' : 'var(--color-divider)',
                  background: smartSkipEnabled ? 'var(--color-accent-100)' : 'var(--color-surface)',
                  color: smartSkipEnabled ? 'var(--color-accent-700)' : 'var(--color-text)',
                }}
                onClick={() => setSmartSkipEnabled(!smartSkipEnabled)}
              >
                {smartSkipEnabled ? '✓ Smart Skip' : 'Smart Skip'}
              </button>
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {ep.chapters.map((ch, i) => {
                const next = ep.chapters[i + 1];
                const active = play.pos >= ch.s && (!next || play.pos < next.s);
                return (
                  <button
                    key={ch.t}
                    type="button"
                    className="pa-chip"
                    style={{
                      borderColor: active ? 'var(--color-accent)' : 'var(--color-divider)',
                      background: active ? 'var(--color-accent-100)' : 'var(--color-surface)',
                      color: active ? 'var(--color-accent-700)' : 'var(--color-text)',
                      fontSize: 12,
                    }}
                    onClick={() => seekChapter(ch.s)}
                  >
                    {ch.t} {ch.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, margin: '14px 0 28px', flexWrap: 'wrap' }}>
            <a
              href={originalEpUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              <span>Open Original Episode</span>
              <ExternalLink size={14} aria-hidden="true" />
            </a>
            <button type="button" className="btn btn-secondary" onClick={() => toggleSave(`ep:${ep.id}`)}>
              <Bookmark size={14} aria-hidden="true" />
              <span>{savedEp ? '✓ Saved' : 'Save episode'}</span>
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => openColPicker(ep.id)}>
              <FolderPlus size={14} aria-hidden="true" />
              <span>Add to collection</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => shareItem({ title: ep.title, text: ep.summary, hash: `#/episode/${ep.id}` })}
            >
              <Share2 size={14} aria-hidden="true" />
              <span>Share</span>
            </button>
          </div>

          <div style={{ borderLeft: '3px solid var(--color-accent)', paddingLeft: 18, marginBottom: 28 }}>
            <div className="card-kicker" style={{ marginBottom: 6 }}>
              AI Summary
            </div>
            <p style={{ fontSize: 16, margin: 0 }}>{ep.summary}</p>
          </div>

          <h4 style={{ marginBottom: 12 }}>Key takeaways</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginBottom: 28 }}>
            {ep.takeaways.map((k, i) => (
              <div key={i} style={{ display: 'flex', gap: 14, padding: '12px 0', borderBottom: '1px solid var(--color-divider)' }}>
                <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, color: 'var(--color-accent)', fontSize: 15 }}>{i + 1}</span>
                <span style={{ fontSize: 15 }}>{k}</span>
              </div>
            ))}
          </div>

          <h4 style={{ marginBottom: 12 }}>Transcript</h4>
          <div style={{ background: 'var(--color-surface)', padding: 20, fontSize: 14, lineHeight: 1.7 }}>
            {visibleTranscript.map((line, i) => (
              <p key={i} style={{ margin: '0 0 12px' }}>
                <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, color: 'var(--color-accent-700)', marginRight: 8 }}>
                  {line.who}
                </span>
                {line.text}
              </p>
            ))}
            {ep.transcript.length > 2 && (
              <button
                type="button"
                className="btn btn-ghost"
                style={{ fontSize: 13 }}
                onClick={() => setTranscriptExpanded((v) => !v)}
              >
                {transcriptExpanded ? 'Collapse transcript ↑' : `Show full transcript (${ep.transcript.length} lines) ↓`}
              </button>
            )}
          </div>

          <div style={{ marginTop: 28, border: '2px solid var(--color-text)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 16px', borderBottom: '2px solid var(--color-divider)' }}>
              <span style={{ width: 8, height: 8, background: 'var(--color-accent)' }} />
              <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 14 }}>Chat with this episode</span>
              <span className="tag tag-accent" style={{ marginLeft: 'auto' }}>
                AI · grounded in transcript
              </span>
            </div>

            <div style={{ maxHeight: 280, overflow: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {chat.length === 0 && (
                <div className="text-muted" style={{ fontSize: 13 }}>
                  Ask anything about this episode — answers come from its transcript, chapters and takeaways.
                </div>
              )}
              {chat.map((m, i) => (
                <div
                  key={i}
                  style={{
                    alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                    maxWidth: '82%',
                    background: m.role === 'user' ? 'var(--color-accent)' : 'var(--color-surface)',
                    color: m.role === 'user' ? 'var(--color-bg)' : 'var(--color-text)',
                    padding: '10px 12px',
                    fontSize: 14,
                    lineHeight: 1.5,
                  }}
                >
                  {m.text}
                </div>
              ))}
              {chatBusy && (
                <div style={{ alignSelf: 'flex-start', background: 'var(--color-surface)', color: 'var(--color-neutral-600)', padding: '10px 12px', fontSize: 13 }}>
                  Castly is reading the transcript…
                </div>
              )}
            </div>

            <div style={{ padding: '12px 16px', borderTop: '1px solid var(--color-divider)' }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                {['What are the key takeaways?', 'Explain the main idea simply', 'Who are the guests?'].map((q) => (
                  <button key={q} type="button" className="pa-chip" style={{ fontSize: 12 }} onClick={() => sendChat(q)}>
                    {q}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 0, border: '2px solid var(--color-text)' }}>
                <input
                  className="input"
                  aria-label="Ask this episode"
                  style={{ border: 0 }}
                  placeholder="Ask this episode…"
                  value={chatDraft}
                  onChange={(e) => setChatDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') sendChat();
                  }}
                />
                <button type="button" className="btn btn-primary" onClick={() => sendChat()}>
                  Send
                </button>
              </div>
            </div>
          </div>
        </div>

        <aside>
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-kicker">Topics discussed</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {ep.topics.map((t) => (
                <button
                  key={t}
                  type="button"
                  className="tag tag-neutral pa-btn-reset"
                  style={{ padding: '4px 10px' }}
                  onClick={() => runSearch(t, { topic: topicNorm(t), difficulty: null, language: null, duration: null })}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-kicker">Guests</div>
            {ep.guests.map((g) => (
              <div key={g.name} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '6px 0' }}>
                <div
                  style={{
                    width: 34,
                    height: 34,
                    flex: 'none',
                    display: 'grid',
                    placeItems: 'center',
                    background: 'var(--color-neutral-300)',
                    fontFamily: 'var(--font-heading)',
                    fontWeight: 800,
                    fontSize: 12,
                  }}
                >
                  {g.mono}
                </div>
                <div>
                  <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 13 }}>{g.name}</div>
                  <div className="text-muted" style={{ fontSize: 12 }}>
                    {g.role}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="card-kicker" style={{ marginBottom: 6 }}>
            Difficulty
          </div>
          <span className="tag tag-accent">{ep.difficulty}</span>
        </aside>
      </div>
    </div>
  );
}
