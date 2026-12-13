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
