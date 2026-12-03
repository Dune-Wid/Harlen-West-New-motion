'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { getImageProps } from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight, Pause, Play } from 'lucide-react';

const CHAPTER_INTERVAL_MS = 8500;
const chapterNumber = (index: number) => String(index + 1).padStart(2, '0');
const motionQuery = '(prefers-reduced-motion: reduce)';
const openingMobileSrcSet = '/images/colombo/confidence-portrait-small.webp 480w, /images/colombo/confidence-portrait.webp 780w';

const chapters = [
  {
    label: 'The new wardrobe', title: ['Tailored for', 'confidence.'],
    description: 'Considered shirts for working days, evenings out and unhurried weekends.',
    desktop: '/images/campaign/hero-main.webp',
    alt: 'A man in an open-collar ivory shirt and tailored trousers seated beside stone columns',
  },
  {
    label: 'Everyday confidence', title: ['Gallery', 'hours.'],
    description: 'Pale blue shirting and dark trousers, worn through the afternoon.',
    desktop: '/images/colombo/gallery.webp', mobile: '/images/colombo/gallery-mobile.webp',
    alt: 'A blue shirt worn in the warm afternoon light of a concrete gallery',
  },
  {
    label: 'Considered details', title: ['The finer', 'details.'],
    description: 'Follow a line of stitching from the collar point to the first button.',
    desktop: '/images/colombo/button-study.webp', mobile: '/images/colombo/button-study-mobile.webp',
    alt: 'Cream shirting with a pearl-coloured button and fine collar stitching',
  },
];

function subscribeMotion(update: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener('change', update);
  return () => media.removeEventListener('change', update);
}

function subscribeVisibility(update: () => void) {
  document.addEventListener('visibilitychange', update);
  return () => document.removeEventListener('visibilitychange', update);
}

function CampaignImage({ chapter, first, active }: {
  chapter: typeof chapters[number];
  first: boolean;
  active: boolean;
}) {
  const { props } = getImageProps({
    src: chapter.desktop, alt: chapter.alt, fill: true, sizes: '(max-width: 760px) 100vw, 77vw',
    loading: 'eager', fetchPriority: first ? 'high' : 'auto',
  });
  const mobileSrcSet = chapter.mobile
    ? getImageProps({ src: chapter.mobile, alt: '', fill: true, sizes: '100vw' }).props.srcSet
    : openingMobileSrcSet;

  return (
    <picture className={active ? 'edition-hero-image is-current' : 'edition-hero-image'}>
      <source media="(max-width: 760px)" srcSet={mobileSrcSet} sizes="100vw" />
      <img {...props} alt={active ? chapter.alt : ''} />
    </picture>
  );
}

export function CampaignHero() {
  const stage = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(true);
  const [active, setActive] = useState(0);
  const [last, setLast] = useState(0);
  const [playback, setPlayback] = useState<boolean | null>(null);
  const [cycle, setCycle] = useState(0);
  const [copyFocused, setCopyFocused] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeMotion, () => window.matchMedia(motionQuery).matches, () => true);
  const visible = useSyncExternalStore(subscribeVisibility, () => !document.hidden, () => true);
  const playing = playback ?? !reducedMotion;
  const rotating = playing && visible && inView && !copyFocused;
  const chapter = chapters[active];

  useEffect(() => {
    const element = stage.current;
    if (!element || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setTimeout(() => {
      setLast(active);
      setActive((active + 1) % chapters.length);
    }, CHAPTER_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [active, cycle, rotating]);

  function select(index: number) {
    if (index !== active) {
      setLast(active);
      setActive(index);
    }
    setCycle(value => value + 1);
  }

  return (
    <section ref={stage} className="edition-hero" aria-label="HARLEN WEST campaign" aria-roledescription="carousel">
      <div className="edition-hero-stage" data-chapter={active + 1}>
        <div
          className="edition-hero-media"
          onPointerMove={event => {
            if (reducedMotion || event.pointerType !== 'mouse') return;
            const frame = event.currentTarget;
            const { left, top, width, height } = frame.getBoundingClientRect();
            frame.style.setProperty('--campaign-x', `${((event.clientX - left) / width - .5) * -3}%`);
            frame.style.setProperty('--campaign-y', `${((event.clientY - top) / height - .5) * -2}%`);
          }}
          onPointerLeave={event => {
            event.currentTarget.style.removeProperty('--campaign-x');
            event.currentTarget.style.removeProperty('--campaign-y');
          }}
        >
          {chapters.map((item, index) => (index === last || index === active) &&
            <CampaignImage key={item.desktop} chapter={item} first={index === 0} active={index === active} />)}
          <small className="hero-image-note">Concept imagery</small>
        </div>
        <div className="edition-hero-content">
          <div className="edition-hero-copy" key={active}>
            <p className="colombo-kicker">The HARLEN WEST campaign</p>
            <h1>{chapter.title[0]} <em>{chapter.title[1]}</em></h1>
            <p className="hero-description">{chapter.description}</p>
          </div>
          <div className="edition-hero-actions" onFocus={() => setCopyFocused(true)} onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) setCopyFocused(false);
          }}>
            <Link href="/shop" className="edition-hero-link">Shop the shirts <ArrowUpRight size={18} aria-hidden="true" /></Link>
            <a href="#occasions" className="edition-hero-lookbook">View lookbook <ArrowDown size={15} aria-hidden="true" /></a>
          </div>
        </div>
      </div>
      <div className="edition-chapters" role="group" aria-label="Campaign chapter selection"
        style={{ '--chapter-duration': `${CHAPTER_INTERVAL_MS}ms` } as CSSProperties}>
        {chapters.map((item, index) => (
          <button key={item.label} type="button" aria-pressed={index === active} onClick={() => select(index)}>
            <span className="chapter-number">{chapterNumber(index)}</span>{' '}
            <span>{item.label}</span>
            {index === active && <span key={`${cycle}-${rotating}`} aria-hidden="true" className="chapter-progress" data-rotating={rotating} />}
          </button>
        ))}
        <button className="edition-play" type="button" aria-label={playing ? 'Pause campaign rotation' : 'Play campaign rotation'} onClick={() => setPlayback(!playing)}>
          {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
        </button>
      </div>
      <span className="sr-only" aria-live={playing ? 'off' : 'polite'}>{chapter.label}</span>
    </section>
  );
}
