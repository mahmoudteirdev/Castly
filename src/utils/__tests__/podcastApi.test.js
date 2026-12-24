import { afterEach, describe, expect, it, vi } from 'vitest';
import { searchAllSources } from '../podcastApi';

const reply = (podcasts) => ({
  ok: true,
  headers: { get: () => 'application/json' },
  json: async () => ({ podcasts }),
});

describe('searchAllSources', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('reuses a result for the same search and fetches again for a different language', async () => {
    const fetchMock = vi.fn(async () => reply([{ id: 'a' }]));
    vi.stubGlobal('fetch', fetchMock);
    await searchAllSources('history', { lang: 'en' });
    expect(await searchAllSources('history', { lang: 'en' })).toEqual([{ id: 'a' }]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await searchAllSources('history', { lang: 'ar' });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('does not keep an empty result', async () => {
    const fetchMock = vi.fn(async () => reply([]));
    vi.stubGlobal('fetch', fetchMock);
    await searchAllSources('nothing here');
    await searchAllSources('nothing here');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('still cancels when the caller aborts', async () => {
    vi.stubGlobal('fetch', (_url, { signal }) => new Promise((_, reject) => {
      signal.addEventListener('abort', () => reject(new DOMException('stopped', 'AbortError')));
    }));
    const ctrl = new AbortController();
    const search = searchAllSources('cancel me', { signal: ctrl.signal });
    ctrl.abort();
    await expect(search).rejects.toMatchObject({ name: 'AbortError' });
  });
});
