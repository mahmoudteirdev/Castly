import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { INITIAL_PODS, INITIAL_REVIEWS } from '../data/podcasts';
import { INITIAL_EPISODES, POD_EPISODES_MAP } from '../data/episodes';
import { LANGUAGES_LIST, LESSONS_DATA } from '../data/languages';
import { STORY_STEPS } from '../data/intelligence';
import { cover, durLabel, mono } from '../utils/format';
import { motionAllowed } from '../utils/motion';
import { parseQuery } from '../utils/search';
import { loadPersistedState, savePersistedState } from '../utils/storage';
import { buildHash, parseHash } from '../utils/router';
import { createStore } from '../utils/store';
import { speakText, stopSpeech } from '../utils/audioEngine';
import { assistantReply, episodeReply, queryAiOrFallback, synthesizeCrossShow } from '../utils/aiClient';
import { fetchAllPodcastEpisodes, inspectRssFeed, lookupLiveEpisodes } from '../utils/podcastApi';
import { classifyEpisodeAccess } from '../utils/rssHelpers';
import { promptCastMedia } from '../utils/castUtils';
import { parseOpml } from '../utils/opml';
import { createTranslator, translateCategory } from '../i18n/translations';
import { createPhrase } from '../i18n/phrases';
import { localizeCountry, localizeDuration, localizeFrequency, localizeGrowth, localizeLanguage } from '../utils/languageUtils';
import { loadCloudUserState, saveCloudUserState, supabase } from '../utils/supabase';

const CastlyContext = createContext(null);

const DEFAULT_COLLECTIONS = [
  { id: 'c1', name: 'My AI Journey', items: ['llm', 'agents'] },
  { id: 'c2', name: 'Weekend Listening', items: ['startups'] },
];

/** Adds a bot message to a conversation, then keeps replacing it as more of the answer arrives. */
function growingReply(setMessages) {
  let started = false;
  return (text, extra) => {
    const first = !started;
    started = true;
    setMessages((prev) => {
      if (first) return [...prev, { role: 'bot', text, ...extra }];
      // The conversation was cleared while the answer was arriving
      if (prev[prev.length - 1]?.role !== 'bot') return prev;
      return [...prev.slice(0, -1), { role: 'bot', text, ...extra }];
    });
  };
}

export function CastlyProvider({ children }) {
  const persisted = useMemo(() => loadPersistedState(), []);
  const initialRoute = useMemo(() => (typeof window !== 'undefined' ? parseHash(window.location.hash) : { screen: 'home' }), []);

  // Catalog state (always merge built-in INITIAL_PODS metadata updates alongside custom/persisted shows)
  const [pods, setPods] = useState(() => {
    if (!persisted?.pods?.length) return INITIAL_PODS;
    const savedById = Object.fromEntries(persisted.pods.map((p) => [p.id, p]));
    const builtInIds = new Set(INITIAL_PODS.map((p) => p.id));
    const mergedBuiltIn = INITIAL_PODS.map((p) => (savedById[p.id] ? { ...savedById[p.id], ...p } : p));
    const customOnly = persisted.pods.filter((p) => !builtInIds.has(p.id));
    return [...customOnly, ...mergedBuiltIn];
  });
  const [episodes, setEpisodes] = useState(() => {
    if (!persisted?.episodes) return INITIAL_EPISODES;
    const next = { ...persisted.episodes };
    Object.keys(INITIAL_EPISODES).forEach((id) => {
      next[id] = { ...(next[id] || {}), ...INITIAL_EPISODES[id] };
    });
    return next;
  });
  const [podEpisodesMap, setPodEpisodesMap] = useState(() =>
    persisted?.podEpisodesMap ? { ...persisted.podEpisodesMap, ...POD_EPISODES_MAP } : POD_EPISODES_MAP
  );

  // Navigation & view state
  const [screen, setScreen] = useState(initialRoute.screen || 'home');
  const [query, setQuery] = useState(initialRoute.query || '');
  const [filters, setFilters] = useState(() =>
    initialRoute.screen === 'search' && initialRoute.query ? parseQuery(initialRoute.query) : { topic: null, difficulty: null, language: null, duration: null }
  );
  const [country, setCountry] = useState(initialRoute.country || null);
  const [podId, setPodId] = useState(initialRoute.podId || 'signal');
  const [epId, setEpId] = useState(initialRoute.epId || 'agents');
  const [feature, setFeature] = useState(initialRoute.feature || null);

  // User library & learning state
  const [saved, setSaved] = useState(() => persisted?.saved || {});
  const [following, setFollowing] = useState(() => persisted?.following || {});
  const [done, setDone] = useState(() => persisted?.done || { b1: true, b2: true, i1: true });
  const [collections, setCollections] = useState(() => persisted?.collections || DEFAULT_COLLECTIONS);
  const [history, setHistory] = useState(() => persisted?.history || []);
  const [reviews, setReviews] = useState(() => persisted?.reviews || INITIAL_REVIEWS);

  // Auth & profile state
  const [cloudUserId, setCloudUserId] = useState(null);
  const cloudReadyRef = useRef(false);
  const [signedIn, setSignedIn] = useState(() => Boolean(persisted?.signedIn));
  const [userName, setUserName] = useState(() => persisted?.userName || '');
  const [userEmail, setUserEmail] = useState(() => persisted?.userEmail || '');
  const [authMode, setAuthMode] = useState('signin');
  const [selectedPlan, setSelectedPlan] = useState('Free');
  const [onbStep, setOnbStep] = useState(0);
  const [interests, setInterests] = useState(() => persisted?.interests || {});
  const [langsPref, setLangsPref] = useState(() => persisted?.langsPref || {});
  const [goals, setGoals] = useState(() => persisted?.goals || {});
  const [streak, setStreak] = useState(() => persisted?.streak || 7);
  const [lastActiveDate, setLastActiveDate] = useState(() => persisted?.lastActiveDate || '');

  // Topic Universe
  const [topicL1, setTopicL1] = useState('Technology');
  const [topicL2, setTopicL2] = useState('Artificial Intelligence');

  // Interface language (en LTR | ar RTL)
  const [lang, setLang] = useState(() => (persisted?.lang === 'ar' ? 'ar' : 'en'));
  const t = useMemo(() => createTranslator(lang), [lang]);
  const toggleLang = useCallback(() => {
    setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));
  }, []);

  // Episode player & transcript state
  const [defaultSpeed, setDefaultSpeed] = useState(() => persisted?.defaultSpeed || 1);
  const [smartSkipEnabled, setSmartSkipEnabled] = useState(() => Boolean(persisted?.smartSkipEnabled));
  const [playStore] = useState(() =>
    createStore({
      pos: 0,
      dur: null,
      playing: false,
      speed: persisted?.defaultSpeed || 1,
      status: 'idle',
      error: '',
      volume: typeof persisted?.volume === 'number' ? persisted.volume : 1,
      muted: false,
    })
  );
  const setPlay = playStore.set;
  const volume = useSyncExternalStore(playStore.subscribe, () => playStore.get().volume);
  const [transcriptExpanded, setTranscriptExpanded] = useState(false);
  const [episodesLoadingFor, setEpisodesLoadingFor] = useState(null);

  // Language Learning
  const [langId, setLangId] = useState('de');
  const [langLevel, setLangLevel] = useState('Beginner');
  const [activeLine, setActiveLine] = useState(0);
  const [showTrans, setShowTrans] = useState(false);
  const [lessonPlaying, setLessonPlaying] = useState(false);
  const [vocab, setVocab] = useState(() => persisted?.vocab || {});

  // Intelligence feature states
  const [mood, setMood] = useState(null);
  const [personId, setPersonId] = useState('chenwu');
  const [debateId, setDebateId] = useState('jobs');
  const [rouletteId, setRouletteId] = useState(null);
  const [rouletteDisplay, setRouletteDisplay] = useState('');
  const [spinning, setSpinning] = useState(false);
  const [cmpA, setCmpA] = useState('agents');
  const [cmpB, setCmpB] = useState('startups');
  const [notesEp, setNotesEp] = useState('agents');
  const [notesChecks, setNotesChecks] = useState({});
  const [cmpPodA, setCmpPodA] = useState('signal');
  const [cmpPodB, setCmpPodB] = useState('operator');
  const [explainEp, setExplainEp] = useState('agents');
  const [explainLevel, setExplainLevel] = useState('Beginner');
  const [audioEp, setAudioEp] = useState('agents');
  const [audioPos, setAudioPos] = useState(0);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [briefingPlaying, setBriefingPlaying] = useState(false);
  const [briefingPos, setBriefingPos] = useState(0);
  const [mpTopic, setMpTopic] = useState('Artificial Intelligence');
  const [radarFilter, setRadarFilter] = useState('All');
  const [topicAlerts, setTopicAlerts] = useState(() => persisted?.topicAlerts || { 'Artificial Intelligence': true, Startups: true });
  const [joinedChallenges, setJoinedChallenges] = useState(() => persisted?.joinedChallenges || {});
  const [eventRsvps, setEventRsvps] = useState(() => persisted?.eventRsvps || {});

  // Cross-show Q&A, Episode Chat, Global Assistant
  const [chat, setChat] = useState([]);
  const [chatDraft, setChatDraft] = useState('');
  const [chatBusy, setChatBusy] = useState(false);
  const [asst, setAsst] = useState([]);
  const [asstDraft, setAsstDraft] = useState('');
  const [asstOpen, setAsstOpen] = useState(false);
  const [asstBusy, setAsstBusy] = useState(false);
  const [crossQ, setCrossQ] = useState('');
  const [crossAnswer, setCrossAnswer] = useState('');
  const [crossCites, setCrossCites] = useState([]);
  const [crossBusy, setCrossBusy] = useState(false);

  // Library, Modals, Bookings, Applications, Creator Studio, Story, Toast
  const [libTab, setLibTab] = useState('saved');
  const [colPickerOpen, setColPickerOpen] = useState(false);
  const [colPickerEp, setColPickerEp] = useState(null);
  const [newColName, setNewColName] = useState('');
  const [bookings, setBookings] = useState(() => persisted?.bookings || {});
  const [applications, setApplications] = useState(() => persisted?.applications || {});
  const [creatorPodId, setCreatorPodId] = useState('signal');
  const [creatorTab, setCreatorTab] = useState('dashboard');
  const [submitStep, setSubmitStep] = useState(0);
  const [submitUrl, setSubmitUrl] = useState('');
  const [submitTitle, setSubmitTitle] = useState('');
  const [submitCat, setSubmitCat] = useState('Technology');
  const [storyOpen, setStoryOpen] = useState(false);
  const [storyStep, setStoryStep] = useState(0);
  const [gemsSort, setGemsSort] = useState('gem');
  const [toastMsg, setToastMsg] = useState('');
  const [reviewDraft, setReviewDraft] = useState('');
  const [reviewStars, setReviewStars] = useState(5);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Timers refs for leak-free cleanup
  const playerTimerRef = useRef(null);
  const audioSumTimerRef = useRef(null);
  const briefingTimerRef = useRef(null);
  const lessonTimerRef = useRef(null);
  const rouletteTimerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const htmlAudioRef = useRef(null);
  const htmlAudioEpRef = useRef(null);
  const pendingSeekRef = useRef(null);
  const fullLoadedPodsRef = useRef(new Set());

  const podById = useMemo(() => {
    const map = {};
    pods.forEach((p, idx) => {
      map[p.id] = { ...p, _i: idx };
    });
    return map;
  }, [pods]);

  const decoPod = useCallback(
    (p) => {
      if (!p) return null;
      const idx = p._i ?? pods.findIndex((x) => x.id === p.id);
      const c = cover(idx >= 0 ? idx : 0);
      const displayName = lang === 'ar' && p.nameAr ? p.nameAr : p.name;
      const displayHost = lang === 'ar' && p.hostAr ? p.hostAr : p.host;
      const rawDesc = lang === 'ar' && p.descAr ? p.descAr : p.desc;
      const displayDesc =
        rawDesc ||
        (lang === 'ar'
          ? `${translateCategory('ar', p.category)} · ${displayHost} · ${p.episodes || 1} حلقة`
          : `${p.category} · ${displayHost} (${p.episodes || 1} episodes)`);
      return {
        ...p,
        name: displayName,
        host: displayHost,
        desc: displayDesc,
        mono: mono(displayName),
        coverBg: c.bg,
        coverFg: c.fg,
        durLabel: lang === 'ar' ? localizeDuration('ar', p.dur) : durLabel(p.dur),
        countryLabel: localizeCountry(lang, p.countryLabel || p.geo),
        languageLabel: localizeLanguage(lang, p.language),
        freqLabel: localizeFrequency(lang, p.freq),
        growthLabel: localizeGrowth(lang, p.growth),
      };
    },
    [pods, lang]
  );

  const toast = useCallback((msg, params) => {
    setToastMsg(createPhrase(lang)(msg, params));
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(''), 2500);
  }, [lang]);

  const clearSecondaryTimers = useCallback(() => {
    if (audioSumTimerRef.current) {
      clearInterval(audioSumTimerRef.current);
      audioSumTimerRef.current = null;
    }
    if (briefingTimerRef.current) {
      clearInterval(briefingTimerRef.current);
      briefingTimerRef.current = null;
    }
    if (lessonTimerRef.current) {
      clearInterval(lessonTimerRef.current);
      lessonTimerRef.current = null;
    }
    if (rouletteTimerRef.current) {
      clearTimeout(rouletteTimerRef.current);
      rouletteTimerRef.current = null;
      setSpinning(false);
    }
    setAudioPlaying(false);
    setBriefingPlaying(false);
    setLessonPlaying(false);
  }, []);

  const pauseEpisodePlayer = useCallback(() => {
    if (playerTimerRef.current) {
      clearInterval(playerTimerRef.current);
      playerTimerRef.current = null;
    }
    if (htmlAudioRef.current) {
      try {
        htmlAudioRef.current.pause();
      } catch {
        // ignore
      }
    }
    stopSpeech();
    setPlay((p) => ({ ...p, playing: false, status: p.pos > 0 ? 'paused' : 'idle' }));
  }, []);

  const stopEpisodePlayer = useCallback(() => {
    if (playerTimerRef.current) {
      clearInterval(playerTimerRef.current);
      playerTimerRef.current = null;
    }
    if (htmlAudioRef.current) {
      try {
        htmlAudioRef.current.pause();
        htmlAudioRef.current.removeAttribute('src');
        if (typeof htmlAudioRef.current.load === 'function') htmlAudioRef.current.load();
      } catch {
        // ignore
      }
      htmlAudioRef.current = null;
    }
    htmlAudioEpRef.current = null;
    pendingSeekRef.current = null;
    stopSpeech();
    setPlay((p) => ({ ...p, pos: 0, playing: false, status: 'idle', error: '' }));
  }, []);

  const clearAllMediaTimers = useCallback(() => {
    clearSecondaryTimers();
    stopEpisodePlayer();
  }, [clearSecondaryTimers, stopEpisodePlayer]);

  useEffect(() => {
    return () => {
      clearAllMediaTimers();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [clearAllMediaTimers]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Hydrate & listen to Supabase Auth session + cloud library sync
  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;

    const applySession = async (session) => {
      if (!active) return;
      if (!session?.user) {
        setCloudUserId(null);
        cloudReadyRef.current = false;
        return;
      }
      const user = session.user;
      setCloudUserId(user.id);
      setSignedIn(true);
      if (user.email) setUserEmail(user.email);
      const metaName = user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || '';
      if (metaName) setUserName(metaName);

      const cloudState = await loadCloudUserState(user.id);
      if (!active) return;
      if (cloudState) {
        if (cloudState.saved) setSaved((prev) => ({ ...prev, ...cloudState.saved }));
        if (cloudState.following) setFollowing((prev) => ({ ...prev, ...cloudState.following }));
        if (Array.isArray(cloudState.collections) && cloudState.collections.length) setCollections(cloudState.collections);
        if (Array.isArray(cloudState.history) && cloudState.history.length) setHistory(cloudState.history);
        if (cloudState.interests) setInterests((prev) => ({ ...prev, ...cloudState.interests }));
        if (cloudState.langsPref) setLangsPref((prev) => ({ ...prev, ...cloudState.langsPref }));
        if (cloudState.goals) setGoals((prev) => ({ ...prev, ...cloudState.goals }));
        if (typeof cloudState.defaultSpeed === 'number') setDefaultSpeed(cloudState.defaultSpeed);
        if (cloudState.lang === 'ar' || cloudState.lang === 'en') setLang(cloudState.lang);
      }
      cloudReadyRef.current = true;
    };

    supabase.auth.getSession().then(({ data }) => applySession(data?.session)).catch(() => {});
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      applySession(session);
    });

    return () => {
      active = false;
      sub?.subscription?.unsubscribe();
    };
  }, []);

  // Debounced cloud library sync when authenticated with Supabase
  useEffect(() => {
    if (!supabase || !cloudUserId || !cloudReadyRef.current) return undefined;
    const timer = setTimeout(() => {
      saveCloudUserState(cloudUserId, {
        lang,
        saved,
        following,
        collections,
        history,
        interests,
        langsPref,
        goals,
        streak,
        defaultSpeed,
      });
    }, 1200);
    return () => clearTimeout(timer);
  }, [cloudUserId, lang, saved, following, collections, history, interests, langsPref, goals, streak, defaultSpeed]);

  // Persist key user data to localStorage (cap huge live episode dumps so quota stays safe)
  useEffect(() => {
    const compactEpisodes = {};
    const keepIds = new Set([
      ...Object.keys(INITIAL_EPISODES),
      ...history,
      ...Object.keys(saved).filter((k) => k.startsWith('ep:')).map((k) => k.slice(3)),
    ]);
    collections.forEach((c) => c.items.forEach((id) => keepIds.add(id)));
    Object.keys(episodes).forEach((id) => {
      if (keepIds.has(id) || !episodes[id]?.isLive) {
        compactEpisodes[id] = episodes[id];
      }
    });
    const compactMap = {};
    Object.keys(podEpisodesMap).forEach((pid) => {
      compactMap[pid] = (podEpisodesMap[pid] || []).slice(0, 20);
    });

    savePersistedState({
      lang,
      pods,
      episodes: compactEpisodes,
      podEpisodesMap: compactMap,
      saved,
      following,
      done,
      collections,
      history,
      reviews,
      signedIn,
      userName,
      userEmail,
      interests,
      langsPref,
      goals,
      streak,
      lastActiveDate,
      defaultSpeed,
      volume,
      smartSkipEnabled,
      topicAlerts,
      joinedChallenges,
      eventRsvps,
      vocab,
      bookings,
      applications,
    });
  }, [
    lang,
    pods,
    episodes,
    podEpisodesMap,
    saved,
    following,
    done,
    collections,
    history,
    reviews,
    signedIn,
    userName,
    userEmail,
    interests,
    langsPref,
    goals,
    streak,
    lastActiveDate,
    defaultSpeed,
    volume,
    smartSkipEnabled,
    topicAlerts,
    joinedChallenges,
    eventRsvps,
    vocab,
    bookings,
    applications,
  ]);

  // Sync URL hash with current view
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const nextHash = buildHash({ screen, podId, epId, feature, country, query });
    if (window.location.hash !== nextHash) {
      // Refining a search updates its entry instead of adding one per keystroke
      const refining = screen === 'search' && window.location.hash.startsWith('#/search');
      window.history[refining ? 'replaceState' : 'pushState'](null, '', nextHash);
    }
  }, [screen, podId, epId, feature, country, query]);

  // Browser Back / Forward support
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPop = () => {
      clearAllMediaTimers();
      const parsed = parseHash(window.location.hash);
      setScreen(parsed.screen || 'home');
      if (parsed.podId && podById[parsed.podId]) setPodId(parsed.podId);
      if (parsed.epId && episodes[parsed.epId]) setEpId(parsed.epId);
      if (parsed.country !== undefined) setCountry(parsed.country);
      if (parsed.feature !== undefined) setFeature(parsed.feature);
      if (parsed.query !== undefined) {
        setQuery(parsed.query);
        setFilters(parseQuery(parsed.query));
      }
      setMobileMenuOpen(false);
    };
    window.addEventListener('hashchange', onPop);
    return () => window.removeEventListener('hashchange', onPop);
  }, [clearAllMediaTimers, podById, episodes]);

  const scrollToTop = () => {
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo(0, 0);
    }
  };

  const bumpStreak = useCallback(() => {
    const today = new Date().toISOString().slice(0, 10);
    if (lastActiveDate === today) return;
    if (lastActiveDate) {
      const prev = new Date(lastActiveDate);
      const now = new Date(today);
      const diffDays = Math.round((now - prev) / 86400000);
      setStreak((s) => (diffDays === 1 ? s + 1 : 1));
    }
    setLastActiveDate(today);
  }, [lastActiveDate]);

  const go = useCallback(
    (nextScreen) => {
      clearSecondaryTimers();
      setMobileMenuOpen(false);
      setScreen(nextScreen);
      if (nextScreen === 'features') setFeature(null);
      scrollToTop();
    },
    [clearSecondaryTimers]
  );

  const storeEpisodes = useCallback((showId, eps) => {
    setEpisodes((prev) => ({ ...prev, ...Object.fromEntries(eps.map((e) => [e.id, e])) }));
    setPodEpisodesMap((prev) => ({ ...prev, [showId]: eps.map((e) => e.id) }));
  }, []);

  const openPod = useCallback(
    (idOrObj) => {
      clearSecondaryTimers();
      setMobileMenuOpen(false);
      if (idOrObj && typeof idOrObj === 'object') {
        const livePod = idOrObj;
        setPods((prev) => (prev.some((p) => p.id === livePod.id) ? prev : [livePod, ...prev]));
        setPodId(livePod.id);
        setScreen('podcast');
        scrollToTop();
        const existingIds = podEpisodesMap[livePod.id] || [];
        const needsFull = !fullLoadedPodsRef.current.has(livePod.id) && existingIds.length < (livePod.episodes || 25);
        if ((livePod.itunesId || livePod.rssUrl) && (existingIds.length === 0 || needsFull)) {
          setEpisodesLoadingFor(livePod.id);
          fetchAllPodcastEpisodes(livePod, (first) => first.length > existingIds.length && storeEpisodes(livePod.id, first))
            .then((eps) => {
              if (!eps.length) return;
              fullLoadedPodsRef.current.add(livePod.id);
              storeEpisodes(livePod.id, eps);
            })
            .catch(() => {})
            .finally(() => setEpisodesLoadingFor((id) => (id === livePod.id ? null : id)));
        }
        return;
      }
      setPodId(idOrObj);
      setScreen('podcast');
      scrollToTop();
      const targetPod = podById[idOrObj];
      const existingIds = podEpisodesMap[idOrObj] || [];
      const needsFull = !fullLoadedPodsRef.current.has(idOrObj) && (existingIds.length <= 1 || existingIds.length < Math.min(200, targetPod?.episodes || 0));
      if ((targetPod?.itunesId || targetPod?.rssUrl) && needsFull) {
        setEpisodesLoadingFor(idOrObj);
        fetchAllPodcastEpisodes(targetPod, (first) => first.length > existingIds.length && storeEpisodes(idOrObj, first))
          .then((eps) => {
            if (!eps.length) return;
            fullLoadedPodsRef.current.add(idOrObj);
            storeEpisodes(idOrObj, eps);
          })
          .catch(() => {})
          .finally(() => setEpisodesLoadingFor((id) => (id === idOrObj ? null : id)));
      }
    },
    [clearSecondaryTimers, podById, podEpisodesMap, storeEpisodes]
  );

  const openEp = useCallback(
    (id) => {
      clearAllMediaTimers();
      bumpStreak();
      setMobileMenuOpen(false);
      setEpId(id);
      setScreen('episode');
      const targetEp = episodes[id];
      setPlay((prev) => ({
        ...prev,
        pos: 0,
        dur: targetEp?.dur || null,
        playing: false,
        speed: defaultSpeed,
        status: 'idle',
        error: '',
      }));
      setTranscriptExpanded(false);
      setChat([]);
      setHistory((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, 12));
      scrollToTop();
    },
    [clearAllMediaTimers, bumpStreak, defaultSpeed]
  );

  const openFeature = useCallback(
    (route) => {
      clearSecondaryTimers();
      setMobileMenuOpen(false);
      if (route === 'assistant') {
        setAsstOpen(true);
        setAsst((prev) =>
          prev.length
            ? prev
            : [
                {
                  role: 'bot',
                  text: t('assistant.welcome'),
                },
              ]
        );
        return;
      }
      if (route === 'chat') {
        openEp('agents');
        return;
      }
      setScreen('features');
      setFeature(route);
      scrollToTop();
    },
    [clearSecondaryTimers, openEp]
  );

  const runSearch = useCallback(
    (overrideQuery, overrideFilters) => {
      clearSecondaryTimers();
      const qVal = overrideQuery !== undefined ? overrideQuery : query;
      const fVal = overrideFilters !== undefined ? overrideFilters : parseQuery(qVal);
      setQuery(qVal);
      setFilters(fVal);
      setScreen('search');
      setMobileMenuOpen(false);
      scrollToTop();
    },
    [clearSecondaryTimers, query]
  );

  // Episode Player with HTML5 Audio (when live previewAudioUrl exists) + Web Speech TTS fallback + Smart Skip
  const togglePlay = useCallback(() => {
    const ep = episodes[epId];
    if (!ep) return;
    const play = playStore.get();
    if (play.playing) {
      pauseEpisodePlayer();
      return;
    }
    clearSecondaryTimers();
    bumpStreak();

    const accessType =
      ep.accessType ||
      classifyEpisodeAccess({
        previewAudioUrl: ep.previewAudioUrl,
        isLive: ep.isLive,
        title: ep.title,
        summary: ep.summary,
      });

    if (accessType === 'exclusive' && !ep.previewAudioUrl) {
      setPlay((s) => ({
        ...s,
        playing: false,
        status: 'error',
        error: 'Subscriber or platform-exclusive episode',
      }));
      toast(t('toasts.audioError'));
      return;
    }

    const smartSkipWindows = [
      [0, 105],
      [850, 940],
      [2180, 2280],
    ];
    let startPos = play.pos;
    if (smartSkipEnabled && startPos < 105) {
      startPos = 105;
      toast(t('toasts.smartSkipIntro'));
    }

    let usingHtmlAudio = false;
    if (ep.previewAudioUrl && typeof window !== 'undefined' && typeof window.Audio === 'function') {
      usingHtmlAudio = true;
      try {
        let audio = htmlAudioRef.current;
        const reuse = audio && htmlAudioEpRef.current === ep.id;
        if (!reuse) {
          if (audio) {
            try {
              audio.pause();
              audio.removeAttribute('src');
            } catch {
              // ignore
            }
          }
          audio = new window.Audio(ep.previewAudioUrl);
          audio.preload = 'metadata';
          htmlAudioRef.current = audio;
          htmlAudioEpRef.current = ep.id;
        }

        audio.volume = play.muted ? 0 : play.volume;
        audio.playbackRate = play.speed;
        pendingSeekRef.current = startPos > 0 ? startPos : null;

        audio.onloadedmetadata = () => {
          const realDur = Number.isFinite(audio.duration) && audio.duration > 0 ? Math.round(audio.duration) : null;
          if (pendingSeekRef.current !== null && pendingSeekRef.current > 0) {
            try {
              audio.currentTime = realDur ? Math.min(pendingSeekRef.current, Math.max(0, realDur - 1)) : pendingSeekRef.current;
            } catch {
              // ignore seek before buffered
            }
            pendingSeekRef.current = null;
          }
          if (realDur) {
            setPlay((s) => ({ ...s, dur: realDur }));
          }
        };

        audio.onplaying = () => {
          setPlay((s) => ({ ...s, status: 'playing', error: '' }));
        };

        audio.onwaiting = () => {
          setPlay((s) => (s.playing ? { ...s, status: 'loading' } : s));
        };

        audio.onended = () => {
          stopEpisodePlayer();
        };

        audio.onerror = () => {
          if (playerTimerRef.current) {
            clearInterval(playerTimerRef.current);
            playerTimerRef.current = null;
          }
          htmlAudioRef.current = null;
          htmlAudioEpRef.current = null;
          pendingSeekRef.current = null;
          setPlay((s) => ({
            ...s,
            playing: false,
            status: 'error',
            error: audio.error?.message || 'HTTP / CORS stream blocked',
          }));
          toast(t('toasts.audioError'));
        };

        if (reuse && audio.readyState >= 1 && startPos > 0) {
          try {
            audio.currentTime = startPos;
            pendingSeekRef.current = null;
          } catch {
            // ignore
          }
        }

        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch((err) => {
            if (err?.name === 'AbortError') return;
            if (playerTimerRef.current) {
              clearInterval(playerTimerRef.current);
              playerTimerRef.current = null;
            }
            setPlay((s) => ({
              ...s,
              playing: false,
              status: 'error',
              error: err?.message || 'Playback rejected',
            }));
            toast(t('toasts.audioError'));
          });
        }
      } catch (err) {
        usingHtmlAudio = false;
        setPlay((s) => ({
          ...s,
          playing: false,
          status: 'error',
          error: err?.message || 'Audio unavailable',
        }));
        return;
      }
    } else {
      const lineText = ep.transcript.map((l) => `${l.who} says: ${l.text}`).join(' ');
      const pod = podById[ep.podId];
      const langCode = LANGUAGES_LIST.find((l) => l.label === pod?.language)?.speechLang || (lang === 'ar' ? 'ar-SA' : 'en-US');
      speakText(`${ep.title}. ${ep.summary} ${lineText}`, { lang: langCode, rate: play.speed });
    }

    const activeDur = play.dur || ep.dur || 1800;
    setPlay((s) => ({
      ...s,
      pos: startPos,
      dur: activeDur,
      playing: true,
      error: '',
      status: usingHtmlAudio ? (htmlAudioRef.current?.readyState >= 3 ? 'playing' : 'loading') : 'tts',
    }));

    if (playerTimerRef.current) clearInterval(playerTimerRef.current);
    playerTimerRef.current = setInterval(() => {
      setPlay((s) => {
        const audio = htmlAudioRef.current;
        const maxDur = s.dur || ep.dur || 1800;
        let nextPos = s.pos + 0.5 * s.speed; // runs every half second

        if (usingHtmlAudio && audio) {
          if (audio.readyState >= 1 && pendingSeekRef.current === null && !Number.isNaN(audio.currentTime)) {
            nextPos = Math.round(audio.currentTime);
          } else {
            nextPos = s.pos;
          }
        }

        if (smartSkipEnabled) {
          const hit = smartSkipWindows.find(([a, b]) => nextPos >= a && nextPos < b);
          if (hit) {
            nextPos = hit[1];
            if (audio && audio.readyState >= 1) {
              try {
                audio.currentTime = nextPos;
              } catch {
                // ignore
              }
            }
          }
        }

        if (nextPos >= maxDur && maxDur > 0 && (!usingHtmlAudio || audio?.ended)) {
          stopEpisodePlayer();
          return playStore.get();
        }
        return { ...s, pos: nextPos };
      });
    }, 500);
  }, [
    episodes,
    epId,
    playStore,
    setPlay,
    smartSkipEnabled,
    clearSecondaryTimers,
    pauseEpisodePlayer,
    stopEpisodePlayer,
    bumpStreak,
    podById,
    toast,
    t,
    lang,
  ]);

  const setPlaySpeed = useCallback((speed) => {
    setDefaultSpeed(speed);
    if (htmlAudioRef.current) {
      htmlAudioRef.current.playbackRate = speed;
    }
    setPlay((s) => ({ ...s, speed }));
  }, []);

  const setVolume = useCallback((vol) => {
    const clamped = Math.max(0, Math.min(1, Number(vol) || 0));
    if (htmlAudioRef.current) {
      htmlAudioRef.current.volume = clamped;
    }
    setPlay((s) => ({ ...s, volume: clamped, muted: clamped === 0 }));
  }, []);

  const toggleMute = useCallback(() => {
    setPlay((s) => {
      const nextMuted = !s.muted;
      if (htmlAudioRef.current) {
        htmlAudioRef.current.volume = nextMuted ? 0 : s.volume || 1;
      }
      return { ...s, muted: nextMuted };
    });
  }, []);

  const castActiveMedia = useCallback(
    async (mediaOverride) => {
      const target = mediaOverride || htmlAudioRef.current;
      if (!target) {
        toast(t('episode.castNoMedia'));
        return false;
      }
      const res = await promptCastMedia(target);
      if (res.ok) {
        toast(t('episode.castOpened'));
        return true;
      }
      if (res.reason === 'unsupported' || res.reason === 'error') {
        toast(t('episode.castUnsupported'));
      }
      return false;
    },
    [t, toast]
  );

  const seekChapter = useCallback((sec) => {
    pendingSeekRef.current = sec;
    if (htmlAudioRef.current && htmlAudioRef.current.readyState >= 1) {
      try {
        htmlAudioRef.current.currentTime = sec;
        pendingSeekRef.current = null;
      } catch {
        // deferred until loadedmetadata
      }
    }
    setPlay((s) => ({ ...s, pos: sec }));
  }, []);

  const skipBy = useCallback(
    (deltaSec) => {
      const ep = episodes[epId];
      if (!ep) return;
      setPlay((s) => {
        const maxDur = s.dur || ep.dur || 1800;
        const nextSec = Math.max(0, Math.min(maxDur, s.pos + deltaSec));
        if (htmlAudioRef.current && htmlAudioRef.current.readyState >= 1) {
          try {
            htmlAudioRef.current.currentTime = nextSec;
          } catch {
            // ignore
          }
        } else {
          pendingSeekRef.current = nextSec;
        }
        return { ...s, pos: nextSec };
      });
    },
    [episodes, epId]
  );

  const seekTrack = useCallback(
    (pct) => {
      const ep = episodes[epId];
      if (!ep) return;
      const clamped = Math.max(0, Math.min(1, pct));
      setPlay((s) => {
        const maxDur = s.dur || ep.dur || 1800;
        const sec = Math.round(clamped * maxDur);
        if (htmlAudioRef.current && htmlAudioRef.current.readyState >= 1) {
          try {
            htmlAudioRef.current.currentTime = sec;
            pendingSeekRef.current = null;
          } catch {
            pendingSeekRef.current = sec;
          }
        } else {
          pendingSeekRef.current = sec;
        }
        return { ...s, pos: sec };
      });
    },
    [episodes, epId]
  );

  // 3-min AI Audio Summary player
  const playAudioSum = useCallback(() => {
    if (audioPlaying) {
      if (audioSumTimerRef.current) clearInterval(audioSumTimerRef.current);
      audioSumTimerRef.current = null;
      stopSpeech();
      setAudioPlaying(false);
      return;
    }
    const ep = episodes[audioEp];
    if (ep) {
      speakText(`Three minute summary of ${ep.title}. ${ep.summary} Key takeaways: ${ep.takeaways.join(' ')}`);
    }
    setAudioPlaying(true);
    audioSumTimerRef.current = setInterval(() => {
      setAudioPos((p) => {
        if (p + 2 >= 180) {
          if (audioSumTimerRef.current) clearInterval(audioSumTimerRef.current);
          audioSumTimerRef.current = null;
          stopSpeech();
          setAudioPlaying(false);
          return 180;
        }
        return p + 2;
      });
    }, 300);
  }, [audioPlaying, audioEp, episodes]);

  // Daily Briefing player
  const toggleBriefingPlay = useCallback(
    (briefItems) => {
      if (briefingPlaying) {
        if (briefingTimerRef.current) clearInterval(briefingTimerRef.current);
        briefingTimerRef.current = null;
        stopSpeech();
        setBriefingPlaying(false);
        return;
      }
      const script = briefItems.map((b) => `${b.podName}: ${b.title}. ${b.line}`).join(' ');
      speakText(`Your Castly Daily Audio Briefing. ${script}`);
      setBriefingPlaying(true);
      briefingTimerRef.current = setInterval(() => {
        setBriefingPos((p) => {
          if (p + 3 >= 360) {
            if (briefingTimerRef.current) clearInterval(briefingTimerRef.current);
            briefingTimerRef.current = null;
            stopSpeech();
            setBriefingPlaying(false);
            return 360;
          }
          return p + 3;
        });
      }, 400);
    },
    [briefingPlaying]
  );

  // Language lesson TTS playback
  const playLesson = useCallback(() => {
    if (lessonPlaying) {
      if (lessonTimerRef.current) clearInterval(lessonTimerRef.current);
      lessonTimerRef.current = null;
      stopSpeech();
      setLessonPlaying(false);
      return;
    }
    const langObj = LANGUAGES_LIST.find((l) => l.id === langId) || LANGUAGES_LIST[0];
    const lesson = (LESSONS_DATA[langId] || {})[langLevel] || LESSONS_DATA[langId]?.Beginner;
    if (!lesson) return;
    const total = lesson.dialogue.length;
    setLessonPlaying(true);
    const speakCurrent = (idx) => {
      const text = lesson.dialogue[idx]?.t?.replace(/\([^)]*\)/g, '').trim();
      speakText(text, { lang: langObj.speechLang, rate: 0.9 });
    };
    speakCurrent(activeLine);
    lessonTimerRef.current = setInterval(() => {
      setActiveLine((cur) => {
        const next = cur + 1;
        if (next >= total) {
          if (lessonTimerRef.current) clearInterval(lessonTimerRef.current);
          lessonTimerRef.current = null;
          setLessonPlaying(false);
          return total - 1;
        }
        speakCurrent(next);
        return next;
      });
    }, 2800);
  }, [lessonPlaying, langId, langLevel, activeLine]);

  // Roulette spin
  const spinRoulette = useCallback(() => {
    if (spinning) return;
    setSpinning(true);
    setRouletteId(null);
    const pick = pods[Math.floor(Math.random() * pods.length)];
    let count = 0;
    const tick = () => {
      count += 1;
      if (count > 13 || !motionAllowed()) {
        rouletteTimerRef.current = null;
        setSpinning(false);
        setRouletteId(pick.id);
        return;
      }
      // Each name stays a little longer than the last; the final one is the result
      const shown = count === 13 ? pick : pods[Math.floor(Math.random() * pods.length)];
      setRouletteDisplay(decoPod(shown).name);
      rouletteTimerRef.current = setTimeout(tick, 50 * 1.16 ** count);
    };
    tick();
  }, [spinning, pods, decoPod]);

  // Library / Saves / Collections CRUD
  const toggleSave = useCallback((key) => {
    setSaved((prev) => {
      const next = { ...prev };
      if (next[key]) delete next[key];
      else next[key] = true;
      return next;
    });
  }, []);

  const toggleFollow = useCallback((key) => {
    setFollowing((prev) => {
      const next = { ...prev };
      if (next[key]) delete next[key];
      else next[key] = true;
      return next;
    });
  }, []);

  const toggleEpInCol = useCallback((colId, targetEpId) => {
    setCollections((prev) =>
      prev.map((c) => {
        if (c.id !== colId) return c;
        const exists = c.items.includes(targetEpId);
        return { ...c, items: exists ? c.items.filter((x) => x !== targetEpId) : [...c.items, targetEpId] };
      })
    );
  }, []);

  const createCollection = useCallback(
    (nameRaw, attachEpId = null) => {
      const name = String(nameRaw || '').trim();
      if (!name) return;
      setCollections((prev) => [...prev, { id: `c${Date.now()}`, name, items: attachEpId ? [attachEpId] : [] }]);
      setNewColName('');
      toast(attachEpId ? 'Created "{name}" and added episode' : 'Created "{name}"', { name });
    },
    [toast]
  );

  const renameCollection = useCallback(
    (colId, nextName) => {
      const trimmed = String(nextName || '').trim();
      if (!trimmed) return;
      setCollections((prev) => prev.map((c) => (c.id === colId ? { ...c, name: trimmed } : c)));
      toast('Renamed collection to "{name}"', { name: trimmed });
    },
    [toast]
  );

  const deleteCollection = useCallback(
    (colId) => {
      setCollections((prev) => prev.filter((c) => c.id !== colId));
      toast('Collection deleted');
    },
    [toast]
  );

  // Share utility
  const shareItem = useCallback(
    async ({ title, text, hash }) => {
      const url = typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}${hash || window.location.hash}` : '';
      try {
        if (typeof navigator !== 'undefined' && navigator.share) {
          await navigator.share({ title, text, url });
          return;
        }
        if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(url);
          toast('Link copied to clipboard');
          return;
        }
      } catch {
        // user cancelled share or clipboard blocked
      }
      toast('Share link ready: {link}', { link: hash || window.location.hash });
    },
    [toast]
  );

  // Reviews + Dynamic rating
  const addReview = useCallback(
    (targetPodId) => {
      const text = reviewDraft.trim();
      if (!text) {
        toast('Write a short review before posting');
        return;
      }
      const author = userName.trim() || (userEmail ? userEmail.split('@')[0] : 'You');
      setReviews((prev) => {
        const list = prev[targetPodId] || [];
        return { ...prev, [targetPodId]: [{ who: author, stars: reviewStars, text }, ...list] };
      });
      setReviewDraft('');
      toast('Review posted');
    },
    [reviewDraft, reviewStars, userName, userEmail, toast]
  );

  const deleteReview = useCallback(
    (targetPodId, idx) => {
      setReviews((prev) => {
        const list = (prev[targetPodId] || []).filter((_, i) => i !== idx);
        return { ...prev, [targetPodId]: list };
      });
      toast('Review removed');
    },
    [toast]
  );

  const importOpmlText = useCallback(
    (xmlText) => {
      const items = parseOpml(xmlText);
      if (!items.length) {
        toast('No valid podcast subscriptions found in OPML');
        return 0;
      }
      const newPods = items.map((it, idx) => ({
        id: `opml_${Date.now()}_${idx}`,
        name: it.title,
        host: 'Imported Subscription',
        category: 'Podcast',
        geo: 'United States of America',
        countryLabel: 'Global',
        language: 'English',
        difficulty: 'All levels',
        dur: 35,
        freq: 'Weekly',
        episodes: 1,
        rating: 4.8,
        gem: null,
        growth: 'Imported',
        topics: ['Podcast'],
        desc: `Imported from your OPML feed (${it.websiteUrl || it.rssUrl}).`,
        rssUrl: it.rssUrl,
        websiteUrl: it.websiteUrl,
      }));
      setPods((prev) => {
        const existingNames = new Set(prev.map((p) => p.name.toLowerCase()));
        return [...newPods.filter((p) => !existingNames.has(p.name.toLowerCase())), ...prev];
      });
      setFollowing((prev) => {
        const next = { ...prev };
        newPods.forEach((p) => {
          next[p.id] = true;
        });
        return next;
      });
      toast('Imported {n} podcasts from OPML', { n: newPods.length });
      return newPods.length;
    },
    [toast]
  );

  const importLibraryBackup = useCallback(
    (data) => {
      if (!data || typeof data !== 'object') {
        toast('Invalid backup JSON file');
        return false;
      }
      if (Array.isArray(data.customPods) && data.customPods.length) {
        setPods((prev) => {
          const ids = new Set(prev.map((p) => p.id));
          return [...data.customPods.filter((p) => !ids.has(p.id)), ...prev];
        });
      }
      if (data.saved) setSaved((prev) => ({ ...prev, ...data.saved }));
      if (data.following) setFollowing((prev) => ({ ...prev, ...data.following }));
      if (Array.isArray(data.collections)) setCollections(data.collections);
      if (data.vocab) setVocab((prev) => ({ ...prev, ...data.vocab }));
      if (data.reviews) setReviews((prev) => ({ ...prev, ...data.reviews }));
      toast('Library backup restored');
      return true;
    },
    [toast]
  );

  const getPodRating = useCallback(
    (targetPodId) => {
      const pod = podById[targetPodId];
      if (!pod) return '4.7';
      const list = reviews[targetPodId];
      if (!list || !list.length) return String(pod.rating);
      const sum = list.reduce((acc, r) => acc + r.stars, 0);
      // Blend baseline rating with new listener reviews
      const avg = (pod.rating * 3 + sum) / (3 + list.length);
      return avg.toFixed(1);
    },
    [podById, reviews]
  );

  // AI handlers
  const sendChat = useCallback(
    async (preset) => {
      const text = (preset !== undefined ? preset : chatDraft).trim();
      if (!text || chatBusy) return;
      const ep = episodes[epId];
      const pod = podById[ep.podId];
      setChat((prev) => [...prev, { role: 'user', text }]);
      setChatDraft('');
      setChatBusy(true);
      const ctx = `Podcast: ${pod.name}\nEpisode: ${ep.title}\nSummary: ${ep.summary}\nTakeaways:\n- ${ep.takeaways.join('\n- ')}\nTranscript:\n${ep.transcript.map((l) => `${l.who}: ${l.text}`).join('\n')}`;
      const langDirective = lang === 'ar' ? ' Reply clearly in Arabic.' : '';
      const show = growingReply(setChat);
      const reply = await queryAiOrFallback({
        system: `You answer questions about ONE podcast episode using only the provided context. Be concise (2-4 sentences).${langDirective}`,
        prompt: `${ctx}\n\nQuestion: ${text}`,
        fallbackFn: () => episodeReply(text, ep, pod, lang),
        onText: show,
      });
      show(reply);
      setChatBusy(false);
    },
    [chatDraft, chatBusy, episodes, epId, podById, lang]
  );

  const sendAsst = useCallback(
    async (preset) => {
      const text = (preset !== undefined ? preset : asstDraft).trim();
      if (!text || asstBusy) return;
      setAsst((prev) => [...prev, { role: 'user', text }]);
      setAsstDraft('');
      setAsstBusy(true);
      const scripted = assistantReply(text, pods, lang);
      const langDirective = lang === 'ar' ? ' Reply clearly in Arabic.' : '';
      const show = growingReply(setAsst);
      const reply = await queryAiOrFallback({
        system: `You are Castly, a helpful podcast discovery assistant.${langDirective}`,
        prompt: `Catalog: ${pods.map((p) => p.name).join(', ')}\n\nUser: ${text}`,
        fallbackFn: () => scripted.text,
        onText: show,
      });
      show(reply, { actionLabel: scripted.actionLabel, nav: scripted.nav });
      setAsstBusy(false);
    },
    [asstDraft, asstBusy, pods, lang]
  );

  const askCrossShow = useCallback(
    async (preset) => {
      const text = (preset !== undefined ? preset : crossQ).trim();
      if (!text || crossBusy) return;
      setCrossQ(text);
      setCrossBusy(true);
      setCrossAnswer('');
      setCrossCites([]);
      const local = synthesizeCrossShow(text, episodes, podById, lang);
      setCrossCites(local.cites);
      const sources = local.cites.map((c) => `${c.pod.name} — "${c.episode.title}": ${c.episode.takeaways.join('; ')}`).join('\n');
      const langDirective = lang === 'ar' ? ' Reply clearly in Arabic.' : '';
      const answer = await queryAiOrFallback({
        system: `Synthesise across the provided podcast sources in 3-4 concise sentences.${langDirective}`,
        prompt: `Sources:\n${sources}\n\nQuestion: ${text}`,
        fallbackFn: () => local.answer,
        onText: setCrossAnswer,
      });
      setCrossAnswer(answer);
      setCrossBusy(false);
    },
    [crossQ, crossBusy, episodes, podById, lang]
  );

  // Story tour
  const applyStory = useCallback(
    (idx) => {
      clearAllMediaTimers();
      const step = STORY_STEPS[Math.max(0, Math.min(STORY_STEPS.length - 1, idx))];
      setScreen(step.screen);
      if (step.patch?.country !== undefined) setCountry(step.patch.country);
      if (step.patch?.epId) setEpId(step.patch.epId);
      if (step.patch?.feature !== undefined) setFeature(step.patch.feature);
      if (step.query) {
        setQuery(step.query);
        setFilters(parseQuery(step.query));
      }
      scrollToTop();
    },
    [clearAllMediaTimers]
  );

  const openStory = useCallback(() => {
    setStoryOpen(true);
    setStoryStep(0);
    applyStory(0);
  }, [applyStory]);

  const storyNav = useCallback(
    (dir) => {
      const next = Math.max(0, Math.min(STORY_STEPS.length - 1, storyStep + dir));
      setStoryStep(next);
      applyStory(next);
    },
    [storyStep, applyStory]
  );

  // Creator submission (with validation, optional RSS fetch & live insertion into catalog)
  const submitCreatorShow = useCallback(async () => {
    const cleanTitle = submitTitle.trim();
    const cleanUrl = submitUrl.trim();
    if (!cleanTitle || !cleanUrl) {
      toast('Please enter both an RSS URL and a show title');
      return false;
    }
    const rssMeta = await inspectRssFeed(cleanUrl);
    const newId = `custom_${Date.now()}`;
    const newEpId = `ep_${Date.now()}`;
    const newPod = {
      id: newId,
      name: rssMeta?.title || cleanTitle,
      host: userName.trim() || 'Independent Creator',
      category: submitCat,
      geo: 'United States of America',
      countryLabel: 'Global',
      language: 'English',
      difficulty: 'Beginner',
      dur: 30,
      freq: 'Weekly',
      episodes: rssMeta?.episodes?.length || 1,
      rating: 4.9,
      gem: 89,
      growth: '+45%',
      topics: [submitCat],
      desc: rssMeta?.desc || `Submitted via Castly Creator Studio (${cleanUrl}).`,
      rssUrl: cleanUrl,
      websiteUrl: rssMeta?.websiteUrl || cleanUrl,
    };
    const parsedEps = rssMeta?.episodes?.length
      ? rssMeta.episodes.map((ep, idx) => ({
          id: `${newEpId}_${idx}`,
          podId: newId,
          title: ep.title,
          date: ep.date,
          dur: ep.durationSec || 1800,
          listens: '1.2k',
          difficulty: 'Beginner',
          summary: ep.summary || `Episode of ${newPod.name}.`,
          takeaways: ['Direct from creator RSS feed.'],
          topics: [submitCat],
          chapters: [{ t: '00:00', label: 'Intro', s: 0 }],
          guests: [{ name: newPod.host, role: 'Host', mono: mono(newPod.host) || 'CR' }],
          transcript: [{ who: newPod.host, text: ep.summary || `Welcome to ${newPod.name}.` }],
          originalEpisodeUrl: ep.originalEpisodeUrl,
          previewAudioUrl: ep.previewAudioUrl,
          enclosureType: ep.enclosureType || '',
          mediaType: ep.mediaType || 'audio',
          videoUrl: ep.videoUrl || '',
          youtubeId: ep.youtubeId || '',
          accessType: ep.accessType || classifyEpisodeAccess({ previewAudioUrl: ep.previewAudioUrl, isLive: true, title: ep.title, summary: ep.summary }),
        }))
      : [
          {
            id: newEpId,
            podId: newId,
            title: `${newPod.name} — Pilot Episode`,
            date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            dur: 1800,
            listens: '1.2k',
            difficulty: 'Beginner',
            summary: `Welcome episode for ${newPod.name} in ${submitCat}.`,
            takeaways: ['Introduces the show thesis and listener format.', 'Available across Castly discovery and Topic Universe.'],
            topics: [submitCat],
            chapters: [{ t: '00:00', label: 'Intro', s: 0 }],
            guests: [{ name: newPod.host, role: 'Host', mono: mono(newPod.host) || 'CR' }],
            transcript: [{ who: newPod.host, text: `Welcome to ${newPod.name}! Thanks for discovering us on Castly.` }],
            originalEpisodeUrl: newPod.websiteUrl,
          },
        ];

    setPods((prev) => [newPod, ...prev]);
    setEpisodes((prev) => {
      const next = { ...prev };
      parsedEps.forEach((e) => {
        next[e.id] = e;
      });
      return next;
    });
    setPodEpisodesMap((prev) => ({ ...prev, [newId]: parsedEps.map((e) => e.id) }));
    setCreatorPodId(newId);
    setSubmitStep(0);
    setSubmitUrl('');
    setSubmitTitle('');
    setCreatorTab('dashboard');
    toast('"{name}" is now live in your Creator Studio!', { name: newPod.name });
    return true;
  }, [submitTitle, submitUrl, submitCat, userName, toast]);

  const updateCreatorProfile = useCallback(
    ({ name, host, desc }) => {
      setPods((prev) =>
        prev.map((p) =>
          p.id === creatorPodId
            ? { ...p, name: name.trim() || p.name, host: host.trim() || p.host, desc: desc.trim() || p.desc }
            : p
        )
      );
      toast('Creator profile updated');
    },
    [creatorPodId, toast]
  );

  const signOutUser = useCallback(async () => {
    try {
      if (supabase) await supabase.auth.signOut();
    } catch {
      // ignore
    }
    setCloudUserId(null);
    cloudReadyRef.current = false;
    setSignedIn(false);
  }, []);

  const value = {
    lang,
    cloudUserId,
    signOutUser,
    setLang,
    toggleLang,
    t,
    pods,
    podById,
    episodes,
    podEpisodesMap,
    decoPod,
    screen,
    setScreen,
    go,
    openPod,
    openEp,
    openFeature,
    query,
    setQuery,
    filters,
    setFilters,
    runSearch,
    country,
    setCountry,
    podId,
    epId,
    feature,
    setFeature,
    saved,
    toggleSave,
    following,
    toggleFollow,
    done,
    setDone,
    collections,
    toggleEpInCol,
    createCollection,
    renameCollection,
    deleteCollection,
    history,
    reviews,
    reviewDraft,
    setReviewDraft,
    reviewStars,
    setReviewStars,
    addReview,
    deleteReview,
    getPodRating,
    importOpmlText,
    importLibraryBackup,
    liveEpisodesLoading: episodesLoadingFor === podId,
    signedIn,
    setSignedIn,
    userName,
    setUserName,
    userEmail,
    setUserEmail,
    authMode,
    setAuthMode,
    selectedPlan,
    setSelectedPlan,
    onbStep,
    setOnbStep,
    interests,
    setInterests,
    langsPref,
    setLangsPref,
    goals,
    setGoals,
    streak,
    topicL1,
    setTopicL1,
    topicL2,
    setTopicL2,
    playStore,
    togglePlay,
    pauseEpisodePlayer,
    stopEpisodePlayer,
    setPlaySpeed,
    setVolume,
    toggleMute,
    castActiveMedia,
    skipBy,
    defaultSpeed,
    setDefaultSpeed,
    smartSkipEnabled,
    setSmartSkipEnabled,
    seekChapter,
    seekTrack,
    transcriptExpanded,
    setTranscriptExpanded,
    langId,
    setLangId: (id) => {
      clearAllMediaTimers();
      setLangId(id);
      setActiveLine(0);
      setShowTrans(false);
    },
    langLevel,
    setLangLevel: (lv) => {
      clearAllMediaTimers();
      setLangLevel(lv);
      setActiveLine(0);
      setShowTrans(false);
    },
    activeLine,
    setActiveLine: (i) => {
      clearAllMediaTimers();
      setActiveLine(i);
    },
    showTrans,
    setShowTrans,
    lessonPlaying,
    playLesson,
    vocab,
    toggleVocab: (term) =>
      setVocab((prev) => {
        const next = { ...prev };
        if (next[term]) delete next[term];
        else next[term] = true;
        return next;
      }),
    mood,
    setMood,
    personId,
    setPersonId,
    debateId,
    setDebateId,
    rouletteId,
    rouletteDisplay,
    spinning,
    spinRoulette,
    cmpA,
    setCmpA,
    cmpB,
    setCmpB,
    notesEp,
    setNotesEp,
    notesChecks,
    toggleNoteCheck: (idx) => setNotesChecks((p) => ({ ...p, [idx]: !p[idx] })),
    cmpPodA,
    setCmpPodA,
    cmpPodB,
    setCmpPodB,
    explainEp,
    setExplainEp,
    explainLevel,
    setExplainLevel,
    audioEp,
    setAudioEp: (id) => {
      clearAllMediaTimers();
      setAudioEp(id);
      setAudioPos(0);
    },
    audioPos,
    audioPlaying,
    playAudioSum,
    briefingPlaying,
    briefingPos,
    toggleBriefingPlay,
    mpTopic,
    setMpTopic,
    radarFilter,
    setRadarFilter,
    topicAlerts,
    setTopicAlerts,
    joinedChallenges,
    setJoinedChallenges,
    eventRsvps,
    setEventRsvps,
    chat,
    chatDraft,
    setChatDraft,
    chatBusy,
    sendChat,
    asst,
    asstDraft,
    setAsstDraft,
    asstOpen,
    setAsstOpen,
    asstBusy,
    sendAsst,
    crossQ,
    setCrossQ,
    crossAnswer,
    crossCites,
    crossBusy,
    askCrossShow,
    libTab,
    setLibTab,
    colPickerOpen,
    colPickerEp,
    openColPicker: (id) => {
      setColPickerEp(id);
      setColPickerOpen(true);
    },
    closeColPicker: () => {
      setColPickerOpen(false);
      setColPickerEp(null);
      setNewColName('');
    },
    newColName,
    setNewColName,
    bookings,
    bookGuest: (guestId, note) => {
      setBookings((prev) => ({ ...prev, [guestId]: { note, date: new Date().toLocaleDateString() } }));
      toast('Booking request sent');
    },
    applications,
    applyJob: (jobId, note) => {
      setApplications((prev) => ({ ...prev, [jobId]: { note, date: new Date().toLocaleDateString() } }));
      toast('Application submitted');
    },
    creatorPodId,
    setCreatorPodId,
    creatorTab,
    setCreatorTab,
    submitStep,
    setSubmitStep,
    submitUrl,
    setSubmitUrl,
    submitTitle,
    setSubmitTitle,
    submitCat,
    setSubmitCat,
    submitCreatorShow,
    updateCreatorProfile,
    storyOpen,
    storyStep,
    openStory,
    closeStory: () => setStoryOpen(false),
    storyNav,
    gemsSort,
    setGemsSort,
    toastMsg,
    toast,
    shareItem,
    mobileMenuOpen,
    setMobileMenuOpen,
  };

  return <CastlyContext.Provider value={value}>{children}</CastlyContext.Provider>;
}

export function useCastly() {
  const ctx = useContext(CastlyContext);
  if (!ctx) throw new Error('useCastly must be used inside CastlyProvider');
  return ctx;
}

/** The episode player's state, or one part of it. It changes twice a second during playback. */
export function usePlay(pick = (play) => play) {
  const { playStore } = useCastly();
  return useSyncExternalStore(playStore.subscribe, () => pick(playStore.get()));
}
