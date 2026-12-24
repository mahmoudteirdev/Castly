// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import ai from '../../../api/ai.js';
import rss from '../../../api/rss.js';
import { queryAiOrFallback } from '../aiClient';
import { fetchAllPodcastEpisodes } from '../podcastApi';

/** A response body that arrives in the given pieces, optionally breaking off at the end. */
function body(pieces, { breaks = false, onPull } = {}) {
  let i = 0;
  return new ReadableStream(
    {
      pull(c) {
        onPull?.();
        if (i < pieces.length) return c.enqueue(typeof pieces[i] === 'string' ? new TextEncoder().encode(pieces[i++]) : pieces[i++]);
        return breaks ? c.error(new Error('dropped')) : c.close();
      },
    },
    { highWaterMark: 0 }
  );
}

async function call(handler, req) {
  const out = { text: [] };
  const res = {
    setHeader() {},
    status(code) {
      out.status = code;
      return this;
    },
    write: (t) => out.text.push(t),
    end() {
      out.ended = true;
    },
    json(j) {
      out.json = j;
    },
  };
  await handler(req, res);
  return out;
}

const ask = (ip) =>
  call(ai, { method: 'POST', headers: { host: 'c.test', origin: 'https://c.test', 'x-real-ip': ip }, body: { prompt: 'hi' } });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('AI answers', () => {
  const gemini = (text) => `data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] })}\r\n\r\n`;
  const openai = (content) => `data: ${JSON.stringify({ choices: [{ delta: { content } }] })}\n\n`;
  const anthropic = (text) => `event: content_block_delta\ndata: ${JSON.stringify({ type: 'content_block_delta', delta: { type: 'text_delta', text } })}\n\n`;
  const only = (key) => ['GEMINI_API_KEY', 'OPENAI_API_KEY', 'ANTHROPIC_API_KEY'].forEach((k) => vi.stubEnv(k, k === key ? 'test' : ''));

  it.each([
    ['GEMINI_API_KEY', gemini, ''],
    ['OPENAI_API_KEY', openai, 'data: [DONE]\n\n'],
    ['ANTHROPIC_API_KEY', anthropic, 'event: message_stop\ndata: {"type":"message_stop"}\n\n'],
  ])('passes on the pieces from %s, also when a letter is split in two', async (key, event, last) => {
    only(key);
    const bytes = new TextEncoder().encode(event('مرحبا') + event(' بك') + last);
    const cut = bytes.findIndex((b) => b > 127) + 1;
    vi.stubGlobal('fetch', vi.fn(async () => new Response(body([bytes.slice(0, cut), bytes.slice(cut)]))));
    expect(await ask(key)).toMatchObject({ status: 200, text: ['مرحبا', ' بك'], ended: true });
  });

  it('tries the next provider when one refuses, and keeps the text when a stream breaks', async () => {
    only('OPENAI_API_KEY');
    vi.stubEnv('GEMINI_API_KEY', 'test');
    vi.stubGlobal('fetch', vi.fn(async (url) =>
      url.includes('google') ? new Response('{}', { status: 404 }) : new Response(body([openai('half')], { breaks: true }))
    ));
    expect(await ask('next')).toMatchObject({ status: 200, text: ['half'], ended: true });
  });

  it('shows the answer as it grows and falls back only when nothing arrived', async () => {
    vi.stubGlobal('window', {});
    const stream = (b) => vi.stubGlobal('fetch', async () => new Response(b, { headers: { 'content-type': 'text/plain; charset=utf-8' } }));
    const seen = [];
    stream(body(['**One', '** two'], { breaks: true }));
    expect(await queryAiOrFallback({ fallbackFn: () => 'scripted', onText: (t) => seen.push(t) })).toBe('One two');
    expect(seen).toEqual(['One', 'One two']);
    stream(body([], { breaks: true }));
    expect(await queryAiOrFallback({ fallbackFn: () => 'scripted' })).toBe('scripted');
  });
});

describe('episodes', () => {
  it('stops downloading a feed once enough episodes have arrived', async () => {
    const pulls = vi.fn();
    const item = (n) => `<item><title>Episode ${n}</title><enclosure url="https://a.test/${n}.mp3" type="audio/mpeg"/></item>`;
    const xml = `<rss><channel><title>Show</title>${Array.from({ length: 100 }, (_, i) => item(i)).join('')}`;
    const pieces = xml.match(/[\s\S]{1,97}/g);
    vi.stubGlobal('fetch', async () => new Response(body(pieces, { onPull: pulls })));
    const out = await call(rss, { method: 'GET', headers: {}, query: { url: 'https://8.8.8.8/feed', limit: '5' } });
    expect(out.json.episodes.map((e) => e.title)).toEqual([0, 1, 2, 3, 4].map((n) => `Episode ${n}`));
    expect(pulls.mock.calls.length).toBeLessThan(pieces.length / 4);
  });

  const list = (n) => Response.json({ episodes: Array.from({ length: n }, (_, i) => ({ title: `E${i}` })) });
  const pod = { id: 'p', rssUrl: 'https://a.test/feed', episodes: 800 };

  it('hands over the first episodes before the whole feed is in, with the same ids', async () => {
    const onFirst = vi.fn();
    vi.stubGlobal('fetch', async (url) => {
      if (url.includes('limit=50')) return list(50);
      expect(onFirst).toHaveBeenCalledTimes(1);
      return list(70);
    });
    const all = await fetchAllPodcastEpisodes(pod, onFirst);
    expect(all).toHaveLength(70);
    expect(onFirst.mock.calls[0][0].map((e) => e.id)).toEqual(all.slice(0, 50).map((e) => e.id));
  });

  it('asks once for an ordinary show, and keeps the first episodes when the whole feed fails', async () => {
    const short = vi.fn(async () => list(12));
    vi.stubGlobal('fetch', short);
    expect(await fetchAllPodcastEpisodes({ ...pod, episodes: 12 }, () => {})).toHaveLength(12);
    expect(short).toHaveBeenCalledTimes(1);
    vi.stubGlobal('fetch', async (url) => (url.includes('limit=50') ? list(50) : new Response('{}', { status: 502 })));
    expect(await fetchAllPodcastEpisodes(pod, () => {})).toHaveLength(50);
  });
});
