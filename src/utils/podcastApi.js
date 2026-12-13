import { classifyEpisodeAccess } from './rssHelpers';

export function buildOriginalLinks(pod) {
  const name = pod?.name || '';
  const enc = encodeURIComponent(name);
  return {
    websiteUrl: pod?.websiteUrl || null,
    rssUrl: pod?.rssUrl || pod?.feedUrl || null,
    appleUrl: pod?.appleUrl || (pod?.itunesId ? `https://podcasts.apple.com/podcast/id${pod.itunesId}` : `https://podcasts.apple.com/search?term=${enc}`),
    spotifyUrl: `https://open.spotify.com/search/${enc}`,
    youtubeUrl: `https://www.youtube.com/results?search_query=${enc}+podcast`,
    pocketCastsUrl: `https://pca.st/search?q=${enc}`,
    overcastUrl: pod?.itunesId ? `https://overcast.fm/itunes${pod.itunesId}` : `https://overcast.fm/search?q=${enc}`,
    podcastIndexUrl: `https://podcastindex.org/search?q=${enc}`,
  };
}

function normTitleKey(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF\u3040-\u30FF\u4E00-\u9FAF]+/g, '')
    .trim();
}

export function deduplicateShows(lists) {
  const results = [];
  const byRss = new Map();
  const byTitle = new Map();

  for (const item of lists.flat()) {
    const rssKey = item.rssUrl ? item.rssUrl.replace(/^https?:\/\//, '').replace(/\/$/, '').toLowerCase() : '';
    const titleKey = normTitleKey(item.name);
    if (!rssKey && !titleKey) continue;

    const prev = (rssKey && byRss.get(rssKey)) || (titleKey && byTitle.get(titleKey));
    if (!prev) {
      const entry = { ...item, sources: [...new Set(item.sources || [])] };
      results.push(entry);
      if (rssKey) byRss.set(rssKey, entry);
      if (titleKey) byTitle.set(titleKey, entry);
    } else {
      prev.itunesId = prev.itunesId || item.itunesId;
      prev.artworkUrl = prev.artworkUrl || item.artworkUrl;
      prev.appleUrl = prev.appleUrl || item.appleUrl;
      prev.rssUrl = prev.rssUrl || item.rssUrl;
      prev.websiteUrl = prev.websiteUrl || item.websiteUrl;
      if ((item.desc?.length || 0) > (prev.desc?.length || 0)) prev.desc = item.desc;
      prev.sources = [...new Set([...(prev.sources || []), ...(item.sources || [])])];
      if (rssKey && !byRss.has(rssKey)) byRss.set(rssKey, prev);
      if (titleKey && !byTitle.has(titleKey)) byTitle.set(titleKey, prev);
    }
  }
  return results;
}

function stripHtml(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function searchLivePodcasts(term, { country = 'US', limit = 10, signal } = {}) {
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
    sources: ['Apple Podcasts'],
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

async function searchFyydDirect(term, { limit = 6, signal } = {}) {
  try {
    const res = await fetch(`https://api.fyyd.de/0.2/search/podcast?title=${encodeURIComponent(term)}&count=${limit}`, { signal });
    if (!res.ok) return [];
    const data = await res.json();
    return (data?.data || []).map((f) => ({
      id: `fyyd_${f.id}`,
      itunesId: null,
      isLive: true,
      sources: ['Fyyd'],
      name: f.title || 'Untitled Podcast',
      host: f.author || 'Creator',
      category: 'Podcast',
      geo: 'Global',
      countryLabel: f.language ? f.language.toUpperCase() : 'Global',
      language: f.language || 'Global',
      difficulty: 'All levels',
      dur: 35,
      freq: 'Series',
      episodes: f.episode_count || 1,
      rating: 4.6,
      gem: null,
      growth: 'Live',
      topics: ['Podcast'],
      desc: stripHtml(f.description || '').slice(0, 200) || 'Independent podcast via Fyyd directory.',
      artworkUrl: f.imgURL || f.thumbImageURL || '',
      appleUrl: '',
      rssUrl: f.xmlURL || '',
      websiteUrl: f.htmlURL || '',
    }));
  } catch {
    return [];
  }
}

export async function searchAllSources(term, { country = 'US', limit = 8, signal } = {}) {
  const cleanTerm = String(term || '').trim();
  if (!cleanTerm) return [];

  // Prefer aggregated serverless endpoint (includes Podcast Index when keys are configured)
  try {
    const apiRes = await fetch(
      `/api/sources?q=${encodeURIComponent(cleanTerm)}&country=${encodeURIComponent(country)}&limit=${limit}`,
      { signal }
    );
    if (apiRes.ok && apiRes.headers.get('content-type')?.includes('application/json')) {
      const data = await apiRes.json();
      if (Array.isArray(data?.podcasts)) return data.podcasts;
    }
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
  }

  // Client-side multi-source fallback (Apple Podcasts + Fyyd Open Directory)
  const [apple, fyyd] = await Promise.all([
    searchLivePodcasts(cleanTerm, { country, limit, signal }).catch((err) => {
      if (err?.name === 'AbortError') throw err;
      return [];
    }),
    searchFyydDirect(cleanTerm, { limit: 6, signal }),
  ]);

  return deduplicateShows([apple, fyyd]);
}

export async function fetchCountryTopCharts(countryIso = 'US', fallbackTerm = 'podcast', { limit = 6, signal } = {}) {
  try {
    const apiRes = await fetch(
      `/api/charts?country=${encodeURIComponent(String(countryIso).toLowerCase())}&limit=${limit}`,
      { signal }
    );
    if (apiRes.ok && apiRes.headers.get('content-type')?.includes('application/json')) {
      const data = await apiRes.json();
      if (Array.isArray(data?.podcasts) && data.podcasts.length) return data.podcasts;
    }
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
  }

  // Fallback to country-scoped iTunes search when running without serverless routes
  return searchLivePodcasts(fallbackTerm, { country: countryIso, limit, signal });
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
      transcript: [{ who: pod?.host || 'Show Notes', text: cleanDesc }],
      originalEpisodeUrl: ep.trackViewUrl || pod?.appleUrl || '',
      previewAudioUrl: ep.episodeUrl || '',
      accessType: classifyEpisodeAccess({
        previewAudioUrl: ep.episodeUrl || '',
        isLive: true,
        title: ep.trackName || '',
        summary: cleanDesc,
      }),
    };
  });
}

export async function inspectRssFeed(rssUrl) {
  try {
    const res = await fetch(`/api/rss?url=${encodeURIComponent(rssUrl)}`);
    if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) return null;
    return await res.json();
  } catch {
    return null;
  }
}
