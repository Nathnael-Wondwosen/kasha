import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Returns [ref, visible]; visible flips to true once the element scrolls into view. */
export function useInView({ threshold = 0.15, rootMargin = '0px 0px -60px 0px' } = {}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      setVisible(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold, rootMargin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold, rootMargin]);

  return [ref, visible];
}

/**
 * Fades/slides its children in when scrolled into view.
 * variant: 'up' (default) | 'left' | 'right' | 'zoom'. delay in ms.
 */
export function Reveal({ as: Tag = 'div', variant = 'up', delay = 0, className = '', style, children, ...rest }) {
  const [ref, visible] = useInView();
  return (
    <Tag
      ref={ref}
      data-variant={variant}
      className={`reveal ${visible ? 'is-visible' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms`, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/**
 * Animates the leading number of a display value ("12,000+ MT", "180+", "14 Countries").
 * Values whose suffix contains another number (e.g. "4°C – 12°C") are shown as-is.
 */
export function CountUp({ value, duration = 1600 }) {
  const text = String(value ?? '');
  const match = text.match(/^([\d,]+(?:\.\d+)?)(\D*)$/);
  const target = match ? parseFloat(match[1].replace(/,/g, '')) : null;
  const decimals = match && match[1].includes('.') ? match[1].split('.')[1].length : 0;
  const useGrouping = match ? match[1].includes(',') : false;
  const [ref, visible] = useInView({ threshold: 0, rootMargin: '0px' });
  const [current, setCurrent] = useState(target === null ? null : 0);

  useEffect(() => {
    if (target === null || !visible) return undefined;
    if (prefersReducedMotion()) {
      setCurrent(target);
      return undefined;
    }
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setCurrent(target * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, visible, duration]);

  if (target === null) return <span ref={ref}>{text}</span>;

  const formatted = (current ?? 0).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping,
  });
  return (
    <span ref={ref} className="tabular-nums">
      {formatted}
      {match[2]}
    </span>
  );
}

/** True once the page has scrolled past `offset` pixels. */
export function useScrolled(offset = 24) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > offset);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [offset]);
  return scrolled;
}

/** Scrolls to the top on route change, or to the #hash target when one is present. */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView();
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, hash]);
  return null;
}
