import React, { Suspense, lazy, useRef, useState } from 'react';
import { Activity, Bookmark, Cast, ExternalLink, FolderPlus, Lock, Pause, Play, Radio, RotateCcw, RotateCw, Share2, Video, Volume2, VolumeX } from 'lucide-react';
import { useCastly } from '../context/CastlyContext';
const AudioVisualizer3D = lazy(() => import('../components/AudioVisualizer3D'));
import VideoPlayer from '../components/VideoPlayer';
import { topicNorm } from '../data/topics';
import { buildOriginalLinks } from '../utils/podcastApi';
import { classifyEpisodeAccess } from '../utils/rssHelpers';
import { translateCategory } from '../i18n/translations';
import { fmt } from '../utils/format';
import ErrorBoundary from '../components/ErrorBoundary';

export default function EpisodePage() {
  const [show3DVis, setShow3DVis] = useState(true);
  const [mediaView, setMediaView] = useState('video');
  const videoElRef = useRef(null);
  const {
    lang,
    t,
    episodes,
    podById,
    decoPod,
    epId,
    openPod,
    play,
    togglePlay,
    setPlaySpeed,
    toggleMute,
    castActiveMedia,
    skipBy,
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
    toast,
    chat,
    chatDraft,
    setChatDraft,
    chatBusy,
    sendChat,
  } = useCastly();

  const ep = episodes[epId] || episodes.agents;
  const hasVideo = Boolean(ep?.videoUrl || ep?.youtubeId);
  const showingVideo = hasVideo && mediaView === 'video';
  const epPod = decoPod(podById[ep.podId]);
  const epTitle = lang === 'ar' && ep.titleAr ? ep.titleAr : ep.title;
  const epSummary = lang === 'ar' && ep.summaryAr ? ep.summaryAr : ep.summary;
  const epTakeaways = lang === 'ar' && Array.isArray(ep.takeawaysAr) ? ep.takeawaysAr : ep.takeaways;
  const totalDur = play.dur || ep.dur || 1800;
  const pct = Math.min(100, (play.pos / totalDur) * 100);
  const savedEp = !!saved[`ep:${ep.id}`];
  const originalEpUrl = ep.originalEpisodeUrl || buildOriginalLinks(epPod).appleUrl;
  const accessType =
    ep.accessType ||
    classifyEpisodeAccess({
      previewAudioUrl: ep.previewAudioUrl,
      isLive: ep.isLive,
      title: ep.title,
      summary: ep.summary,
    });

  const handleTrackClick = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (!r.width) return;
    const rawRatio = (e.clientX - r.left) / r.width;
    const ratio = lang === 'ar' ? 1 - rawRatio : rawRatio;
    seekTrack(ratio);
  };

  const visibleTranscript = transcriptExpanded ? ep.transcript : ep.transcript.slice(0, 2);
  const accessBadgeText =
    accessType === 'open'
      ? t('episode.accessOpen')
      : accessType === 'exclusive'
        ? t('episode.accessExclusive')
        : t('episode.accessTts');

  return (
    <div className="pa-screen pa-page">
      <button type="button" className="btn btn-ghost" style={{ fontSize: 13, marginBottom: 16 }} onClick={() => openPod(ep.podId)}>
        {t('episode.backArrow')} {epPod.name}
      </button>

      <div className="pa-split-aside-lg">
        <div>
          <div className="card-kicker">
            {epPod.name} · {ep.date}
          </div>
          <h1 dir="auto" style={{ fontSize: 38, margin: '6px 0 14px' }}>{epTitle}</h1>

          <div style={{ border: '2px solid var(--color-text)', padding: '18px 20px', marginBottom: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
              <span
                className={accessType === 'exclusive' ? 'tag tag-neutral' : 'tag tag-accent'}
                style={{ gap: 6, fontSize: 12, fontWeight: 700 }}
              >
                {accessType === 'exclusive' ? <Lock size={12} aria-hidden="true" /> : <Radio size={12} aria-hidden="true" />}
                <span>{accessBadgeText}</span>
              </span>
              {hasVideo && (
                <span className="tag tag-neutral" style={{ gap: 5, fontSize: 12, fontWeight: 700 }}>
                  <Video size={12} aria-hidden="true" />
                  <span>{t('episode.videoBadge')}</span>
                </span>
              )}
              {hasVideo && (
                <div style={{ display: 'inline-flex', border: '1px solid var(--color-divider)', marginInlineStart: 'auto' }}>
                  <button
                    type="button"
                    className="pa-btn-reset"
                    style={{
                      padding: '4px 10px',
                      fontSize: 12,
                      fontWeight: 700,
                      background: showingVideo ? 'var(--color-text)' : 'var(--color-bg)',
                      color: showingVideo ? 'var(--color-bg)' : 'var(--color-text)',
                    }}
                    onClick={() => setMediaView('video')}
                  >
                    {t('episode.watchVideo')}
                  </button>
                  <button
                    type="button"
                    className="pa-btn-reset"
                    style={{
                      padding: '4px 10px',
                      fontSize: 12,
                      fontWeight: 700,
                      background: !showingVideo ? 'var(--color-text)' : 'var(--color-bg)',
                      color: !showingVideo ? 'var(--color-bg)' : 'var(--color-text)',
                    }}
                    onClick={() => setMediaView('audio')}
                  >
                    {t('episode.audioOnly')}
                  </button>
                </div>
              )}
              {play.status === 'loading' && (
                <span className="text-muted" style={{ fontSize: 12 }}>
                  {t('episode.loadingAudio')}
                </span>
              )}
            </div>

            {showingVideo && (
              <VideoPlayer
                videoUrl={ep.videoUrl}
                youtubeId={ep.youtubeId}
                poster={epPod.artworkUrl || ''}
                title={epTitle}
                lang={lang}
                onMediaRef={(el) => {
                  videoElRef.current = el;
                }}
                onToast={toast}
              />
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-primary btn-icon"
                style={{ width: 44, height: 44, flex: 'none' }}
                aria-label={play.playing ? t('episode.pauseAria') : t('episode.playAria')}
                onClick={togglePlay}
              >
                {play.playing ? <Pause size={18} /> : <Play size={18} />}
              </button>

              <button
                type="button"
                className="pa-chip"
                style={{ fontSize: 12, fontWeight: 800, padding: '6px 9px' }}
                aria-label={t('episode.skipBackAria')}
                onClick={() => skipBy(-15)}
              >
                <RotateCcw size={13} aria-hidden="true" />
                <span>{t('episode.skipBack')}</span>
              </button>

              <button
                type="button"
                aria-label={t('episode.seekAria')}
                className="pa-btn-reset"
                style={{ flex: 1, minWidth: 140, padding: '8px 0' }}
                onClick={handleTrackClick}
              >
                <div style={{ height: 8, background: 'var(--color-neutral-300)', position: 'relative' }}>
                  <div style={{ position: 'absolute', insetInlineStart: 0, top: 0, bottom: 0, background: 'var(--color-accent)', width: `${pct}%` }} />
                  <div
                    style={{
                      position: 'absolute',
                      top: '50%',
                      insetInlineStart: `${pct}%`,
                      transform: lang === 'ar' ? 'translate(50%,-50%)' : 'translate(-50%,-50%)',
                      width: 14,
                      height: 14,
                      background: 'var(--color-accent)',
                    }}
                  />
                </div>
              </button>

              <button
                type="button"
                className="pa-chip"
                style={{ fontSize: 12, fontWeight: 800, padding: '6px 9px' }}
                aria-label={t('episode.skipFwdAria')}
                onClick={() => skipBy(15)}
              >
                <RotateCw size={13} aria-hidden="true" />
                <span>{t('episode.skipFwd')}</span>
              </button>

              <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 13, whiteSpace: 'nowrap', direction: 'ltr' }}>
                {fmt(play.pos)} / {fmt(totalDur)}
              </div>

              <button
                type="button"
                className="pa-chip"
                style={{ fontSize: 12, fontWeight: 800 }}
                aria-label={t('episode.speedAria')}
                onClick={() => setPlaySpeed(play.speed === 1 ? 1.25 : play.speed === 1.25 ? 1.5 : 1)}
              >
                {play.speed}x
              </button>

              <button
                type="button"
                className="pa-chip"
                style={{ fontSize: 12, padding: '6px 9px' }}
                aria-label={play.muted ? t('episode.unmuteAria') : t('episode.muteAria')}
                onClick={toggleMute}
              >
                {play.muted ? <VolumeX size={14} aria-hidden="true" /> : <Volume2 size={14} aria-hidden="true" />}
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
                {smartSkipEnabled ? t('episode.smartSkipOn') : t('episode.smartSkip')}
              </button>

              <button
                type="button"
                className="pa-chip"
                style={{
                  fontSize: 12,
                  borderColor: show3DVis ? 'var(--color-accent)' : 'var(--color-divider)',
                  background: show3DVis ? 'var(--color-accent-100)' : 'var(--color-surface)',
                  color: show3DVis ? 'var(--color-accent-700)' : 'var(--color-text)',
                }}
                onClick={() => setShow3DVis((v) => !v)}
              >
                <Activity size={13} aria-hidden="true" />
                <span>{lang === 'ar' ? 'موجة 3D' : '3D Wave'}</span>
              </button>

              <button
                type="button"
                className="pa-chip"
                style={{ fontSize: 12 }}
                aria-label={t('episode.castAria')}
                onClick={() => castActiveMedia(showingVideo ? videoElRef.current : null)}
              >
                <Cast size={13} aria-hidden="true" />
                <span>{t('episode.cast')}</span>
              </button>
            </div>

            {show3DVis && !showingVideo && (
              <ErrorBoundary fallback={null}>
                <Suspense fallback={null}>
                  <AudioVisualizer3D playing={play.playing} speed={play.speed} lang={lang} />
                </Suspense>
              </ErrorBoundary>
            )}

            {play.status === 'error' && play.error && (
              <div
                role="alert"
                style={{
                  borderInlineStart: '3px solid var(--color-accent)',
                  background: 'var(--color-accent-100)',
                  color: 'var(--color-accent-900)',
                  padding: '10px 12px',
                  marginBottom: 12,
                  fontSize: 13,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  flexWrap: 'wrap',
                }}
              >
                <span>{t('episode.audioError', { reason: play.error })}</span>
                <a href={originalEpUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ fontSize: 12, padding: '5px 10px' }}>
                  <span>{t('episode.openOriginalEp')}</span>
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
              </div>
            )}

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
              <span>{t('episode.openOriginalEp')}</span>
              <ExternalLink size={14} aria-hidden="true" />
            </a>
            <button type="button" className="btn btn-secondary" onClick={() => toggleSave(`ep:${ep.id}`)}>
              <Bookmark size={14} aria-hidden="true" />
              <span>{savedEp ? t('episode.saved') : t('episode.save')}</span>
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => openColPicker(ep.id)}>
              <FolderPlus size={14} aria-hidden="true" />
              <span>{t('episode.addToCollection')}</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => shareItem({ title: ep.title, text: ep.summary, hash: `#/episode/${ep.id}` })}
            >
              <Share2 size={14} aria-hidden="true" />
              <span>{t('episode.share')}</span>
            </button>
          </div>

          <div style={{ borderInlineStart: '3px solid var(--color-accent)', paddingInlineStart: 18, marginBottom: 28 }}>
            <div className="card-kicker" style={{ marginBottom: 6 }}>
              {t('episode.summaryKicker')}
            </div>
            <p dir="auto" style={{ fontSize: 16, margin: 0 }}>{epSummary}</p>
          </div>

          <h4 style={{ marginBottom: 12 }}>{t('episode.takeawaysTitle')}</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginBottom: 28 }}>
            {epTakeaways.map((k, i) => (
              <div key={i} style={{ display: 'flex', gap: 14, padding: '12px 0', borderBottom: '1px solid var(--color-divider)' }}>
                <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, color: 'var(--color-accent)', fontSize: 15 }}>{i + 1}</span>
                <span dir="auto" style={{ fontSize: 15 }}>{k}</span>
              </div>
            ))}
          </div>

          <h4 style={{ marginBottom: 12 }}>{t('episode.transcriptTitle')}</h4>
          <div style={{ background: 'var(--color-surface)', padding: 20, fontSize: 14, lineHeight: 1.7 }}>
            {visibleTranscript.map((line, i) => (
              <p key={i} dir="auto" style={{ margin: '0 0 12px' }}>
                <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, color: 'var(--color-accent-700)', marginInlineEnd: 8 }}>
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
                {transcriptExpanded ? t('episode.showLess') : t('episode.showAll', { count: ep.transcript.length })}
              </button>
            )}
          </div>

          <div style={{ marginTop: 28, border: '2px solid var(--color-text)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 16px', borderBottom: '2px solid var(--color-divider)' }}>
              <span style={{ width: 8, height: 8, background: 'var(--color-accent)' }} />
              <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 14 }}>{t('episode.askTitle')}</span>
              <span className="tag tag-accent" style={{ marginInlineStart: 'auto' }}>
                AI
              </span>
            </div>

            <div style={{ maxHeight: 280, overflow: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {chat.length === 0 && (
                <div className="text-muted" style={{ fontSize: 13 }}>
                  {t('episode.askEmpty')}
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
                  {t('episode.askThinking')}
                </div>
              )}
            </div>

            <div style={{ padding: '12px 16px', borderTop: '1px solid var(--color-divider)' }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                {(lang === 'ar'
                  ? ['ما أهم أفكار الحلقة؟', 'اشرح الفكرة الرئيسية ببساطة', 'من هم الضيوف؟']
                  : ['What are the key takeaways?', 'Explain the main idea simply', 'Who are the guests?']
                ).map((q) => (
                  <button key={q} type="button" className="pa-chip" style={{ fontSize: 12 }} onClick={() => sendChat(q)}>
                    {q}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 0, border: '2px solid var(--color-text)' }}>
                <input
                  className="input"
                  aria-label={t('episode.askTitle')}
                  style={{ border: 0 }}
                  placeholder={t('episode.askPlaceholder')}
                  value={chatDraft}
                  onChange={(e) => setChatDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') sendChat();
                  }}
                />
                <button type="button" className="btn btn-primary" onClick={() => sendChat()}>
                  {t('episode.askBtn')}
                </button>
              </div>
            </div>
          </div>
        </div>

        <aside>
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-kicker">{t('podcast.meta.category')}</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {ep.topics.map((tp) => (
                <button
                  key={tp}
                  type="button"
                  className="tag tag-neutral pa-btn-reset"
                  style={{ padding: '4px 10px' }}
                  onClick={() => runSearch(tp, { topic: topicNorm(tp), difficulty: null, language: null, duration: null })}
                >
                  {translateCategory(lang, tp)}
                </button>
              ))}
            </div>
          </div>

          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-kicker">{t('episode.guestsTitle')}</div>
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
            {t('search.difficulty')}
          </div>
          <span className="tag tag-accent">{translateCategory(lang, ep.difficulty)}</span>
        </aside>
      </div>
    </div>
  );
}
