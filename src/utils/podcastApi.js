export function buildOriginalLinks(pod) {
  const name = pod?.name || '';
  const enc = encodeURIComponent(name);
  return {
    appleUrl: pod?.appleUrl || `https://podcasts.apple.com/search?term=${enc}`,
    rssUrl: pod?.rssUrl || pod?.feedUrl || null,
    websiteUrl: pod?.websiteUrl || null,
    spotifyUrl: `https://open.spotify.com/search/${enc}`,
    youtubeUrl: `https://www.youtube.com/results?search_query=${enc}+podcast`,
  };
}

function stripHtml(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function searchLivePodcasts(term, { country = 'US', limit = 12, signal } = {}) {
  const cleanTerm = String(term || '').trim() || 'podcast';
  const url = `https://itunes.apple.com/search?media=podcast&entity=podcast&country=${encodeURIComponent(country)}&limit=${limit}&term=${encodeURIComponent(cleanTerm)}`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`iTunes Search HTTP ${res.status}`);
  const data = await res.json();
  const list = Array.isArray(data?.results) ? data.results : [];

  return list.map((item) => ({
    id: `itunes_${item.collectionId}`,
    itunesId: item.collectionId,
    isLive: true,
    name: item.collectionName || item.trackName || 'Untitled Podcast',
    host: item.artistName || 'Independent Creator',
    category: item.primaryGenreName || 'Podcast',
    geo: item.country || country,
    countryLabel: item.country || country,
    language: 'Global',
    difficulty: 'All levels',
    dur: 35,
    freq: 'Series',
    episodes: item.trackCount || 1,
    rating: 4.7,
    gem: null,
    growth: 'Live',
    topics: Array.isArray(item.genres) ? item.genres.slice(0, 4) : [item.primaryGenreName || 'Podcast'],
    desc: `${item.primaryGenreName || 'Podcast'} by ${item.artistName || 'Creator'} (${item.trackCount || 0} episodes).`,
    artworkUrl: item.artworkUrl600 || item.artworkUrl100 || '',
    appleUrl: item.collectionViewUrl || '',
    rssUrl: item.feedUrl || '',
  }));
}

export async function lookupLiveEpisodes(itunesId, pod) {
  const url = `https://itunes.apple.com/lookup?id=${encodeURIComponent(itunesId)}&entity=podcastEpisode&limit=12`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`iTunes Lookup HTTP ${res.status}`);
  const data = await res.json();
  const results = Array.isArray(data?.results) ? data.results : [];
  const episodesOnly = results.filter((r) => r.wrapperType === 'podcastEpisode' || r.kind === 'podcast-episode');

  return episodesOnly.map((ep) => {
    const cleanDesc = stripHtml(ep.description || ep.shortDescription || '') || `Episode of ${pod?.name || 'this podcast'}.`;
    const sentences = cleanDesc
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 15);
    const durSec = ep.trackTimeMillis ? Math.max(60, Math.round(ep.trackTimeMillis / 1000)) : 1800;
    const dateStr = ep.releaseDate
      ? new Date(ep.releaseDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      : 'Recent';

    return {
      id: `live_ep_${ep.trackId}`,
      podId: pod?.id || `itunes_${itunesId}`,
      isLive: true,
      title: ep.trackName || 'Untitled Episode',
      date: dateStr,
      dur: durSec,
      listens: 'Live',
      difficulty: pod?.difficulty || 'All levels',
      summary: cleanDesc.slice(0, 420),
      takeaways: sentences.slice(0, 3).length ? sentences.slice(0, 3) : [cleanDesc.slice(0, 180)],
      topics: pod?.topics || ['Podcast'],
      chapters: [{ t: '00:00', label: 'Start', s: 0 }],
      guests: [{ name: pod?.host || 'Host', role: 'Podcast Host', mono: 'H' }],
      transcript: [
        { who: pod?.host || 'Show Notes', text: cleanDesc },
      ],
      originalEpisodeUrl: ep.trackViewUrl || pod?.appleUrl || '',
      previewAudioUrl: ep.episodeUrl || '',
    };
  });
}

export async function inspectRssFeed(rssUrl) {
  try {
    const res = await fetch(`/api/rss?url=${encodeURIComponent(rssUrl)}`);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
