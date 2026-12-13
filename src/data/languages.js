export const LANGUAGES_LIST = [
  { id: 'de', label: 'German', native: 'Deutsch', showId: 'langsam', speechLang: 'de-DE' },
  { id: 'es', label: 'Spanish', native: 'Español', showId: 'cafemadrid', speechLang: 'es-ES' },
  { id: 'fr', label: 'French', native: 'Français', showId: 'paris', speechLang: 'fr-FR' },
  { id: 'ja', label: 'Japanese', native: '日本語', showId: 'nihongo', speechLang: 'ja-JP' },
  { id: 'ar', label: 'Arabic', native: 'العربية', showId: 'ramallah', speechLang: 'ar-SA' },
];

export const LESSONS_DATA = {
  de: {
    Beginner: {
      title: 'At the café',
      note: 'Slow, clear speech — ideal for absolute beginners.',
      dialogue: [
        { t: 'Guten Morgen! Wie geht es dir?', e: 'Good morning! How are you?', key: [{ w: 'Guten Morgen', tr: 'good morning' }, { w: 'wie geht es dir', tr: 'how are you' }] },
        { t: 'Mir geht es gut, danke. Und dir?', e: "I'm well, thank you. And you?", key: [{ w: 'danke', tr: 'thank you' }, { w: 'gut', tr: 'good / well' }] },
        { t: 'Sehr gut. Möchtest du einen Kaffee?', e: 'Very good. Would you like a coffee?', key: [{ w: 'möchtest du', tr: 'would you like' }, { w: 'Kaffee', tr: 'coffee' }] },
        { t: 'Ja, gerne. Einen Kaffee, bitte.', e: 'Yes, gladly. One coffee, please.', key: [{ w: 'gerne', tr: 'gladly' }, { w: 'bitte', tr: 'please' }] },
        { t: 'Das macht drei Euro.', e: "That's three euros.", key: [{ w: 'drei', tr: 'three' }, { w: 'Euro', tr: 'euro' }] },
      ],
      vocab: [
        { term: 'Guten Morgen', tr: 'good morning' },
        { term: 'danke', tr: 'thank you' },
        { term: 'bitte', tr: 'please' },
        { term: 'Kaffee', tr: 'coffee' },
        { term: 'gerne', tr: 'gladly' },
        { term: 'gut', tr: 'good' },
      ],
      phrases: [
        { p: 'Wie geht es dir?', tr: 'How are you?' },
        { p: 'Möchtest du …?', tr: 'Would you like …?' },
        { p: 'Das macht … Euro.', tr: "That's … euros." },
      ],
    },
    Intermediate: {
      title: 'Making weekend plans',
      note: 'Natural pace with everyday vocabulary.',
      dialogue: [
        { t: 'Hast du am Wochenende schon etwas vor?', e: 'Do you have plans this weekend yet?', key: [{ w: 'Wochenende', tr: 'weekend' }, { w: 'etwas vor', tr: 'plans / something on' }] },
        { t: 'Noch nicht. Vielleicht gehe ich wandern.', e: 'Not yet. Maybe I will go hiking.', key: [{ w: 'vielleicht', tr: 'maybe' }, { w: 'wandern', tr: 'to hike' }] },
        { t: 'Gute Idee! Das Wetter soll schön werden.', e: 'Good idea! The weather is supposed to be nice.', key: [{ w: 'Wetter', tr: 'weather' }, { w: 'schön', tr: 'nice / beautiful' }] },
        { t: 'Dann treffen wir uns am Samstag.', e: "Then let's meet on Saturday.", key: [{ w: 'treffen', tr: 'to meet' }, { w: 'Samstag', tr: 'Saturday' }] },
      ],
      vocab: [
        { term: 'Wochenende', tr: 'weekend' },
        { term: 'vielleicht', tr: 'maybe' },
        { term: 'wandern', tr: 'to hike' },
        { term: 'Wetter', tr: 'weather' },
        { term: 'treffen', tr: 'to meet' },
      ],
      phrases: [
        { p: 'Hast du … vor?', tr: 'Do you have … planned?' },
        { p: 'Gute Idee!', tr: 'Good idea!' },
        { p: 'Dann treffen wir uns …', tr: 'Then we meet …' },
      ],
    },
    Advanced: {
      title: 'A radio interview',
      note: 'Fast native speech and abstract vocabulary.',
      dialogue: [
        { t: 'Wie hat sich die Branche Ihrer Meinung nach verändert?', e: 'How, in your opinion, has the industry changed?', key: [{ w: 'Branche', tr: 'industry / sector' }, { w: 'Meinung', tr: 'opinion' }] },
        { t: 'Die Digitalisierung hat alles grundlegend beschleunigt.', e: 'Digitalisation has fundamentally accelerated everything.', key: [{ w: 'Digitalisierung', tr: 'digitalisation' }, { w: 'beschleunigt', tr: 'accelerated' }] },
        { t: 'Dennoch bleiben Vertrauen und Qualität entscheidend.', e: 'Nevertheless, trust and quality remain decisive.', key: [{ w: 'Vertrauen', tr: 'trust' }, { w: 'entscheidend', tr: 'decisive' }] },
      ],
      vocab: [
        { term: 'Branche', tr: 'industry' },
        { term: 'Meinung', tr: 'opinion' },
        { term: 'beschleunigt', tr: 'accelerated' },
        { term: 'Vertrauen', tr: 'trust' },
        { term: 'entscheidend', tr: 'decisive' },
      ],
      phrases: [
        { p: 'Ihrer Meinung nach', tr: 'in your opinion' },
        { p: 'grundlegend', tr: 'fundamentally' },
        { p: 'Dennoch bleibt …', tr: 'Nevertheless … remains' },
      ],
    },
  },
  es: {
    Beginner: {
      title: 'At the café',
      note: 'Clear, slow Spanish for beginners.',
      dialogue: [
        { t: '¡Buenos días! ¿Cómo estás?', e: 'Good morning! How are you?', key: [{ w: 'Buenos días', tr: 'good morning' }, { w: 'cómo estás', tr: 'how are you' }] },
        { t: 'Muy bien, gracias. ¿Y tú?', e: 'Very well, thanks. And you?', key: [{ w: 'gracias', tr: 'thank you' }, { w: 'muy bien', tr: 'very well' }] },
        { t: '¿Quieres un café?', e: 'Do you want a coffee?', key: [{ w: 'quieres', tr: 'you want' }, { w: 'café', tr: 'coffee' }] },
        { t: 'Sí, por favor.', e: 'Yes, please.', key: [{ w: 'por favor', tr: 'please' }] },
      ],
      vocab: [
        { term: 'Buenos días', tr: 'good morning' },
        { term: 'gracias', tr: 'thank you' },
        { term: 'por favor', tr: 'please' },
        { term: 'café', tr: 'coffee' },
      ],
      phrases: [
        { p: '¿Cómo estás?', tr: 'How are you?' },
        { p: '¿Quieres …?', tr: 'Do you want …?' },
      ],
    },
    Intermediate: {
      title: 'Weekend in Madrid',
      note: 'Everyday conversational pace.',
      dialogue: [
        { t: '¿Qué planes tienes para este sábado?', e: 'What plans do you have for this Saturday?', key: [{ w: 'planes', tr: 'plans' }, { w: 'sábado', tr: 'Saturday' }] },
        { t: 'Voy al museo por la mañana y luego a caminar.', e: "I'm going to the museum in the morning and then for a walk.", key: [{ w: 'museo', tr: 'museum' }, { w: 'caminar', tr: 'to walk' }] },
        { t: '¡Qué buen plan! Nos vemos a las cinco.', e: 'What a great plan! See you at five.', key: [{ w: 'buen plan', tr: 'great plan' }, { w: 'nos vemos', tr: 'see you' }] },
      ],
      vocab: [
        { term: 'planes', tr: 'plans' },
        { term: 'sábado', tr: 'Saturday' },
        { term: 'museo', tr: 'museum' },
        { term: 'caminar', tr: 'to walk' },
      ],
      phrases: [
        { p: '¿Qué planes tienes…?', tr: 'What plans do you have…?' },
        { p: 'Nos vemos a las…', tr: 'See you at…' },
      ],
    },
    Advanced: {
      title: 'Podcast studio debate',
      note: 'Natural speed with idiomatic expressions.',
      dialogue: [
        { t: 'Sin embargo, el modelo de negocio ha cambiado por completo.', e: 'However, the business model has changed completely.', key: [{ w: 'sin embargo', tr: 'however' }, { w: 'modelo de negocio', tr: 'business model' }] },
        { t: 'La clave está en la confianza del oyente a largo plazo.', e: 'The key lies in long-term listener trust.', key: [{ w: 'confianza', tr: 'trust' }, { w: 'oyente', tr: 'listener' }] },
      ],
      vocab: [
        { term: 'sin embargo', tr: 'however' },
        { term: 'confianza', tr: 'trust' },
        { term: 'oyente', tr: 'listener' },
      ],
      phrases: [
        { p: 'a largo plazo', tr: 'in the long run' },
        { p: 'La clave está en…', tr: 'The key lies in…' },
      ],
    },
  },
  fr: {
    Beginner: {
      title: 'At the café',
      note: 'Gentle, clear French for beginners.',
      dialogue: [
        { t: 'Bonjour ! Comment ça va ?', e: "Hello! How's it going?", key: [{ w: 'Bonjour', tr: 'hello' }, { w: 'ça va', tr: 'it goes / okay' }] },
        { t: 'Ça va bien, merci. Et toi ?', e: 'It goes well, thanks. And you?', key: [{ w: 'merci', tr: 'thank you' }, { w: 'bien', tr: 'well' }] },
        { t: 'Tu veux un café ?', e: 'Do you want a coffee?', key: [{ w: 'tu veux', tr: 'you want' }, { w: 'café', tr: 'coffee' }] },
        { t: "Oui, s'il te plaît.", e: 'Yes, please.', key: [{ w: "s'il te plaît", tr: 'please' }] },
      ],
      vocab: [
        { term: 'Bonjour', tr: 'hello' },
        { term: 'merci', tr: 'thank you' },
        { term: "s'il te plaît", tr: 'please' },
        { term: 'café', tr: 'coffee' },
      ],
      phrases: [
        { p: 'Comment ça va ?', tr: "How's it going?" },
        { p: 'Tu veux … ?', tr: 'Do you want …?' },
      ],
    },
    Intermediate: {
      title: 'Meeting in Paris',
      note: 'Natural speed in everyday French.',
      dialogue: [
        { t: 'On se retrouve près de la gare vers midi ?', e: 'Shall we meet near the station around noon?', key: [{ w: 'se retrouver', tr: 'to meet up' }, { w: 'gare', tr: 'train station' }] },
        { t: "D'accord, j'apporterai les notes du projet.", e: "Okay, I'll bring the project notes.", key: [{ w: "d'accord", tr: 'agreed / okay' }, { w: 'notes', tr: 'notes' }] },
        { t: 'Parfait, à tout à l’heure !', e: 'Perfect, see you soon!', key: [{ w: 'parfait', tr: 'perfect' }, { w: 'à tout à l’heure', tr: 'see you shortly' }] },
      ],
      vocab: [
        { term: 'gare', tr: 'station' },
        { term: "d'accord", tr: 'okay' },
        { term: 'parfait', tr: 'perfect' },
      ],
      phrases: [
        { p: 'On se retrouve… ?', tr: 'Shall we meet…?' },
        { p: 'À tout à l’heure', tr: 'See you shortly' },
      ],
    },
    Advanced: {
      title: 'Tech & society panel',
      note: 'Nuanced arguments and formal connectors.',
      dialogue: [
        { t: 'Il faut néanmoins distinguer la vitesse technique de l’adoption réelle.', e: 'We must nevertheless distinguish technical speed from real adoption.', key: [{ w: 'néanmoins', tr: 'nevertheless' }, { w: 'distinguer', tr: 'to distinguish' }] },
        { t: 'C’est précisément ce que montrent nos données européennes.', e: 'That is precisely what our European data shows.', key: [{ w: 'précisément', tr: 'precisely' }, { w: 'données', tr: 'data' }] },
      ],
      vocab: [
        { term: 'néanmoins', tr: 'nevertheless' },
        { term: 'distinguer', tr: 'to distinguish' },
        { term: 'données', tr: 'data' },
      ],
      phrases: [
        { p: 'Il faut néanmoins…', tr: 'One must nevertheless…' },
        { p: 'C’est précisément…', tr: 'That is precisely…' },
      ],
    },
  },
  ja: {
    Beginner: {
      title: 'At the café',
      note: 'Romaji included — perfect for starting out.',
      dialogue: [
        { t: 'おはようございます (Ohayō gozaimasu)', e: 'Good morning', key: [{ w: 'おはよう', tr: 'good morning' }] },
        { t: 'げんきですか？ (Genki desu ka?)', e: 'How are you?', key: [{ w: 'げんき', tr: 'well / healthy' }] },
        { t: 'コーヒーをのみますか？ (Kōhī o nomimasu ka?)', e: 'Will you drink coffee?', key: [{ w: 'コーヒー', tr: 'coffee' }, { w: 'のみます', tr: 'to drink' }] },
        { t: 'はい、おねがいします (Hai, onegai shimasu)', e: 'Yes, please.', key: [{ w: 'おねがいします', tr: 'please' }] },
      ],
      vocab: [
        { term: 'おはよう', tr: 'good morning' },
        { term: 'げんき', tr: 'well' },
        { term: 'コーヒー', tr: 'coffee' },
        { term: 'おねがいします', tr: 'please' },
      ],
      phrases: [
        { p: 'げんきですか？', tr: 'How are you?' },
        { p: '〜をのみますか？', tr: 'Will you drink …?' },
      ],
    },
    Intermediate: {
      title: 'Exploring Tokyo',
      note: 'Polite conversational Japanese.',
      dialogue: [
        { t: 'しゅうまつはどこへいきますか？ (Shūmatsu wa doko e ikimasu ka?)', e: 'Where are you going this weekend?', key: [{ w: 'しゅうまつ', tr: 'weekend' }, { w: 'いきます', tr: 'to go' }] },
        { t: 'しぶやのほんやにいくよていです (Shibuya no honya ni iku yotei desu)', e: 'I plan to go to a bookstore in Shibuya.', key: [{ w: 'ほんや', tr: 'bookstore' }, { w: 'よてい', tr: 'plan' }] },
      ],
      vocab: [
        { term: 'しゅうまつ', tr: 'weekend' },
        { term: 'ほんや', tr: 'bookstore' },
        { term: 'よてい', tr: 'plan' },
      ],
      phrases: [
        { p: '〜へいきますか？', tr: 'Are you going to…?' },
        { p: '〜よていです', tr: 'I plan to…' },
      ],
    },
    Advanced: {
      title: 'Robotics studio report',
      note: 'Professional tech Japanese.',
      dialogue: [
        { t: 'しんらいせいがもっともじゅうようなかだいです (Shinraisei ga mottomo jūyō na kadai desu)', e: 'Reliability is the most important challenge.', key: [{ w: 'しんらいせい', tr: 'reliability' }, { w: 'かだい', tr: 'challenge' }] },
        { t: 'げんばでのけんしょうをつづけています (Genba de no kenshō o tsuzukete imasu)', e: 'We are continuing verification in the field.', key: [{ w: 'げんば', tr: 'field / site' }, { w: 'けんしょう', tr: 'verification' }] },
      ],
      vocab: [
        { term: 'しんらいせい', tr: 'reliability' },
        { term: 'かだい', tr: 'challenge' },
        { term: 'けんしょう', tr: 'verification' },
      ],
      phrases: [
        { p: 'もっともじゅうような…', tr: 'the most important…' },
        { p: '〜をつづけています', tr: 'continuing to…' },
      ],
    },
  },
  ar: {
    Beginner: {
      title: 'At the café',
      note: 'Arabic with transliteration for beginners.',
      dialogue: [
        { t: 'صباح الخير (Sabah al-kheir)', e: 'Good morning', key: [{ w: 'صباح الخير', tr: 'good morning' }] },
        { t: 'كيف حالك؟ (Kayfa haluk?)', e: 'How are you?', key: [{ w: 'كيف حالك', tr: 'how are you' }] },
        { t: 'هل تريد قهوة؟ (Hal turid qahwa?)', e: 'Do you want coffee?', key: [{ w: 'قهوة', tr: 'coffee' }] },
        { t: 'نعم، من فضلك (Na’am, min fadlik)', e: 'Yes, please.', key: [{ w: 'من فضلك', tr: 'please' }] },
      ],
      vocab: [
        { term: 'صباح الخير', tr: 'good morning' },
        { term: 'كيف حالك', tr: 'how are you' },
        { term: 'قهوة', tr: 'coffee' },
        { term: 'من فضلك', tr: 'please' },
      ],
      phrases: [
        { p: 'كيف حالك؟', tr: 'How are you?' },
        { p: 'هل تريد …؟', tr: 'Do you want …?' },
      ],
    },
    Intermediate: {
      title: 'City & culture walk',
      note: 'Clear Modern Standard Arabic.',
      dialogue: [
        { t: 'ما هي خططك لعطلة نهاية الأسبوع؟ (Ma hiya khutatuk li-utlat nihayat al-usbu?)', e: 'What are your plans for the weekend?', key: [{ w: 'خطط', tr: 'plans' }, { w: 'نهاية الأسبوع', tr: 'weekend' }] },
        { t: 'سأزور السوق القديم وأستمع إلى بودكاست جديد (Sa-azur al-suq al-qadim)', e: 'I will visit the old market and listen to a new podcast.', key: [{ w: 'السوق', tr: 'market' }, { w: 'جديد', tr: 'new' }] },
      ],
      vocab: [
        { term: 'خطط', tr: 'plans' },
        { term: 'نهاية الأسبوع', tr: 'weekend' },
        { term: 'السوق', tr: 'market' },
        { term: 'جديد', tr: 'new' },
      ],
      phrases: [
        { p: 'ما هي خططك…؟', tr: 'What are your plans…?' },
        { p: 'سأزور…', tr: 'I will visit…' },
      ],
    },
    Advanced: {
      title: 'Enterprise & innovation interview',
      note: 'Media Arabic for discussions and commentary.',
      dialogue: [
        { t: 'الاعتمادية وبناء الثقة هما الأساس في أي منتج تقني (Al-i’timadiyya wa bina’ al-thiqa)', e: 'Reliability and building trust are the foundation of any tech product.', key: [{ w: 'الاعتمادية', tr: 'reliability' }, { w: 'الثقة', tr: 'trust' }] },
        { t: 'لذلك نركز على الجودة المستدامة قبل التوسع السريع (Nuraqqiz ala al-jawda)', e: 'Therefore we focus on sustainable quality before rapid expansion.', key: [{ w: 'الجودة', tr: 'quality' }, { w: 'التوسع', tr: 'expansion' }] },
      ],
      vocab: [
        { term: 'الاعتمادية', tr: 'reliability' },
        { term: 'الثقة', tr: 'trust' },
        { term: 'الجودة', tr: 'quality' },
        { term: 'التوسع', tr: 'expansion' },
      ],
      phrases: [
        { p: 'هما الأساس في…', tr: 'are the foundation of…' },
        { p: 'لذلك نركز على…', tr: 'Therefore we focus on…' },
      ],
    },
  },
};
