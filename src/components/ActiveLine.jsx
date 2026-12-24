import React, { useLayoutEffect, useRef } from 'react';

/** Accent line that slides to the sibling marked data-on="true". The parent must be positioned. */
export default function ActiveLine({ active }) {
  const ref = useRef(null);
  const left = useRef(null);

  useLayoutEffect(() => {
    const line = ref.current;
    const bar = line.parentElement;
    const place = () => {
      const tab = bar.querySelector('[data-on="true"]');
      const appearing = left.current === null;
      if (tab) left.current = tab.offsetLeft;
      if (appearing) line.style.transition = 'none';
      line.style.transform = `translateX(${left.current || 0}px) scaleX(${tab ? tab.offsetWidth : 0})`;
      if (appearing) {
        line.getBoundingClientRect();
        line.style.transition = '';
      }
      if (!tab) left.current = null;
    };
    place();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(place);
    [bar, ...bar.children].forEach((el) => el !== line && observer.observe(el));
    return () => observer.disconnect();
  }, [active]);

  return <span ref={ref} className="pa-line" aria-hidden="true" />;
}
