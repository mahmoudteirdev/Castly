import crypto from 'node:crypto';
import { detectAndNormalizeLanguage } from '../src/utils/languageUtils.js';

function normTitle(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF\u3040-\u30FF\u4E00-\u9FAF]+/g, '')
    .trim();
}

function mergeShows(lists) {
  const results = [];
  const byRss = new Map();
  const byTitle = new Map();

  for (const item of lists.flat()) {
    const rssKey = item.rssUrl ? item.rssUrl.replace(/^https?:\/\//, '').replace(/\/$/, '').toLowerCase() : '';
    const titleKey = normTitle(item.name);
    if (!rssKey && !titleKey) continue;

    const existing = (rssKey && byRss.get(rssKey)) || (titleKey && byTitle.get(titleKey));
    if (!existing) {
      const entry = { ...item, sources: [...new Set(item.sources || [])] };
      results.push(entry);
      if (rssKey) byRss.set(rssKey, entry);
      if (titleKey) byTitle.set(titleKey, entry);
    } else {
      existing.itunesId = existing.itunesId || item.itunesId;
      existing.artworkUrl = existing.artworkUrl || item.artworkUrl;
      existing.appleUrl = existing.appleUrl || item.appleUrl;
      existing.rssUrl = existing.rssUrl || item.rssUrl;
      existing.websiteUrl = existing.websiteUrl || item.websiteUrl;
      if ((!existing.language || existing.language === 'Global') && item.language && item.language !== 'Global') {
        existing.language = item.language;
      }
      if ((item.desc?.length || 0) > (existing.desc?.length || 0)) existing.desc = item.desc;
      existing.sources = [...new Set([...(existing.sources || []), ...(item.sources || [])])];
      if (rssKey && !byRss.has(rssKey)) byRss.set(rssKey, existing);
      if (titleKey && !byTitle.has(titleKey)) byTitle.set(titleKey, existing);
    }
  }
  return results;
}

async function queryItunes(term, country, limit) {
  const url = `https://itunes.apple.com/search?media=podcast&entity=podcast&country=${encodeURIComponent(country)}&limit=${limit}&term=${encodeURIComponent(term)}`;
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

async function queryPodcastIndex(term, limit) {
  const apiKey = process.env.PODCASTINDEX_KEY;
  const apiSecret = process.env.PODCASTINDEX_SECRET;
  if (!apiKey || !apiSecret) return [];

  const authTime = Math.floor(Date.now() / 1000);
  const hash = crypto.createHash('sha1').update(`${apiKey}${apiSecret}${authTime}`).digest('hex');
  const url = `https://api.podcastindex.org/api/1.0/search/byterm?q=${encodeURIComponent(term)}&max=${limit}`;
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
    const host = f.author || f.ownerName || 'Independent Creator';
    const desc = String(f.description || '').replace(/<[^>]+>/g, ' ').trim().slice(0, 220) || 'Independent podcast via Podcast Index.';
    const lang = detectAndNormalizeLanguage({ rawLang: f.language, title, desc, host });
    return {
      id: f.itunesId ? `itunes_${f.itunesId}` : `pi_${f.id}`,
      itunesId: f.itunesId || null,
      isLive: true,
      sources: ['Podcast Index'],
      name: title,
      host,
      category: Object.values(f.categories || {})[0] || 'Podcast',
      geo: 'Global',
      countryLabel: lang !== 'Global' ? lang : f.language ? f.language.toUpperCase() : 'Global',
      language: lang,
      difficulty: 'All levels',
      dur: 35,
      freq: 'Series',
      episodes: f.episodeCount || 1,
      rating: 4.7,
      gem: null,
      growth: 'Live',
      topics: Object.values(f.categories || {}).slice(0, 4),
      desc,
      artworkUrl: f.artwork || f.image || '',
      appleUrl: f.itunesId ? `https://podcasts.apple.com/podcast/id${f.itunesId}` : '',
      rssUrl: f.url || '',
      websiteUrl: f.link || '',
    };
  });
}

async function queryFyyd(term, limit) {
  const url = `https://api.fyyd.de/0.2/search/podcast?title=${encodeURIComponent(term)}&count=${limit}`;
  const r = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!r.ok) return [];
  const data = await r.json();
  return (data?.data || []).map((f) => {
    const title = f.title || 'Untitled Podcast';
    const host = f.author || 'Creator';
    const desc = String(f.description || '').replace(/<[^>]+>/g, ' ').trim().slice(0, 220) || 'Open directory podcast via Fyyd.';
    const lang = detectAndNormalizeLanguage({ rawLang: f.language, title, desc, host });
    return {
      id: `fyyd_${f.id}`,
      itunesId: null,
      isLive: true,
      sources: ['Fyyd'],
      name: title,
      host,
      category: 'Podcast',
      geo: 'Global',
      countryLabel: lang !== 'Global' ? lang : f.language ? f.language.toUpperCase() : 'Global',
      language: lang,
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
}

export default async function handler(req, res) {
  const term = String(req.query?.q || '').trim();
  const uiLang = String(req.query?.lang || 'en').toLowerCase();
  const explicitCountry = String(req.query?.country || '').trim();
  const hasArabicScript = /[\u0600-\u06FF]/.test(term);
  const country = explicitCountry || (hasArabicScript || uiLang === 'ar' ? 'SA' : 'US');
  const limit = Math.min(12, Math.max(3, parseInt(req.query?.limit || '8', 10) || 8));

  if (!term) {
    return res.status(400).json({ error: 'Search query `q` is required' });
  }

  const [itunes, pi, fyyd] = await Promise.all([
    queryItunes(term, country, limit).catch(() => []),
    queryPodcastIndex(term, limit).catch(() => []),
    queryFyyd(term, Math.min(6, limit)).catch(() => []),
  ]);

  let podcasts = mergeShows([itunes, pi, fyyd]);
  if (uiLang === 'ar') {
    podcasts.sort((a, b) => (b.language === 'Arabic' ? 1 : 0) - (a.language === 'Arabic' ? 1 : 0));
  }
  podcasts = podcasts.slice(0, 15);
  if (podcasts.length) res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=3600');
  return res.status(200).json({
    query: term,
    sourcesActive: {
      apple: true,
      fyyd: true,
      podcastIndex: Boolean(process.env.PODCASTINDEX_KEY && process.env.PODCASTINDEX_SECRET),
    },
    podcasts,
  });
}
