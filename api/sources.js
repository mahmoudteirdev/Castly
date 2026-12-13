import crypto from 'node:crypto';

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
  const r = await fetch(url);
  if (!r.ok) return [];
  const data = await r.json();
  return (data?.results || []).map((item) => ({
    id: `itunes_${item.collectionId}`,
    itunesId: item.collectionId,
    isLive: true,
    sources: ['Apple Podcasts'],
    name: item.collectionName || item.trackName || 'Untitled Podcast',
    host: item.artistName || 'Creator',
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

async function queryPodcastIndex(term, limit) {
  const apiKey = process.env.PODCASTINDEX_KEY;
  const apiSecret = process.env.PODCASTINDEX_SECRET;
  if (!apiKey || !apiSecret) return [];

  const authTime = Math.floor(Date.now() / 1000);
  const hash = crypto.createHash('sha1').update(`${apiKey}${apiSecret}${authTime}`).digest('hex');
  const url = `https://api.podcastindex.org/api/1.0/search/byterm?q=${encodeURIComponent(term)}&max=${limit}`;
  const r = await fetch(url, {
    headers: {
      'User-Agent': 'Castly/1.0 (+https://github.com/mahmoudteirdev/Castly)',
      'X-Auth-Date': String(authTime),
      'X-Auth-Key': apiKey,
      Authorization: hash,
    },
  });
  if (!r.ok) return [];
  const data = await r.json();
  return (data?.feeds || []).map((f) => ({
    id: f.itunesId ? `itunes_${f.itunesId}` : `pi_${f.id}`,
    itunesId: f.itunesId || null,
    isLive: true,
    sources: ['Podcast Index'],
    name: f.title || 'Untitled Podcast',
    host: f.author || f.ownerName || 'Independent Creator',
    category: Object.values(f.categories || {})[0] || 'Podcast',
    geo: 'Global',
    countryLabel: f.language ? f.language.toUpperCase() : 'Global',
    language: f.language || 'Global',
    difficulty: 'All levels',
    dur: 35,
    freq: 'Series',
    episodes: f.episodeCount || 1,
    rating: 4.7,
    gem: null,
    growth: 'Live',
    topics: Object.values(f.categories || {}).slice(0, 4),
    desc: String(f.description || '').replace(/<[^>]+>/g, ' ').trim().slice(0, 220) || 'Independent podcast via Podcast Index.',
    artworkUrl: f.artwork || f.image || '',
    appleUrl: f.itunesId ? `https://podcasts.apple.com/podcast/id${f.itunesId}` : '',
    rssUrl: f.url || '',
    websiteUrl: f.link || '',
  }));
}

async function queryFyyd(term, limit) {
  const url = `https://api.fyyd.de/0.2/search/podcast?title=${encodeURIComponent(term)}&count=${limit}`;
  const r = await fetch(url);
  if (!r.ok) return [];
  const data = await r.json();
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
    desc: String(f.description || '').replace(/<[^>]+>/g, ' ').trim().slice(0, 220) || 'Open directory podcast via Fyyd.',
    artworkUrl: f.imgURL || f.thumbImageURL || '',
    appleUrl: '',
    rssUrl: f.xmlURL || '',
    websiteUrl: f.htmlURL || '',
  }));
}

export default async function handler(req, res) {
  const term = String(req.query?.q || '').trim();
  const country = String(req.query?.country || 'US').trim() || 'US';
  const limit = Math.min(12, Math.max(3, parseInt(req.query?.limit || '8', 10) || 8));

  if (!term) {
    return res.status(400).json({ error: 'Search query `q` is required' });
  }

  const [itunes, pi, fyyd] = await Promise.all([
    queryItunes(term, country, limit).catch(() => []),
    queryPodcastIndex(term, limit).catch(() => []),
    queryFyyd(term, Math.min(6, limit)).catch(() => []),
  ]);

  const podcasts = mergeShows([itunes, pi, fyyd]).slice(0, 15);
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
