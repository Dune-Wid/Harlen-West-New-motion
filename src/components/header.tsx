'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { ArrowRight, ChevronDown, Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { money } from '@/lib/catalog';
import { useStore } from './store-provider';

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
  const { bagCount, setBagOpen, wishIds, catalog } = useStore();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);


  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        setOccasionOpen(false);
        setSearchOpen(false);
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

  const results = query.trim()
    ? catalog.filter((product) => [
      product.name,
      product.family,
      product.description,
      ...product.colors.map((color) => color.name),
      ...product.occasions,
    ].join(' ').toLowerCase().includes(query.trim().toLowerCase())).slice(0, 5)
    : [];

  const heroContrast = onHero && !scrolled;

  return <>
    <header className={`site-header ${heroContrast ? 'site-header--overlay' : ''} ${scrolled ? 'site-header--solid' : ''}`}>
      <Link href="/" className="brand-link" aria-label="HARLEN WEST home" onClick={() => setMobileMenuOpen(false)}>
        <Image
          src={heroContrast ? '/brand/wordmark-ivory.png' : '/brand/wordmark-navy.png'}
          alt="HARLEN WEST" width={260} height={31} unoptimized priority className="header-wordmark"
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
            <span className="occasion-dropdown-label">CHOOSE YOUR MOMENT</span>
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
        <button type="button" aria-label="Search shirts" className="icon-button" onClick={() => setSearchOpen(true)}><Search size={19} strokeWidth={1.6} /></button>
        <Link href="/wishlist" className="icon-button desktop-wishlist" aria-label={`Wishlist with ${wishIds.length} saved shirts`}><Heart size={18} strokeWidth={1.6} /></Link>
        <button type="button" className="bag-toggle" onClick={() => setBagOpen(true)} aria-label={`Open shopping bag with ${bagCount} items`}><ShoppingBag size={19} strokeWidth={1.6} /><span className="bag-count">{bagCount}</span></button>
        <button type="button" className="icon-button mobile-menu-trigger" onClick={() => setMobileMenuOpen(true)} aria-label="Open navigation menu" aria-expanded={mobileMenuOpen}><Menu size={23} strokeWidth={1.4} /></button>
      </div>
    </header>

    {mobileMenuOpen && <div className="layer-overlay" role="presentation" onClick={() => setMobileMenuOpen(false)}>
      <aside className="site-menu" role="dialog" aria-modal="true" aria-label="Mobile navigation" onClick={(event) => event.stopPropagation()}>
        <div className="drawer-heading"><span className="serif">HARLEN WEST</span><button type="button" className="icon-button" aria-label="Close navigation" onClick={() => setMobileMenuOpen(false)}><X /></button></div>
        <nav className="menu-list" aria-label="Mobile menu">
          <Link href="/shop" onClick={() => setMobileMenuOpen(false)}>Shop <ArrowRight size={18} /></Link>
          <div className="menu-occasion-group"><span className="eyebrow">SHOP BY OCCASION</span>
            {occasions.map((occasion) => <Link className="menu-occasion-link" key={occasion.href} href={occasion.href} onClick={() => setMobileMenuOpen(false)}>{occasion.label}<ArrowRight size={16} /></Link>)}
          </div>
          <Link href="/fit-guide" onClick={() => setMobileMenuOpen(false)}>Fit Guide <ArrowRight size={18} /></Link>
          <Link href="/about" onClick={() => setMobileMenuOpen(false)}>Our Story <ArrowRight size={18} /></Link>
          <Link href="/wishlist" onClick={() => setMobileMenuOpen(false)}>Wishlist <ArrowRight size={18} /></Link><Link href="/compare" onClick={() => setMobileMenuOpen(false)}>Compare Shirts <ArrowRight size={18}/></Link>
        </nav>
        <p className="menu-caption">Defined by detail. Designed for everyday confidence.</p>
        <Image src="/brand/signature-device.png" width={170} height={55} alt="HARLEN WEST signature device" unoptimized className="menu-device" />
      </aside>
    </div>}

    {searchOpen && <div className="layer-overlay search-overlay" role="presentation" onClick={() => setSearchOpen(false)}>
      <section className="search-dialog" role="dialog" aria-modal="true" aria-label="Search HARLEN WEST" onClick={(event) => event.stopPropagation()}>
        <div className="search-top"><span className="eyebrow">FIND YOUR SHIRT</span><button type="button" className="icon-button" onClick={() => setSearchOpen(false)} aria-label="Close search"><X /></button></div>
        <div className="search-input-row"><Search size={23} /><input aria-label="Search products" autoFocus placeholder="Try ‘blue oxford’ or ‘linen’" value={query} onChange={(event) => setQuery(event.target.value)} />{query && <button type="button" className="text-button" onClick={() => setQuery('')}>Clear</button>}</div>
        <div className="search-suggestions">{query.trim() ? results.length ? results.map((product) => <Link href={`/shop/${product.slug}`} key={product.id} onClick={() => setSearchOpen(false)}><Image src={product.colors[0].image} width={62} height={74} alt="" unoptimized /><span><strong>{product.name}</strong><small>{product.family} · {money(product.priceLkr)}</small></span><ArrowRight size={16} /></Link>) : <p className="muted">No shirts found. Try a fabric, colour or occasion.</p> : <><span className="eyebrow muted">POPULAR SEARCHES</span>{['White shirt', 'Oxford', 'Linen', 'Office'].map((suggestion) => <button type="button" key={suggestion} onClick={() => setQuery(suggestion)}>{suggestion}<ArrowRight size={15} /></button>)}</>}</div>
      </section>
    </div>}
  </>;
}
