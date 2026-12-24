import crypto from 'node:crypto';
import { detectAndNormalizeLanguage } from '../src/utils/languageUtils.js';

const APPLE_CHART_STOREFRONTS = new Set([
  'us', 'gb', 'de', 'fr', 'es', 'it', 'ca', 'br', 'mx', 'ar',
  'jp', 'in', 'au', 'kr', 'ng', 'za', 'eg', 'sa', 'ae', 'nl',
  'se', 'id', 'tn', 'tr', 'cn', 'ru', 'jo', 'lb', 'kw', 'qa',
  'ma', 'dz', 'om', 'pt', 'pl', 'no', 'dk', 'fi', 'ch', 'at', 'be',
]);

async function fetchAppleTopChart(country, limit) {
  if (!APPLE_CHART_STOREFRONTS.has(country)) return [];
  const chartUrl = `https://rss.applemarketingtools.com/api/v2/${country}/podcasts/top/${limit}/podcasts.json`;
  const r = await fetch(chartUrl, { signal: AbortSignal.timeout(5000) });
  if (!r.ok) return [];
  const data = await r.json();
  const entries = Array.isArray(data?.feed?.results) ? data.feed.results : [];
  const ids = entries.map((e) => e.id).filter(Boolean).slice(0, limit);

  let detailsById = {};
  if (ids.length) {
    const lookupRes = await fetch(`https://itunes.apple.com/lookup?id=${ids.join(',')}`, { signal: AbortSignal.timeout(5000) });
    if (lookupRes.ok) {
      const lookupData = await lookupRes.json();
      (lookupData?.results || []).forEach((item) => {
        if (item.collectionId) detailsById[String(item.collectionId)] = item;
      });
    }
  }

  return entries.map((e) => {
    const detail = detailsById[String(e.id)] || {};
    const genres = Array.isArray(e.genres) ? e.genres.map((g) => g.name).filter(Boolean) : [];
    const title = detail.collectionName || e.name || 'Untitled Podcast';
    const host = detail.artistName || e.artistName || 'Creator';
    const genre = detail.primaryGenreName || genres[0] || 'Podcast';
    return {
      id: `itunes_${e.id}`,
      itunesId: Number(e.id),
      isLive: true,
      sources: ['Apple Charts'],
      name: title,
      host,
      category: genre,
      geo: country.toUpperCase(),
      countryLabel: detail.country || country.toUpperCase(),
      language: detectAndNormalizeLanguage({ rawLang: '', title, desc: genre, host, countryIso: country }),
      difficulty: 'All levels',
      dur: 35,
      freq: 'Series',
      episodes: detail.trackCount || 1,
      rating: 4.8,
      gem: null,
      growth: 'Top Chart',
      topics: (detail.genres || genres).slice(0, 4),
      desc: '',
      artworkUrl: detail.artworkUrl600 || e.artworkUrl100 || '',
      appleUrl: detail.collectionViewUrl || e.url || '',
      rssUrl: detail.feedUrl || '',
    };
  });
}

async function fetchPodcastIndexTrending(langCode, limit) {
  const apiKey = process.env.PODCASTINDEX_KEY;
  const apiSecret = process.env.PODCASTINDEX_SECRET;
  if (!apiKey || !apiSecret) return [];

  const authTime = Math.floor(Date.now() / 1000);
  const hash = crypto.createHash('sha1').update(`${apiKey}${apiSecret}${authTime}`).digest('hex');
  const langParam = langCode ? `&lang=${encodeURIComponent(langCode)}` : '';
  const url = `https://api.podcastindex.org/api/1.0/podcasts/trending?max=${limit}${langParam}`;
  const r = await fetch(url, {
    signal: AbortSignal.timeout(5000),
    headers: {
      'User-Agent': 'Castly/1.0 (+https://github.com/mahmoudteirdev/Castly)',
      'X-Auth-Date': String(authTime),
      'X-Auth-Key': apiKey,
      Authorization: hash,
    },
  });
  if (!r.ok) return [];
  const data = await r.json();
  return (data?.feeds || []).map((f) => {
    const title = f.title || 'Untitled Podcast';
    const host = f.author || f.ownerName || 'Creator';
    const desc = String(f.description || '').replace(/<[^>]+>/g, ' ').trim().slice(0, 220) || 'Trending on Podcast Index.';
    return {
      id: f.itunesId ? `itunes_${f.itunesId}` : `pi_${f.id}`,
      itunesId: f.itunesId || null,
      isLive: true,
      sources: ['Podcast Index'],
      name: title,
      host,
      category: Object.values(f.categories || {})[0] || 'Podcast',
      geo: langCode === 'ar' ? 'Arab World' : 'Global',
      countryLabel: langCode === 'ar' ? 'العالم العربي' : (f.language ? f.language.toUpperCase() : 'Global'),
      language: detectAndNormalizeLanguage({ rawLang: f.language || langCode, title, desc, host }),
      difficulty: 'All levels',
      dur: 35,
      freq: 'Series',
      episodes: f.episodeCount || 1,
      rating: 4.8,
      gem: null,
      growth: 'Trending',
      topics: Object.values(f.categories || {}).slice(0, 4),
      desc,
      artworkUrl: f.artwork || f.image || '',
      appleUrl: f.itunesId ? `https://podcasts.apple.com/podcast/id${f.itunesId}` : '',
      rssUrl: f.url || '',
      websiteUrl: f.link || '',
    };
  });
}

async function fetchItunesScoped(term, country, limit) {
  const countryParam = APPLE_CHART_STOREFRONTS.has(country) ? `&country=${encodeURIComponent(country)}` : '';
  const url = `https://itunes.apple.com/search?media=podcast&entity=podcast${countryParam}&limit=${limit}&term=${encodeURIComponent(term)}`;
  const r = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!r.ok) return [];
  const data = await r.json();
  return (data?.results || []).map((item) => {
    const title = item.collectionName || item.trackName || 'Untitled Podcast';
    const host = item.artistName || 'Creator';
    const genre = item.primaryGenreName || 'Podcast';
    return {
      id: `itunes_${item.collectionId}`,
      itunesId: item.collectionId,
      isLive: true,
      sources: ['Apple Podcasts'],
      name: title,
      host,
      category: genre,
      geo: item.country || country.toUpperCase(),
      countryLabel: item.country || country.toUpperCase(),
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

// Charts change slowly: serve them from the CDN for an hour, then refresh in the background.
// Empty lists usually mean a source was down, so those are never cached.
function sendPodcasts(res, body) {
  if (body.podcasts.length) res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  return res.status(200).json(body);
}

export default async function handler(req, res) {
  const rawCountry = String(req.query?.country || '').trim().toLowerCase();
  const langParam = String(req.query?.lang || '').trim().toLowerCase();
  const fallbackTerm = String(req.query?.term || '').trim();
  const limit = Math.min(20, Math.max(3, parseInt(req.query?.limit || '9', 10) || 9));

  try {
    // Arabic Trending Mode (no specific non-Arab country override)
    if (langParam === 'ar' && !rawCountry) {
      const [piTrending, saCharts, egCharts] = await Promise.all([
        fetchPodcastIndexTrending('ar', limit).catch(() => []),
        fetchAppleTopChart('sa', limit).catch(() => []),
        fetchAppleTopChart('eg', limit).catch(() => []),
      ]);
      const combined = [...piTrending, ...saCharts, ...egCharts];
      const arabicOnly = combined.filter((p) => p.language === 'Arabic');
      if (arabicOnly.length) {
        return sendPodcasts(res, { country: 'SA', lang: 'ar', podcasts: arabicOnly.slice(0, limit) });
      }
      const itunesAr = await fetchItunesScoped('بودكاست عربي', 'sa', limit).catch(() => []);
      return sendPodcasts(res, { country: 'SA', lang: 'ar', podcasts: itunesAr.slice(0, limit) });
    }

    const country = rawCountry || 'us';
    // Country-specific directory: never fall back to 'us' when user selects a different country!
    let podcasts = await fetchAppleTopChart(country, limit);
    if (!podcasts.length && fallbackTerm) {
      podcasts = await fetchItunesScoped(fallbackTerm, country, limit);
    }
    if (!podcasts.length && langParam) {
      podcasts = await fetchPodcastIndexTrending(langParam, limit);
    }

    return sendPodcasts(res, { country: country.toUpperCase(), podcasts: podcasts.slice(0, limit) });
  } catch (err) {
    return res.status(502).json({ error: err.message });
  }
}
