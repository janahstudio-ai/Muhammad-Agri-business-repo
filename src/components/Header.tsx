import { useEffect, useRef, useState } from 'react';
import { Globe, Lock, Menu, MessageCircle, Phone, Search, ShoppingBag, X } from 'lucide-react';
import { getText } from '../i18n/translations';
import type { AppView, Language, PublicStoreSettings } from '../types';
import { SafeImage } from './SafeImage';

interface HeaderProps {
  lang: Language;
  onToggleLang: () => void;
  currentView: AppView;
  selectedCategorySlug?: string;
  onNavigate: (view: AppView, opts?: { categorySlug?: string }) => void;
  cartCount: number;
  onOpenCart: () => void;
  searchQuery: string;
  onSearchSubmit: (query: string) => void;
  settings: PublicStoreSettings;
}

export function Header({
  lang,
  onToggleLang,
  currentView,
  selectedCategorySlug,
  onNavigate,
  cartCount,
  onOpenCart,
  searchQuery,
  onSearchSubmit,
  settings,
}: HeaderProps) {
  const t = getText(lang);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [draftSearch, setDraftSearch] = useState(searchQuery);
  const headerRef = useRef<HTMLElement | null>(null);

  const brandName = lang === 'ur' ? settings.brandNameUr : settings.brandNameEn;
  const topNotice = lang === 'ur' ? settings.topBarNoticeUr : settings.topBarNoticeEn;
  const whatsappClean = settings.whatsapp.replace(/[^0-9]/g, '');

  const navItems: {
    label: string;
    shortLabel?: string;
    view: AppView;
    categorySlug?: string;
    desktopOnlyLg?: boolean;
  }[] = [
    { label: t.nav.home, view: 'home' },
    {
      label: t.nav.allProducts,
      shortLabel: lang === 'ur' ? 'مصنوعات' : 'Products',
      view: 'catalog',
      categorySlug: 'all',
    },
    {
      label: t.nav.walnuts,
      shortLabel: lang === 'ur' ? 'اخروٹ' : 'Walnuts',
      view: 'catalog',
      categorySlug: 'walnuts',
    },
    {
      label: t.nav.seeds,
      shortLabel: lang === 'ur' ? 'بیج' : 'Seeds',
      view: 'catalog',
      categorySlug: 'seeds-grains',
    },
    {
      label: t.nav.pulses,
      shortLabel: lang === 'ur' ? 'دالیں' : 'Pulses',
      view: 'catalog',
      categorySlug: 'pulses-beans',
    },
    {
      label: t.nav.rice,
      shortLabel: lang === 'ur' ? 'چاول' : 'Rice',
      view: 'catalog',
      categorySlug: 'rice',
    },
    {
      label: t.nav.trackOrder,
      shortLabel: lang === 'ur' ? 'ٹریکنگ' : 'Track',
      view: 'track',
    },
    { label: t.nav.about, view: 'about', desktopOnlyLg: true },
    {
      label: t.nav.contact,
      shortLabel: lang === 'ur' ? 'رابطہ' : 'Contact',
      view: 'contact',
    },
  ];

  // Close mobile dropdown on Escape key or outside click
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    const handleOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleOutside);
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleOutside);
    };
  }, [mobileMenuOpen]);

  const isNavItemActive = (item: (typeof navItems)[number]) => {
    if (item.view === 'catalog' && currentView === 'catalog') {
      return (selectedCategorySlug || 'all') === (item.categorySlug || 'all');
    }
    return currentView === item.view;
  };

  const handleNavClick = (item: (typeof navItems)[number]) => {
    onNavigate(item.view, { categorySlug: item.categorySlug });
    setMobileMenuOpen(false);
  };

  const handleSearchForm = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(draftSearch);
    setSearchOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <>
      {/* Slim Top Information Strip (scrolls cleanly, never bloats sticky header) */}
      <div className="bg-[#075B20] text-white text-[11px] sm:text-xs border-b border-white/10">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-1.5 flex items-center justify-between gap-2">
          <p className="font-medium truncate min-w-0 leading-[1.8]">{topNotice}</p>
          <div className="flex items-center gap-2.5 text-white/95 shrink-0">
            <a
              href={`tel:${settings.phone.replace(/\s+/g, '')}`}
              dir="ltr"
              className="inline-flex items-center gap-1 hover:text-[#EAF5E5] tabular-nums whitespace-nowrap"
            >
              <Phone className="w-3 h-3 shrink-0" />
              <span className="hidden xs:inline sm:inline">{settings.phone}</span>
            </a>
            {whatsappClean && (
              <>
                <span className="text-white/40 hidden sm:inline" aria-hidden="true">
                  ·
                </span>
                <a
                  href={`https://wa.me/${whatsappClean}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#EAF5E5] font-semibold whitespace-nowrap"
                >
                  <MessageCircle className="w-3 h-3 text-[#38A923] shrink-0" />
                  <span>WhatsApp</span>
                </a>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Compact Sticky Main Navigation */}
      <header
        ref={headerRef}
        className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#18351E]/10 shadow-[0_1px_12px_-6px_rgba(24,53,30,0.12)]"
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-15 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Zone 1: Brand Emblem & Wordmark */}
          <button
            type="button"
            onClick={() => {
              onNavigate('home');
              setMobileMenuOpen(false);
            }}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#075B20] rounded-xl py-0.5"
            aria-label={brandName}
          >
            <div className="h-11 sm:h-12 px-2 py-1 rounded-xl bg-white border border-[#18351E]/10 shadow-2xs flex items-center justify-center shrink-0">
              <SafeImage
                src={settings.logoUrl}
                alt={brandName}
                loading="eager"
                className="max-h-9 sm:max-h-10 w-auto max-w-[96px] sm:max-w-[116px] object-contain"
              />
            </div>
            <span
              className={`hidden xl:inline text-[15px] font-bold text-[#18351E] whitespace-nowrap shrink-0 overflow-visible ${
                lang === 'ur' ? 'font-urdu-display leading-[2.1]' : 'font-en-display'
              }`}
            >
              {brandName}
            </span>
          </button>

          {/* Zone 2: Horizontal Desktop & Tablet Navigation (Single Row, Clean Typography) */}
          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center justify-center gap-3.5 lg:gap-4 xl:gap-5 text-[13px] lg:text-sm font-medium text-[#18351E]/85 min-w-0 overflow-visible"
          >
            {navItems.map((item) => {
              const isActive = isNavItemActive(item);
              return (
                <button
                  key={`${item.view}-${item.categorySlug || item.label}`}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className={`${
                    item.desktopOnlyLg ? 'hidden xl:inline-flex' : 'inline-flex'
                  } items-center py-1.5 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 leading-[1.9] overflow-visible ${
                    isActive
                      ? 'border-[#075B20] text-[#075B20] font-bold'
                      : 'border-transparent hover:text-[#075B20] hover:border-[#38A923]/50'
                  }`}
                >
                  <span className="lg:hidden">{item.shortLabel || item.label}</span>
                  <span className="hidden lg:inline">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Search, Language Toggle, Cart Button with Badge & Mobile Hamburger */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setSearchOpen((v) => !v);
                setMobileMenuOpen(false);
              }}
              aria-label={t.nav.searchBtn}
              aria-expanded={searchOpen}
              className={`min-h-10 min-w-10 px-2.5 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                searchOpen
                  ? 'border-[#075B20] bg-[#EAF5E5] text-[#075B20]'
                  : 'border-[#18351E]/12 text-[#18351E] hover:bg-[#EAF5E5] hover:text-[#075B20]'
              }`}
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onToggleLang}
              aria-label={lang === 'ur' ? 'Switch to English' : 'اردو زبان منتخب کریں'}
              title={lang === 'ur' ? 'Switch to English' : 'اردو'}
              className="min-h-10 py-1.5 px-2.5 rounded-xl border border-[#18351E]/15 text-xs font-bold text-[#075B20] bg-[#FAFBF8] hover:bg-[#EAF5E5] flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer whitespace-nowrap leading-[1.6]"
            >
              <Globe className="w-3.5 h-3.5 shrink-0 text-[#075B20]" />
              <span dir="ltr" className="tracking-wide text-[11px]">
                {t.nav.langSwitch}
              </span>
            </button>

            {/* Refined Shopping Cart Control with Clean Inline Badge */}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenCart();
              }}
              aria-label={`${t.nav.cart} (${cartCount})`}
              className={`min-h-10 py-1.5 px-2.5 sm:px-3.5 rounded-xl border flex items-center gap-2 text-xs sm:text-sm font-semibold shrink-0 transition-all cursor-pointer whitespace-nowrap leading-[1.7] ${
                cartCount > 0
                  ? 'border-[#075B20]/35 bg-[#EAF5E5]/75 hover:bg-[#EAF5E5] text-[#18351E] shadow-xs'
                  : 'border-[#18351E]/15 bg-white hover:bg-[#FAFBF8] text-[#18351E]'
              }`}
            >
              <ShoppingBag className="w-4 h-4 shrink-0 text-[#075B20]" />
              <span className="hidden sm:inline">{t.nav.cart}</span>
              <span
                aria-hidden="true"
                className={`min-w-5 h-5 px-1.5 rounded-full text-[11px] font-bold tabular-nums flex items-center justify-center transition-colors ${
                  cartCount > 0
                    ? 'bg-[#075B20] text-white'
                    : 'bg-[#18351E]/10 text-[#18351E]/75'
                }`}
              >
                {cartCount}
              </span>
            </button>

            {/* Mobile Hamburger Button (strictly < md) */}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen((v) => !v);
                setSearchOpen(false);
              }}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className={`md:hidden min-h-10 min-w-10 p-2 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                mobileMenuOpen
                  ? 'border-[#075B20] bg-[#EAF5E5] text-[#075B20]'
                  : 'border-[#18351E]/15 text-[#18351E] hover:bg-[#EAF5E5]'
              }`}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Expandable Inline Search Bar */}
        {searchOpen && (
          <div className="border-t border-[#18351E]/10 bg-[#FAFBF8] px-3 sm:px-6 py-2.5">
            <form onSubmit={handleSearchForm} className="max-w-3xl mx-auto flex gap-2">
              <input
                type="search"
                value={draftSearch}
                onChange={(e) => setDraftSearch(e.target.value)}
                placeholder={t.nav.searchPlaceholder}
                className="flex-1 min-h-10 py-1.5 px-3.5 rounded-xl bg-white border border-[#18351E]/15 text-sm text-[#18351E] focus:outline-none focus:border-[#075B20]"
                autoFocus
              />
              <button
                type="submit"
                className="min-h-10 py-1.5 px-4 rounded-xl bg-[#075B20] text-white text-xs sm:text-sm font-semibold hover:bg-[#054418] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                {t.nav.searchBtn}
              </button>
            </form>
          </div>
        )}

        {/* Compact Top-Aligned Mobile Dropdown Panel (NOT full-screen, subtle transition) */}
        <div
          aria-hidden={!mobileMenuOpen}
          className={`md:hidden fixed inset-0 top-[96px] z-30 bg-[#18351E]/20 backdrop-blur-[1px] transition-opacity duration-200 ${
            mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
          onClick={() => setMobileMenuOpen(false)}
        />

        <nav
          aria-label="Mobile navigation"
          className={`md:hidden absolute top-[calc(100%+6px)] inset-x-3 sm:inset-x-auto sm:end-4 sm:w-80 z-40 rounded-2xl bg-[#FAFBF8] border border-[#18351E]/12 shadow-[0_18px_40px_-12px_rgba(24,53,30,0.28)] p-3 origin-top transition-all duration-200 ease-out ${
            mobileMenuOpen
              ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
              : 'opacity-0 -translate-y-2 scale-95 pointer-events-none'
          }`}
        >
          <div className="grid grid-cols-2 gap-1.5">
            {navItems.map((item) => {
              const isActive = isNavItemActive(item);
              return (
                <button
                  key={`mob-${item.view}-${item.categorySlug || item.label}`}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className={`min-h-10 px-3 py-2 rounded-xl text-start text-xs font-semibold transition-colors cursor-pointer leading-[1.8] overflow-visible ${
                    isActive
                      ? 'bg-[#075B20] text-white shadow-xs'
                      : 'bg-white border border-[#18351E]/8 text-[#18351E] hover:bg-[#EAF5E5] hover:text-[#075B20]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="mt-2.5 pt-2 border-t border-[#18351E]/10 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                onNavigate('admin');
                setMobileMenuOpen(false);
              }}
              className="min-h-9 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#18351E]/75 hover:bg-[#EAF5E5] hover:text-[#075B20] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>{t.nav.admin}</span>
            </button>

            {whatsappClean && (
              <a
                href={`https://wa.me/${whatsappClean}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-9 px-3 py-1.5 rounded-lg bg-[#25D366]/15 text-[#075B20] hover:bg-[#25D366]/25 text-xs font-bold inline-flex items-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#25D366] shrink-0" />
                <span>WhatsApp</span>
              </a>
            )}
          </div>
        </nav>
      </header>
    </>
  );
}
