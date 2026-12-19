/**
 * Parse iTunes/RSS duration values ("3600", "45:12", "01:12:30") into seconds.
 * Returns null if unparseable.
 */
export function parseItunesDuration(raw) {
  const s = String(raw || '').trim();
  if (!s) return null;
  if (/^\d+$/.test(s)) {
    const n = Number(s);
    return Number.isFinite(n) && n > 0 ? Math.min(n, 36000) : null;
  }
  const parts = s.split(':').map((p) => Number(p.trim()));
  if (parts.some((n) => !Number.isFinite(n) || n < 0)) return null;
  if (parts.length === 2) {
    const sec = parts[0] * 60 + parts[1];
    return sec > 0 ? Math.min(sec, 36000) : null;
  }
  if (parts.length === 3) {
    const sec = parts[0] * 3600 + parts[1] * 60 + parts[2];
    return sec > 0 ? Math.min(sec, 36000) : null;
  }
  return null;
}

const PAID_KEYWORDS_RE = /\b(subscriber[- ]only|members[- ]only|patreon exclusive|wondery\+|apple podcasts subscription|premium feed|paid tier|unlock full episode)(?!\w)/i;

/**
 * Classify how Castly can play an episode:
 * - 'open': direct public audio enclosure / Apple episodeUrl
 * - 'exclusive': live feed item without public audio or explicitly subscriber-only/locked
 * - 'tts': curated or text-only briefing read aloud via Web Speech TTS
 */
export function classifyEpisodeAccess({ previewAudioUrl = '', locked = false, isLive = false, title = '', summary = '' } = {}) {
  const cleanUrl = String(previewAudioUrl || '').trim();
  const hasAudio = /^https?:\/\//i.test(cleanUrl);
  if (hasAudio) {
    return 'open';
  }
  if (locked || PAID_KEYWORDS_RE.test(`${title} ${summary}`) || isLive) {
    return 'exclusive';
  }
  return 'tts';
}

export function sortEpisodes(list, mode = 'newest') {
  if (!Array.isArray(list)) return [];
  const copy = list.slice();
  const timeOf = (ep) => {
    if (typeof ep.releaseMs === 'number' && ep.releaseMs > 0) return ep.releaseMs;
    const parsed = ep.releaseDate ? Date.parse(ep.releaseDate) : ep.date ? Date.parse(ep.date) : NaN;
    return Number.isFinite(parsed) ? parsed : 0;
  };
  const durOf = (ep) => (typeof ep.dur === 'number' && ep.dur > 0 ? ep.dur : 0);

  if (mode === 'oldest') {
    return copy.sort((a, b) => timeOf(a) - timeOf(b) || (b.idx ?? 0) - (a.idx ?? 0));
  }
  if (mode === 'shortest') {
    return copy.sort((a, b) => durOf(a) - durOf(b));
  }
  if (mode === 'longest') {
    return copy.sort((a, b) => durOf(b) - durOf(a));
  }
  // 'newest' default
  return copy.sort((a, b) => timeOf(b) - timeOf(a) || (a.idx ?? 0) - (b.idx ?? 0));
}

export function filterEpisodes(list, query = '') {
  if (!Array.isArray(list)) return [];
  const q = String(query || '').trim().toLowerCase();
  if (!q) return list;
  return list.filter((ep) => `${ep.title || ''} ${ep.summary || ''}`.toLowerCase().includes(q));
}

export function extractYouTubeId(input = '') {
  const s = String(input || '');
  if (!s) return '';
  const patterns = [
    /(?:https?:\/\/)?(?:www\.|m\.)?youtube\.com\/watch\?(?:[^"'\s<]*&)?v=([a-zA-Z0-9_-]{11})/i,
    /(?:https?:\/\/)?(?:www\.)?youtu\.be\/([a-zA-Z0-9_-]{11})/i,
    /(?:https?:\/\/)?(?:www\.)?youtube(?:-nocookie)?\.com\/embed\/([a-zA-Z0-9_-]{11})/i,
    /(?:https?:\/\/)?(?:www\.)?youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/i,
  ];
  for (const re of patterns) {
    const m = s.match(re);
    if (m && m[1]) return m[1];
  }
  return '';
}

const VIDEO_EXT_RE = /\.(mp4|m4v|webm|mov|ogv)(?:[?#]|$)/i;

export function detectMediaType({ enclosureType = '', url = '', contentType = '' } = {}) {
  const mime = String(enclosureType || '').trim().toLowerCase();
  const cType = String(contentType || '').trim().toLowerCase();
  const cleanUrl = String(url || '').trim();
  if (mime.startsWith('video/') || cType === 'video' || VIDEO_EXT_RE.test(cleanUrl)) {
    return 'video';
  }
  if (mime.startsWith('audio/') || /^https?:\/\//i.test(cleanUrl)) {
    return 'audio';
  }
  return 'none';
}

export function formatEpisodeDate(rawDate, releaseMs, uiLang = 'en') {
  const ms = typeof releaseMs === 'number' && releaseMs > 0 ? releaseMs : rawDate ? Date.parse(rawDate) : NaN;
  if (!Number.isFinite(ms)) return rawDate || (uiLang === 'ar' ? 'حديث' : 'Recent');
  try {
    return new Date(ms).toLocaleDateString(uiLang === 'ar' ? 'ar-EG' : 'en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return rawDate || '';
  }
}
