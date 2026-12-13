export default async function handler(req, res) {
  const feedUrl = String(req.query?.url || '').trim();
  if (!feedUrl || !/^https?:\/\//i.test(feedUrl)) {
    return res.status(400).json({ error: 'Valid http(s) RSS URL is required' });
  }

  try {
    const response = await fetch(feedUrl, {
      headers: { 'User-Agent': 'Castly/1.0 (+https://github.com/mahmoudteirdev/Castly)' },
    });
    if (!response.ok) {
      return res.status(502).json({ error: `Upstream RSS returned ${response.status}` });
    }
    const xml = await response.text();
    const channelSection = xml.split(/<item[\s>]/i)[0] || xml;
    const decodeCdata = (s) => String(s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim();
    const pickTag = (chunk, tag) => {
      const m = chunk.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i'));
      return m ? decodeCdata(m[1]) : '';
    };

    const title = pickTag(channelSection, 'title');
    const websiteUrl = pickTag(channelSection, 'link');
    const desc = pickTag(channelSection, 'description').replace(/<[^>]+>/g, ' ').trim();

    const itemBlocks = [...xml.matchAll(/<item[\s>]([\s\S]*?)<\/item>/gi)].slice(0, 8);
    const episodes = itemBlocks.map((b, idx) => {
      const body = b[1];
      const epLink = pickTag(body, 'link');
      const enclosureMatch = body.match(/<enclosure[^>]+url=["']([^"']+)["']/i);
      return {
        id: `rss_ep_${idx}`,
        title: pickTag(body, 'title') || `Episode ${idx + 1}`,
        originalEpisodeUrl: epLink || websiteUrl || feedUrl,
        previewAudioUrl: enclosureMatch ? enclosureMatch[1] : '',
        date: pickTag(body, 'pubDate') || 'Recent',
        summary: pickTag(body, 'description').replace(/<[^>]+>/g, ' ').trim().slice(0, 320),
      };
    });

    return res.status(200).json({ title, websiteUrl, desc, episodes });
  } catch (err) {
    return res.status(502).json({ error: err.message });
  }
}
