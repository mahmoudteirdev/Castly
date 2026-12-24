import { classifyEpisodeAccess, detectMediaType, extractYouTubeId } from './rssHelpers';
import { detectAndNormalizeLanguage } from './languageUtils';

/** Adds a time limit to a request while keeping the caller's own cancel signal. */
export function withTimeout(ms, signal) {
  if (typeof AbortSignal === 'undefined' || !AbortSignal.timeout) return signal;
  if (!signal) return AbortSignal.timeout(ms);
  return AbortSignal.any ? AbortSignal.any([signal, AbortSignal.timeout(ms)]) : signal;
}

const listCache = new Map();
const LIST_TTL = 5 * 60 * 1000;

/** Reuses a non-empty list for five minutes, so going back to a page doesn't fetch it again. */
async function cachedList(key, load) {
  const hit = listCache.get(key);
  if (hit && Date.now() - hit.at < LIST_TTL) return hit.list;
  const list = await load();
  if (list.length) listCache.set(key, { at: Date.now(), list });
  return list;
}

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
      if ((!prev.language || prev.language === 'Global') && item.language && item.language !== 'Global') {
        prev.language = item.language;
      }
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
  const countryParam = country ? `&country=${encodeURIComponent(country)}` : '';
  const url = `https://itunes.apple.com/search?media=podcast&entity=podcast${countryParam}&limit=${limit}&term=${encodeURIComponent(cleanTerm)}`;
  const res = await fetch(url, { signal: withTimeout(10000, signal) });
  if (!res.ok) throw new Error(`iTunes Search HTTP ${res.status}`);
  const data = await res.json();
  const list = Array.isArray(data?.results) ? data.results : [];

  return list.map((item) => {
    const title = item.collectionName || item.trackName || 'Untitled Podcast';
    const host = item.artistName || 'Independent Creator';
    const genre = item.primaryGenreName || 'Podcast';
    return {
      id: `itunes_${item.collectionId}`,
      itunesId: item.collectionId,
      isLive: true,
      sources: ['Apple Podcasts'],
      name: title,
      host,
      category: genre,
      geo: item.country || country,
      countryLabel: item.country || country,
      language: detectAndNormalizeLanguage({ rawLang: '', title, desc: genre, host, countryIso: item.country || country }),
      difficulty: 'All levels',
      dur: 35,
      freq: 'Series',
      episodes: item.trackCount || 1,
      rating: 4.7,
      gem: null,
      growth: 'Live',
      topics: Array.isArray(item.genres) ? item.genres.slice(0, 4) : [genre],
      desc: '',
      artworkUrl: item.artworkUrl600 || item.artworkUrl100 || '',
      appleUrl: item.collectionViewUrl || '',
      rssUrl: item.feedUrl || '',
    };
  });
}

async function searchFyydDirect(term, { limit = 6, signal } = {}) {
  try {
    const res = await fetch(`https://api.fyyd.de/0.2/search/podcast?title=${encodeURIComponent(term)}&count=${limit}`, { signal: withTimeout(10000, signal) });
    if (!res.ok) return [];
    const data = await res.json();
    return (data?.data || []).map((f) => {
      const title = f.title || 'Untitled Podcast';
      const host = f.author || 'Creator';
      const desc = stripHtml(f.description || '').slice(0, 200) || 'Independent podcast via Fyyd directory.';
      const detectedLang = detectAndNormalizeLanguage({ rawLang: f.language, title, desc, host });
      return {
        id: `fyyd_${f.id}`,
        itunesId: null,
        isLive: true,
        sources: ['Fyyd'],
        name: title,
        host,
        category: 'Podcast',
        geo: 'Global',
        countryLabel: detectedLang !== 'Global' ? detectedLang : f.language ? f.language.toUpperCase() : 'Global',
        language: detectedLang,
        difficulty: 'All levels',
        dur: 35,
        freq: 'Series',
        episodes: f.episode_count || 1,
        rating: 4.6,
        gem: null,
        growth: 'Live',
        topics: ['Podcast'],
        desc,
        artworkUrl: f.imgURL || f.thumbImageURL || '',
        appleUrl: '',
        rssUrl: f.xmlURL || '',
        websiteUrl: f.htmlURL || '',
      };
    });
  } catch {
    return [];
  }
}

export function searchAllSources(term, options = {}) {
  const { country = '', lang = 'en', limit = 8 } = options;
  return cachedList(`search|${String(term || '').trim()}|${country}|${lang}|${limit}`, () => loadAllSources(term, options));
}

async function loadAllSources(term, { country = '', lang = 'en', limit = 8, signal } = {}) {
  const cleanTerm = String(term || '').trim();
  if (!cleanTerm) return [];
  const effectiveCountry = country || (lang === 'ar' || /[\u0600-\u06FF]/.test(cleanTerm) ? 'SA' : 'US');

  // Prefer aggregated serverless endpoint (includes Podcast Index when keys are configured)
  try {
    const apiRes = await fetch(
      `/api/sources?q=${encodeURIComponent(cleanTerm)}&country=${encodeURIComponent(effectiveCountry)}&lang=${encodeURIComponent(lang)}&limit=${limit}`,
      { signal: withTimeout(12000, signal) }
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
    searchLivePodcasts(cleanTerm, { country: effectiveCountry, limit, signal }).catch((err) => {
      if (err?.name === 'AbortError') throw err;
      return [];
    }),
    searchFyydDirect(cleanTerm, { limit: 6, signal }),
  ]);

  const merged = deduplicateShows([apple, fyyd]);
  if (lang === 'ar') {
    merged.sort((a, b) => (b.language === 'Arabic' ? 1 : 0) - (a.language === 'Arabic' ? 1 : 0));
  }
  return merged;
}

export function fetchCountryTopCharts(countryIso = 'US', fallbackTerm = 'podcast', options = {}) {
  const { limit = 6, lang = '', hasAppleChart = true } = options;
  return cachedList(`charts|${countryIso}|${fallbackTerm}|${lang}|${limit}|${hasAppleChart}`, () => loadTopCharts(countryIso, fallbackTerm, options));
}

async function loadTopCharts(countryIso, fallbackTerm, { limit = 6, lang = '', hasAppleChart = true, signal } = {}) {
  try {
    const isoParam = countryIso ? `country=${encodeURIComponent(String(countryIso).toLowerCase())}&` : '';
    const langQuery = lang ? `lang=${encodeURIComponent(lang)}&` : '';
    const termQuery = fallbackTerm ? `term=${encodeURIComponent(fallbackTerm)}&` : '';
    const apiRes = await fetch(
      `/api/charts?${isoParam}${langQuery}${termQuery}limit=${limit}`,
      { signal: withTimeout(12000, signal) }
    );
    if (apiRes.ok && apiRes.headers.get('content-type')?.includes('application/json')) {
      const data = await apiRes.json();
      if (Array.isArray(data?.podcasts) && data.podcasts.length) return data.podcasts;
    }
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
  }

  // Strictly scoped fallback without falling back to 'US' for non-US countries
  if (!countryIso && lang === 'ar') {
    return searchLivePodcasts('بودكاست', { country: 'SA', limit, signal });
  }
  return searchLivePodcasts(fallbackTerm, { country: hasAppleChart ? countryIso || 'US' : '', limit, signal });
}

export async function lookupLiveEpisodes(itunesId, pod, { limit = 200 } = {}) {
  const url = `https://itunes.apple.com/lookup?id=${encodeURIComponent(itunesId)}&entity=podcastEpisode&limit=${limit}`;
  const res = await fetch(url, { signal: withTimeout(10000) });
  if (!res.ok) throw new Error(`iTunes Lookup HTTP ${res.status}`);
  const data = await res.json();
  const results = Array.isArray(data?.results) ? data.results : [];
  const episodesOnly = results.filter((r) => r.wrapperType === 'podcastEpisode' || r.kind === 'podcast-episode');

  return episodesOnly.map((ep) => {
    const cleanDesc = stripHtml(ep.description || ep.shortDescription || '') || '';
    const sentences = cleanDesc
      .split(/(?<=[.!?؟])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 15);
    const durSec = ep.trackTimeMillis ? Math.max(60, Math.round(ep.trackTimeMillis / 1000)) : 1800;
    const releaseMs = ep.releaseDate ? Date.parse(ep.releaseDate) || 0 : 0;
    const dateStr = ep.releaseDate
      ? new Date(ep.releaseDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      : 'Recent';

    return {
      id: `live_ep_${ep.trackId}`,
      podId: pod?.id || `itunes_${itunesId}`,
      isLive: true,
      title: ep.trackName || 'Untitled Episode',
      releaseDate: ep.releaseDate || '',
      releaseMs,
      date: dateStr,
      dur: durSec,
      listens: 'Live',
      difficulty: pod?.difficulty || 'All levels',
      summary: cleanDesc.slice(0, 420),
      takeaways: sentences.slice(0, 3).length ? sentences.slice(0, 3) : cleanDesc ? [cleanDesc.slice(0, 180)] : [],
      topics: pod?.topics || ['Podcast'],
      chapters: [{ t: '00:00', label: 'Start', s: 0 }],
      guests: [{ name: pod?.host || 'Host', role: 'Podcast Host', mono: 'H' }],
      transcript: cleanDesc ? [{ who: pod?.host || 'Show Notes', text: cleanDesc }] : [],
      originalEpisodeUrl: ep.trackViewUrl || pod?.appleUrl || '',
      previewAudioUrl: ep.episodeUrl || '',
      mediaType: detectMediaType({
        url: ep.episodeUrl || '',
        contentType: ep.episodeContentType || '',
      }),
      videoUrl:
        detectMediaType({
          url: ep.episodeUrl || '',
          contentType: ep.episodeContentType || '',
        }) === 'video'
          ? ep.episodeUrl || ''
          : '',
      youtubeId: extractYouTubeId(`${ep.trackViewUrl || ''} ${cleanDesc}`),
      accessType: classifyEpisodeAccess({
        previewAudioUrl: ep.episodeUrl || '',
        isLive: true,
        title: ep.trackName || '',
        summary: cleanDesc,
      }),
    };
  });
}

export async function inspectRssFeed(rssUrl, limit) {
  try {
    const res = await fetch(`/api/rss?url=${encodeURIComponent(rssUrl)}${limit ? `&limit=${limit}` : ''}`, { signal: withTimeout(25000) });
    if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) return null;
    return await res.json();
  } catch {
    return null;
  }
}

/** Loads a show's whole catalogue. `onFirst` gets the newest episodes early, while the rest is still downloading. */
export async function fetchAllPodcastEpisodes(pod, onFirst) {
  if (!pod) return [];
  const loadRss = async () => {
    // Only very long feeds are worth a second request. Video episodes are placed on top at the end, which would push an early list down
    if (!onFirst || !(pod.episodes > 500) || pod.videoFeedUrl) return inspectRssFeed(pod.rssUrl);
    const first = await inspectRssFeed(pod.rssUrl, 50);
    if (!first?.episodes || first.episodes.length < 50) return first;
    onFirst(first.episodes.map((ep, idx) => mapRssEp(ep, idx, 'rss_ep')));
    // One after the other: together they share the host's speed and the first list comes late
    return (await inspectRssFeed(pod.rssUrl)) || first;
  };
  const tasks = [];
  if (pod.rssUrl) {
    tasks.push(loadRss().catch(() => null));
  } else {
    tasks.push(Promise.resolve(null));
  }
  if (pod.itunesId) {
    tasks.push(lookupLiveEpisodes(pod.itunesId, pod, { limit: 200 }).catch(() => []));
  } else {
    tasks.push(Promise.resolve([]));
  }
  if (pod.videoFeedUrl) {
    tasks.push(inspectRssFeed(pod.videoFeedUrl).catch(() => null));
  } else {
    tasks.push(Promise.resolve(null));
  }

  const mapRssEp = (ep, idx, prefix = 'rss_ep') => ({
    id: `${prefix}_${pod.id}_${idx}`,
    podId: pod.id,
    isLive: true,
    title: ep.title,
    releaseDate: ep.releaseDate || '',
    releaseMs: ep.releaseMs || 0,
    date: ep.date,
    dur: ep.durationSec || 1800,
    listens: 'Live',
    difficulty: pod.difficulty || 'All levels',
    summary: ep.summary || '',
    takeaways: ep.summary ? [ep.summary] : [],
    topics: pod.topics || ['Podcast'],
    chapters: [{ t: '00:00', label: 'Start', s: 0 }],
    guests: [{ name: pod.host || 'Host', role: 'Host', mono: 'H' }],
    transcript: ep.summary ? [{ who: pod.host || 'Show Notes', text: ep.summary }] : [],
    originalEpisodeUrl: ep.originalEpisodeUrl || pod.appleUrl || '',
    previewAudioUrl: ep.previewAudioUrl || '',
    enclosureType: ep.enclosureType || '',
    mediaType: ep.mediaType || detectMediaType({ enclosureType: ep.enclosureType, url: ep.previewAudioUrl }),
    videoUrl: ep.videoUrl || (ep.mediaType === 'video' ? ep.previewAudioUrl || '' : ''),
    youtubeId: ep.youtubeId || extractYouTubeId(`${ep.originalEpisodeUrl || ''} ${ep.summary || ''}`),
    accessType: ep.accessType || classifyEpisodeAccess({ previewAudioUrl: ep.previewAudioUrl, isLive: true, title: ep.title, summary: ep.summary }),
  });

  const [rssData, itunesEps, videoFeedData] = await Promise.all(tasks);

  const rssEps = Array.isArray(rssData?.episodes) ? rssData.episodes.map((ep, idx) => mapRssEp(ep, idx, 'rss_ep')) : [];
  const videoEps = Array.isArray(videoFeedData?.episodes)
    ? videoFeedData.episodes.filter((ep) => ep.videoUrl || ep.youtubeId).map((ep, idx) => mapRssEp(ep, idx, 'vid_ep'))
    : [];

  // Prefer whichever source returned the complete catalog; prepend verified video episodes when audio feed lacks video
  const baseEps = rssEps.length >= itunesEps.length && rssEps.length > 0 ? rssEps : itunesEps;
  const baseHasVideo = baseEps.some((ep) => ep.videoUrl || ep.youtubeId);
  if (videoEps.length > 0 && !baseHasVideo) {
    return [...videoEps, ...baseEps];
  }
  return baseEps;
}
