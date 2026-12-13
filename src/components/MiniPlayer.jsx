import React from 'react';
import { ExternalLink, Pause, Play, X } from 'lucide-react';
import { useCastly } from '../context/CastlyContext';
import { buildOriginalLinks } from '../utils/podcastApi';
import { fmt } from '../utils/format';

export default function MiniPlayer() {
  const { screen, episodes, podById, epId, play, togglePlay, stopEpisodePlayer, openEp, storyOpen, t } = useCastly();
  const ep = episodes[epId];
  const pod = ep ? podById[ep.podId] : null;

  // Show only when actively playing or paused mid-episode outside the EpisodePage
  if (!ep || !pod || screen === 'episode' || (!play.playing && play.pos === 0 && play.status !== 'error')) {
    return null;
  }

  const totalDur = play.dur || ep.dur || 1800;
  const pct = Math.min(100, (play.pos / totalDur) * 100);
  const originalUrl = ep.originalEpisodeUrl || buildOriginalLinks(pod).appleUrl;
  const sourceBadge = ep.previewAudioUrl ? t('player.openTag') : ep.accessType === 'exclusive' ? t('player.exclusiveTag') : t('player.ttsTag');

  return (
    <div
      style={{
        position: 'fixed',
        insetInlineStart: 16,
        bottom: storyOpen ? 86 : 16,
        zIndex: 45,
        background: 'var(--color-text)',
        color: 'var(--color-bg)',
        border: '2px solid var(--color-accent)',
        width: 'min(440px, calc(100vw - 32px))',
        boxShadow: 'var(--shadow-lg)',
      }}
    >
      <div style={{ height: 3, background: 'var(--color-accent)', width: `${pct}%` }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px' }}>
        <button
          type="button"
          className="btn btn-primary btn-icon"
          style={{ width: 34, height: 34, flex: 'none' }}
          aria-label={play.playing ? t('player.pauseMini') : t('player.playMini')}
          onClick={togglePlay}
        >
          {play.playing ? <Pause size={15} /> : <Play size={15} />}
        </button>

        <button
          type="button"
          className="pa-btn-reset"
          style={{ flex: 1, minWidth: 0, textAlign: 'start' }}
          onClick={() => openEp(ep.id)}
        >
          <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {ep.title}
          </div>
          <div style={{ fontSize: 11, opacity: 0.78, display: 'flex', gap: 6, alignItems: 'center' }}>
            <span>
              {pod.name} · {fmt(play.pos)} / {fmt(totalDur)}
            </span>
            <span style={{ border: '1px solid var(--color-neutral-500)', padding: '0 4px', fontSize: 10 }}>{sourceBadge}</span>
          </div>
        </button>

        <a
          href={originalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-secondary"
          style={{ borderColor: 'var(--color-neutral-500)', color: 'var(--color-bg)', fontSize: 11, padding: '5px 8px', whiteSpace: 'nowrap' }}
        >
          <span>{t('player.original')}</span>
          <ExternalLink size={11} aria-hidden="true" />
        </a>

        <button
          type="button"
          className="btn btn-icon btn-secondary"
          style={{ borderColor: 'var(--color-neutral-500)', color: 'var(--color-bg)', width: 28, height: 28 }}
          aria-label={t('player.closeMini')}
          onClick={stopEpisodePlayer}
        >
          <X size={13} />
        </button>
      </div>
    </div>
  );
}
