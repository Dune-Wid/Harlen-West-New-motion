'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight, Pause, Play } from 'lucide-react';

const CHAPTER_INTERVAL_MS = 8500;

// Each art-directed scene has its own desktop and mobile composition.
// The third scene is intentionally a shirt-construction macro, not a reused portrait.
export const chapters = [
  {
    kicker: 'THE HARLEN WEST CAMPAIGN — 01',
    title: ['Tailored', 'for', 'confidence.'],
    body: 'The shirt is only the beginning. Discover a more considered way to dress for every part of your day.',
    src: '/images/campaign/hero-main.webp',
    mobileSrc: '/images/campaign/hero-main-mobile.webp',
    alt: 'White-shirt menswear portrait in warm architectural light',
    label: 'The new wardrobe',
  },
  {
    kicker: 'A WARDROBE IN MOTION — 02',
    title: ['A quieter', 'kind of', 'presence.'],
    body: 'Effortless refinement. From the first meeting to the moments that matter most.',
    src: '/images/campaign/hero-city.webp',
    mobileSrc: '/images/campaign/hero-city-mobile.webp',
    alt: 'Blue-shirt portrait in a sunlit stone colonnade',
    label: 'Everyday confidence',
  },
  {
    kicker: 'THE ART OF THE EVERYDAY — 03',
    title: ['The details', 'make the', 'difference.'],
    body: 'An eye for fabric, fit and the things you notice up close.',
    src: '/images/campaign/hero-third-v8-desktop.webp',
    mobileSrc: '/images/campaign/hero-third-v8-mobile.webp',
    alt: 'Close-up of crisp cotton fabric and a shirt button',
    label: 'Considered details',
  },
] as const;

export function CampaignHero() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [cycleToken, setCycleToken] = useState(0);
  const [mounted, setMounted] = useState(false);

  // Let the browser paint the first chapter before applying transition styles.
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setMounted(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  // Autoplay never silently turns itself off. Background tabs may throttle timers,
  // but returning to the tab always schedules the next chapter again.
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setActive((index) => (index + 1) % chapters.length);
    }, CHAPTER_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [active, playing, cycleToken]);

  useEffect(() => {
    const restartOnReturn = () => {
      if (document.visibilityState === 'visible') {
        setCycleToken((value) => value + 1);
      }
    };
    document.addEventListener('visibilitychange', restartOnReturn);
    window.addEventListener('pageshow', restartOnReturn);
    return () => {
      document.removeEventListener('visibilitychange', restartOnReturn);
      window.removeEventListener('pageshow', restartOnReturn);
    };
  }, []);

  function switchTo(index: number) {
    setActive(index);
    // Selecting a chapter restarts the countdown, but does NOT pause autoplay.
    setCycleToken((value) => value + 1);
  }

  function togglePlayback() {
    setPlaying((previous) => !previous);
    setCycleToken((value) => value + 1);
  }

  return (
    <section
      className="campaign-hero"
      data-playing={playing ? 'true' : 'false'}
      data-mounted={mounted ? 'true' : 'false'}
      aria-label="HARLEN WEST campaign"
      aria-roledescription="carousel"
    >
      <div className="campaign-images" aria-hidden="true">
        {chapters.map((chapter, index) => (
          <picture
            key={chapter.src}
            className={`campaign-hero-picture campaign-hero-image--${index + 1} ${active === index ? 'is-active' : ''}`}
          >
            <source media="(max-width: 760px)" srcSet={chapter.mobileSrc}/>
            <Image
              src={chapter.src}
              alt=""
              fill
              priority={index === 0}
              loading={index === 0 ? undefined : 'eager'}
              sizes="100vw"
              className="campaign-picture-image"
            />
          </picture>
        ))}
      </div>
      <div key={`glow-${active}`} className="campaign-light-sweep" aria-hidden="true" />
      <div className="campaign-vignette" aria-hidden="true" />
      <div className="campaign-topline"><span>EST. IN INTENTION, NOT IN YEARS</span><span>MODERN MENSWEAR / SRI LANKA</span></div>
      <div className="campaign-inner">
        <div className="campaign-copy-stage">
          {chapters.map((chapter, index) => (
            <div
              key={chapter.src}
              className={`campaign-copy ${index === active ? 'is-active' : ''}`}
              aria-hidden={index !== active}
              inert={index !== active}
            >
              <div className="campaign-kicker"><span className="campaign-kicker-line" /> {chapter.kicker}</div>
              <h1 className="campaign-heading">
                {chapter.title.map((line, lineIndex) => (
                  <span key={line} className={lineIndex === 1 ? 'campaign-heading-accent' : ''}>
                    <span className="campaign-heading-line">{line}</span>
                  </span>
                ))}
              </h1>
              <p>{chapter.body}</p>
              <Link href="/shop" className="campaign-primary-cta">
                EXPLORE THE COLLECTION <ArrowUpRight size={19} strokeWidth={1.3}/>
              </Link>
            </div>
          ))}
        </div>
      </div>
      <div className="campaign-bottom">
        <a className="campaign-scroll" href="#occasions" aria-label="Scroll to shop by occasion"><ArrowDown size={17}/><span>SCROLL TO DISCOVER</span></a>
        <div className="campaign-chapters" role="group" aria-label="Campaign chapter selection">
          {chapters.map((chapter, index) => (
            <button
              key={chapter.label}
              type="button"
              className={`campaign-chapter ${index === active ? 'is-active' : ''}`}
              onClick={() => switchTo(index)}
              aria-label={`Show campaign chapter ${index + 1}: ${chapter.label}`}
              aria-pressed={index === active}
            >
              <span className="campaign-chapter-number">0{index + 1}</span>
              <span key={`${index}-${index === active ? cycleToken : 'idle'}`} className="campaign-chapter-track" />
              <span className="campaign-chapter-label">{chapter.label}</span>
            </button>
          ))}
          <button
            type="button"
            className="campaign-play-button"
            aria-label={playing ? 'Pause campaign rotation' : 'Play campaign rotation'}
            aria-pressed={playing}
            onClick={togglePlayback}
          >
            {playing ? <Pause size={14} strokeWidth={1.4}/> : <Play size={14} strokeWidth={1.4}/>}
          </button>
        </div>
      </div>
      <span className="concept-note campaign-concept-note">CONCEPT IMAGERY · NOT FINAL PRODUCT PHOTOGRAPHY</span>
    </section>
  );
}
