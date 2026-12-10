import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Clock,
  HeartHandshake,
  MapPin,
  MessageCircle,
  Minus,
  PackageCheck,
  Percent,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Sprout,
  Truck,
} from 'lucide-react';
import { HERO_SLIDESHOW_IMAGES, OFFICIAL_CONTACT_EXTRAS } from '../data/defaultData';
import { getText } from '../i18n/translations';
import type {
  AppView,
  CartItem,
  Category,
  Language,
  OfferItem,
  Product,
  PublicStoreSettings,
} from '../types';
import { getWhatsAppDirectUrl } from '../utils/whatsappHelper';
import { ProductCard } from './ProductCard';
import { SafeImage } from './SafeImage';

interface HomeViewProps {
  lang: Language;
  settings: PublicStoreSettings;
  categories: Category[];
  products: Product[];
  offers?: OfferItem[];
  cart: CartItem[];
  onNavigate: (view: AppView, opts?: { categorySlug?: string }) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, variantIndex: number) => void;
  onUpdateQuantity: (productId: string, variantIndex: number, quantity: number) => void;
  onSearchSubmit?: (query: string) => void;
}

export function HomeView({
  lang,
  settings,
  categories,
  products,
  offers = [],
  cart,
  onNavigate,
  onSelectProduct,
  onAddToCart,
  onUpdateQuantity,
  onSearchSubmit,
}: HomeViewProps) {
  const t = getText(lang);
  const ArrowIcon = lang === 'ur' ? ArrowLeft : ArrowRight;
  const [homeSearch, setHomeSearch] = useState('');
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  const heroSlides = [
    ...HERO_SLIDESHOW_IMAGES,
    ...(settings.heroImageUrl &&
    !HERO_SLIDESHOW_IMAGES.some((s) => s.src === settings.heroImageUrl)
      ? [
          {
            src: settings.heroImageUrl,
            captionUr: 'قدرتی زرعی پیداوار',
            captionEn: 'Authentic Farm Produce',
          },
        ]
      : []),
  ];

  const heroSlidesKey = heroSlides.map((s) => s.src).join('|');

  useEffect(() => {
    heroSlides.forEach((slide) => {
      const img = new Image();
      img.src = slide.src;
    });
  }, [heroSlidesKey]);

  useEffect(() => {
    if (heroPaused || heroSlides.length <= 1) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setHeroSlideIdx((prev) => (prev + 1) % heroSlides.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [heroPaused, heroSlides.length]);

  const activeSlide = heroSlides[heroSlideIdx] || heroSlides[0];

  // Only verified, active non-demo products are displayed to customers
  const activeProducts = products.filter((p) => p.isActive && !p.isDemo);

  // Popular / Core Selection (first 4 confirmed products)
  const popularProducts = activeProducts.slice(0, 4);

  // Fresh Harvest Selection (next 4 confirmed products so all 8 appear cleanly without duplication)
  const newArrivals = activeProducts.slice(4, 8);

  // Additional Products section (populates automatically when admin adds more than 8 real products)
  const extraFeatured = activeProducts.length > 8 ? activeProducts.slice(8, 12) : [];

  // Special Offers section structure kept intact for future real offers; hidden while empty
  const activeOffers = offers.filter(
    (offer) => offer.isActive && activeProducts.some((p) => p.id === offer.productId)
  );

  const handleSearchSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearchSubmit) {
      onSearchSubmit(homeSearch);
    } else {
      onNavigate('catalog');
    }
  };

  const trendingTags = [
    { labelUr: 'اخروٹ', labelEn: 'Walnuts', slug: 'walnuts' },
    { labelUr: 'کرم والے چاول', labelEn: 'Kurram Rice', slug: 'rice' },
    { labelUr: 'سرخ لوبیا', labelEn: 'Red Lobia', slug: 'pulses-beans' },
    { labelUr: 'تروال لوبیا', labelEn: 'Tirowal Lobia', slug: 'pulses-beans' },
    { labelUr: 'مکئی کے بیج', labelEn: 'Maize Seeds', slug: 'seeds-grains' },
    { labelUr: 'باجرہ', labelEn: 'Pearl Millet', slug: 'seeds-grains' },
    { labelUr: 'چکور', labelEn: 'Chakor', slug: 'seeds-grains' },
    { labelUr: 'کالی ماش', labelEn: 'Black Mash', slug: 'pulses-beans' },
  ];

  const whyIcons = [ShieldCheck, Sprout, Award, PackageCheck, MessageCircle];

  return (
    <div className="space-y-16 sm:space-y-24 pb-20">
      {/* =========================================================================
          SECTION 3: TIMED AGRICULTURAL HERO SLIDESHOW
         ========================================================================= */}
      <section
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
        className="relative overflow-hidden bg-[#18351E] text-white"
      >
        <div className="absolute inset-0">
          {heroSlides.map((slide, idx) => {
            const isActive = idx === heroSlideIdx;
            return (
              <div
                key={slide.src}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                  isActive ? 'opacity-100 z-0' : 'opacity-0 z-0 pointer-events-none'
                }`}
              >
                <SafeImage
                  src={slide.src}
                  alt={lang === 'ur' ? slide.captionUr : slide.captionEn}
                  loading="eager"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
            );
          })}
          <div className="absolute inset-0 bg-gradient-to-t from-[#18351E] via-[#18351E]/75 to-[#18351E]/45" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#18351E]/55 via-transparent to-[#18351E]/45" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-20 sm:py-22 lg:py-26">
          <div className="max-w-3xl space-y-6 overflow-visible">
            {/* Official Brand Identity Lockup with Framed Logo */}
            <div className="inline-flex items-center gap-3.5 px-3 py-2 rounded-2xl bg-white/95 backdrop-blur-md border border-white/60 shadow-[0_12px_30px_-8px_rgba(0,0,0,0.35)] max-w-full">
              <div className="h-11 sm:h-13 px-1.5 rounded-xl bg-white flex items-center justify-center shrink-0">
                <SafeImage
                  src={settings.logoUrl}
                  alt={lang === 'ur' ? settings.brandNameUr : settings.brandNameEn}
                  loading="eager"
                  className="h-10 sm:h-12 w-auto object-contain"
                />
              </div>
              <span className="h-8 w-px bg-[#075B20]/15 shrink-0" aria-hidden="true" />
              <div className="min-w-0 pe-1 overflow-visible">
                <p className="text-xs sm:text-sm font-bold text-[#075B20] truncate leading-[1.6]">
                  {lang === 'ur' ? settings.brandNameUr : settings.brandNameEn}
                </p>
                <p className="text-[11px] sm:text-xs font-medium text-[#18351E]/75 line-clamp-1 leading-[1.6]">
                  {t.hero.walnutSpecialty}
                </p>
              </div>
            </div>

            <h1
              className={`text-3xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight overflow-visible ${
                lang === 'ur' ? 'font-urdu-display leading-[2.35]' : 'font-en-display leading-tight'
              }`}
              style={{ textWrap: 'balance' }}
            >
              {lang === 'ur' ? settings.heroHeadlineUr : settings.heroHeadlineEn}
            </h1>

            <p className="text-base sm:text-xl text-white/90 leading-[2.1] max-w-2xl overflow-visible font-urdu-body">
              {lang === 'ur' ? settings.heroSubtitleUr : settings.heroSubtitleEn}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('catalog', { categorySlug: 'all' })}
                className="min-h-12 py-3 px-7 rounded-xl bg-[#38A923] hover:bg-[#2e931b] text-white text-sm sm:text-base font-bold flex items-center gap-2.5 transition-all cursor-pointer shadow-lg hover:shadow-xl shadow-[#075B20]/25 leading-[1.85] overflow-visible"
              >
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <span>{t.hero.ctaPrimary}</span>
                <ArrowIcon className="w-4 h-4 shrink-0" />
              </button>

              <a
                href={getWhatsAppDirectUrl(
                  lang === 'ur'
                    ? 'السلام علیکم! محمد ایگری بزنس، میں آپ کی زرعی مصنوعات اور ریٹس کے بارے میں معلومات حاصل کرنا چاہتا/چاہتی ہوں۔'
                    : 'Hello! I would like to inquire about agricultural products and current rates from Muhammad Agri Business.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-12 py-3 px-6 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/30 text-white text-sm sm:text-base font-bold flex items-center gap-2 transition-all cursor-pointer leading-[1.85] overflow-visible"
              >
                <MessageCircle className="w-4 h-4 text-[#38A923] shrink-0" />
                <span>{lang === 'ur' ? 'واٹس ایپ پر رابطہ' : 'Order on WhatsApp'}</span>
              </a>
            </div>

            {/* Quick Hero Highlights */}
            <div className="pt-4 grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-xl text-xs sm:text-sm text-white/85">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#38A923] shrink-0" />
                <span>{lang === 'ur' ? '100% خالص و قدرتی' : '100% Pure & Natural'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#38A923] shrink-0" />
                <span>{lang === 'ur' ? 'کیش آن ڈیلیوری' : 'Cash on Delivery'}</span>
              </div>
              <div className="flex items-center gap-2 col-span-2 sm:col-span-1">
                <ShieldCheck className="w-4 h-4 text-[#38A923] shrink-0" />
                <span>{lang === 'ur' ? 'کسانوں سے براہِ راست' : 'Direct Farm Sourced'}</span>
              </div>
            </div>

            {/* Slideshow Controls & Active Scene Caption */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-3 max-w-xl">
              <div className="flex items-center gap-1.5" role="tablist" aria-label="Hero slides">
                {heroSlides.map((slide, idx) => (
                  <button
                    key={`slide-dot-${slide.src}`}
                    type="button"
                    role="tab"
                    aria-selected={idx === heroSlideIdx}
                    aria-label={lang === 'ur' ? slide.captionUr : slide.captionEn}
                    onClick={() => setHeroSlideIdx(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === heroSlideIdx
                        ? 'w-7 bg-[#38A923]'
                        : 'w-2.5 bg-white/35 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
              {activeSlide && (
                <p className="text-[11px] sm:text-xs text-white/80 font-medium leading-[1.8] overflow-visible">
                  {lang === 'ur' ? activeSlide.captionUr : activeSlide.captionEn}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 4: SEARCH BAR FOR FINDING PRODUCTS & TRENDING TAGS
         ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-8 sm:-mt-12 relative z-20">
        <div className="bg-white border border-[#18351E]/12 rounded-2xl p-4 sm:p-6 shadow-[0_12px_36px_-12px_rgba(7,91,32,0.14)]">
          <form onSubmit={handleSearchSubmitForm} className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-[#18351E]/45 absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none" />
              <input
                type="search"
                value={homeSearch}
                onChange={(e) => setHomeSearch(e.target.value)}
                placeholder={t.nav.searchPlaceholder}
                className="w-full min-h-12 py-2.5 ps-11 pe-4 rounded-xl bg-[#FAFBF8] border border-[#18351E]/15 text-sm sm:text-base text-[#18351E] placeholder:text-[#18351E]/45 focus:outline-none focus:border-[#075B20] focus:bg-white transition-colors"
              />
            </div>
            <button
              type="submit"
              className="min-h-12 py-2.5 px-7 rounded-xl bg-[#075B20] hover:bg-[#054418] text-white font-bold text-sm sm:text-base transition-colors cursor-pointer shrink-0 inline-flex items-center justify-center gap-2 leading-[1.85]"
            >
              <Search className="w-4 h-4 shrink-0" />
              <span>{t.nav.searchBtn}</span>
            </button>
          </form>

          {/* Quick Filter Tags */}
          <div className="mt-3.5 pt-3 border-t border-[#18351E]/8 flex flex-wrap items-center gap-2 text-xs text-[#18351E]/75">
            <span className="font-semibold text-[#075B20] shrink-0">
              {lang === 'ur' ? 'مشہور تلاش:' : 'Popular Searches:'}
            </span>
            {trendingTags.map((tag) => (
              <button
                key={tag.labelEn}
                type="button"
                onClick={() => onNavigate('catalog', { categorySlug: tag.slug })}
                className="px-2.5 py-1 rounded-lg bg-[#EAF5E5]/70 hover:bg-[#EAF5E5] text-[#075B20] font-medium transition-colors cursor-pointer text-xs"
              >
                {lang === 'ur' ? tag.labelUr : tag.labelEn}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 5: FEATURED PRODUCT CATEGORIES
         ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div>
            <h2
              className={`text-2xl sm:text-3xl font-bold text-[#18351E] overflow-visible ${
                lang === 'ur' ? 'font-urdu-display' : 'font-en-display'
              }`}
            >
              {t.sections.categoriesTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#18351E]/75 mt-1 font-urdu-body">
              {t.sections.categoriesSub}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('catalog', { categorySlug: 'all' })}
            className="text-sm font-bold text-[#075B20] hover:underline inline-flex items-center gap-1.5 cursor-pointer leading-[1.85]"
          >
            <span>{t.sections.viewAll}</span>
            <ArrowIcon className="w-4 h-4 shrink-0" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-5">
          {categories.map((cat) => {
            const count = activeProducts.filter((p) => p.categoryId === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onNavigate('catalog', { categorySlug: cat.slug })}
                className="group text-start bg-white border border-[#18351E]/10 rounded-2xl p-4 sm:p-5 hover:border-[#075B20]/40 hover:bg-[#EAF5E5]/40 transition-all cursor-pointer flex flex-col justify-between gap-3 hover:-translate-y-1 hover:shadow-md"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#EAF5E5] text-[#075B20] flex items-center justify-center mb-3 group-hover:bg-[#075B20] group-hover:text-white transition-colors">
                    <Sprout className="w-5 h-5" />
                  </div>
                  <h3
                    className={`text-base sm:text-lg font-bold text-[#18351E] group-hover:text-[#075B20] transition-colors overflow-visible ${
                      lang === 'ur' ? 'font-urdu-display leading-[2.1]' : 'font-semibold'
                    }`}
                  >
                    {lang === 'ur' ? cat.nameUr : cat.nameEn}
                  </h3>
                  <p className="text-[11px] text-[#18351E]/55 mt-0.5">
                    {lang === 'ur' ? cat.nameEn : cat.nameUr}
                  </p>
                  <p className="text-xs text-[#18351E]/75 mt-2 line-clamp-2 leading-relaxed">
                    {lang === 'ur' ? cat.descriptionUr : cat.descriptionEn}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#18351E]/8 flex items-center justify-between text-xs font-semibold text-[#075B20]">
                  <span>{count} {lang === 'ur' ? 'مصنوعات' : 'items'}</span>
                  <ArrowIcon className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:translate-x-1" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* =========================================================================
          SECTION 6: POPULAR PRODUCTS
         ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-6 sm:mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#075B20] uppercase tracking-wider mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{lang === 'ur' ? 'پسندیدہ انتخابات' : 'Customer Favorites'}</span>
            </div>
            <h2
              className={`text-2xl sm:text-3xl font-bold text-[#18351E] overflow-visible ${
                lang === 'ur' ? 'font-urdu-display' : 'font-en-display'
              }`}
            >
              {t.sections.popularTitle}
            </h2>
            <p className="text-sm text-[#18351E]/75 mt-1 font-urdu-body">
              {t.sections.popularSub}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('catalog', { categorySlug: 'all' })}
            className="text-sm font-bold text-[#075B20] hover:underline flex items-center gap-1.5 cursor-pointer leading-[1.85]"
          >
            <span>{t.sections.viewAll}</span>
            <ArrowIcon className="w-4 h-4 shrink-0" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-6">
          {popularProducts.map((product) => (
            <ProductCard
              key={`popular-${product.id}`}
              product={product}
              lang={lang}
              cart={cart}
              onSelectProduct={onSelectProduct}
              onAddToCart={onAddToCart}
              onUpdateQuantity={onUpdateQuantity}
            />
          ))}
        </div>
      </section>

      {/* =========================================================================
          SECTION 7: FRESH HARVEST & REMAINING CONFIRMED PRODUCE
         ========================================================================= */}
      {newArrivals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="bg-[#FAFBF8] border border-[#18351E]/10 rounded-3xl p-5 sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-3 mb-6 sm:mb-8">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8B542C] uppercase tracking-wider mb-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{lang === 'ur' ? 'نئی فصل کی تازہ پیداوار' : 'Direct Harvest'}</span>
                </div>
                <h2
                  className={`text-2xl sm:text-3xl font-bold text-[#18351E] overflow-visible ${
                    lang === 'ur' ? 'font-urdu-display' : 'font-en-display'
                  }`}
                >
                  {t.sections.newArrivalsTitle}
                </h2>
                <p className="text-sm text-[#18351E]/75 mt-1 font-urdu-body">
                  {t.sections.newArrivalsSub}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('catalog', { categorySlug: 'all' })}
                className="text-sm font-bold text-[#075B20] hover:underline flex items-center gap-1.5 cursor-pointer leading-[1.85]"
              >
                <span>{t.sections.viewAll}</span>
                <ArrowIcon className="w-4 h-4 shrink-0" />
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-6">
              {newArrivals.map((product) => (
                <ProductCard
                  key={`new-${product.id}`}
                  product={product}
                  lang={lang}
                  cart={cart}
                  onSelectProduct={onSelectProduct}
                  onAddToCart={onAddToCart}
                  onUpdateQuantity={onUpdateQuantity}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =========================================================================
          SECTION 8: ADDITIONAL FEATURED PRODUCE (SHOWS WHEN > 8 PRODUCTS EXIST)
         ========================================================================= */}
      {extraFeatured.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-6 sm:mb-8">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#075B20] uppercase tracking-wider mb-1">
                <Award className="w-3.5 h-3.5" />
                <span>{lang === 'ur' ? 'اعلیٰ ترین فروخت' : 'Top Performers'}</span>
              </div>
              <h2
                className={`text-2xl sm:text-3xl font-bold text-[#18351E] overflow-visible ${
                  lang === 'ur' ? 'font-urdu-display' : 'font-en-display'
                }`}
              >
                {t.sections.bestSellingTitle}
              </h2>
              <p className="text-sm text-[#18351E]/75 mt-1 font-urdu-body">
                {t.sections.bestSellingSub}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('catalog', { categorySlug: 'all' })}
              className="text-sm font-bold text-[#075B20] hover:underline flex items-center gap-1.5 cursor-pointer leading-[1.85]"
            >
              <span>{t.sections.viewAll}</span>
              <ArrowIcon className="w-4 h-4 shrink-0" />
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-6">
            {extraFeatured.map((product) => (
              <ProductCard
                key={`best-${product.id}`}
                product={product}
                lang={lang}
                cart={cart}
                onSelectProduct={onSelectProduct}
                onAddToCart={onAddToCart}
                onUpdateQuantity={onUpdateQuantity}
              />
            ))}
          </div>
        </section>
      )}

      {/* =========================================================================
          SECTION 9: SPECIAL OFFERS (PRESERVED STRUCTURE, HIDDEN UNTIL REAL OFFERS ADDED)
         ========================================================================= */}
      {activeOffers.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="bg-gradient-to-br from-[#075B20] to-[#18351E] text-white rounded-3xl p-6 sm:p-10 lg:p-12 shadow-xl">
            <div className="max-w-3xl mb-8 space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold text-[#EAF5E5]">
                <Percent className="w-3.5 h-3.5 text-[#38A923]" />
                <span>{lang === 'ur' ? 'کسانوں اور خاندانوں کے لیے بچت' : 'Special Offers'}</span>
              </div>
              <h2
                className={`text-2xl sm:text-4xl font-bold text-white overflow-visible ${
                  lang === 'ur' ? 'font-urdu-display leading-[2.3]' : 'font-en-display'
                }`}
              >
                {t.sections.promotionsTitle}
              </h2>
              <p className="text-sm sm:text-base text-white/90 font-urdu-body">
                {t.sections.promotionsSub}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {activeOffers.map((offer) => {
                const p = activeProducts.find((item) => item.id === offer.productId);
                if (!p) return null;
                const offerVariantIdx = p.variants[offer.variantIndex] ? offer.variantIndex : 0;
                const offerVariant = p.variants[offerVariantIdx] || p.variants[0];
                const promoTotalInCart = cart
                  .filter((i) => i.productId === p.id && i.quantity > 0)
                  .reduce((sum, i) => sum + i.quantity, 0);
                const offerQty =
                  cart.find((i) => i.productId === p.id && i.variantIndex === offerVariantIdx)
                    ?.quantity ?? 0;
                const offerStock = offerVariant?.stock ?? p.totalStock;
                const promoName = lang === 'ur' ? p.nameUr : p.nameEn;

                return (
                  <div
                    key={offer.id}
                    className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:bg-white/15 transition-all"
                  >
                    <div className="space-y-3">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(p)}
                        className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-black/20 block cursor-pointer"
                      >
                        <SafeImage
                          src={p.images[0]}
                          alt={promoName}
                          className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                        />
                        {promoTotalInCart > 0 && (
                          <span
                            aria-label={`${promoTotalInCart} ${t.product.inCartLabel}`}
                            className="absolute top-2.5 end-2.5 min-w-7 h-7 px-2 rounded-full bg-[#38A923] text-white ring-2 ring-white shadow-md text-xs font-bold tabular-nums flex items-center justify-center"
                          >
                            {promoTotalInCart}
                          </span>
                        )}
                      </button>
                      <div>
                        <span className="text-[11px] font-semibold text-[#075B20] bg-white/95 px-2 py-0.5 rounded">
                          {lang === 'ur' ? offer.badgeUr : offer.badgeEn}
                        </span>
                        <button
                          type="button"
                          onClick={() => onSelectProduct(p)}
                          className="block text-start w-full cursor-pointer"
                        >
                          <h3 className="text-base font-bold text-white mt-1.5 line-clamp-1 hover:text-[#EAF5E5]">
                            {lang === 'ur' ? offer.titleUr : offer.titleEn}
                          </h3>
                        </button>
                        <p className="text-xs text-white/75 mt-1 line-clamp-2">
                          {lang === 'ur' ? p.descriptionUr : p.descriptionEn}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-white/15 space-y-2.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="text-xs text-white/70">{lang === 'ur' ? 'قیمت:' : 'Price:'}</p>
                        <p className="text-lg font-bold text-[#38A923] tabular-nums">
                          {offerVariant.pricePkr.toLocaleString()} PKR
                        </p>
                      </div>

                      {offerQty === 0 ? (
                        <button
                          type="button"
                          disabled={offerStock <= 0}
                          onClick={() => onAddToCart(p, offerVariantIdx)}
                          className="w-full min-h-10 py-2 px-4 rounded-xl bg-[#38A923] hover:bg-[#2d911b] disabled:opacity-40 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                        >
                          <ShoppingCart className="w-4 h-4 shrink-0" />
                          <span>{t.product.addToCart}</span>
                        </button>
                      ) : (
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-1 text-[11px] font-semibold text-[#EAF5E5]">
                            <Check className="w-3.5 h-3.5 text-[#38A923] shrink-0" />
                            <span>{t.product.addedToCart}</span>
                          </div>
                          <div className="w-full min-h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-between overflow-hidden">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(p.id, offerVariantIdx, offerQty - 1)}
                              aria-label={`${t.product.decreaseQty} — ${promoName}`}
                              className="min-w-10 min-h-10 px-3 flex items-center justify-center bg-[#38A923] hover:bg-[#2d911b] text-white transition-colors cursor-pointer"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="flex-1 text-center text-sm font-bold text-white tabular-nums select-none px-2">
                              {offerQty}
                            </span>
                            <button
                              type="button"
                              disabled={offerQty >= offerStock}
                              onClick={() => onUpdateQuantity(p.id, offerVariantIdx, offerQty + 1)}
                              aria-label={`${t.product.increaseQty} — ${promoName}`}
                              className="min-w-10 min-h-10 px-3 flex items-center justify-center bg-[#38A923] hover:bg-[#2d911b] text-white disabled:opacity-40 transition-colors cursor-pointer"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* =========================================================================
          SECTION 10: ABOUT OUR BUSINESS SECTION
         ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center bg-white border border-[#18351E]/10 rounded-3xl p-6 sm:p-10 lg:p-12">
          <div className="lg:col-span-5 relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#FAFBF8] border border-[#18351E]/10 shadow-md">
            <SafeImage
              src={settings.heroImageUrl}
              alt="Muhammad Agri Business Orchard"
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-3 start-3 rounded-xl bg-white/95 backdrop-blur-md border border-[#18351E]/10 px-2.5 py-1.5 shadow-md inline-flex items-center gap-2">
              <SafeImage
                src={settings.logoUrl}
                alt={lang === 'ur' ? settings.brandNameUr : settings.brandNameEn}
                className="h-9 w-auto object-contain"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#075B20] uppercase tracking-wider">
              <Sprout className="w-4 h-4" />
              <span>{lang === 'ur' ? 'ہمارا مشن اور روایات' : 'Our Agricultural Roots'}</span>
            </div>

            <h2
              className={`text-2xl sm:text-4xl font-bold text-[#18351E] overflow-visible ${
                lang === 'ur' ? 'font-urdu-display leading-[2.3]' : 'font-en-display'
              }`}
            >
              {t.sections.aboutTitle}
            </h2>

            <p className="text-sm sm:text-base text-[#18351E]/80 leading-[2.15] font-urdu-body">
              {lang === 'ur' ? settings.aboutStoryUr : settings.aboutStoryEn}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2 text-xs sm:text-sm">
              <div className="p-3.5 rounded-xl bg-[#FAFBF8] border border-[#18351E]/10">
                <p className="text-lg font-bold text-[#075B20] tabular-nums">100%</p>
                <p className="text-[#18351E]/70 mt-0.5">{lang === 'ur' ? 'قدرتی پیداوار' : 'Natural Produce'}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAFBF8] border border-[#18351E]/10">
                <p className="text-lg font-bold text-[#075B20] tabular-nums">7+</p>
                <p className="text-[#18351E]/70 mt-0.5">{lang === 'ur' ? 'پاکستانی خطے' : 'Growing Regions'}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAFBF8] border border-[#18351E]/10 col-span-2 sm:col-span-1">
                <p className="text-lg font-bold text-[#075B20] tabular-nums">24/7</p>
                <p className="text-[#18351E]/70 mt-0.5">{lang === 'ur' ? 'واٹس ایپ سپورٹ' : 'WhatsApp Support'}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 11: WHY CHOOSE US SECTION
         ========================================================================= */}
      <section className="bg-[#EAF5E5]/55 border-y border-[#18351E]/10 py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <h2
              className={`text-2xl sm:text-3xl font-bold text-[#18351E] overflow-visible ${
                lang === 'ur' ? 'font-urdu-display' : 'font-en-display'
              }`}
            >
              {t.sections.whyUsTitle}
            </h2>
            <p className="text-sm text-[#18351E]/75 mt-1 font-urdu-body">
              {lang === 'ur'
                ? 'ہم معیاری پیداوار، شفافیت اور گاہک کی تسلی کو اولین ترجیح دیتے ہیں'
                : 'Dedicated to genuine purity, fair trade, and customer satisfaction.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {t.sections.whyUsItems.map((item, idx) => {
              const Icon = whyIcons[idx] || ShieldCheck;
              return (
                <div
                  key={item.title}
                  className="bg-white border border-[#18351E]/10 rounded-2xl p-5 sm:p-6 space-y-3 shadow-xs hover:border-[#075B20]/30 transition-colors"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#EAF5E5] text-[#075B20] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3
                    className={`text-base font-bold text-[#18351E] overflow-visible ${
                      lang === 'ur' ? 'font-urdu-display leading-[2.1]' : ''
                    }`}
                  >
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#18351E]/75 leading-[2.05] font-urdu-body">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 12: WHATSAPP DIRECT ORDERING & CONTACT SECTION
         ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-[#FAFBF8] border-2 border-[#25D366]/30 rounded-3xl p-6 sm:p-10 lg:p-12 relative overflow-hidden">
          <div className="absolute top-0 end-0 -mt-10 -me-10 w-48 h-48 bg-[#25D366]/10 rounded-full blur-2xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAF5E5] text-xs font-bold text-[#075B20]">
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                <span>{lang === 'ur' ? 'براہِ راست کسٹمر ہیلپ لائن' : 'Direct Customer Support'}</span>
              </div>

              <h2
                className={`text-2xl sm:text-4xl font-bold text-[#18351E] overflow-visible ${
                  lang === 'ur' ? 'font-urdu-display leading-[2.3]' : 'font-en-display'
                }`}
              >
                {t.sections.whatsappSectionTitle}
              </h2>

              <p className="text-sm sm:text-base text-[#18351E]/80 leading-relaxed font-urdu-body">
                {t.sections.whatsappSectionDesc}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href={getWhatsAppDirectUrl(
                    lang === 'ur'
                      ? 'السلام علیکم! محمد ایگری بزنس، میں واٹس ایپ پر آرڈر درج کروانا چاہتا/چاہتی ہوں۔ براہِ کرم رہنمائی فرمائیں۔'
                      : 'Hello Muhammad Agri Business! I would like to place an order via WhatsApp. Please assist.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-12 py-3 px-8 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-sm sm:text-base inline-flex items-center gap-2.5 shadow-md transition-all cursor-pointer leading-[1.85]"
                >
                  <MessageCircle className="w-5 h-5 shrink-0" />
                  <span>{t.sections.whatsappOrderBtn}</span>
                </a>

                <a
                  href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                  dir="ltr"
                  className="min-h-12 py-3 px-5 rounded-xl border border-[#18351E]/15 bg-white hover:bg-[#EAF5E5]/40 text-sm sm:text-base font-bold text-[#18351E] inline-flex items-center gap-2 tabular-nums transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#075B20] shrink-0" />
                  <span>{settings.phone}</span>
                </a>

                <a
                  href={`tel:${OFFICIAL_CONTACT_EXTRAS.secondaryPhone.replace(/\s+/g, '')}`}
                  dir="ltr"
                  className="min-h-12 py-3 px-5 rounded-xl border border-[#18351E]/15 bg-white hover:bg-[#EAF5E5]/40 text-sm sm:text-base font-bold text-[#18351E] inline-flex items-center gap-2 tabular-nums transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#075B20] shrink-0" />
                  <span>{OFFICIAL_CONTACT_EXTRAS.secondaryPhone}</span>
                </a>
              </div>

              <a
                href={OFFICIAL_CONTACT_EXTRAS.mapDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#075B20] hover:underline pt-1 leading-[1.9] overflow-visible"
              >
                <MapPin className="w-4 h-4 shrink-0" />
                <span>
                  {lang === 'ur' ? OFFICIAL_CONTACT_EXTRAS.locationUr : OFFICIAL_CONTACT_EXTRAS.locationEn}
                </span>
              </a>
            </div>

            <div className="lg:col-span-4 bg-white border border-[#18351E]/10 rounded-2xl p-5 space-y-3 text-xs sm:text-sm">
              <h3 className="font-bold text-[#075B20] text-sm">
                {lang === 'ur' ? 'واٹس ایپ آرڈر کے فائدے:' : 'WhatsApp Ordering Benefits:'}
              </h3>
              <ul className="space-y-2 text-[#18351E]/80 font-urdu-body">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#38A923] shrink-0 mt-0.5" />
                  <span>{lang === 'ur' ? 'ایک منٹ کے اندر فوری آرڈر پلیسمنٹ' : 'Instant order placement in 1 minute'}</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#38A923] shrink-0 mt-0.5" />
                  <span>{lang === 'ur' ? 'دستیاب تازہ بیجوں و اخروٹ کی لائیو تصاویر' : 'Live real photos of current produce stock'}</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#38A923] shrink-0 mt-0.5" />
                  <span>{lang === 'ur' ? 'پارسل روانگی کی لائیو ٹریکنگ اپ ڈیٹس' : 'Direct courier tracking updates to your phone'}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 13: CUSTOMER TRUST AND SERVICE INFORMATION
         ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="border border-[#18351E]/10 rounded-3xl p-6 sm:p-10 bg-white">
          <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
            <h2
              className={`text-2xl sm:text-3xl font-bold text-[#18351E] ${
                lang === 'ur' ? 'font-urdu-display' : 'font-en-display'
              }`}
            >
              {t.sections.trustTitle}
            </h2>
            <p className="text-sm text-[#18351E]/75 font-urdu-body">
              {lang === 'ur'
                ? 'ہماری اولین ترجیح پاکستانی کسانوں اور خاندانوں کو شفاف و خالص اشیاء کی فراہمی ہے'
                : 'Built upon honesty, clean farm produce, and dependable service across Pakistan.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {t.sections.trustBadges.map((badge, i) => {
              const icons = [CheckCircle2, Truck, HeartHandshake, Award];
              const BadgeIcon = icons[i] || CheckCircle2;
              return (
                <div
                  key={badge.title}
                  className="p-5 rounded-2xl bg-[#FAFBF8] border border-[#18351E]/8 text-center space-y-2"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#EAF5E5] text-[#075B20] flex items-center justify-center mx-auto">
                    <BadgeIcon className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-sm sm:text-base text-[#18351E]">
                    {badge.title}
                  </h3>
                  <p className="text-xs text-[#18351E]/70 font-urdu-body">
                    {badge.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
