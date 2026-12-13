export function isSpeechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance !== 'undefined';
}

export function stopSpeech() {
  try {
    if (isSpeechSupported()) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // ignore
  }
}

export function speakText(text, { lang = 'en-US', rate = 1.0, onEnd } = {}) {
  try {
    if (!isSpeechSupported() || !text) {
      return false;
    }
    window.speechSynthesis.cancel();
    const utter = new window.SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = rate;
    if (onEnd) utter.onend = onEnd;
    utter.onerror = () => {
      if (onEnd) onEnd();
    };
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}
