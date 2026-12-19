/**
 * Check whether an HTMLMediaElement supports native wireless casting
 * (W3C Remote Playback API in Chrome/Edge/Android or AirPlay in Safari/iOS).
 */
export function canCastMedia(mediaEl) {
  if (!mediaEl || typeof mediaEl !== 'object') return false;
  if (mediaEl.remote && typeof mediaEl.remote.prompt === 'function') return true;
  if (typeof mediaEl.webkitShowPlaybackTargetPicker === 'function') return true;
  return false;
}

/**
 * Open the browser's native Cast / AirPlay device picker for the given media element.
 * Returns { ok: boolean, reason?: 'no_media' | 'unsupported' | 'cancelled' | 'error', method?: 'remote' | 'airplay' }.
 */
export async function promptCastMedia(mediaEl) {
  if (!mediaEl) {
    return { ok: false, reason: 'no_media' };
  }
  if (mediaEl.remote && typeof mediaEl.remote.prompt === 'function') {
    try {
      await mediaEl.remote.prompt();
      return { ok: true, method: 'remote' };
    } catch (err) {
      const msg = String(err?.name || err?.message || '').toLowerCase();
      if (msg.includes('abort') || msg.includes('cancel') || msg.includes('notallowed')) {
        return { ok: false, reason: 'cancelled' };
      }
      return { ok: false, reason: 'unsupported' };
    }
  }
  if (typeof mediaEl.webkitShowPlaybackTargetPicker === 'function') {
    try {
      mediaEl.webkitShowPlaybackTargetPicker();
      return { ok: true, method: 'airplay' };
    } catch {
      return { ok: false, reason: 'error' };
    }
  }
  return { ok: false, reason: 'unsupported' };
}
