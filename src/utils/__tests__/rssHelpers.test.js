import { describe, expect, it } from 'vitest';
import { classifyEpisodeAccess, detectMediaType, extractYouTubeId, filterEpisodes, formatEpisodeDate, parseItunesDuration, sortEpisodes } from '../rssHelpers';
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

describe('episode sorting & filtering', () => {
  const sample = [
    { id: '1', title: 'Pilot Intro', summary: 'First chat', releaseMs: 1000, dur: 900 },
    { id: '2', title: 'Deep AI Dive', summary: 'Long episode', releaseMs: 3000, dur: 3600 },
    { id: '3', title: 'Quick Tip', summary: 'Short note', releaseMs: 2000, dur: 300 },
  ];

  it('sorts episodes by newest, oldest, shortest, and longest', () => {
    expect(sortEpisodes(sample, 'newest').map((e) => e.id)).toEqual(['2', '3', '1']);
    expect(sortEpisodes(sample, 'oldest').map((e) => e.id)).toEqual(['1', '3', '2']);
    expect(sortEpisodes(sample, 'shortest').map((e) => e.id)).toEqual(['3', '1', '2']);
    expect(sortEpisodes(sample, 'longest').map((e) => e.id)).toEqual(['2', '1', '3']);
  });

  it('filters episodes and formats Arabic/English dates', () => {
    expect(filterEpisodes(sample, 'quick').map((e) => e.id)).toEqual(['3']);
    expect(formatEpisodeDate('', Date.UTC(2026, 11, 9), 'en')).toContain('2026');
    expect(formatEpisodeDate('', Date.UTC(2026, 11, 9), 'ar')).toContain('٢٠٢٦');
  });
});

describe('video detection helpers', () => {
  it('detects video vs audio vs none accurately', () => {
    expect(detectMediaType({ enclosureType: 'video/mp4', url: 'https://cdn.example.com/ep' })).toBe('video');
    expect(detectMediaType({ url: 'https://cdn.example.com/ep.webm?token=1' })).toBe('video');
    expect(detectMediaType({ contentType: 'video', url: 'https://cdn.example.com/stream' })).toBe('video');
    expect(detectMediaType({ enclosureType: 'audio/mpeg', url: 'https://cdn.example.com/ep.mp3' })).toBe('audio');
    expect(detectMediaType({ url: '' })).toBe('none');
  });

  it('extracts YouTube video IDs from watch, short, embed, and shorts URLs', () => {
    expect(extractYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeId('https://youtu.be/dQw4w9WgXcQ?t=42')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeId('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeId('https://www.youtube.com/shorts/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(extractYouTubeId('https://example.com/podcast')).toBe('');
  });
});
