import React from 'react';
import { ExternalLink, Share2, Star, Trash2 } from 'lucide-react';
import { useCastly } from '../context/CastlyContext';
import { buildOriginalLinks } from '../utils/podcastApi';

export default function PodcastPage() {
  const {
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

  const rawPod = podById[podId] || pods[0];
  const pod = decoPod(rawPod);
  const isFollowing = !!following[pod.id];
  const isSaved = !!saved[`pod:${pod.id}`];

  const epIds = podEpisodesMap[pod.id] || [];
  const podEpisodes = epIds
    .map((id, i) => {
      const e = episodes[id];
      if (!e) return null;
      return {
        id,
        num: String(epIds.length - i).padStart(2, '0'),
        title: e.title,
        date: e.date,
        durLabel: `${Math.round(e.dur / 60)} min`,
        summary: e.summary,
        originalEpisodeUrl: e.originalEpisodeUrl,
      };
    })
    .filter(Boolean);

  const podSimilar = pods
    .filter((p) => p.id !== pod.id && p.topics.some((t) => pod.topics.includes(t)))
    .slice(0, 3)
    .map(decoPod);

  const podMeta = [
    { k: 'Category', v: pod.category },
    { k: 'Language', v: pod.language },
    { k: 'Country', v: pod.countryLabel },
    { k: 'Avg length', v: `${pod.dur} min` },
    { k: 'Frequency', v: pod.freq },
    { k: 'Episodes', v: pod.episodes },
  ];

  const links = buildOriginalLinks(pod);
  const primaryOriginalUrl = links.websiteUrl || links.appleUrl;
  const platforms = [
    ...(links.websiteUrl ? [{ label: 'Official Website', url: links.websiteUrl }] : []),
    { label: 'Apple Podcasts', url: links.appleUrl },
    { label: 'Spotify', url: links.spotifyUrl },
    { label: 'YouTube', url: links.youtubeUrl },
    { label: 'Pocket Casts', url: links.pocketCastsUrl },
    { label: 'Overcast', url: links.overcastUrl },
    { label: 'Podcast Index', url: links.podcastIndexUrl },
    ...(links.rssUrl ? [{ label: 'Official RSS Feed', url: links.rssUrl }] : []),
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
          {pod.artworkUrl ? (
            <div className="grayscale" style={{ width: 140, height: 140, flex: 'none', overflow: 'hidden', border: '2px solid var(--color-neutral-500)' }}>
              <img src={pod.artworkUrl} alt={`${pod.name} cover`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          ) : (
            <div style={{ width: 140, height: 140, flex: 'none', display: 'grid', placeItems: 'center', background: pod.coverBg }}>
              <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 52, color: pod.coverFg }}>{pod.mono}</span>
            </div>
          )}

          <div style={{ flex: 1, minWidth: 260 }}>
            <div style={{ color: 'var(--color-accent-400)', fontSize: 12, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>
              {pod.category} · {pod.countryLabel} {pod.isLive ? '· LIVE DIRECTORY' : ''}
            </div>
            <h1 style={{ color: 'var(--color-bg)', fontSize: 46, margin: '0 0 8px' }}>{pod.name}</h1>
            <p style={{ opacity: 0.78, maxWidth: 560, margin: '0 0 16px' }}>{pod.desc}</p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <a
                href={primaryOriginalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                <span>Listen to Original Podcast</span>
                <ExternalLink size={14} aria-hidden="true" />
              </a>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ borderColor: 'var(--color-neutral-500)', color: 'var(--color-bg)' }}
                onClick={() => toggleFollow(pod.id)}
              >
                {isFollowing ? '✓ Following' : '+ Follow'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ borderColor: 'var(--color-neutral-500)', color: 'var(--color-bg)' }}
                onClick={() => toggleSave(`pod:${pod.id}`)}
              >
                {isSaved ? '✓ Saved' : 'Save'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ borderColor: 'var(--color-neutral-500)', color: 'var(--color-bg)' }}
                onClick={() => shareItem({ title: pod.name, text: pod.desc, hash: `#/podcast/${pod.id}` })}
              >
                <Share2 size={14} aria-hidden="true" />
                <span>Share</span>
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
              <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 17 }}>{m.v}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="pa-container pa-split-aside" style={{ paddingTop: 32, paddingBottom: 48 }}>
        <div>
          <h4 style={{ marginBottom: 14 }}>Episodes</h4>
          {liveEpisodesLoading && podEpisodes.length === 0 && (
            <p className="text-muted" style={{ fontSize: 14 }}>
              Loading latest episodes from original feed…
            </p>
          )}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {podEpisodes.map((ep) => (
              <div
                key={ep.id}
                style={{
                  display: 'flex',
                  gap: 16,
                  padding: '16px 0',
                  borderBottom: '1px solid var(--color-divider)',
                  alignItems: 'center',
                }}
              >
                <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 15, color: 'var(--color-neutral-500)', width: 28, flex: 'none' }}>
                  {ep.num}
                </div>
                <button
                  type="button"
                  className="pa-btn-reset"
                  style={{ flex: 1, minWidth: 0, textAlign: 'left' }}
                  onClick={() => openEp(ep.id)}
                >
                  <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 16 }}>{ep.title}</div>
                  <div className="text-muted" style={{ fontSize: 13 }}>
                    {ep.date} · {ep.durLabel}
                  </div>
                  <p className="card-body" style={{ margin: '6px 0 0' }}>
                    {ep.summary}
                  </p>
                </button>
                <div style={{ display: 'flex', gap: 6, flex: 'none', alignItems: 'center' }}>
                  <button type="button" className="tag tag-accent pa-btn-reset" style={{ padding: '4px 10px' }} onClick={() => openEp(ep.id)}>
                    AI summary
                  </button>
                  {ep.originalEpisodeUrl && (
                    <a
                      href={ep.originalEpisodeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-icon btn-secondary"
                      aria-label={`Open ${ep.title} on original platform`}
                    >
                      <ExternalLink size={13} />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div style={{ borderTop: '2px solid var(--color-divider)', marginTop: 28, paddingTop: 24 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 16 }}>
              <h4 style={{ margin: 0 }}>Reviews &amp; ratings</h4>
              <span className="tag tag-accent" style={{ gap: 4 }}>
                {avgRating} <Star size={11} fill="currentColor" aria-hidden="true" /> average
              </span>
            </div>

            <div style={{ border: '2px solid var(--color-divider)', padding: '16px 18px', marginBottom: 20 }}>
              <div className="card-kicker" style={{ marginBottom: 8 }}>
                Rate this show
              </div>
              <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-label={`Rate ${n} stars`}
                    className="pa-btn-reset"
                    style={{ fontSize: 22, color: n <= reviewStars ? 'var(--color-accent)' : 'var(--color-neutral-400)' }}
                    onClick={() => setReviewStars(n)}
                  >
                    ★
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 0, border: '2px solid var(--color-text)' }}>
                <input
                  className="input"
                  aria-label="Write a review"
                  style={{ border: 0 }}
                  placeholder="Share what you thought…"
                  value={reviewDraft}
                  onChange={(e) => setReviewDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') addReview(pod.id);
                  }}
                />
                <button type="button" className="btn btn-primary" onClick={() => addReview(pod.id)}>
                  Post
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {podReviews.map((r, i) => (
                <div key={i} style={{ padding: '14px 0', borderBottom: '1px solid var(--color-divider)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                      <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 14 }}>{r.who}</span>
                      <span style={{ color: 'var(--color-accent)', fontSize: 13 }}>
                        {'★'.repeat(Math.max(1, Math.min(5, r.stars)))}
                        {'☆'.repeat(Math.max(0, 5 - r.stars))}
                      </span>
                    </div>
                    <p className="card-body" style={{ margin: 0 }}>
                      {r.text}
                    </p>
                  </div>
                  {hasCustomReviews && !r.isDefault && (
                    <button
                      type="button"
                      className="btn btn-icon btn-secondary"
                      aria-label={`Delete review by ${r.who}`}
                      onClick={() => deleteReview(pod.id, i)}
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside>
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-kicker">Listen on original platform</div>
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
                  fontSize: 14,
                  color: 'inherit',
                  textDecoration: 'none',
                }}
              >
                <span>{p.label}</span>
                <ExternalLink size={13} className="text-muted" aria-hidden="true" />
              </a>
            ))}
          </div>

          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-kicker">Compare</div>
            <div className="card-title" style={{ fontSize: 16 }}>
              Podcast vs Podcast
            </div>
            <p className="card-body">See how this show stacks up against another — and which fits you better.</p>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ justifyContent: 'flex-start' }}
              onClick={() => {
                setCmpPodA(pod.id);
                openFeature('comparepods');
              }}
            >
              Compare shows →
            </button>
          </div>

          <div className="card-kicker" style={{ marginBottom: 10 }}>
            Similar podcasts
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {podSimilar.map((item) => (
              <button
                key={item.id}
                type="button"
                className="pa-btn-reset"
                style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--color-divider)', textAlign: 'left' }}
                onClick={() => openPod(item.id)}
              >
                <div style={{ width: 34, height: 34, flex: 'none', display: 'grid', placeItems: 'center', background: item.coverBg }}>
                  <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 12, color: item.coverFg }}>{item.mono}</span>
                </div>
                <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 13 }}>{item.name}</div>
              </button>
            ))}
          </div>
        </aside>
      </section>
    </div>
  );
}
