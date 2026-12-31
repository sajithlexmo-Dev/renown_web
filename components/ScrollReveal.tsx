'use client';

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from 'react';
import { useAnimate, useReducedMotion } from 'motion/react';

type RevealDirection = 'up' | 'down' | 'left' | 'right' | 'none';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  direction?: RevealDirection;
  delay?: number;
  duration?: number;
  distance?: number;
  amount?: number;
}

const EASE_ARCHITECTURAL: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function ScrollReveal({
  children,
  className,
  direction = 'up',
  delay = 0,
  duration = 0.65,
  distance = 24,
}: ScrollRevealProps) {
  const prefersReducedMotion = useReducedMotion();
  const [scope, animate] = useAnimate<HTMLDivElement>();

  useEffect(() => {
    const el = scope.current;
    if (!el || prefersReducedMotion || typeof window === 'undefined') {
      return;
    }

    const isInOrAboveViewport = () => {
      const rect = el.getBoundingClientRect();
      return rect.top <= window.innerHeight + 100;
    };

    if (isInOrAboveViewport()) {
      return;
    }

    const xOffset =
      direction === 'left' ? -distance : direction === 'right' ? distance : 0;
    const yOffset =
      direction === 'up' ? distance : direction === 'down' ? -distance : 0;

    animate(el, { opacity: 0, x: xOffset, y: yOffset }, { duration: 0 });

    let revealed = false;
    let observer: IntersectionObserver | null = null;

    const reveal = () => {
      if (revealed) return;
      revealed = true;
      observer?.disconnect();
      window.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
      animate(
        el,
        { opacity: 1, x: 0, y: 0 },
        { duration, delay, ease: EASE_ARCHITECTURAL }
      );
    };

    const checkScroll = () => {
      if (isInOrAboveViewport()) {
        reveal();
      }
    };

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting || isInOrAboveViewport()) {
              reveal();
              break;
            }
          }
        },
        { threshold: 0, rootMargin: '120px 0px' }
      );
      observer.observe(el);
    }

    window.addEventListener('scroll', checkScroll, { passive: true });
    window.addEventListener('resize', checkScroll, { passive: true });

    const safetyTimer = window.setTimeout(() => {
      if (isInOrAboveViewport()) {
        reveal();
      }
    }, 600);

    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
      window.clearTimeout(safetyTimer);
      animate(el, { opacity: 1, x: 0, y: 0 }, { duration: 0 });
    };
  }, [animate, delay, direction, distance, duration, prefersReducedMotion, scope]);

  return (
    <div ref={scope} className={className}>
      {children}
    </div>
  );
}

const StaggerDelayContext = createContext<number>(0.08);

interface ScrollStaggerProps {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
  amount?: number;
}

export function ScrollStagger({
  children,
  className,
  staggerDelay = 0.08,
}: ScrollStaggerProps) {
  return (
    <StaggerDelayContext.Provider value={staggerDelay}>
      <div className={className}>{children}</div>
    </StaggerDelayContext.Provider>
  );
}

interface ScrollStaggerItemProps {
  children: ReactNode;
  className?: string;
  distance?: number;
}

export function ScrollStaggerItem({
  children,
  className,
  distance = 22,
}: ScrollStaggerItemProps) {
  const prefersReducedMotion = useReducedMotion();
  const staggerDelay = useContext(StaggerDelayContext);
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const hasInitializedRef = useRef(false);

  useEffect(() => {
    const el = scope.current;
    if (!el || prefersReducedMotion || typeof window === 'undefined') {
      return;
    }

    if (hasInitializedRef.current) return;
    hasInitializedRef.current = true;

    const isInOrAboveViewport = () => {
      const rect = el.getBoundingClientRect();
      return rect.top <= window.innerHeight + 100;
    };

    if (isInOrAboveViewport()) {
      return;
    }

    const siblings = el.parentElement
      ? Array.from(el.parentElement.children)
      : [];
    const idx = Math.max(0, siblings.indexOf(el));
    const itemDelay = Math.min(idx * staggerDelay, 0.36);

    animate(el, { opacity: 0, y: distance }, { duration: 0 });

    let revealed = false;
    let observer: IntersectionObserver | null = null;

    const reveal = () => {
      if (revealed) return;
      revealed = true;
      observer?.disconnect();
      window.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
      animate(
        el,
        { opacity: 1, y: 0 },
        { duration: 0.55, delay: itemDelay, ease: EASE_ARCHITECTURAL }
      );
    };

    const checkScroll = () => {
      if (isInOrAboveViewport()) {
        reveal();
      }
    };

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting || isInOrAboveViewport()) {
              reveal();
              break;
            }
          }
        },
        { threshold: 0, rootMargin: '120px 0px' }
      );
      observer.observe(el);
    }

    window.addEventListener('scroll', checkScroll, { passive: true });
    window.addEventListener('resize', checkScroll, { passive: true });

    const safetyTimer = window.setTimeout(() => {
      if (isInOrAboveViewport()) {
        reveal();
      }
    }, 600);

    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
      window.clearTimeout(safetyTimer);
      animate(el, { opacity: 1, y: 0 }, { duration: 0 });
    };
  }, [animate, distance, prefersReducedMotion, scope, staggerDelay]);

  return (
    <div ref={scope} className={className}>
      {children}
    </div>
  );
}
