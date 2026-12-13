import { describe, expect, it } from 'vitest';
import countriesTopo from 'world-atlas/countries-110m.json';
import { COUNTRY_STATS } from '../../data/atlas';
import { INITIAL_PODS } from '../../data/podcasts';
import { deduplicateShows } from '../podcastApi';
import { detectAndNormalizeLanguage, localizeCountry, localizeLanguage } from '../languageUtils';
import { computeResults, parseQuery } from '../search';

describe('languageUtils & language separation', () => {
  it('detects Arabic and English accurately without leaving shows stuck as Global', () => {
    expect(detectAndNormalizeLanguage({ rawLang: '', title: 'فنجان مع عبدالرحمن أبومالح', countryIso: 'SA' })).toBe('Arabic');
    expect(detectAndNormalizeLanguage({ rawLang: 'ar-sa', title: 'Podcast' })).toBe('Arabic');
    expect(detectAndNormalizeLanguage({ rawLang: 'en-US', title: 'Syntax' })).toBe('English');
    expect(detectAndNormalizeLanguage({ rawLang: '', title: 'Syntax FM', countryIso: 'SA' })).toBe('English');
    expect(localizeLanguage('ar', 'Arabic')).toBe('العربية');
    expect(localizeLanguage('ar', 'English')).toBe('الإنجليزية');
    expect(localizeCountry('ar', 'Saudi Arabia')).toBe('السعودية');
  });

  it('upgrades Global language during deduplicateShows when another source knows the real language', () => {
    const merged = deduplicateShows([
      [{ id: 'itunes_1', name: 'Test Show', rssUrl: 'https://example.com/rss', language: 'Global', sources: ['Apple Podcasts'] }],
      [{ id: 'pi_1', name: 'Test Show', rssUrl: 'https://example.com/rss', language: 'Arabic', sources: ['Podcast Index'] }],
    ]);
    expect(merged).toHaveLength(1);
    expect(merged[0].language).toBe('Arabic');
    expect(merged[0].sources).toEqual(['Apple Podcasts', 'Podcast Index']);
  });

  it('parses Arabic natural-language search queries and prioritizes Arabic when requested', () => {
    const f = parseQuery('بودكاست تقنية عربي للمبتدئين أقل من 30 دقيقة');
    expect(f.topic).toBe('Technology');
    expect(f.language).toBe('Arabic');
    expect(f.difficulty).toBe('Beginner');
    expect(f.duration).toBe('<= 30 min');

    const arPrioritized = computeResults(INITIAL_PODS, '', { topic: null, difficulty: null, language: null, duration: null }, { preferredLanguage: 'Arabic' });
    expect(arPrioritized[0].language).toBe('Arabic');
  });
});

describe('Atlas TopoJSON accuracy', () => {
  it('matches every COUNTRY_STATS key 1-to-1 with world-atlas countries-110m.json', () => {
    const topoNames = new Set(countriesTopo.objects.countries.geometries.map((g) => g.properties.name));
    const atlasKeys = Object.keys(COUNTRY_STATS);
    expect(atlasKeys.length).toBeGreaterThanOrEqual(30);
    for (const key of atlasKeys) {
      expect(topoNames.has(key)).toBe(true);
      expect(COUNTRY_STATS[key].iso).toMatch(/^[A-Z]{2}$/);
      expect(COUNTRY_STATS[key].labelAr).toBeTruthy();
    }
  });
});
