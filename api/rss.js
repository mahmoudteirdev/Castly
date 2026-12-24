import { fetchPublic } from './_guard.js';
import { classifyEpisodeAccess, detectMediaType, extractYouTubeId, parseItunesDuration } from '../src/utils/rssHelpers.js';

/** Reads a feed; with `limit` it stops downloading once that many episodes have arrived. */
async function readFeed(response, limit) {
  if (!limit) return response.text();
  const decoder = new TextDecoder();
  let xml = '';
  let count = 0;
  for await (const bytes of response.body) {
    const from = Math.max(0, xml.length - 6); // a closing tag can be split between two chunks
    xml += decoder.decode(bytes, { stream: true });
    count += (xml.slice(from).match(/<\/item>/gi) || []).length;
    if (count >= limit) break;
  }
  return xml;
}

export default async function handler(req, res) {
  const feedUrl = String(req.query?.url || '').trim();
  const limit = Math.min(1500, Math.max(0, parseInt(req.query?.limit, 10) || 0));
  if (!feedUrl || !/^https?:\/\//i.test(feedUrl)) {
    return res.status(400).json({ error: 'Valid http(s) RSS URL is required' });
  }

  try {
    const response = await fetchPublic(feedUrl, {
      signal: AbortSignal.timeout(20000),
      headers: { 'User-Agent': 'Castly/1.0 (+https://github.com/mahmoudteirdev/Castly)' },
    });
    if (!response.ok) {
      return res.status(502).json({ error: `Upstream RSS returned ${response.status}` });
    }
    const xml = await readFeed(response, limit);
    const isAtom = /<feed[\s>]/i.test(xml) && /<entry[\s>]/i.test(xml);
    const channelSection = xml.split(isAtom ? /<entry[\s>]/i : /<item[\s>]/i)[0] || xml;
    const decodeCdata = (s) => String(s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim();
    const pickTag = (chunk, tag) => {
      const m = chunk.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i'));
      return m ? decodeCdata(m[1]) : '';
    };

    const title = pickTag(channelSection, 'title');
    const atomLinkMatch = channelSection.match(/<link[^>]+href=["']([^"']+)["']/i);
    const websiteUrl = pickTag(channelSection, 'link') || (atomLinkMatch ? atomLinkMatch[1] : '');
    const desc = (pickTag(channelSection, 'description') || pickTag(channelSection, 'subtitle')).replace(/<[^>]+>/g, ' ').trim();
    const channelLocked = /<podcast:locked[^>]*>\s*yes\s*<\/podcast:locked>/i.test(channelSection);

    let episodes = [];
    if (isAtom) {
      const entryBlocks = [...xml.matchAll(/<entry[\s>]([\s\S]*?)<\/entry>/gi)].slice(0, 100);
      episodes = entryBlocks.map((b, idx) => {
        const body = b[1];
        const epTitle = pickTag(body, 'title') || `Episode ${idx + 1}`;
        const videoId = pickTag(body, 'yt:videoId') || extractYouTubeId(body);
        const linkMatch = body.match(/<link[^>]+rel=["']alternate["'][^>]+href=["']([^"']+)["']/i) || body.match(/<link[^>]+href=["']([^"']+)["']/i);
        const epLink = linkMatch ? linkMatch[1] : videoId ? `https://www.youtube.com/watch?v=${videoId}` : websiteUrl;
        const pubDateRaw = pickTag(body, 'published') || pickTag(body, 'updated');
        const parsedMs = pubDateRaw ? Date.parse(pubDateRaw) : NaN;
        const releaseMs = Number.isFinite(parsedMs) ? parsedMs : 0;
        const rawDesc = pickTag(body, 'media:description') || pickTag(body, 'summary') || pickTag(body, 'content');
        const summary = rawDesc.replace(/<[^>]+>/g, ' ').trim().slice(0, 360);
        return {
          id: `yt_ep_${videoId || idx}`,
          title: epTitle,
          originalEpisodeUrl: epLink,
          previewAudioUrl: '',
          enclosureType: '',
          mediaType: videoId ? 'video' : 'none',
          videoUrl: '',
          youtubeId: videoId || '',
          durationSec: 1800,
          accessType: videoId ? 'open' : 'exclusive',
          releaseDate: pubDateRaw || '',
          releaseMs,
          date: pubDateRaw || 'Recent',
          summary,
        };
      });
    } else {
      const itemBlocks = [...xml.matchAll(/<item[\s>]([\s\S]*?)<\/item>/gi)].slice(0, limit || 1500);
      episodes = itemBlocks.map((b, idx) => {
        const body = b[1];
        const epTitle = pickTag(body, 'title') || `Episode ${idx + 1}`;
        const epLink = pickTag(body, 'link');
        const enclosureTagMatch = body.match(/<enclosure[^>]*>/i);
        const enclosureTag = enclosureTagMatch ? enclosureTagMatch[0] : '';
        const enclosureUrlMatch = enclosureTag.match(/url=["']([^"']+)["']/i);
        const enclosureTypeMatch = enclosureTag.match(/type=["']([^"']+)["']/i);
        const previewAudioUrl = enclosureUrlMatch ? enclosureUrlMatch[1] : '';
        const enclosureType = enclosureTypeMatch ? enclosureTypeMatch[1] : '';
        const durationSec = parseItunesDuration(pickTag(body, 'itunes:duration')) || 1800;
        const pubDateRaw = pickTag(body, 'pubDate');
        const parsedMs = pubDateRaw ? Date.parse(pubDateRaw) : NaN;
        const releaseMs = Number.isFinite(parsedMs) ? parsedMs : 0;
        const rawDesc = pickTag(body, 'description');
        const rawContent = pickTag(body, 'content:encoded');
        const summary = rawDesc.replace(/<[^>]+>/g, ' ').trim().slice(0, 360);
        const mediaType = detectMediaType({ enclosureType, url: previewAudioUrl });
        const videoUrl = mediaType === 'video' ? previewAudioUrl : '';
        const youtubeId = extractYouTubeId(`${epLink} ${rawDesc} ${rawContent}`);
        const accessType = classifyEpisodeAccess({
          previewAudioUrl,
          locked: channelLocked,
          isLive: true,
          title: epTitle,
          summary,
        });

        return {
          id: `rss_ep_${idx}`,
          title: epTitle,
          originalEpisodeUrl: epLink || websiteUrl || feedUrl,
          previewAudioUrl,
          enclosureType,
          mediaType,
          videoUrl,
          youtubeId,
          durationSec,
          accessType,
          releaseDate: pubDateRaw || '',
          releaseMs,
          date: pubDateRaw || 'Recent',
          summary,
        };
      });
    }

    if (episodes.length) res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=3600');
    return res.status(200).json({ title, websiteUrl, desc, locked: channelLocked, episodes });
  } catch (err) {
    return res.status(502).json({ error: err.message });
  }
}
