'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/** Progressive enhancement: the content remains visible when JS or animations are disabled. */
export function MotionEnhancements() {
  const pathname = usePathname();

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) return;

    const selector = [
      '.occasion-intro-copy',
      '.occasion-intro > p',
      '.occasion-scene',
      '.cinema-interlude > p',
      '.cinema-essentials .section-heading',
      '.cinema-essentials .product-card',
      '.cinema-craft-visual',
      '.cinema-craft-body > *',
      '.cinema-lookbook-heading > *',
      '.cinema-lookbook-frame',
      '.cinema-final-copy > *',
      '.occasions .occasion-tile',
      '.essentials .section-heading',
      '.featured-grid .product-card',
      '.brand-introduction__copy',
      '.brand-introduction__visual',
      '.craft-copy',
      '.craft-photo',
      '.story-image',
      '.story-copy',
      '.editorial-triptych > *',
      '.closing-campaign > div',
      '.shop-hero-content',
      '.shop-products-grid .product-card',
      '.purchase-panel > *',
      '.about-copy > *',
      '.minimalist-page > *',
    ].join(',');

    const elements = Array.from(document.querySelectorAll<HTMLElement>(selector));
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('hw-in-view');
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.08 });

    for (const [index, element] of elements.entries()) {
      const rect = element.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.9 || rect.bottom < 0) continue;
      element.style.setProperty('--hw-reveal-delay', `${(index % 4) * 65}ms`);
      element.classList.add('hw-reveal');
      observer.observe(element);
    }

    return () => {
      observer.disconnect();
      for (const element of elements) {
        element.classList.remove('hw-reveal', 'hw-in-view');
        element.style.removeProperty('--hw-reveal-delay');
      }
    };
  }, [pathname]);

  return null;
}
