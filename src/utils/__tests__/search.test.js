import { describe, expect, it } from 'vitest';
import { INITIAL_PODS } from '../../data/podcasts';
import { INITIAL_EPISODES } from '../../data/episodes';
import { computeResults, matchDur, parseQuery } from '../search';
import { buildHash, parseHash } from '../router';
import { episodeReply, explainText, synthesizeCrossShow } from '../aiClient';
import { buildOriginalLinks, deduplicateShows } from '../podcastApi';
import { parseOpml } from '../opml';

describe('search & query parsing', () => {
  it('parses beginner AI under 30 minutes accurately', () => {
    const f = parseQuery('beginner AI podcasts under 30 minutes');
    expect(f).toEqual({
      topic: 'Artificial Intelligence',
      difficulty: 'Beginner',
      language: null,
      duration: '<= 30 min',
    });

    const matches = computeResults(INITIAL_PODS, 'beginner AI podcasts under 30 minutes', f);
    expect(matches.map((p) => p.id)).toContain('aisimply');
    expect(matches.every((p) => p.dur <= 30 && p.difficulty === 'Beginner')).toBe(true);
  });

  it('supports Portuguese and Spanish queries', () => {
    const pt = parseQuery('Portuguese startups');
    expect(pt.language).toBe('Portuguese');
    const ptRes = computeResults(INITIAL_PODS, 'Portuguese startups', pt);
    expect(ptRes.map((p) => p.id)).toEqual(['saopaulo']);

    const es = parseQuery('Spanish language');
    expect(es.language).toBe('Spanish');
    const esRes = computeResults(INITIAL_PODS, 'Spanish language', es);
    expect(esRes.map((p) => p.id)).toEqual(['cafemadrid']);
  });

  it('returns empty array instead of falling back when keywords match nothing', () => {
    const f = parseQuery('quantum underwater basket weaving');
    const res = computeResults(INITIAL_PODS, 'quantum underwater basket weaving', f);
    expect(res).toEqual([]);
  });

  it('handles duration bands correctly', () => {
    expect(matchDur(14, '<15 min')).toBe(true);
    expect(matchDur(14, '<= 30 min')).toBe(true);
    expect(matchDur(30, '<= 30 min')).toBe(true);
    expect(matchDur(31, '<= 30 min')).toBe(false);
    expect(matchDur(45, '30–60 min')).toBe(true);
    expect(matchDur(65, '60+ min')).toBe(true);
  });
});

describe('hash router', () => {
  it('round-trips routes cleanly', () => {
    const hash = buildHash({ screen: 'podcast', podId: 'ramallah' });
    expect(hash).toBe('#/podcast/ramallah');
    expect(parseHash(hash)).toEqual({ screen: 'podcast', podId: 'ramallah' });

    const atlasHash = buildHash({ screen: 'map', country: 'United States of America' });
    expect(parseHash(atlasHash)).toEqual({ screen: 'map', country: 'United States of America' });
  });
});

describe('AI fallback utilities', () => {
  it('differentiates Beginner, Intermediate, and Expert explanations', () => {
    const ep = INITIAL_EPISODES.agents;
    const b = explainText(ep, 'Beginner');
    const i = explainText(ep, 'Intermediate');
    const e = explainText(ep, 'Expert');
    expect(b).toContain('In simple terms:');
    expect(e).toContain('Technical read');
    expect(b).not.toEqual(i);
    expect(i).not.toEqual(e);
  });

  it('answers episode guest questions and cross-show questions with citations', () => {
    const ep = INITIAL_EPISODES.agents;
    const pod = INITIAL_PODS.find((p) => p.id === 'signal');
    expect(episodeReply('Who are the guests?', ep, pod)).toContain('Ravi Menon');

    const podById = Object.fromEntries(INITIAL_PODS.map((p, idx) => [p.id, { ...p, _i: idx }]));
    const cross = synthesizeCrossShow('How do agents and startups work?', INITIAL_EPISODES, podById);
    expect(cross.cites.length).toBeGreaterThan(0);
    expect(cross.answer).toContain('Across');
  });
});

describe('original podcast routing & OPML parsing', () => {
  it('builds verified original links across all major podcast platforms', () => {
    const liveLinks = buildOriginalLinks({
      name: 'Syntax',
      itunesId: 1253186678,
      appleUrl: 'https://podcasts.apple.com/us/podcast/syntax/id1253186678',
      rssUrl: 'https://feed.syntax.fm/rss',
      websiteUrl: 'https://syntax.fm',
    });
    expect(liveLinks.websiteUrl).toBe('https://syntax.fm');
    expect(liveLinks.appleUrl).toBe('https://podcasts.apple.com/us/podcast/syntax/id1253186678');
    expect(liveLinks.rssUrl).toBe('https://feed.syntax.fm/rss');
    expect(liveLinks.spotifyUrl).toContain('open.spotify.com');
    expect(liveLinks.youtubeUrl).toContain('youtube.com');
    expect(liveLinks.pocketCastsUrl).toContain('pca.st');
    expect(liveLinks.overcastUrl).toBe('https://overcast.fm/itunes1253186678');
    expect(liveLinks.podcastIndexUrl).toContain('podcastindex.org');
  });

  it('deduplicates shows returned by multiple podcast sources and merges source tags', () => {
    const apple = [{ name: 'Syntax', rssUrl: 'https://feed.syntax.fm/rss', appleUrl: 'https://apple.co/1', sources: ['Apple Podcasts'] }];
    const fyyd = [{ name: 'Syntax', rssUrl: 'https://feed.syntax.fm/rss/', websiteUrl: 'https://syntax.fm', sources: ['Fyyd'] }];
    const merged = deduplicateShows([apple, fyyd]);
    expect(merged).toHaveLength(1);
    expect(merged[0].sources).toEqual(['Apple Podcasts', 'Fyyd']);
    expect(merged[0].websiteUrl).toBe('https://syntax.fm');
    expect(merged[0].appleUrl).toBe('https://apple.co/1');
  });

  it('parses OPML podcast subscriptions cleanly', () => {
    const xml = `<opml version="1.0"><body><outline text="Signal & Noise" type="rss" xmlUrl="https://example.com/rss.xml" htmlUrl="https://example.com" /></body></opml>`;
    const items = parseOpml(xml);
    expect(items).toEqual([
      { title: 'Signal & Noise', rssUrl: 'https://example.com/rss.xml', websiteUrl: 'https://example.com' },
    ]);
  });
});
