import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

/** False when the device asks for reduced motion, or when that can't be read. */
export function motionAllowed() {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches;
}

/** Keeps an overlay mounted for `ms` after it closes, so its exit animation can play. */
export function usePresence(open, ms = 180) {
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);

  useEffect(() => {
    if (open || !mounted) return;
    if (!motionAllowed()) {
      setMounted(false);
      return;
    }
    const id = setTimeout(() => setMounted(false), ms);
    return () => clearTimeout(id);
  }, [open, mounted, ms]);

  return { mounted: open || mounted, closing: !open && mounted };
}

/** Runs `navigate`, morphing the clicked show's cover into the cover on the show page. */
export function openWithCover(event, navigate) {
  const cover = event.currentTarget.closest('.card, .pa-tile')?.querySelector('[data-cover]');
  if (!cover || !document.startViewTransition || !motionAllowed()) {
    navigate();
    return;
  }
  cover.style.viewTransitionName = 'show-cover';
  document.startViewTransition(async () => {
    flushSync(navigate);
    cover.style.viewTransitionName = '';
    // The show page loads on demand: give it a moment to appear before animating.
    for (let i = 0; i < 20 && !document.querySelector('[data-cover="hero"]'); i += 1) {
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
    // The page asks for a larger cover: show the clicked one until that arrives.
    const small = cover.querySelector('img')?.currentSrc;
    const hero = document.querySelector('[data-cover="hero"]');
    const large = hero?.querySelector('img');
    if (small && large && !large.complete) {
      hero.style.backgroundImage = `url("${small}")`;
      hero.style.backgroundSize = 'cover';
      ['load', 'error'].forEach((type) => large.addEventListener(type, () => (hero.style.backgroundImage = ''), { once: true }));
    }
  });
}
