import { describe, expect, it } from 'vitest';
import { classifyEpisodeAccess, parseItunesDuration } from '../rssHelpers';
import { createTranslator } from '../../i18n/translations';

describe('rssHelpers', () => {
  it('parses numeric, MM:SS, and HH:MM:SS iTunes durations into seconds', () => {
    expect(parseItunesDuration('2450')).toBe(2450);
    expect(parseItunesDuration('45:12')).toBe(2712);
    expect(parseItunesDuration('01:12:30')).toBe(4350);
    expect(parseItunesDuration('bad-val')).toBeNull();
    expect(parseItunesDuration('')).toBeNull();
  });

  it('classifies open RSS audio vs exclusive/paid vs TTS curated episodes', () => {
    expect(classifyEpisodeAccess({ previewAudioUrl: 'https://cdn.example.com/ep.mp3', isLive: true })).toBe('open');
    expect(classifyEpisodeAccess({ previewAudioUrl: '', isLive: true, title: 'Bonus Feed' })).toBe('exclusive');
    expect(classifyEpisodeAccess({ previewAudioUrl: '', locked: true })).toBe('exclusive');
    expect(classifyEpisodeAccess({ previewAudioUrl: '', title: 'Wondery+ exclusive episode' })).toBe('exclusive');
    expect(classifyEpisodeAccess({ previewAudioUrl: '', isLive: false, title: 'Agents Deep Dive' })).toBe('tts');
  });
});

describe('i18n translator', () => {
  it('translates EN and AR keys with interpolation and fallback', () => {
    const tEn = createTranslator('en');
    const tAr = createTranslator('ar');
    expect(tEn('home.gemsScore', { score: 94 })).toBe('Gem score 94');
    expect(tAr('home.gemsScore', { score: 94 })).toBe('تقييم العمق 94');
    expect(tAr('nav.discover')).toBe('استكشف');
  });
});
