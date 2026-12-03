'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Image, { getImageProps } from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight, Pause, Play } from 'lucide-react';

const CHAPTER_INTERVAL_MS = 8500;
const chapterNumber = (index: number) => String(index + 1).padStart(2, '0');
const motionQuery = '(prefers-reduced-motion: reduce)';

const chapters = [
  {
    label: 'The Colombo edit', title: ['The Colombo', 'edit.'],
    description: 'Shirts for sunlit streets, afternoons at the gallery and long weekends.',
    desktop: '/images/colombo/atelier.webp', mobile: '/images/colombo/atelier-mobile.webp',
    thumb: '/images/colombo/atelier-thumb.webp', plate: 'At the atelier',
    alt: 'Ivory shirting and pleated trousers beside dark timber shutters',
  },
  {
    label: 'Everyday confidence', title: ['Gallery', 'hours.'],
    description: 'Pale blue shirting and dark trousers, worn through the afternoon.',
    desktop: '/images/colombo/gallery.webp', mobile: '/images/colombo/gallery-mobile.webp',
    thumb: '/images/colombo/gallery-thumb.webp', plate: 'Afternoon light',
    alt: 'A blue shirt worn in the warm afternoon light of a concrete gallery',
  },
  {
    label: 'Considered details', title: ['The finer', 'details.'],
    description: 'Follow a line of stitching from the collar point to the first button.',
    desktop: '/images/colombo/button-study.webp', mobile: '/images/colombo/button-study-mobile.webp',
    thumb: '/images/colombo/button-study-thumb.webp', plate: 'A study in cloth',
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
    src: chapter.desktop, alt: chapter.alt, fill: true, sizes: '100vw',
    loading: 'eager', fetchPriority: first ? 'high' : 'auto',
  });
  const mobile = getImageProps({ src: chapter.mobile, alt: '', fill: true, sizes: '100vw' });

  return (
    <picture className={active ? 'edition-hero-image is-current' : 'edition-hero-image'}>
      <source media="(max-width: 760px)" srcSet={mobile.props.srcSet} sizes="100vw" />
      <img {...props} alt={active ? chapter.alt : ''} />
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
      <div className="edition-hero-media">
        {chapters.map((item, index) => (index === last || index === active) &&
          <CampaignImage key={item.desktop} chapter={item} first={index === 0} active={index === active} />)}
      </div>
      <div className="edition-hero-content">
        <div className="edition-hero-copy" key={active}>
          <p className="colombo-kicker">Menswear <span aria-hidden="true">/</span> Sri Lanka</p>
          <h1>{chapter.title[0]} <em>{chapter.title[1]}</em></h1>
          <p className="hero-description">{chapter.description}</p>
        </div>
        <div className="edition-hero-actions" onFocus={() => setCopyFocused(true)} onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) setCopyFocused(false);
        }}>
          <Link href="/shop" className="edition-hero-link">Shop the shirts <ArrowUpRight size={19} aria-hidden="true" /></Link>
          <a href="#occasions" className="edition-hero-lookbook">View lookbook <ArrowDown size={16} aria-hidden="true" /></a>
        </div>
      </div>
      <div className="edition-filmstrip">
        <div className="hero-plate"><span>{chapter.plate}</span><small>Concept imagery</small></div>
        <div className="edition-chapters" role="group" aria-label="Campaign chapter selection">
          {chapters.map((item, index) => (
            <button key={item.label} type="button" aria-label={`${chapterNumber(index)} ${item.label}`} aria-pressed={index === active} onClick={() => select(index)}>
              <Image src={item.thumb} alt="" width={76} height={58} unoptimized />
              <span aria-hidden="true">{chapterNumber(index)}</span>
            </button>
          ))}
          <button className="edition-play" type="button" aria-label={playing ? 'Pause campaign rotation' : 'Play campaign rotation'} onClick={() => setPlayback(!playing)}>
            {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          </button>
        </div>
      </div>
      <span className="sr-only" aria-live={playing ? 'off' : 'polite'}>{chapter.label}</span>
    </section>
  );
}
