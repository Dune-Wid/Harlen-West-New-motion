'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { ArrowRight, ChevronDown, Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { money } from '@/lib/catalog';
import { useStore } from './store-provider';
import { StorefrontDialog } from './storefront-dialog';

const occasions = [
  { label: 'Office', href: '/collections/office', caption: 'Refined everyday essentials' },
  { label: 'Smart Casual', href: '/collections/smart-casual', caption: 'Effortless versatility' },
  { label: 'Weekend', href: '/collections/weekend', caption: 'Relaxed, considered style' },
];

export function Header({ onHero = false }: { onHero?: boolean }) {
  const pathname = usePathname();
  return <HeaderContent key={pathname} onHero={onHero} />;
}

function HeaderContent({ onHero = false }: { onHero?: boolean }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [occasionOpen, setOccasionOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const occasionRef = useRef<HTMLDivElement>(null);
  const { bagCount, setBagOpen, wishIds, catalog, catalogStatus } = useStore();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);


  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOccasionOpen(false);
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (occasionRef.current && !occasionRef.current.contains(event.target as Node)) {
        setOccasionOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, []);

  const searchTerms = query.trim().toLowerCase().split(/\s+/);
  const results = query.trim() && catalogStatus === 'ready'
    ? catalog.filter((product) => {
      const searchable = [
      product.name,
      product.family,
      product.description,
      ...product.colors.map((color) => color.name),
      ...product.occasions,
      ].join(' ').toLowerCase();
      return searchTerms.every(term => searchable.includes(term));
    }).slice(0, 5)
    : [];

  const heroContrast = onHero && !scrolled;

  return <>
    <a className="storefront-skip" href="#storefront-main">Skip to content</a>
    <header className={`site-header ${heroContrast ? 'site-header--overlay' : ''} ${scrolled ? 'site-header--solid' : ''}`}>
      <Link href="/" className="brand-link" aria-label="HARLEN WEST home" onClick={() => setMobileMenuOpen(false)}>
        <Image
          src={heroContrast ? '/brand/wordmark-ivory-header.webp' : '/brand/wordmark-navy-header.webp'}
          alt="HARLEN WEST" width={260} height={28} unoptimized loading="eager" className="header-wordmark"
        />
      </Link>

      <nav className="desktop-navigation" aria-label="Main navigation">
        <Link href="/shop">Shop</Link>
        <div
          className="occasion-navigation"
          ref={occasionRef}
          onMouseEnter={() => setOccasionOpen(true)}
          onMouseLeave={() => setOccasionOpen(false)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setOccasionOpen(false);
          }}
        >
          <button
            type="button"
            className="occasion-navigation-trigger"
            aria-haspopup="true"
            aria-controls="occasion-dropdown"
            aria-expanded={occasionOpen}
            onClick={() => setOccasionOpen((open) => !open)}
            onKeyDown={(event) => { if (event.key === 'Escape') setOccasionOpen(false); }}
          >
            Shop by Occasion <ChevronDown size={14} strokeWidth={1.6} className={occasionOpen ? 'chevron--open' : ''} />
          </button>
          <div id="occasion-dropdown" className={`occasion-dropdown ${occasionOpen ? 'occasion-dropdown--open' : ''}`} inert={!occasionOpen}>

            {occasions.map((occasion) => <Link href={occasion.href} key={occasion.href} onClick={() => setOccasionOpen(false)}>
              <span><strong>{occasion.label}</strong><small>{occasion.caption}</small></span>
              <ArrowRight size={17} strokeWidth={1.4} />
            </Link>)}
          </div>
        </div>
        <Link href="/fit-guide">Fit Guide</Link>
        <Link href="/about">Our Story</Link>
      </nav>

      <div className="header-tools">
        <button type="button" aria-label="Search shirts" aria-haspopup="dialog" className="icon-button" onClick={() => setSearchOpen(true)}><Search size={19} strokeWidth={1.6} /></button>
        <Link href="/wishlist" className="icon-button desktop-wishlist" aria-label={`Wishlist with ${wishIds.length} saved shirts`}><Heart size={18} strokeWidth={1.6} /></Link>
        <button type="button" className="bag-toggle" onClick={() => setBagOpen(true)} aria-label={`Open shopping bag with ${bagCount} items`}><ShoppingBag size={19} strokeWidth={1.6} /><span className="bag-count">{bagCount}</span></button>
        <button type="button" className="icon-button mobile-menu-trigger" onClick={() => setMobileMenuOpen(true)} aria-label="Open navigation menu" aria-haspopup="dialog" aria-expanded={mobileMenuOpen}><Menu size={23} strokeWidth={1.4} /></button>
      </div>
    </header>

    {mobileMenuOpen && <StorefrontDialog className="edition-drawer-layer" label="Mobile navigation" onDismiss={() => setMobileMenuOpen(false)}>
      <div className="site-menu">
        <div className="drawer-heading"><Image src="/brand/wordmark-navy.png" alt="HARLEN WEST" width={184} height={23} unoptimized /><button data-dialog-focus type="button" className="icon-button" aria-label="Close navigation" onClick={() => setMobileMenuOpen(false)}><X /></button></div>
        <nav className="menu-list" aria-label="Mobile menu">
          <Link href="/shop" onClick={() => setMobileMenuOpen(false)}>Shop <ArrowRight size={18} /></Link>
          <div className="menu-occasion-group"><span className="eyebrow">SHOP BY OCCASION</span>
            {occasions.map((occasion) => <Link className="menu-occasion-link" key={occasion.href} href={occasion.href} onClick={() => setMobileMenuOpen(false)}>{occasion.label}<ArrowRight size={16} /></Link>)}
          </div>
          <Link href="/fit-guide" onClick={() => setMobileMenuOpen(false)}>Fit Guide <ArrowRight size={18} /></Link>
          <Link href="/about" onClick={() => setMobileMenuOpen(false)}>Our Story <ArrowRight size={18} /></Link>
          <Link href="/wishlist" onClick={() => setMobileMenuOpen(false)}>Wishlist <ArrowRight size={18} /></Link><Link href="/compare" onClick={() => setMobileMenuOpen(false)}>Compare Shirts <ArrowRight size={18}/></Link>
        </nav>
        <Image src="/brand/signature-device.png" width={170} height={55} alt="HARLEN WEST signature device" unoptimized className="menu-device" />
      </div>
    </StorefrontDialog>}

    {searchOpen && <StorefrontDialog className="edition-search-layer" label="Search HARLEN WEST" onDismiss={() => setSearchOpen(false)}>
      <div className="search-dialog">
        <div className="search-top"><h2 className="serif">Search the collection</h2><button type="button" className="icon-button" onClick={() => setSearchOpen(false)} aria-label="Close search"><X /></button></div>
        <div className="search-input-row"><Search size={23} /><input aria-label="Search products" data-dialog-focus placeholder="Try ‘blue oxford’ or ‘linen’" value={query} onChange={(event) => setQuery(event.target.value)} />{query && <button type="button" className="text-button" onClick={() => setQuery('')}>Clear</button>}</div>
        <div className="search-suggestions" aria-live="polite">{catalogStatus === 'loading' ? <p role="status">Loading shirts…</p> : catalogStatus === 'error' ? <p role="alert">The catalogue is temporarily unavailable. Please try again shortly.</p> : query.trim() ? results.length ? results.map((product) => <Link href={`/shop/${product.slug}`} key={product.id} onClick={() => setSearchOpen(false)}><Image src={product.colors[0].image} width={62} height={74} alt="" unoptimized /><span><strong>{product.name}</strong><small>{product.family} · {money(product.priceLkr)}</small></span><ArrowRight size={16} /></Link>) : <p className="muted">No shirts found. Try a fabric, colour or occasion.</p> : <><span className="eyebrow muted">POPULAR SEARCHES</span>{['White shirt', 'Oxford', 'Linen', 'Office'].map((suggestion) => <button type="button" key={suggestion} onClick={() => setQuery(suggestion)}>{suggestion}<ArrowRight size={15} /></button>)}</>}</div>
      </div>
    </StorefrontDialog>}
  </>;
}
