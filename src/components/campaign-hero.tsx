'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { getImageProps } from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight, Pause, Play } from 'lucide-react';

const CHAPTER_INTERVAL_MS = 8500;
const chapterNumber = (index: number) => String(index + 1).padStart(2, '0');
const motionQuery = '(prefers-reduced-motion: reduce)';

const chapters = [
  {
    label: 'The new wardrobe',
    title: ['A wardrobe', 'in motion.'],
    description: 'Considered shirts for every part of your day.',
    desktop: '/images/campaign/hero-main.webp',
    mobile: '/images/campaign/hero-main-mobile.webp',
  },
  {
    label: 'Everyday confidence',
    title: ['Quiet', 'confidence.'],
    description: 'From the first meeting to wherever the day takes you.',
    desktop: '/images/campaign/hero-city.webp',
    mobile: '/images/campaign/hero-city-mobile.webp',
  },
  {
    label: 'Considered details',
    title: ['The finer', 'details.'],
    description: 'A closer look at the details that shape a shirt.',
    desktop: '/images/campaign/hero-third-v8-desktop.webp',
    mobile: '/images/campaign/hero-third-v8-mobile.webp',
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
    src: chapter.desktop, alt: '', fill: true, sizes: '100vw',
    loading: 'eager', fetchPriority: first ? 'high' : 'auto',
  });
  const mobile = getImageProps({ src: chapter.mobile, alt: '', fill: true, sizes: '100vw' });

  return (
    <picture className={active ? 'edition-hero-image is-current' : 'edition-hero-image'}>
      <source media="(max-width: 760px)" srcSet={mobile.props.srcSet} sizes="100vw" />
      <img {...props} alt="" />
    </picture>
  );
}

export function CampaignHero() {
  const [active, setActive] = useState(0);
  const [last, setLast] = useState(0);
  const [playback, setPlayback] = useState<boolean | null>(null);
  const [cycle, setCycle] = useState(0);
  const [copyFocused, setCopyFocused] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeMotion, () => window.matchMedia(motionQuery).matches, () => true);
  const visible = useSyncExternalStore(subscribeVisibility, () => !document.hidden, () => true);
  const playing = playback ?? !reducedMotion;
  const rotating = playing && visible && !copyFocused;
  const chapter = chapters[active];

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
    <section className="edition-hero" aria-label="HARLEN WEST campaign" aria-roledescription="carousel">
      <div className="edition-hero-media" aria-hidden="true">
        {chapters.map((item, index) => (index === last || index === active) &&
          <CampaignImage key={item.desktop} chapter={item} first={index === 0} active={index === active} />)}
      </div>
      <div className="edition-hero-shade" />
      <div className="edition-hero-content">
        <div key={active} className="edition-hero-copy">
          <span className="edition-hero-kicker">The HARLEN WEST campaign</span>
          <h1>{chapter.title[0]} <em>{chapter.title[1]}</em></h1>
          <p>{chapter.description}</p>
          <Link href="/shop" className="edition-hero-link" onFocus={() => setCopyFocused(true)} onBlur={() => setCopyFocused(false)}>Explore collection <ArrowUpRight size={18} aria-hidden="true" /></Link>
        </div>
        <div className="edition-hero-controls">
          <a href="#occasions" className="edition-scroll" aria-label="Discover the edits"><ArrowDown size={17} aria-hidden="true" /> <span>Discover the edits</span></a>
          <div className="edition-chapters" role="group" aria-label="Campaign chapter selection">
            {chapters.map((item, index) => (
              <button key={item.label} type="button" aria-pressed={index === active} onClick={() => select(index)}>
                <span>{chapterNumber(index)}</span>{' '}
                <span className="edition-chapter-name">{item.label}</span>
                <span className="edition-chapter-rule" aria-hidden="true" key={index === active ? `${cycle}-${rotating}` : 'idle'} data-running={index === active && rotating} />
              </button>
            ))}
            <button className="edition-play" type="button" aria-label={playing ? 'Pause campaign rotation' : 'Play campaign rotation'} onClick={() => setPlayback(!playing)}>
              {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>
      <span className="sr-only" aria-live={playing ? 'off' : 'polite'}>{chapter.label}</span>
      <small className="edition-concept">Concept campaign imagery</small>
    </section>
  );
}
