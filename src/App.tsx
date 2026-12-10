import { useCallback, useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { CartDrawer } from './components/CartDrawer';
import { CatalogView } from './components/CatalogView';
import { CheckoutView } from './components/CheckoutView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { AboutView, ContactView } from './components/InfoViews';
import { OrderConfirmedView } from './components/OrderConfirmedView';
import { ProductDetailView } from './components/ProductDetailView';
import { TrackOrderView } from './components/TrackOrderView';
import { WhatsAppFloatButton } from './components/WhatsAppFloatButton';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_PAYMENT_ACCOUNTS,
  DEFAULT_PUBLIC_SETTINGS,
  INITIAL_OFFERS,
  LEGACY_DEMO_PRODUCT_IDS,
  LIVE_PRODUCTS,
} from './data/defaultData';
import { testConnection } from './firebase/config';
import { fetchStorefrontData } from './firebase/storeService';
import { getText } from './i18n/translations';
import type {
  AppView,
  CartItem,
  Category,
  Language,
  OfferItem,
  PaymentAccountsSettings,
  PaymentMethod,
  PaymentStatus,
  Product,
  PublicStoreSettings,
} from './types';

const STORAGE_LANG_KEY = 'mab_lang';
const STORAGE_CART_KEY = 'mab_cart';
const STORAGE_TRACK_KEY = 'mab_recent_tracking';

function readStoredLanguage(): Language {
  try {
    const val = localStorage.getItem(STORAGE_LANG_KEY);
    return val === 'en' ? 'en' : 'ur';
  } catch {
    return 'ur';
  }
}

function readStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const deduped = new Map<string, CartItem>();
    for (const item of parsed) {
      if (
        !item ||
        typeof item.productId !== 'string' ||
        LEGACY_DEMO_PRODUCT_IDS.has(item.productId) ||
        typeof item.variantIndex !== 'number' ||
        typeof item.quantity !== 'number' ||
        item.quantity <= 0
      ) {
        continue;
      }
      const key = `${item.productId}::${item.variantIndex}`;
      const existing = deduped.get(key);
      const maxStock = typeof item.maxStock === 'number' && item.maxStock > 0 ? item.maxStock : 999;
      if (existing) {
        existing.quantity = Math.min(maxStock, existing.quantity + item.quantity);
      } else {
        deduped.set(key, {
          ...item,
          maxStock,
          quantity: Math.min(maxStock, item.quantity),
        });
      }
    }
    return Array.from(deduped.values());
  } catch {
    return [];
  }
}

function readStoredTrackingCodes(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_TRACK_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [lang, setLang] = useState<Language>(readStoredLanguage);
  const [view, setView] = useState<AppView>(() => {
    const params = new URLSearchParams(window.location.search);
    const v = params.get('view');
    if (v === 'catalog' || v === 'track' || v === 'about' || v === 'contact' || v === 'admin') {
      return v;
    }
    return 'home';
  });

  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(LIVE_PRODUCTS);
  const [offers, setOffers] = useState<OfferItem[]>(INITIAL_OFFERS);
  const [publicSettings, setPublicSettings] =
    useState<PublicStoreSettings>(DEFAULT_PUBLIC_SETTINGS);
  const [paymentAccounts, setPaymentAccounts] =
    useState<PaymentAccountsSettings>(DEFAULT_PAYMENT_ACCOUNTS);
  const [hasSeededCatalog, setHasSeededCatalog] = useState(false);

  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>(readStoredCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [recentTrackingCodes, setRecentTrackingCodes] =
    useState<string[]>(readStoredTrackingCodes);
  const [activeTrackingCode, setActiveTrackingCode] = useState<string>('');
  const [lastOrderResult, setLastOrderResult] = useState<{
    orderId: string;
    trackingCode: string;
    paymentMethod: PaymentMethod;
    paymentStatus: PaymentStatus;
    totalPkr: number;
    whatsappMessage?: string;
    whatsappUrl?: string;
  } | null>(null);

  const t = getText(lang);

  const loadStorefront = useCallback(async () => {
    try {
      const data = await fetchStorefrontData();
      setCategories(data.categories);
      setProducts(data.products);
      setOffers(data.offers);
      setPublicSettings(data.publicSettings);
      setPaymentAccounts(data.paymentAccounts);
      setHasSeededCatalog(data.hasSeededCatalog);
    } catch (err) {
      console.error('Storefront load error:', err);
    }
  }, []);

  useEffect(() => {
    testConnection();
    loadStorefront();
  }, [loadStorefront]);

  // Persist language & update HTML dir/lang/SEO title
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // ignore
    }
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';

    if (view === 'product' && selectedProduct) {
      document.title =
        lang === 'ur'
          ? `${selectedProduct.nameUr} | ${publicSettings.brandNameUr}`
          : `${selectedProduct.nameEn} | ${publicSettings.brandNameEn}`;
    } else {
      document.title =
        lang === 'ur'
          ? `${publicSettings.brandNameUr} | قدرتی اخروٹ اور زرعی مصنوعات`
          : `${publicSettings.brandNameEn} | Pakistani Walnuts & Natural Produce`;
    }

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        lang === 'ur' ? publicSettings.heroSubtitleUr : publicSettings.heroSubtitleEn
      );
    }
  }, [lang, view, selectedProduct, publicSettings]);

  // Persist Cart
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2200);
  };

  const handleToggleLang = () => {
    setLang((prev) => (prev === 'ur' ? 'en' : 'ur'));
  };

  const handleNavigate = (nextView: AppView, opts?: { categorySlug?: string }) => {
    if (opts?.categorySlug !== undefined) {
      setSelectedCategorySlug(opts.categorySlug);
    }
    setView(nextView);
    try {
      const nextUrl = nextView === 'home' ? '/' : `/?view=${nextView}`;
      window.history.replaceState(null, '', nextUrl);
    } catch {
      // ignore history errors
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProduct = (prod: Product) => {
    setSelectedProduct(prod);
    setView('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addItemToCart = (prod: Product, variantIndex: number, qty = 1) => {
    const safeVariantIdx = prod.variants[variantIndex] ? variantIndex : 0;
    const variant = prod.variants[safeVariantIdx];
    if (!variant || variant.stock <= 0 || qty <= 0) return;

    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === prod.id && item.variantIndex === safeVariantIdx
      );
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = {
          ...copy[idx],
          quantity: Math.min(variant.stock, copy[idx].quantity + qty),
        };
        return copy;
      }
      return [
        ...prev,
        {
          productId: prod.id,
          variantIndex: safeVariantIdx,
          nameUr: prod.nameUr,
          nameEn: prod.nameEn,
          variantLabelUr: variant.labelUr,
          variantLabelEn: variant.labelEn,
          pricePkr: variant.pricePkr,
          quantity: Math.min(variant.stock, qty),
          image: prod.images[0] || '',
          maxStock: variant.stock,
        },
      ];
    });
  };

  const handleAddToCart = (prod: Product, variantIndex: number, qty = 1) => {
    addItemToCart(prod, variantIndex, qty);
    showToast(t.product.addedToast);
  };

  const handleBuyNow = (prod: Product, variantIndex: number, qty = 1) => {
    addItemToCart(prod, variantIndex, qty);
    setView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateCartQuantity = (productId: string, variantIndex: number, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) =>
        prev.filter((i) => !(i.productId === productId && i.variantIndex === variantIndex))
      );
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.productId === productId && i.variantIndex === variantIndex
          ? { ...i, quantity: Math.min(Math.max(1, i.maxStock), quantity) }
          : i
      )
    );
  };

  const handleRemoveCartItem = (productId: string, variantIndex: number) => {
    setCart((prev) =>
      prev.filter((i) => !(i.productId === productId && i.variantIndex === variantIndex))
    );
  };

  const handleOrderSuccess = (result: {
    orderId: string;
    trackingCode: string;
    paymentMethod: PaymentMethod;
    paymentStatus: PaymentStatus;
    totalPkr: number;
    whatsappMessage?: string;
    whatsappUrl?: string;
  }) => {
    setCart([]);
    setLastOrderResult(result);
    setActiveTrackingCode(result.trackingCode);

    const updatedRecent = [
      result.trackingCode,
      ...recentTrackingCodes.filter((c) => c !== result.trackingCode),
    ].slice(0, 6);
    setRecentTrackingCodes(updatedRecent);
    try {
      localStorage.setItem(STORAGE_TRACK_KEY, JSON.stringify(updatedRecent));
    } catch {
      // ignore
    }

    setView('order-confirmed');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFBF8] text-[#18351E] overflow-x-clip">
      <Header
        lang={lang}
        onToggleLang={handleToggleLang}
        currentView={view}
        selectedCategorySlug={selectedCategorySlug}
        onNavigate={handleNavigate}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        searchQuery={searchQuery}
        onSearchSubmit={(q) => {
          setSearchQuery(q);
          setSelectedCategorySlug('all');
          setView('catalog');
        }}
        settings={publicSettings}
      />

      {/* Explicit Demo Notice Banner only if explicitly enabled by admin */}
      {publicSettings.isDemoNoticeActive && view !== 'admin' && (
        <div className="bg-[#EAF5E5] border-b border-[#075B20]/15 px-4 sm:px-6 py-2 text-center text-xs text-[#18351E]/85">
          {t.demoBanner}
        </div>
      )}

      <main className="flex-1">
        {view === 'home' && (
          <HomeView
            lang={lang}
            settings={publicSettings}
            categories={categories}
            products={products}
            offers={offers}
            cart={cart}
            onNavigate={handleNavigate}
            onSelectProduct={handleSelectProduct}
            onAddToCart={(p, v) => handleAddToCart(p, v, 1)}
            onUpdateQuantity={handleUpdateCartQuantity}
            onSearchSubmit={(q) => {
              setSearchQuery(q);
              setSelectedCategorySlug('all');
              setView('catalog');
            }}
          />
        )}

        {view === 'catalog' && (
          <CatalogView
            lang={lang}
            categories={categories}
            products={products}
            cart={cart}
            selectedCategorySlug={selectedCategorySlug}
            onSelectCategorySlug={setSelectedCategorySlug}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSelectProduct={handleSelectProduct}
            onAddToCart={(p, v) => handleAddToCart(p, v, 1)}
            onUpdateQuantity={handleUpdateCartQuantity}
          />
        )}

        {view === 'product' && selectedProduct && (
          <ProductDetailView
            product={selectedProduct}
            relatedProducts={[
              ...products.filter(
                (p) =>
                  p.isActive &&
                  !p.isDemo &&
                  p.id !== selectedProduct.id &&
                  p.categoryId === selectedProduct.categoryId
              ),
              ...products.filter(
                (p) =>
                  p.isActive &&
                  !p.isDemo &&
                  p.id !== selectedProduct.id &&
                  p.categoryId !== selectedProduct.categoryId
              ),
            ].slice(0, 4)}
            lang={lang}
            cart={cart}
            settings={publicSettings}
            onBack={() => handleNavigate('catalog')}
            onSelectProduct={handleSelectProduct}
            onAddToCart={handleAddToCart}
            onUpdateQuantity={handleUpdateCartQuantity}
            onBuyNow={handleBuyNow}
          />
        )}

        {view === 'checkout' && (
          <CheckoutView
            lang={lang}
            items={cart}
            settings={publicSettings}
            paymentAccounts={paymentAccounts}
            onOrderSuccess={handleOrderSuccess}
            onBrowseCatalog={() => handleNavigate('catalog', { categorySlug: 'all' })}
          />
        )}

        {view === 'order-confirmed' && lastOrderResult && (
          <OrderConfirmedView
            lang={lang}
            orderResult={lastOrderResult}
            onTrackOrder={(code) => {
              setActiveTrackingCode(code);
              setView('track');
            }}
            onContinueShopping={() => handleNavigate('home')}
          />
        )}

        {view === 'track' && (
          <TrackOrderView
            lang={lang}
            initialTrackingCode={activeTrackingCode}
            recentTrackingCodes={recentTrackingCodes}
          />
        )}

        {view === 'about' && (
          <AboutView
            lang={lang}
            settings={publicSettings}
            onBrowseCatalog={() => handleNavigate('catalog', { categorySlug: 'all' })}
          />
        )}

        {view === 'contact' && <ContactView lang={lang} settings={publicSettings} />}

        {view === 'admin' && (
          <AdminDashboard
            lang={lang}
            publicSettings={publicSettings}
            paymentAccounts={paymentAccounts}
            hasSeededCatalog={hasSeededCatalog}
            onRefreshStorefront={loadStorefront}
          />
        )}
      </main>

      <Footer lang={lang} settings={publicSettings} onNavigate={handleNavigate} />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        lang={lang}
        items={cart}
        settings={publicSettings}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onCheckout={() => handleNavigate('checkout')}
        onBrowseCatalog={() => handleNavigate('catalog', { categorySlug: 'all' })}
      />

      {view !== 'admin' && !cartOpen && (
        <WhatsAppFloatButton lang={lang} whatsapp={publicSettings.whatsapp} />
      )}

      {/* Add-to-Cart Feedback Toast */}
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#18351E] text-white px-5 py-3 rounded-xl shadow-xl text-xs sm:text-sm font-semibold whitespace-nowrap leading-[1.9] overflow-visible"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
