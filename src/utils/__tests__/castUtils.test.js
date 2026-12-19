import { describe, expect, it, vi } from 'vitest';
import { canCastMedia, promptCastMedia } from '../castUtils';

describe('castUtils', () => {
  it('returns false / unsupported when no media element or cast API is available', async () => {
    expect(canCastMedia(null)).toBe(false);
    expect(canCastMedia({})).toBe(false);
    expect(await promptCastMedia(null)).toEqual({ ok: false, reason: 'no_media' });
    expect(await promptCastMedia({})).toEqual({ ok: false, reason: 'unsupported' });
  });

  it('uses W3C Remote Playback API when supported', async () => {
    const prompt = vi.fn().mockResolvedValue(undefined);
    const el = { remote: { prompt } };
    expect(canCastMedia(el)).toBe(true);
    expect(await promptCastMedia(el)).toEqual({ ok: true, method: 'remote' });
    expect(prompt).toHaveBeenCalledOnce();
  });

  it('handles cancelled Remote Playback prompt gracefully', async () => {
    const err = new Error('User cancelled');
    err.name = 'AbortError';
    const el = { remote: { prompt: vi.fn().mockRejectedValue(err) } };
    expect(await promptCastMedia(el)).toEqual({ ok: false, reason: 'cancelled' });
  });

  it('falls back to Safari AirPlay picker when available', async () => {
    const webkitShowPlaybackTargetPicker = vi.fn();
    const el = { webkitShowPlaybackTargetPicker };
    expect(canCastMedia(el)).toBe(true);
    expect(await promptCastMedia(el)).toEqual({ ok: true, method: 'airplay' });
    expect(webkitShowPlaybackTargetPicker).toHaveBeenCalledOnce();
  });
});
