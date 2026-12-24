import React, { useEffect, useMemo, useState } from 'react';
import { ArrowSquareOut, MagnifyingGlass, ShareNetwork, Star, Trash } from '../components/icons';
import { useCastly } from '../context/CastlyContext';
import { createPhrase } from '../i18n/phrases';
import { buildOriginalLinks } from '../utils/podcastApi';
import { filterEpisodes, formatEpisodeDate, sortEpisodes } from '../utils/rssHelpers';
import CoverArt from '../components/CoverArt';
import Skeleton from '../components/Skeleton';
import { translateCategory } from '../i18n/translations';

export default function PodcastPage() {
  const {
    lang,
    t,
    pods,
    podById,
    episodes,
    podEpisodesMap,
    liveEpisodesLoading,
    decoPod,
    podId,
    openPod,
    openEp,
    openFeature,
    following,
    toggleFollow,
    saved,
    toggleSave,
    shareItem,
    reviews,
    reviewDraft,
    setReviewDraft,
    reviewStars,
    setReviewStars,
    addReview,
    deleteReview,
    getPodRating,
    setCmpPodA,
  } = useCastly();
  const tr = createPhrase(lang);

  const rawPod = podById[podId] || pods[0];
  const pod = decoPod(rawPod);
  const isFollowing = !!following[pod.id];
  const isSaved = !!saved[`pod:${pod.id}`];

  const [epSort, setEpSort] = useState('newest');
  const [epQuery, setEpQuery] = useState('');
  const [epLimit, setEpLimit] = useState(25);

  useEffect(() => {
    setEpQuery('');
    setEpLimit(25);
  }, [pod.id]);

  const epIds = podEpisodesMap[pod.id] || [];
  const allPodEpisodes = useMemo(
    () =>
      epIds
        .map((id, idx) => {
          const e = episodes[id];
          if (!e) return null;
          const epTitle = lang === 'ar' && e.titleAr ? e.titleAr : e.title;
          const epSummary = lang === 'ar' && e.summaryAr ? e.summaryAr : e.summary;
          return {
            id,
            idx,
            title: epTitle,
            dur: e.dur || 1800,
            releaseDate: e.releaseDate || '',
            releaseMs: e.releaseMs || 0,
            date: formatEpisodeDate(e.date, e.releaseMs, lang),
            durLabel: t('podcast.minUnit', { n: Math.round((e.dur || 1800) / 60) }),
            summary: epSummary,
            originalEpisodeUrl: e.originalEpisodeUrl,
          };
        })
        .filter(Boolean),
    [epIds, episodes, lang, t]
  );

  const sortedFilteredEpisodes = useMemo(() => {
    const filtered = filterEpisodes(allPodEpisodes, epQuery);
    const sorted = sortEpisodes(filtered, epSort);
    return sorted.map((ep, i) => ({
      ...ep,
      num: String(epSort === 'oldest' ? i + 1 : sorted.length - i).padStart(2, '0'),
    }));
  }, [allPodEpisodes, epQuery, epSort]);

  const podEpisodes = sortedFilteredEpisodes.slice(0, epLimit);
  const remainingEps = Math.max(0, sortedFilteredEpisodes.length - podEpisodes.length);

  const podSimilar = pods
    .filter((p) => p.id !== pod.id && p.topics.some((tp) => pod.topics.includes(tp)))
    .sort((a, b) => (lang === 'ar' ? (b.language === 'Arabic' ? 1 : 0) - (a.language === 'Arabic' ? 1 : 0) : 0))
    .slice(0, 3)
    .map(decoPod);

  const podMeta = [
    { k: t('podcast.meta.category'), v: translateCategory(lang, pod.category) },
    { k: t('podcast.meta.language'), v: pod.languageLabel || pod.language },
    { k: t('podcast.meta.country'), v: pod.countryLabel },
    { k: t('podcast.meta.avgLength'), v: t('podcast.minUnit', { n: pod.dur }) },
    { k: t('podcast.meta.frequency'), v: pod.freqLabel || pod.freq },
    { k: t('podcast.meta.episodes'), v: pod.hasVideo ? `${pod.episodes} · ${t('episode.videoShort')}` : pod.episodes },
  ];

  const links = buildOriginalLinks(pod);
  const primaryOriginalUrl = links.websiteUrl || links.appleUrl;
  const platforms = [
    ...(links.websiteUrl ? [{ label: t('podcast.platformWebsite'), url: links.websiteUrl }] : []),
    { label: 'Apple Podcasts', url: links.appleUrl },
    { label: 'Spotify', url: links.spotifyUrl },
    { label: 'YouTube', url: links.youtubeUrl },
    { label: 'Pocket Casts', url: links.pocketCastsUrl },
    { label: 'Overcast', url: links.overcastUrl },
    { label: 'Podcast Index', url: links.podcastIndexUrl },
    ...(links.rssUrl ? [{ label: t('podcast.platformRss'), url: links.rssUrl }] : []),
  ];

  const hasCustomReviews = Array.isArray(reviews[pod.id]) && reviews[pod.id].length > 0;
  const podReviews = hasCustomReviews
    ? reviews[pod.id]
    : [{ who: 'Listener Note', stars: Math.round(pod.rating), text: `High-signal ${pod.category.toLowerCase()} episodes from ${pod.host}.`, isDefault: true }];
  const avgRating = getPodRating(pod.id);

  return (
    <div className="pa-screen">
      <section style={{ background: 'var(--color-text)', color: 'var(--color-bg)' }}>
        <div className="pa-container" style={{ paddingTop: 40, paddingBottom: 40, display: 'flex', gap: 28, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <CoverArt
            key={pod.id}
            artworkUrl={pod.artworkUrl}
            mono={pod.mono}
            coverBg={pod.coverBg}
            coverFg={pod.coverFg}
            size={200}
            fontSize={72}
            alt={tr('{name} cover', { name: pod.name })}
            bordered
            hero
          />

          <div style={{ flex: 1, minWidth: 260 }}>
            <h1 dir="auto" style={{ color: 'var(--color-bg)', fontSize: 'var(--text-2xl)', margin: '0 0 8px' }}>{pod.name}</h1>
            <p dir="auto" style={{ opacity: 0.78, maxWidth: 560, margin: '0 0 16px' }}>{pod.desc}</p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <a
                href={primaryOriginalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                <span>{t('podcast.listenOriginal')}</span>
                <ArrowSquareOut size={16} aria-hidden="true" />
              </a>
              <button
                type="button"
                className="btn btn-secondary pa-toggle"
                data-on={String(!!isFollowing)}
                onClick={() => toggleFollow(pod.id)}
              >
                {isFollowing ? t('podcast.following') : t('podcast.follow')}
              </button>
              <button
                type="button"
                className="btn btn-secondary pa-toggle"
                data-on={String(!!isSaved)}
                onClick={() => toggleSave(`pod:${pod.id}`)}
              >
                {isSaved ? t('podcast.saved') : t('podcast.save')}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ borderColor: 'var(--color-neutral-500)', color: 'var(--color-bg)' }}
                onClick={() => shareItem({ title: pod.name, text: pod.desc, hash: `#/podcast/${pod.id}` })}
              >
                <ShareNetwork size={16} aria-hidden="true" />
                <span>{t('podcast.share')}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="pa-container">
        <div className="pa-meta-6">
          {podMeta.map((m) => (
            <div key={m.k} style={{ padding: '16px 0' }}>
              <div className="card-kicker">{m.k}</div>
              <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-md)' }}>{m.v}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="pa-container pa-split-aside" style={{ paddingTop: 32, paddingBottom: 48 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
            <h3 style={{ margin: 0 }}>
              {t('podcast.episodesTitle')}
              {!liveEpisodesLoading && allPodEpisodes.length > 0 ? ` (${sortedFilteredEpisodes.length})` : ''}
            </h3>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{ position: 'relative' }}>
                <input
                  className="input"
                  aria-label={t('podcast.filterPlaceholder')}
                  placeholder={t('podcast.filterPlaceholder')}
                  value={epQuery}
                  onChange={(e) => {
                    setEpQuery(e.target.value);
                    setEpLimit(25);
                  }}
                  style={{ width: 175, height: 34, fontSize: 'var(--text-sm)', paddingInlineStart: 28 }}
                />
                <MagnifyingGlass
                  size={16}
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    insetInlineStart: 9,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--color-neutral-500)',
                    pointerEvents: 'none',
                  }}
                />
              </div>

              <select
                aria-label={t('podcast.sortLabel')}
                className="input"
                value={epSort}
                onChange={(e) => setEpSort(e.target.value)}
                style={{ width: 'auto', height: 34, fontSize: 'var(--text-sm)', padding: '0 10px' }}
              >
                <option value="newest">{t('podcast.sortNewest')}</option>
                <option value="oldest">{t('podcast.sortOldest')}</option>
                <option value="shortest">{t('podcast.sortShortest')}</option>
                <option value="longest">{t('podcast.sortLongest')}</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {podEpisodes.map((ep) => (
              <div
                key={ep.id}
                className="pa-row"
                style={{
                  display: 'flex',
                  gap: 16,
                  padding: '16px 0',
                  borderBottom: '1px solid var(--color-divider)',
                  alignItems: 'center',
                }}
              >
                <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)', color: 'var(--color-muted)', width: 34, flex: 'none' }}>
                  {/* Counted from the oldest, so unknown until the whole list is in */}
                  {!liveEpisodesLoading && ep.num}
                </div>
                <button
                  type="button"
                  className="pa-btn-reset"
                  style={{ flex: 1, minWidth: 0, textAlign: 'start' }}
                  onClick={() => openEp(ep.id)}
                >
                  <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span dir="auto">{ep.title}</span>
                    {(ep.videoUrl || ep.youtubeId) && (
                      <span className="tag">
                        <span>{t('episode.videoShort')}</span>
                      </span>
                    )}
                  </div>
                  <div className="text-muted" style={{ fontSize: 'var(--text-sm)' }}>
                    {ep.date} · {ep.durLabel}
                  </div>
                  <p className="card-body" style={{ margin: '6px 0 0' }} dir="auto">
                    {ep.summary}
                  </p>
                </button>
                <div style={{ display: 'flex', gap: 6, flex: 'none', alignItems: 'center' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => openEp(ep.id)}>
                    {t('podcast.aiSummary')}
                  </button>
                  {ep.originalEpisodeUrl && (
                    <a
                      href={ep.originalEpisodeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-icon btn-secondary"
                      aria-label={t('podcast.openEpOriginal', { title: ep.title })}
                    >
                      <ArrowSquareOut size={16} />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>

          {liveEpisodesLoading && allPodEpisodes.length < 5 && (
            <Skeleton label={t('podcast.loadingEpisodes')} rows={5 - allPodEpisodes.length} />
          )}

          {!liveEpisodesLoading && sortedFilteredEpisodes.length === 0 && (
            <p className="text-muted" style={{ fontSize: 'var(--text-base)', padding: '16px 0' }}>
              {epQuery ? t('podcast.noMatchEps') : t('podcast.noEpisodes')}
            </p>
          )}

          {remainingEps > 0 && (
            <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setEpLimit((n) => n + 25)}>
                {liveEpisodesLoading ? t('podcast.showMore') : t('podcast.showMoreEps', { n: Math.min(25, remainingEps), remaining: remainingEps })}
              </button>
              {!liveEpisodesLoading && (
                <button type="button" className="btn btn-ghost" onClick={() => setEpLimit(sortedFilteredEpisodes.length)}>
                  {t('podcast.showAllEps', { count: sortedFilteredEpisodes.length })}
                </button>
              )}
            </div>
          )}

          <div style={{ borderTop: '1px solid var(--color-divider)', marginTop: 28, paddingTop: 24 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 16 }}>
              <h3 style={{ margin: 0 }}>{t('podcast.reviewsTitle')}</h3>
              <span className="tag tag-accent" style={{ gap: 4 }}>
                {avgRating} <Star weight="fill" size={16} aria-hidden="true" /> {t('podcast.avgBadge')}
              </span>
            </div>

            <div style={{ marginBottom: 20 }}>
              <div className="card-kicker" style={{ marginBottom: 8 }}>
                {t('podcast.rateShow')}
              </div>
              <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-label={tr('Rate {n} stars', { n })}
                    className="pa-btn-reset"
                    style={{ fontSize: 'var(--text-lg)', color: n <= reviewStars ? 'var(--color-accent)' : 'var(--color-neutral-400)' }}
                    onClick={() => setReviewStars(n)}
                  >
                    ★
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 0, border: '2px solid var(--color-text)' }}>
                <input
                  className="input"
                  aria-label={tr('Write a review')}
                  style={{ border: 0 }}
                  placeholder={t('podcast.reviewPlaceholder')}
                  value={reviewDraft}
                  onChange={(e) => setReviewDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') addReview(pod.id);
                  }}
                />
                <button type="button" className="btn btn-primary" onClick={() => addReview(pod.id)}>
                  {lang === 'ar' ? 'نشر' : 'Post'}
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {podReviews.map((r, i) => (
                <div key={i} style={{ padding: '14px 0', borderBottom: '1px solid var(--color-divider)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                      <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)' }}>{r.who}</span>
                      <span style={{ color: 'var(--color-accent)', fontSize: 'var(--text-sm)' }}>
                        {'★'.repeat(Math.max(1, Math.min(5, r.stars)))}
                        {'☆'.repeat(Math.max(0, 5 - r.stars))}
                      </span>
                    </div>
                    <p className="card-body" style={{ margin: 0 }} dir="auto">
                      {r.text}
                    </p>
                  </div>
                  {hasCustomReviews && !r.isDefault && (
                    <button
                      type="button"
                      className="btn btn-icon btn-secondary"
                      aria-label={tr('Delete review by {name}', { name: r.who })}
                      onClick={() => deleteReview(pod.id, i)}
                    >
                      <Trash size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside>
          <div className="card" style={{ marginBottom: 20 }}>
            <h4 style={{ margin: 0 }}>{t('podcast.platformsTitle')}</h4>
            {platforms.map((p) => (
              <a
                key={p.label}
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '7px 0',
                  borderBottom: '1px solid var(--color-divider)',
                  fontSize: 'var(--text-base)',
                  color: 'inherit',
                  textDecoration: 'none',
                }}
              >
                <span>{p.label}</span>
                <ArrowSquareOut size={16} className="text-muted" aria-hidden="true" />
              </a>
            ))}
          </div>

          <div className="card" style={{ marginBottom: 20 }}>
            <h4 style={{ margin: 0 }}>{t('podcast.compareTitle')}</h4>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ justifyContent: 'flex-start' }}
              onClick={() => {
                setCmpPodA(pod.id);
                openFeature('comparepods');
              }}
            >
              {t('podcast.compareBtn')}
            </button>
          </div>

          <h4 style={{ marginBottom: 10 }}>{t('podcast.similarTitle')}</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {podSimilar.map((item) => (
              <button
                key={item.id}
                type="button"
                className="pa-btn-reset"
                style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--color-divider)', textAlign: 'start' }}
                onClick={() => openPod(item.id)}
              >
                <div style={{ width: 48, height: 48, flex: 'none', display: 'grid', placeItems: 'center', background: item.coverBg }}>
                  <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-sm)', color: item.coverFg }}>{item.mono}</span>
                </div>
                <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 'var(--text-base)' }} dir="auto">{item.name}</div>
              </button>
            ))}
          </div>
        </aside>
      </section>
    </div>
  );
}
