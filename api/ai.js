import { overLimit, sameSite } from './_guard.js';

/**
 * Sends a provider's event stream on to the browser as plain text, piece by piece.
 * `pick` takes the new text out of one event. Returns false if the provider sent no text.
 */
async function sendText(upstream, res, pick) {
  if (!upstream.ok) {
    console.error('AI provider refused:', upstream.status, (await upstream.text()).slice(0, 300));
    return false;
  }
  const decoder = new TextDecoder();
  let started = false;
  let pending = '';
  try {
    for await (const bytes of upstream.body) {
      const lines = (pending + decoder.decode(bytes, { stream: true })).split('\n');
      pending = lines.pop();
      for (const line of lines) {
        if (!line.startsWith('data:') || line.includes('[DONE]')) continue;
        const text = pick(JSON.parse(line.slice(5)));
        if (!text) continue;
        if (!started) {
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.status(200);
          started = true;
        }
        res.write(text);
      }
    }
  } catch (err) {
    // Once text has been sent, the visitor keeps what already arrived
    if (!started) throw err;
  }
  if (started) res.end();
  return started;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { system = 'You are Castly, a concise podcast assistant.', prompt = '' } = req.body || {};
  if (typeof prompt !== 'string' || typeof system !== 'string' || !prompt.trim()) {
    return res.status(400).json({ error: 'Missing prompt' });
  }
  if (prompt.length > 20000 || system.length > 500) {
    return res.status(413).json({ error: 'Prompt is too long' });
  }
  if (!sameSite(req)) {
    return res.status(403).json({ error: 'Not allowed' });
  }
  if (overLimit(req, 10)) {
    res.setHeader('Retry-After', '60');
    return res.status(429).json({ error: 'Too many requests' });
  }

  const geminiKey = process.env.GEMINI_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;
  const anthropicKey = process.env.ANTHROPIC_API_KEY;

  try {
    if (geminiKey) {
      const r = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:streamGenerateContent?alt=sse',
        {
          method: 'POST',
          signal: AbortSignal.timeout(20000),
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': geminiKey },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: system }] },
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: { maxOutputTokens: 380 },
          }),
        }
      );
      if (await sendText(r, res, (e) => e.candidates?.[0]?.content?.parts?.[0]?.text)) return;
    }

    if (openaiKey) {
      const r = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        signal: AbortSignal.timeout(20000),
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-6-luna',
          messages: [
            { role: 'developer', content: system },
            { role: 'user', content: prompt },
          ],
          // Thinking counts toward the length limit, and would delay the first word
          reasoning_effort: 'none',
          max_completion_tokens: 380,
          stream: true,
        }),
      });
      if (await sendText(r, res, (e) => e.choices?.[0]?.delta?.content)) return;
    }

    if (anthropicKey) {
      const r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        signal: AbortSignal.timeout(20000),
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': anthropicKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-haiku-5-5',
          thinking: { type: 'disabled' },
          system,
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 380,
          stream: true,
        }),
      });
      if (await sendText(r, res, (e) => e.delta?.text)) return;
    }
  } catch (err) {
    return res.status(502).json({ error: err.message, fallback: true });
  }

  return res.status(501).json({ fallback: true, message: 'No LLM API key configured' });
}
