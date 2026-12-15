import { useEffect } from 'react';
import type { DependencyList } from 'react';

const SELECTOR = '.reveal, .reveal-left, .reveal-right, .reveal-scale';

// El modo "oculto hasta revelar" solo se activa si el JS puede gestionarlo.
if (typeof document !== 'undefined') {
  document.documentElement.classList.add('reveal-ready');
}

/**
 * Revela los elementos `.reveal*` al entrar en viewport.
 * A prueba de fallos: si no hay IntersectionObserver, si el observer no dispara
 * o si el usuario prefiere menos movimiento, todo se muestra igualmente.
 */
export function useScrollReveal(deps: DependencyList = []) {
  useEffect(() => {
    const root = document.documentElement;
    const revealAll = () => {
      root.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => el.classList.add('reveal-visible'));
    };

    const reduce =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduce || typeof IntersectionObserver === 'undefined') {
      revealAll();
      return;
    }

    let observer: IntersectionObserver | null = null;
    let raf = 0;
    // Respaldo: aunque el observer falle, nada queda oculto más de 2 s.
    const fallback = window.setTimeout(revealAll, 2000);

    raf = window.requestAnimationFrame(() => {
      const elements = Array.from(root.querySelectorAll<HTMLElement>(SELECTOR));
      if (elements.length === 0) return;

      try {
        observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('reveal-visible');
                observer?.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.08, rootMargin: '0px 0px -24px 0px' },
        );
        elements.forEach((el) => observer?.observe(el));
      } catch {
        revealAll();
      }
    });

    return () => {
      window.clearTimeout(fallback);
      window.cancelAnimationFrame(raf);
      observer?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
