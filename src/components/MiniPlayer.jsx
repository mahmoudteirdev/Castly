import React from 'react';
import { ExternalLink, Pause, Play, X } from 'lucide-react';
import { useCastly } from '../context/CastlyContext';
import { buildOriginalLinks } from '../utils/podcastApi';
import { fmt } from '../utils/format';

export default function MiniPlayer() {
  const { screen, episodes, podById, epId, play, togglePlay, stopEpisodePlayer, openEp, storyOpen } = useCastly();
  const ep = episodes[epId];
  const pod = ep ? podById[ep.podId] : null;

  // Show only when actively playing or paused mid-episode outside the EpisodePage
  if (!ep || !pod || screen === 'episode' || (!play.playing && play.pos === 0)) {
    return null;
  }

  const pct = Math.min(100, (play.pos / ep.dur) * 100);
  const originalUrl = ep.originalEpisodeUrl || buildOriginalLinks(pod).appleUrl;

  return (
    <div
      style={{
        position: 'fixed',
        left: 16,
        bottom: storyOpen ? 86 : 16,
        zIndex: 45,
        background: 'var(--color-text)',
        color: 'var(--color-bg)',
        border: '2px solid var(--color-accent)',
        width: 'min(430px, calc(100vw - 32px))',
        boxShadow: 'var(--shadow-lg)',
      }}
    >
      <div style={{ height: 3, background: 'var(--color-accent)', width: `${pct}%` }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px' }}>
        <button
          type="button"
          className="btn btn-primary btn-icon"
          style={{ width: 34, height: 34, flex: 'none' }}
          aria-label={play.playing ? 'Pause mini-player' : 'Play mini-player'}
          onClick={togglePlay}
        >
          {play.playing ? <Pause size={15} /> : <Play size={15} />}
        </button>

        <button
          type="button"
          className="pa-btn-reset"
          style={{ flex: 1, minWidth: 0, textAlign: 'left' }}
          onClick={() => openEp(ep.id)}
        >
          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {ep.title}
          </div>
          <div style={{ fontSize: 11, opacity: 0.72 }}>
            {pod.name} · {fmt(play.pos)} / {fmt(ep.dur)}
          </div>
        </button>

        <a
          href={originalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-secondary"
          style={{ borderColor: 'var(--color-neutral-500)', color: 'var(--color-bg)', fontSize: 11, padding: '5px 8px', whiteSpace: 'nowrap' }}
        >
          <span>Original</span>
          <ExternalLink size={11} aria-hidden="true" />
        </a>

        <button
          type="button"
          className="btn btn-icon btn-secondary"
          style={{ borderColor: 'var(--color-neutral-500)', color: 'var(--color-bg)', width: 28, height: 28 }}
          aria-label="Close mini-player"
          onClick={stopEpisodePlayer}
        >
          <X size={13} />
        </button>
      </div>
    </div>
  );
}
