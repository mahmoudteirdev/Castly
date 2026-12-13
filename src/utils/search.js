const STOP_WORDS = new Set([
  'beginner', 'beginners', 'advanced', 'expert', 'intermediate',
  'english', 'german', 'deutsch', 'spanish', 'espanol', 'french', 'japanese', 'nihongo', 'portuguese', 'arabic',
  'under', 'over', 'minutes', 'minute', 'min', 'hour', 'hours',
  'podcast', 'podcasts', 'show', 'shows', 'episode', 'episodes',
  'find', 'want', 'about', 'learning', 'learn', 'something', 'inspiring',
  'best', 'good', 'great', 'from', 'with', 'that', 'this', 'your', 'for', 'the', 'and',
  'morning', 'commute', 'today',
  'أريد', 'اريد', 'أفضل', 'افضل', 'بودكاست', 'حلقات', 'حلقة', 'برنامج', 'برامج',
  'تعلم', 'تعلّم', 'لتعلم', 'عربي', 'العربية', 'عربية', 'إنجليزي', 'الإنجليزية',
  'أقل', 'اقل', 'من', 'في', 'عن', 'على', 'دقيقة', 'دقائق', 'للمبتدئين', 'مبتدئ', 'متقدم', 'متوسط',
]);

export function parseQuery(raw) {
  const q = String(raw || '').toLowerCase();
  const f = { topic: null, difficulty: null, language: null, duration: null };

  if (/\b(beginner|start|intro|basic|new to|zero)\b|مبتدئ|للمبتدئين|من الصفر|بداية/.test(q)) f.difficulty = 'Beginner';
  else if (/\b(advanced|expert|deep|technical)\b|متقدم|متعمق|احتراف/.test(q)) f.difficulty = 'Advanced';
  else if (/\bintermediate\b|متوسط/.test(q)) f.difficulty = 'Intermediate';

  if (/german|deutsch|الألمانية|ألمانية|ألماني/.test(q)) f.language = 'German';
  else if (/spanish|español|espanol|الإسبانية|إسبانية|إسباني/.test(q)) f.language = 'Spanish';
  else if (/french|français|francais|الفرنسية|فرنسية|فرنسي/.test(q)) f.language = 'French';
  else if (/japanese|nihongo|日本語|اليابانية|يابانية|ياباني/.test(q)) f.language = 'Japanese';
  else if (/portuguese|português|brazil|البرتغالية|برتغالية/.test(q)) f.language = 'Portuguese';
  else if (/arabic|العربية|عربي|عربية/.test(q)) f.language = 'Arabic';
  else if (/english|الإنجليزية|إنجليزي|انجليزي/.test(q)) f.language = 'English';

  if (/\b(ai|artificial intelligence|machine learning|agents|llm)\b|ذكاء اصطناعي|الذكاء الاصطناعي|تعلم الآلة/.test(q)) f.topic = 'Artificial Intelligence';
  else if (/startup|founder|venture|vc|fundraising|ريادة|شركات ناشئة/.test(q)) f.topic = 'Startups';
  else if (/business|entrepreneur|finance|investing|market|أعمال|تجارة|اقتصاد|بزنس/.test(q)) f.topic = 'Business';
  else if (/technology|tech|software|programming|robotics|cyber|تقنية|التقنية|تكنولوجيا|برمجة/.test(q)) f.topic = 'Technology';
  else if (/psychology|mind|brain|نفس|علم النفس/.test(q)) f.topic = 'Psychology';
  else if (/science|physics|biology|علوم|علمي|فيزياء/.test(q)) f.topic = 'Science';
  else if (/news|journalism|briefing|أخبار|اخبار/.test(q)) f.topic = 'News';
  else if (/crime|جريمة|جرائم/.test(q)) f.topic = 'True Crime';
  else if (/comedy|funny|humor|كوميديا|ضحك/.test(q)) f.topic = 'Comedy';
  else if (/culture|history|art|books|ثقافة|تاريخ|كتب/.test(q)) f.topic = 'Culture';
  else if (/society|story|stories|مجتمع|قصص/.test(q)) f.topic = 'Society';
  else if (/language|لغة|لغات/.test(q)) f.topic = 'Language';

  if (/under 15|<15|15 min|short|أقل من 15|15 دقيقة/.test(q)) f.duration = '<15 min';
  else if (/under 30|<= 30|30 min|half hour|أقل من 30|30 دقيقة/.test(q)) f.duration = '<= 30 min';
  else if (/30–60|30-60|hour|60 min|60 دقيقة|ساعة/.test(q)) f.duration = '30–60 min';
  else if (/over 60|60\+|long|أكثر من 60/.test(q)) f.duration = '60+ min';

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

export function computeResults(pods, query, filters, { preferredLanguage = null } = {}) {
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

  const buildHay = (p) =>
    `${p.name} ${p.nameAr || ''} ${p.host} ${p.hostAr || ''} ${p.category} ${p.countryLabel} ${p.language} ${p.desc} ${p.descAr || ''} ${p.topics.join(' ')}`.toLowerCase();

  if (meaningful.length > 0 && !filters.topic && !filters.language && !filters.difficulty && !filters.duration) {
    list = list.filter((p) => {
      const hay = buildHay(p);
      return meaningful.some((t) => hay.includes(t));
    });
  } else if (meaningful.length > 0) {
    const refined = list.filter((p) => {
      const hay = buildHay(p);
      return meaningful.some((t) => hay.includes(t));
    });
    const queryHasUnparsedTerms = meaningful.some((t) => {
      const parsedStr = `${filters.topic || ''} ${filters.difficulty || ''} ${filters.language || ''}`.toLowerCase();
      return !parsedStr.includes(t);
    });
    if (queryHasUnparsedTerms) {
      list = refined;
    }
  }

  if (preferredLanguage) {
    list = list.slice().sort((a, b) => (b.language === preferredLanguage ? 1 : 0) - (a.language === preferredLanguage ? 1 : 0));
  }

  return list;
}
