import { useCallback, useEffect, useRef, useState } from 'react';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*';

export default function ScrambleText({ text, className = '' }) {
  const [display, setDisplay] = useState(text);
  const rafRef = useRef(null);
  const elRef = useRef(null);
  const hasPlayedRef = useRef(false);

  const runScramble = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    const duration = 380;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const lockedCount = Math.floor(progress * text.length);

      let next = '';
      for (let i = 0; i < text.length; i += 1) {
        const ch = text[i];
        if (ch === ' ' || ch === '·' || ch === '/' || i < lockedCount) {
          next += ch;
        } else {
          next += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }

      setDisplay(next);
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        setDisplay(text);
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [text]);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasPlayedRef.current) {
            hasPlayedRef.current = true;
            runScramble();
          }
        });
      },
      { threshold: 0.4 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [runScramble]);

  return (
    <span ref={elRef} onMouseEnter={runScramble} className={className}>
      {display}
    </span>
  );
}
