const STOP_WORDS = new Set([
  'beginner', 'beginners', 'advanced', 'expert', 'intermediate',
  'english', 'german', 'deutsch', 'spanish', 'espanol', 'french', 'japanese', 'nihongo', 'portuguese', 'arabic',
  'under', 'over', 'minutes', 'minute', 'min', 'hour', 'hours',
  'podcast', 'podcasts', 'show', 'shows', 'episode', 'episodes',
  'find', 'want', 'about', 'learning', 'learn', 'something', 'inspiring',
  'best', 'good', 'great', 'from', 'with', 'that', 'this', 'your', 'for', 'the', 'and',
  'morning', 'commute', 'today',
]);

export function parseQuery(raw) {
  const q = String(raw || '').toLowerCase();
  const f = { topic: null, difficulty: null, language: null, duration: null };

  if (/\b(beginner|start|intro|basic|new to|zero)\b/.test(q)) f.difficulty = 'Beginner';
  else if (/\b(advanced|expert|deep|technical)\b/.test(q)) f.difficulty = 'Advanced';
  else if (/\bintermediate\b/.test(q)) f.difficulty = 'Intermediate';

  if (/german|deutsch/.test(q)) f.language = 'German';
  else if (/spanish|español|espanol/.test(q)) f.language = 'Spanish';
  else if (/french|français|francais/.test(q)) f.language = 'French';
  else if (/japanese|nihongo|日本語/.test(q)) f.language = 'Japanese';
  else if (/portuguese|português|brazil/.test(q)) f.language = 'Portuguese';
  else if (/arabic|العربية|عربي/.test(q)) f.language = 'Arabic';
  else if (/english/.test(q)) f.language = 'English';

  if (/\b(ai|artificial intelligence|machine learning|agents|llm)\b/.test(q)) f.topic = 'Artificial Intelligence';
  else if (/startup|founder|venture|vc|fundraising/.test(q)) f.topic = 'Startups';
  else if (/business|entrepreneur|finance|investing|market/.test(q)) f.topic = 'Business';
  else if (/technology|tech|software|programming|robotics|cyber/.test(q)) f.topic = 'Technology';
  else if (/psychology|mind|brain/.test(q)) f.topic = 'Psychology';
  else if (/science|physics|biology/.test(q)) f.topic = 'Science';
  else if (/news|journalism|briefing/.test(q)) f.topic = 'News';
  else if (/crime/.test(q)) f.topic = 'True Crime';
  else if (/comedy|funny|humor/.test(q)) f.topic = 'Comedy';
  else if (/culture|history|art|books/.test(q)) f.topic = 'Culture';
  else if (/society|story|stories/.test(q)) f.topic = 'Society';
  else if (/language/.test(q)) f.topic = 'Language';

  if (/under 15|<15|15 min|short/.test(q)) f.duration = '<15 min';
  else if (/under 30|<= 30|30 min|half hour/.test(q)) f.duration = '<= 30 min';
  else if (/30–60|30-60|hour|60 min/.test(q)) f.duration = '30–60 min';
  else if (/over 60|60\+|long/.test(q)) f.duration = '60+ min';

  return f;
}

export function matchDur(dur, band) {
  if (!band) return true;
  if (band === '<15 min') return dur < 15;
  if (band === '15–30 min') return dur >= 15 && dur <= 30;
  if (band === '<= 30 min') return dur <= 30;
  if (band === '30–60 min') return dur > 30 && dur <= 60;
  if (band === '60+ min') return dur > 60;
  return true;
}

export function computeResults(pods, query, filters) {
  const q = String(query || '').toLowerCase().trim();
  const rawTerms = q.match(/[\p{L}\p{N}]+/gu) || [];
  const meaningful = rawTerms.filter((t) => {
    if (STOP_WORDS.has(t)) return false;
    return t.length >= 2;
  });

  let list = pods.filter((p) => {
    if (filters.topic) {
      const matchTopic =
        p.topics.includes(filters.topic) ||
        p.category === filters.topic ||
        (filters.topic === 'Language' && p.category.toLowerCase().includes('learning'));
      if (!matchTopic) return false;
    }
    if (filters.difficulty && p.difficulty !== filters.difficulty) return false;
    if (filters.language && p.language !== filters.language) return false;
    if (!matchDur(p.dur, filters.duration)) return false;
    return true;
  });

  if (meaningful.length > 0 && !filters.topic && !filters.language && !filters.difficulty && !filters.duration) {
    list = list.filter((p) => {
      const hay = `${p.name} ${p.host} ${p.category} ${p.countryLabel} ${p.language} ${p.desc} ${p.topics.join(' ')}`.toLowerCase();
      return meaningful.some((t) => hay.includes(t));
    });
  } else if (meaningful.length > 0) {
    const refined = list.filter((p) => {
      const hay = `${p.name} ${p.host} ${p.category} ${p.countryLabel} ${p.language} ${p.desc} ${p.topics.join(' ')}`.toLowerCase();
      return meaningful.some((t) => hay.includes(t));
    });
    // Keep strict filter match if query only expressed already-parsed facets, otherwise apply keyword check
    const queryHasUnparsedTerms = meaningful.some((t) => {
      const parsedStr = `${filters.topic || ''} ${filters.difficulty || ''} ${filters.language || ''}`.toLowerCase();
      return !parsedStr.includes(t);
    });
    if (queryHasUnparsedTerms) {
      list = refined;
    }
  }

  return list;
}
