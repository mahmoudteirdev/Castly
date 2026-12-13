const SUPPORTED_CHARTS = new Set([
  'us', 'gb', 'de', 'fr', 'es', 'it', 'ca', 'br', 'mx', 'ar',
  'jp', 'in', 'au', 'kr', 'ng', 'za', 'eg', 'sa', 'ae', 'nl', 'se', 'id',
]);

export default async function handler(req, res) {
  const rawCountry = String(req.query?.country || 'us').toLowerCase();
  const country = SUPPORTED_CHARTS.has(rawCountry) ? rawCountry : 'us';
  const limit = Math.min(20, Math.max(3, parseInt(req.query?.limit || '9', 10) || 9));

  try {
    const chartUrl = `https://rss.applemarketingtools.com/api/v2/${country}/podcasts/top/${limit}/podcasts.json`;
    const r = await fetch(chartUrl);
    if (!r.ok) {
      return res.status(502).json({ error: `Apple charts returned ${r.status}` });
    }
    const data = await r.json();
    const entries = Array.isArray(data?.feed?.results) ? data.feed.results : [];
    const ids = entries.map((e) => e.id).filter(Boolean).slice(0, limit);

    let detailsById = {};
    if (ids.length) {
      const lookupRes = await fetch(`https://itunes.apple.com/lookup?id=${ids.join(',')}`);
      if (lookupRes.ok) {
        const lookupData = await lookupRes.json();
        (lookupData?.results || []).forEach((item) => {
          if (item.collectionId) detailsById[String(item.collectionId)] = item;
        });
      }
    }

    const podcasts = entries.map((e) => {
      const detail = detailsById[String(e.id)] || {};
      const genres = Array.isArray(e.genres) ? e.genres.map((g) => g.name).filter(Boolean) : [];
      return {
        id: `itunes_${e.id}`,
        itunesId: Number(e.id),
        isLive: true,
        sources: ['Apple Charts'],
        name: detail.collectionName || e.name || 'Untitled Podcast',
        host: detail.artistName || e.artistName || 'Creator',
        category: detail.primaryGenreName || genres[0] || 'Podcast',
        geo: country.toUpperCase(),
        countryLabel: detail.country || country.toUpperCase(),
        language: 'Global',
        difficulty: 'All levels',
        dur: 35,
        freq: 'Series',
        episodes: detail.trackCount || 1,
        rating: 4.8,
        gem: null,
        growth: 'Top Chart',
        topics: (detail.genres || genres).slice(0, 4),
        desc: `${detail.primaryGenreName || genres[0] || 'Podcast'} by ${detail.artistName || e.artistName || 'Creator'}.`,
        artworkUrl: detail.artworkUrl600 || e.artworkUrl100 || '',
        appleUrl: detail.collectionViewUrl || e.url || '',
        rssUrl: detail.feedUrl || '',
      };
    });

    return res.status(200).json({ country, podcasts });
  } catch (err) {
    return res.status(502).json({ error: err.message });
  }
}
