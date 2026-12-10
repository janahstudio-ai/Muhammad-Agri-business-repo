import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Database,
  ExternalLink,
  Globe,
  LogOut,
  Mail,
  MessageSquare,
  Package,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import firebaseConfig from '../../firebase-applet-config.json';
import { LEGACY_DEMO_PRODUCT_IDS, LIVE_PRODUCTS } from '../data/defaultData';
import { auth, googleProvider } from '../firebase/config';
import {
  checkIsAdminUser,
  fetchAdminCategories,
  fetchAdminOrders,
  fetchAdminProducts,
  seedLiveCatalogBatch,
  subscribeAdminContactMessages,
  subscribeAdminOrders,
  syncLiveLaunchCatalogAdmin,
} from '../firebase/storeService';
import type {
  Category,
  ContactMessage,
  Language,
  Order,
  PaymentAccountsSettings,
  Product,
  PublicStoreSettings,
} from '../types';
import {
  fetchEmailNotificationStatus,
  playAdminAlertChime,
  showBrowserPushAlert,
} from '../utils/notificationHelper';
import { AdminCatalogTab } from './AdminCatalogTab';
import { AdminMessagesTab } from './AdminMessagesTab';
import { AdminOrdersTab } from './AdminOrdersTab';
import { AdminSettingsTab } from './AdminSettingsTab';

type AdminTab =
  | 'overview'
  | 'orders'
  | 'messages'
  | 'products'
  | 'categories'
  | 'payments'
  | 'website';

interface AdminDashboardProps {
  lang: Language;
  publicSettings: PublicStoreSettings;
  paymentAccounts: PaymentAccountsSettings;
  hasSeededCatalog: boolean;
  onRefreshStorefront: () => Promise<void>;
}

const FIREBASE_AUTH_SETTINGS_URL =
  `https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/settings`;

function formatFirebaseAuthError(
  err: unknown,
  lang: Language
): { message: string; isIframeOrPopup: boolean; isUnauthorizedDomain: boolean } {
  const code = (err as { code?: string })?.code || '';
  const raw = err instanceof Error ? err.message : String(err);

  if (
    code === 'auth/popup-blocked' ||
    code === 'auth/cancelled-popup-request' ||
    code === 'auth/popup-closed-by-user' ||
    code === 'auth/internal-error' ||
    code === 'auth/operation-not-supported-in-this-environment' ||
    code === 'auth/web-storage-unsupported'
  ) {
    return {
      isIframeOrPopup: true,
      isUnauthorizedDomain: false,
      message:
        lang === 'ur'
          ? `براؤزر پاپ اپ یا آئی فریم پابندی کی وجہ سے لاگ ان مکمل نہیں ہو سکا (${code || 'popup'})۔ نیچے دیے گئے بٹن سے "نئی ٹیب میں ایڈمن کھولیں" یا "ری ڈائریکٹ لاگ ان" استعمال کریں۔`
          : `Google sign-in popup was blocked or restricted by the embedded preview (${code || 'popup'}). Please use "Open Admin in New Tab" or "Sign in via Redirect" below.`,
    };
  }

  if (code === 'auth/unauthorized-domain' || raw.includes('auth/unauthorized-domain')) {
    const host = typeof window !== 'undefined' ? window.location.hostname : '';
    return {
      isIframeOrPopup: false,
      isUnauthorizedDomain: true,
      message:
        lang === 'ur'
          ? `یہ ڈومین (${host}) فائر بیس Auth کی مجاز لسٹ (Authorized Domains) میں شامل نہیں ہے۔ نیچے دیے گئے لنک سے فائر بیس کنسول میں یہ ڈومین ایڈ کریں۔`
          : `Domain "${host}" is not listed in Firebase Authorized Domains. Add it via the direct Firebase Console link below.`,
    };
  }

  return {
    isIframeOrPopup: false,
    isUnauthorizedDomain: false,
    message: raw || 'Sign-in failed.',
  };
}

export function AdminDashboard({
  lang,
  publicSettings,
  paymentAccounts,
  hasSeededCatalog,
  onRefreshStorefront,
}: AdminDashboardProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState('');
  const [showFallbackHint, setShowFallbackHint] = useState(false);
  const [isUnauthorizedDomain, setIsUnauthorizedDomain] = useState(false);
  const [copiedDomain, setCopiedDomain] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [dataError, setDataError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  const [orders, setOrders] = useState<Order[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [syncNotice, setSyncNotice] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [pushPermission, setPushPermission] = useState<NotificationPermission>(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'default'
  );
  const [emailAlertsConfigured, setEmailAlertsConfigured] = useState<boolean | null>(null);
  const [liveAlerts, setLiveAlerts] = useState<
    { id: string; kind: 'order' | 'message'; title: string; detail: string }[]
  >([]);

  const autoSyncedRef = useRef(false);
  const knownOrderIdsRef = useRef<Set<string> | null>(null);
  const knownMsgIdsRef = useRef<Set<string> | null>(null);
  const soundEnabledRef = useRef(soundEnabled);
  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const langRef = useRef(lang);
  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  const publicSettingsRef = useRef(publicSettings);
  useEffect(() => {
    publicSettingsRef.current = publicSettings;
  }, [publicSettings]);

  const inIframe = typeof window !== 'undefined' && window.self !== window.top;

  const loadAdminData = useCallback(async () => {
    setLoadingData(true);
    setDataError('');
    try {
      const [ordList, prodList, catList] = await Promise.all([
        fetchAdminOrders(),
        fetchAdminProducts(),
        fetchAdminCategories(),
      ]);

      const currentPub = publicSettingsRef.current;

      // One-time live-launch Firestore sync: removes unreferenced demo products,
      // archives order-referenced demo products, preserves categories & orders,
      // and updates legacy pre-launch seed records to confirmed prices & 4:3 images.
      const hasLegacyOrMissing =
        !autoSyncedRef.current &&
        prodList.length > 0 &&
        (prodList.some((p) => {
          const firstImg = p.images?.[0] || '';
          return (
            p.isDemo ||
            LEGACY_DEMO_PRODUCT_IDS.has(p.id) ||
            firstImg.startsWith('/src/assets/images/') ||
            firstImg.startsWith('/assets/aistudio/file_')
          );
        }) ||
          LIVE_PRODUCTS.some((lp) => !prodList.some((p) => p.id === lp.id)) ||
          currentPub.isDemoNoticeActive ||
          !currentPub.email ||
          currentPub.email.includes('example') ||
          !currentPub.facebookUrl ||
          !currentPub.instagramUrl);

      if (hasLegacyOrMissing) {
        autoSyncedRef.current = true;
        const syncResult = await syncLiveLaunchCatalogAdmin({
          existingCategories: catList,
          existingProducts: prodList,
          existingOrders: ordList,
          currentPublicSettings: currentPub,
        });
        const [freshOrds, freshProds, freshCats] = await Promise.all([
          fetchAdminOrders(),
          fetchAdminProducts(),
          fetchAdminCategories(),
        ]);
        setOrders(freshOrds);
        setProducts(freshProds);
        setCategories(freshCats);
        if (
          syncResult.removedCount > 0 ||
          syncResult.archivedCount > 0 ||
          syncResult.updatedCount > 0
        ) {
          setSyncNotice(
            langRef.current === 'ur'
              ? `لائیو لانچ کیٹلاگ مطابقت مکمل: ${syncResult.updatedCount} مصدقہ مصنوعات اپڈیٹ، ${syncResult.removedCount} ڈیمو حذف، ${syncResult.archivedCount} آرڈر-محفوظ شدہ ڈیمو آرکائیو۔`
              : `Live catalog synced: ${syncResult.updatedCount} confirmed item(s) updated, ${syncResult.removedCount} unused demo item(s) removed, ${syncResult.archivedCount} order-linked item(s) archived.`
          );
        }
      } else {
        autoSyncedRef.current = true;
        setOrders(ordList);
        setProducts(prodList);
        setCategories(catList);
      }

      await onRefreshStorefront();
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Unable to load dashboard records.');
    } finally {
      setLoadingData(false);
    }
  }, [onRefreshStorefront]);

  useEffect(() => {
    getRedirectResult(auth).catch((err) => {
      if (err) {
        const formatted = formatFirebaseAuthError(err, langRef.current);
        setAuthError(formatted.message);
        setShowFallbackHint(formatted.isIframeOrPopup);
        setIsUnauthorizedDomain(formatted.isUnauthorizedDomain);
      }
    });

    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          const ok = await checkIsAdminUser(
            nextUser.uid,
            nextUser.email,
            nextUser.emailVerified
          );
          setIsAdmin(ok);
        } catch (err) {
          setIsAdmin(false);
          setAuthError(err instanceof Error ? err.message : 'Failed to verify admin role.');
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authReady || !isAdmin) return;

    loadAdminData();
    fetchEmailNotificationStatus().then((st) => setEmailAlertsConfigured(st.emailConfigured));

    const unsubOrders = subscribeAdminOrders(
      (nextOrders) => {
        setOrders(nextOrders);
        if (knownOrderIdsRef.current === null) {
          knownOrderIdsRef.current = new Set(nextOrders.map((o) => o.id));
          return;
        }
        const newlyArrived = nextOrders.filter((o) => !knownOrderIdsRef.current!.has(o.id));
        if (newlyArrived.length > 0) {
          newlyArrived.forEach((o) => knownOrderIdsRef.current!.add(o.id));
          if (soundEnabledRef.current) {
            playAdminAlertChime();
          }
          const latest = newlyArrived[0];
          const title =
            langRef.current === 'ur'
              ? `نیا آرڈر موصول ہوا: ${latest.trackingCode}`
              : `New Order Received: ${latest.trackingCode}`;
          const detail = `${latest.customerName} (${latest.city}) — ${latest.totalPkr.toLocaleString()} PKR`;
          showBrowserPushAlert(title, detail);
          setLiveAlerts((prev) => [
            ...newlyArrived.map((o) => ({
              id: `ord-${o.id}`,
              kind: 'order' as const,
              title:
                langRef.current === 'ur'
                  ? `نیا آرڈر: ${o.trackingCode}`
                  : `New Order: ${o.trackingCode}`,
              detail: `${o.customerName} (${o.city}) — ${o.totalPkr.toLocaleString()} PKR`,
            })),
            ...prev,
          ].slice(0, 6));
        }
      },
      (err) => {
        setDataError(err.message);
      }
    );

    const unsubMessages = subscribeAdminContactMessages(
      (nextMessages) => {
        setContactMessages(nextMessages);
        if (knownMsgIdsRef.current === null) {
          knownMsgIdsRef.current = new Set(nextMessages.map((m) => m.id));
          return;
        }
        const newlyArrived = nextMessages.filter((m) => !knownMsgIdsRef.current!.has(m.id));
        if (newlyArrived.length > 0) {
          newlyArrived.forEach((m) => knownMsgIdsRef.current!.add(m.id));
          if (soundEnabledRef.current) {
            playAdminAlertChime();
          }
          const latest = newlyArrived[0];
          const title =
            langRef.current === 'ur'
              ? `نیا رابطہ پیغام: ${latest.name}`
              : `New Contact Inquiry: ${latest.name}`;
          const detail = `${latest.phone} — ${latest.message.slice(0, 80)}`;
          showBrowserPushAlert(title, detail);
          setLiveAlerts((prev) => [
            ...newlyArrived.map((m) => ({
              id: `msg-${m.id}`,
              kind: 'message' as const,
              title:
                langRef.current === 'ur'
                  ? `نیا پیغام: ${m.name}`
                  : `New Inquiry: ${m.name}`,
              detail: `${m.phone} — ${m.message.slice(0, 90)}`,
            })),
            ...prev,
          ].slice(0, 6));
        }
      },
      (err) => {
        setDataError(err.message);
      }
    );

    return () => {
      unsubOrders();
      unsubMessages();
    };
  }, [authReady, isAdmin, loadAdminData]);

  const handleEnablePushNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const perm = await Notification.requestPermission();
      setPushPermission(perm);
      if (perm === 'granted') {
        showBrowserPushAlert(
          lang === 'ur' ? 'محمد ایگری بزنس ایڈمن' : 'Muhammad Agri Business Admin',
          lang === 'ur'
            ? 'لائیو آرڈر اور پیغام نوٹیفکیشن آن کر دیے گئے ہیں۔'
            : 'Live order and contact message alerts are now enabled.'
        );
      }
    } catch {
      // Ignore permission dialog cancellation
    }
  };

  const handleSignIn = async () => {
    setAuthError('');
    setIsUnauthorizedDomain(false);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const formatted = formatFirebaseAuthError(err, lang);
      setAuthError(formatted.message);
      setShowFallbackHint(formatted.isIframeOrPopup);
      setIsUnauthorizedDomain(formatted.isUnauthorizedDomain);
    } finally {
      setSigningIn(false);
    }
  };

  const handleRedirectSignIn = async () => {
    setAuthError('');
    setIsUnauthorizedDomain(false);
    setSigningIn(true);
    try {
      await signInWithRedirect(auth, googleProvider);
    } catch (err) {
      const formatted = formatFirebaseAuthError(err, lang);
      setAuthError(formatted.message);
      setIsUnauthorizedDomain(formatted.isUnauthorizedDomain);
      setSigningIn(false);
    }
  };

  const handleSeedLiveCatalog = async () => {
    setSeeding(true);
    setDataError('');
    try {
      await seedLiveCatalogBatch();
      await loadAdminData();
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to initialize live catalog.');
    } finally {
      setSeeding(false);
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-sm text-[#18351E]/65">
        {lang === 'ur' ? 'تصدیق کی جا رہی ہے...' : 'Checking authentication...'}
      </div>
    );
  }

  if (!user) {
    return (
      <section className="max-w-lg mx-auto px-4 py-12 sm:py-16">
        <div className="bg-white border border-[#18351E]/12 rounded-2xl p-6 sm:p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-xl bg-[#EAF5E5] text-[#075B20] flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>

          <h1
            className={`text-xl sm:text-2xl font-bold text-[#18351E] ${
              lang === 'ur' ? 'font-urdu-display' : 'font-en-display'
            }`}
          >
            {lang === 'ur' ? 'ایڈمن پینل لاگ ان' : 'Admin Dashboard Sign-In'}
          </h1>

          <p className="text-sm text-[#18351E]/75 leading-relaxed">
            {lang === 'ur'
              ? 'مصنوعات، آرڈرز اور ادائیگیوں کے انتظام کے لیے اپنے مجاز گوگل ایڈمن اکاؤنٹ سے سائن ان کریں۔'
              : 'Sign in with your authorized administrator Google account to manage products, orders, and settings.'}
          </p>

          {authError && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm text-start leading-relaxed"
            >
              {authError}
            </div>
          )}

          {isUnauthorizedDomain && (
            <div className="p-4 rounded-xl bg-amber-50/90 border border-amber-300 text-start space-y-3 text-xs sm:text-sm text-amber-950">
              <div className="flex items-center gap-2 font-bold text-amber-900 text-sm">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  {lang === 'ur'
                    ? 'فائر بیس میں لائیو ویب سائٹ کا ڈومین شامل کریں'
                    : 'Authorize Website Domain in Firebase'}
                </span>
              </div>

              <p className="text-xs text-[#18351E]/80 leading-relaxed">
                {lang === 'ur'
                  ? 'گوگل سیکیورٹی کے تحت آپ کی لائیو ویب سائٹ کا لنک فائر بیس کی مجاز فہرست (Authorized Domains) میں درج ہونا لازمی ہے۔ نیچے دیا گیا ڈومین کاپی کر کے فائر بیس کنسول میں شامل کریں:'
                  : 'Firebase requires adding your live website domain to Authorized Domains before Google Sign-In can work. Copy your hostname below and add it in Firebase Console:'}
              </p>

              <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-white border border-amber-200">
                <span className="font-mono font-bold text-xs text-[#075B20] break-all select-all" dir="ltr">
                  {typeof window !== 'undefined' ? window.location.hostname : ''}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (typeof window !== 'undefined') {
                      navigator.clipboard.writeText(window.location.hostname);
                      setCopiedDomain(true);
                      setTimeout(() => setCopiedDomain(false), 2000);
                    }
                  }}
                  className="min-h-8 py-1 px-2.5 rounded-lg bg-[#EAF5E5] hover:bg-[#d8edd1] text-[#075B20] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
                >
                  {copiedDomain ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>
                    {copiedDomain
                      ? lang === 'ur'
                        ? 'کاپی ہو گیا'
                        : 'Copied'
                      : lang === 'ur'
                      ? 'کاپی کریں'
                      : 'Copy'}
                  </span>
                </button>
              </div>

              <div className="space-y-1 text-xs text-[#18351E]/75 leading-relaxed">
                <p className="font-semibold text-[#075B20]">
                  {lang === 'ur' ? 'طریقہ کار:' : 'Steps:'}
                </p>
                <ol className="list-decimal list-inside space-y-1 ps-1">
                  <li>
                    {lang === 'ur'
                      ? 'نیچے دیے گئے بٹن پر کلک کر کے فائر بیس کنسول کا Settings پیج کھولیں۔'
                      : 'Click the button below to open Firebase Authentication Settings.'}
                  </li>
                  <li>
                    {lang === 'ur'
                      ? 'صفحے کے آخر میں "Authorized domains" سیکشن میں "Add domain" دبائیں۔'
                      : 'Scroll down to "Authorized domains" and click "Add domain".'}
                  </li>
                  <li>
                    {lang === 'ur'
                      ? 'کاپی کیا ہوا ڈومین پیسٹ کریں اور "Add" پر کلک کریں۔'
                      : 'Paste your copied hostname and click "Add".'}
                  </li>
                </ol>
              </div>

              <a
                href={FIREBASE_AUTH_SETTINGS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-11 py-2 px-4 rounded-xl bg-[#8B542C] hover:bg-[#744523] text-white font-bold text-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Globe className="w-4 h-4 shrink-0" />
                <span>
                  {lang === 'ur'
                    ? 'فائر بیس کنسول (Authorized Domains) کھولیں'
                    : 'Open Firebase Console Authorized Domains'}
                </span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              disabled={signingIn}
              onClick={handleSignIn}
              className="w-full min-h-11 py-2.5 px-4 rounded-xl bg-[#075B20] hover:bg-[#054418] disabled:opacity-60 text-white font-bold text-sm cursor-pointer"
            >
              {signingIn
                ? '...'
                : lang === 'ur'
                ? 'گوگل کے ذریعے لاگ ان کریں'
                : 'Sign in with Google'}
            </button>

            {(inIframe || showFallbackHint) && (
              <div className="pt-3 border-t border-[#18351E]/10 space-y-2.5">
                <p className="text-xs text-[#18351E]/75 leading-[2.0] overflow-visible">
                  {lang === 'ur'
                    ? 'اگر پری ویو ونڈو (iframe) میں گوگل پاپ اپ بلاک ہو تو براہِ کرم ایڈمن پینل کو نئی براؤزر ٹیب میں کھول کر لاگ ان کریں:'
                    : 'Embedded previews often block Google Sign-In popups and third-party cookies. Open the Admin Panel in a full browser tab to sign in reliably:'}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  <a
                    href="/?view=admin"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-10 py-2 px-4 rounded-xl border border-[#075B20] bg-[#EAF5E5]/60 text-[#075B20] hover:bg-[#EAF5E5] text-xs font-bold inline-flex items-center gap-1.5 leading-[1.9] overflow-visible"
                  >
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {lang === 'ur' ? 'نئی ٹیب میں ایڈمن کھولیں' : 'Open Admin in New Tab'}
                    </span>
                  </a>

                  {!inIframe && (
                    <button
                      type="button"
                      disabled={signingIn}
                      onClick={handleRedirectSignIn}
                      className="min-h-10 py-2 px-4 rounded-xl border border-[#18351E]/20 text-[#18351E] hover:bg-[#FAFBF8] text-xs font-semibold cursor-pointer leading-[1.9] overflow-visible"
                    >
                      {lang === 'ur' ? 'ری ڈائریکٹ کے ذریعے لاگ ان' : 'Sign in via Redirect'}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-white border border-red-200 rounded-2xl p-8 text-center space-y-4">
          <h1 className="text-xl font-bold text-red-800">
            {lang === 'ur' ? 'اجازت نہیں ہے' : 'Unauthorized Admin Account'}
          </h1>
          <p className="text-sm text-[#18351E]/75">
            {lang === 'ur'
              ? `آپ ${user.email} سے لاگ ان ہیں، جو ایڈمن لسٹ میں شامل نہیں ہے۔ براہِ کرم مجاز ایڈمن اکاؤنٹ سے سائن ان کریں۔`
              : `Signed in as ${user.email}. This account is not listed as an administrator.`}
          </p>
          <p className="text-xs text-[#18351E]/60 tabular-nums" dir="ltr">
            UID: {user.uid}
          </p>
          <button
            type="button"
            onClick={() => signOut(auth)}
            className="min-h-10 py-2 px-5 rounded-xl border border-[#18351E]/20 text-sm font-semibold cursor-pointer"
          >
            {lang === 'ur' ? 'لاگ آؤٹ کر کے دوسرا اکاؤنٹ چنیں' : 'Sign Out & Switch Account'}
          </button>
        </div>
      </section>
    );
  }

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.orderStatus === 'pending').length;
  const confirmedOrders = orders.filter((o) => o.orderStatus === 'confirmed').length;
  const processingOrders = orders.filter((o) => o.orderStatus === 'packing').length;
  const shippedOrders = orders.filter((o) => o.orderStatus === 'shipped').length;
  const deliveredOrders = orders.filter((o) => o.orderStatus === 'delivered').length;
  const cancelledOrders = orders.filter((o) => o.orderStatus === 'cancelled').length;
  const totalSalesPkr = orders
    .filter((o) => o.orderStatus !== 'cancelled')
    .reduce((sum, o) => sum + o.totalPkr, 0);
  const liveProducts = products.filter((p) => !p.isDemo && p.isActive);
  const archivedCount = products.filter((p) => p.isDemo || !p.isActive).length;
  const lowStockProducts = liveProducts.filter(
    (p) => p.totalStock <= 15 || p.variants.some((v) => v.stock <= 5)
  );
  const recentOrders = orders.slice(0, 5);

  const newMessagesCount = contactMessages.filter((m) => m.status === 'new').length;

  const tabs: { id: AdminTab; labelUr: string; labelEn: string; badge?: number }[] = [
    { id: 'overview', labelUr: 'ڈیش بورڈ جائزہ', labelEn: 'Dashboard Overview' },
    { id: 'orders', labelUr: 'آرڈرز کا انتظام', labelEn: 'Orders Management', badge: pendingOrders },
    { id: 'messages', labelUr: 'رابطہ پیغامات', labelEn: 'Inquiries', badge: newMessagesCount },
    { id: 'products', labelUr: 'پروڈکٹ مینجمنٹ', labelEn: 'Products' },
    { id: 'categories', labelUr: 'اقسام کا انتظام', labelEn: 'Categories' },
    { id: 'payments', labelUr: 'ادائیگی ترتیبات', labelEn: 'Payment Accounts' },
    { id: 'website', labelUr: 'ویب سائٹ و ڈیلیوری', labelEn: 'Store & Delivery' },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1
            className={`text-2xl font-bold text-[#18351E] ${
              lang === 'ur' ? 'font-urdu-display' : 'font-en-display'
            }`}
          >
            {lang === 'ur' ? 'محمد ایگری بزنس — ایڈمن ڈیش بورڈ' : 'Muhammad Agri Business — Admin'}
          </h1>
          <p className="text-xs text-[#18351E]/65 mt-0.5" dir="ltr">
            {user.email}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!hasSeededCatalog && products.length === 0 && (
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedLiveCatalog}
              className="min-h-10 py-2 px-4 rounded-xl bg-[#38A923] hover:bg-[#2f921d] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Database className="w-4 h-4 shrink-0" />
              <span>
                {seeding
                  ? '...'
                  : lang === 'ur'
                  ? 'لائیو 8 مصنوعات کیٹلاگ شامل کریں'
                  : 'Initialize Live 8-Product Catalog'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setSoundEnabled((v) => !v)}
            title={lang === 'ur' ? 'آرڈر ساؤنڈ الرٹ' : 'Toggle alert chime'}
            className={`min-h-10 py-2 px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
              soundEnabled
                ? 'border-[#075B20]/30 bg-[#EAF5E5]/70 text-[#075B20]'
                : 'border-[#18351E]/15 text-[#18351E]/60 hover:bg-[#FAFBF8]'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden sm:inline">
              {soundEnabled
                ? lang === 'ur'
                  ? 'ساؤنڈ آن'
                  : 'Sound On'
                : lang === 'ur'
                ? 'ساؤنڈ بند'
                : 'Muted'}
            </span>
          </button>

          {typeof window !== 'undefined' && 'Notification' in window && (
            <button
              type="button"
              onClick={handleEnablePushNotifications}
              className={`min-h-10 py-2 px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                pushPermission === 'granted'
                  ? 'border-[#075B20]/30 bg-[#EAF5E5] text-[#075B20]'
                  : 'border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900'
              }`}
            >
              <Bell className="w-3.5 h-3.5 shrink-0" />
              <span>
                {pushPermission === 'granted'
                  ? lang === 'ur'
                    ? 'لائیو الرٹس فعال'
                    : 'Alerts Active'
                  : lang === 'ur'
                  ? 'لائیو الرٹس آن کریں'
                  : 'Enable Live Alerts'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={loadAdminData}
            className="min-h-10 py-2 px-3.5 rounded-xl border border-[#18351E]/15 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#EAF5E5] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{lang === 'ur' ? 'تازہ کریں' : 'Refresh'}</span>
          </button>

          <button
            type="button"
            onClick={() => signOut(auth)}
            className="min-h-10 py-2 px-4 rounded-xl border border-[#18351E]/15 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#EAF5E5] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{lang === 'ur' ? 'لاگ آؤٹ' : 'Sign Out'}</span>
          </button>
        </div>
      </div>

      {/* Live Incoming Order / Inquiry Alerts Banner */}
      {liveAlerts.length > 0 && (
        <div
          role="status"
          className="bg-emerald-50 border-2 border-[#38A923] rounded-2xl p-4 space-y-2.5 shadow-sm"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-bold text-[#075B20] text-sm">
              <Bell className="w-4 h-4 text-[#38A923] animate-bounce" />
              <span>
                {lang === 'ur'
                  ? `فوری لائیو نوٹیفکیشن (${liveAlerts.length} نیا)`
                  : `Live Real-Time Notification (${liveAlerts.length} new)`}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setLiveAlerts([])}
              className="text-xs font-bold text-[#075B20] hover:underline cursor-pointer"
            >
              {lang === 'ur' ? 'سب صاف کریں' : 'Clear All'}
            </button>
          </div>
          <div className="space-y-1.5">
            {liveAlerts.map((alert) => (
              <div
                key={alert.id}
                className="bg-white border border-emerald-200 rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div>
                  <span className="font-bold text-[#075B20]">{alert.title}</span>
                  <span className="mx-2 text-[#18351E]/35">·</span>
                  <span className="text-[#18351E]/85">{alert.detail}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab(alert.kind === 'order' ? 'orders' : 'messages');
                    setLiveAlerts((prev) => prev.filter((item) => item.id !== alert.id));
                  }}
                  className="px-3 py-1 rounded-lg bg-[#075B20] text-white font-bold cursor-pointer"
                >
                  {alert.kind === 'order'
                    ? lang === 'ur'
                      ? 'آرڈر دیکھیں'
                      : 'View Order'
                    : lang === 'ur'
                    ? 'پیغام دیکھیں'
                    : 'View Message'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Email Notification Status Info */}
      {emailAlertsConfigured !== null && (
        <div
          className={`px-4 py-2.5 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2 ${
            emailAlertsConfigured
              ? 'bg-[#EAF5E5]/60 border-[#075B20]/20 text-[#075B20]'
              : 'bg-amber-50/70 border-amber-200 text-amber-950'
          }`}
        >
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 shrink-0" />
            <span>
              {emailAlertsConfigured
                ? lang === 'ur'
                  ? 'خودکار ای میل الرٹس فعال ہیں — ہر نئے آرڈر اور رابطہ پیغام کی ای میل Rokanali939@gmail.com پر جاتی ہے۔'
                  : 'Automatic Email Alerts are active — new orders & contact messages are emailed to Rokanali939@gmail.com.'
                : lang === 'ur'
                ? 'اس وقت لائیو ڈیش بورڈ ساؤنڈ اور براؤزر نوٹیفکیشن فعال ہیں۔ خودکار بیک گراؤنڈ ای میل (Rokanali939@gmail.com) چالو کرنے کے لیے AI Studio Secrets میں SMTP_USER اور SMTP_PASS (Gmail App Password) شامل کریں۔'
                : 'Real-time dashboard sound & push alerts are active. To enable automatic background emails to Rokanali939@gmail.com, set SMTP_USER and SMTP_PASS (Gmail App Password) in Secrets.'}
            </span>
          </div>
        </div>
      )}

      {/* Navigation Tabs (Flex-wrap instead of rigid height) */}
      <div className="flex flex-wrap items-center gap-2 pb-3 border-b border-[#18351E]/10">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-10 py-2 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer inline-flex items-center gap-2 ${
              activeTab === tab.id
                ? 'bg-[#075B20] text-white'
                : 'text-[#18351E]/75 hover:bg-[#EAF5E5]'
            }`}
          >
            {tab.id === 'messages' && <MessageSquare className="w-3.5 h-3.5 shrink-0" />}
            <span>{lang === 'ur' ? tab.labelUr : tab.labelEn}</span>
            {typeof tab.badge === 'number' && tab.badge > 0 && (
              <span
                className={`min-w-5 h-5 px-1.5 rounded-full text-[11px] font-bold tabular-nums inline-flex items-center justify-center ${
                  activeTab === tab.id
                    ? 'bg-white text-[#075B20]'
                    : 'bg-amber-100 text-amber-900'
                }`}
              >
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {dataError && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm"
        >
          {dataError}
        </div>
      )}

      {syncNotice && (
        <div
          role="status"
          className="p-3.5 rounded-xl bg-[#EAF5E5] border border-[#075B20]/20 text-[#18351E] text-xs sm:text-sm flex items-center justify-between gap-3"
        >
          <span>{syncNotice}</span>
          <button
            type="button"
            onClick={() => setSyncNotice('')}
            className="text-xs font-bold text-[#075B20] hover:underline shrink-0 cursor-pointer"
          >
            {lang === 'ur' ? 'بند کریں' : 'Dismiss'}
          </button>
        </div>
      )}

      {loadingData && (
        <p className="text-xs text-[#18351E]/60">
          {lang === 'ur' ? 'ڈیٹا لوڈ ہو رہا ہے...' : 'Refreshing Firestore data...'}
        </p>
      )}

      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Main Financial & Volume Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#18351E]/10 rounded-2xl p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[#18351E]/70">
                  {lang === 'ur' ? 'کل موصول شدہ آرڈرز' : 'Total Orders Received'}
                </p>
                <div className="w-8 h-8 rounded-lg bg-[#EAF5E5] text-[#075B20] flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4" />
                </div>
              </div>
              <p className="text-3xl font-extrabold text-[#18351E] tabular-nums mt-2">
                {totalOrders}
              </p>
              <p className="text-[11px] text-[#18351E]/60 mt-1">
                {lang === 'ur' ? 'تمام لائیو و محفوظ شدہ آرڈرز' : 'All incoming and archived orders'}
              </p>
            </div>

            <div className="bg-white border border-[#18351E]/10 rounded-2xl p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[#18351E]/70">
                  {lang === 'ur' ? 'کل تصدیق شدہ سیلز' : 'Total Sales Volume'}
                </p>
                <div className="w-8 h-8 rounded-lg bg-[#EAF5E5] text-[#075B20] flex items-center justify-center font-bold text-xs">
                  PKR
                </div>
              </div>
              <p className="text-3xl font-extrabold text-[#075B20] tabular-nums mt-2">
                {totalSalesPkr.toLocaleString()}
              </p>
              <p className="text-[11px] text-[#18351E]/60 mt-1">
                {lang === 'ur' ? 'منسوخ شدہ آرڈرز کو منہا کر کے' : 'Excluding cancelled orders'}
              </p>
            </div>

            <div className="bg-white border border-[#18351E]/10 rounded-2xl p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[#18351E]/70">
                  {lang === 'ur' ? 'فعال مصنوعات کیٹلاگ' : 'Active Catalog'}
                </p>
                <div className="w-8 h-8 rounded-lg bg-[#F3EDE2] text-[#8B542C] flex items-center justify-center">
                  <Package className="w-4 h-4" />
                </div>
              </div>
              <p className="text-3xl font-extrabold text-[#18351E] tabular-nums mt-2">
                {liveProducts.length}
              </p>
              <p className="text-[11px] text-[#18351E]/60 mt-1">
                {categories.length} {lang === 'ur' ? 'اقسام میں تقسیم' : 'categories managed'}
                {archivedCount > 0
                  ? lang === 'ur'
                    ? ` · ${archivedCount} آرکائیو`
                    : ` · ${archivedCount} archived`
                  : ''}
              </p>
            </div>

            <div className="bg-white border border-[#18351E]/10 rounded-2xl p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[#18351E]/70">
                  {lang === 'ur' ? 'کم اسٹاک الرٹس' : 'Low Stock Alerts'}
                </p>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${lowStockProducts.length > 0 ? 'bg-amber-100 text-amber-800' : 'bg-[#EAF5E5] text-[#075B20]'}`}>
                  <AlertTriangle className="w-4 h-4" />
                </div>
              </div>
              <p className={`text-3xl font-extrabold tabular-nums mt-2 ${lowStockProducts.length > 0 ? 'text-amber-800' : 'text-[#075B20]'}`}>
                {lowStockProducts.length}
              </p>
              <p className="text-[11px] text-[#18351E]/60 mt-1">
                {lowStockProducts.length > 0
                  ? lang === 'ur'
                    ? 'فوری اسٹاک ری فل درکار ہے'
                    : 'Items require stock replenishment'
                  : lang === 'ur'
                  ? 'تمام مصنوعات کا اسٹاک تسلی بخش ہے'
                  : 'All stock levels healthy'}
              </p>
            </div>
          </div>

          {/* 6 Lifecycle Order Status Cards (Full 7 status tracking) */}
          <div>
            <h2 className="text-sm font-bold text-[#18351E] mb-3">
              {lang === 'ur' ? 'آرڈرز کی مرحلہ وار صورتحال (Order Status Breakdown)' : 'Order Lifecycle Status Breakdown'}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {/* 1. Pending */}
              <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-3.5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-amber-900">
                    {lang === 'ur' ? 'زیر التواء' : 'Pending'}
                  </span>
                  <Clock className="w-3.5 h-3.5 text-amber-700" />
                </div>
                <p className="text-2xl font-bold text-amber-900 tabular-nums">{pendingOrders}</p>
                <p className="text-[10px] text-amber-800/80">
                  {lang === 'ur' ? 'تصدیق کے منتظر' : 'Awaiting confirmation'}
                </p>
              </div>

              {/* 2. Confirmed */}
              <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-3.5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-emerald-900">
                    {lang === 'ur' ? 'تصدیق شدہ' : 'Confirmed'}
                  </span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                </div>
                <p className="text-2xl font-bold text-emerald-900 tabular-nums">{confirmedOrders}</p>
                <p className="text-[10px] text-emerald-800/80">
                  {lang === 'ur' ? 'کسٹمر سے تصدیق شدہ' : 'Verified with buyer'}
                </p>
              </div>

              {/* 3. Processing / Packing */}
              <div className="bg-blue-50/70 border border-blue-200/80 rounded-xl p-3.5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-blue-900">
                    {lang === 'ur' ? 'پیکنگ و تیاری' : 'Processing/Packing'}
                  </span>
                  <Package className="w-3.5 h-3.5 text-blue-700" />
                </div>
                <p className="text-2xl font-bold text-blue-900 tabular-nums">{processingOrders}</p>
                <p className="text-[10px] text-blue-800/80">
                  {lang === 'ur' ? 'گودام میں پیکنگ جاری' : 'Warehouse preparation'}
                </p>
              </div>

              {/* 4. Shipped */}
              <div className="bg-purple-50/70 border border-purple-200/80 rounded-xl p-3.5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-purple-900">
                    {lang === 'ur' ? 'روانہ شدہ (کورئیر)' : 'Shipped / Dispatched'}
                  </span>
                  <Truck className="w-3.5 h-3.5 text-purple-700" />
                </div>
                <p className="text-2xl font-bold text-purple-900 tabular-nums">{shippedOrders}</p>
                <p className="text-[10px] text-purple-800/80">
                  {lang === 'ur' ? 'کورئیر کے حوالے' : 'In courier transit'}
                </p>
              </div>

              {/* 5. Delivered */}
              <div className="bg-green-50/70 border border-green-200/80 rounded-xl p-3.5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-green-900">
                    {lang === 'ur' ? 'ڈیلیور شدہ' : 'Delivered'}
                  </span>
                  <Check className="w-3.5 h-3.5 text-green-700" />
                </div>
                <p className="text-2xl font-bold text-green-900 tabular-nums">{deliveredOrders}</p>
                <p className="text-[10px] text-green-800/80">
                  {lang === 'ur' ? 'کسٹمر کو وصول' : 'Successfully received'}
                </p>
              </div>

              {/* 6. Cancelled */}
              <div className="bg-rose-50/70 border border-rose-200/80 rounded-xl p-3.5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-rose-900">
                    {lang === 'ur' ? 'منسوخ شدہ' : 'Cancelled'}
                  </span>
                  <XCircle className="w-3.5 h-3.5 text-rose-700" />
                </div>
                <p className="text-2xl font-bold text-rose-900 tabular-nums">{cancelledOrders}</p>
                <p className="text-[10px] text-rose-800/80">
                  {lang === 'ur' ? 'منسوخ آرڈرز' : 'Void / cancelled'}
                </p>
              </div>
            </div>
          </div>

          {/* Low Stock Warning Box (if any) */}
          {lowStockProducts.length > 0 && (
            <div className="bg-amber-50/80 border border-amber-300 rounded-2xl p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3 mb-2">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                  <h3 className="text-sm font-bold text-amber-950">
                    {lang === 'ur'
                      ? `کم اسٹاک کی نشاندہی (${lowStockProducts.length} مصنوعات)`
                      : `Low Stock Alert (${lowStockProducts.length} items)`}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('products')}
                  className="text-xs font-bold text-[#075B20] hover:underline cursor-pointer"
                >
                  {lang === 'ur' ? 'پروڈکٹس میں ایڈٹ کریں' : 'Manage Inventory'}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 mt-2">
                {lowStockProducts.map((p) => (
                  <div key={p.id} className="p-2.5 bg-white rounded-lg border border-amber-200 flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#18351E] truncate">
                      {lang === 'ur' ? p.nameUr : p.nameEn}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold tabular-nums shrink-0">
                      {p.totalStock} {lang === 'ur' ? 'باقی' : 'left'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent Orders Preview */}
          <div className="bg-white border border-[#18351E]/10 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-[#18351E]">
                  {lang === 'ur' ? 'حالیہ آرڈرز' : 'Recent Orders'}
                </h3>
                <p className="text-xs text-[#18351E]/60 mt-0.5">
                  {lang === 'ur' ? 'تازہ ترین 5 موصول شدہ کسٹمر آرڈرز' : 'Latest incoming customer orders'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className="text-xs font-bold text-[#075B20] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>{lang === 'ur' ? 'تمام آرڈرز دیکھیں' : 'View All Orders'}</span>
                {lang === 'ur' ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
              </button>
            </div>

            {recentOrders.length === 0 ? (
              <p className="text-xs text-[#18351E]/60 py-6 text-center">
                {lang === 'ur' ? 'ابھی کوئی نیا آرڈر درج نہیں ہوا۔' : 'No orders recorded yet.'}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-start text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#18351E]/10 text-[#18351E]/70 font-semibold">
                      <th className="py-2.5 px-3 text-start">{lang === 'ur' ? 'ٹریکنگ کوڈ' : 'Tracking Code'}</th>
                      <th className="py-2.5 px-3 text-start">{lang === 'ur' ? 'گاہک' : 'Customer'}</th>
                      <th className="py-2.5 px-3 text-start">{lang === 'ur' ? 'شہر' : 'City'}</th>
                      <th className="py-2.5 px-3 text-start">{lang === 'ur' ? 'رقم' : 'Total'}</th>
                      <th className="py-2.5 px-3 text-start">{lang === 'ur' ? 'اسٹیٹس' : 'Status'}</th>
                      <th className="py-2.5 px-3 text-end">{lang === 'ur' ? 'عمل' : 'Action'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#18351E]/5">
                    {recentOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-[#FAFBF8] transition-colors">
                        <td className="py-3 px-3 font-mono font-bold text-[#075B20]" dir="ltr">
                          {o.trackingCode}
                        </td>
                        <td className="py-3 px-3 font-medium text-[#18351E]">
                          <div>{o.customerName}</div>
                          <div className="text-[10px] text-[#18351E]/60 tabular-nums" dir="ltr">{o.mobile}</div>
                        </td>
                        <td className="py-3 px-3 text-[#18351E]/80">{o.city}</td>
                        <td className="py-3 px-3 font-bold text-[#075B20] tabular-nums">
                          {o.totalPkr.toLocaleString()} PKR
                        </td>
                        <td className="py-3 px-3">
                          <span className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                            o.orderStatus === 'pending'
                              ? 'bg-amber-100 text-amber-900'
                              : o.orderStatus === 'confirmed'
                              ? 'bg-emerald-100 text-emerald-900'
                              : o.orderStatus === 'packing'
                              ? 'bg-blue-100 text-blue-900'
                              : o.orderStatus === 'shipped'
                              ? 'bg-purple-100 text-purple-900'
                              : o.orderStatus === 'delivered'
                              ? 'bg-green-100 text-green-900'
                              : 'bg-rose-100 text-rose-900'
                          }`}>
                            {o.orderStatus === 'pending'
                              ? lang === 'ur' ? 'زیر التواء' : 'Pending'
                              : o.orderStatus === 'confirmed'
                              ? lang === 'ur' ? 'تصدیق شدہ' : 'Confirmed'
                              : o.orderStatus === 'packing'
                              ? lang === 'ur' ? 'پیکنگ' : 'Packing'
                              : o.orderStatus === 'shipped'
                              ? lang === 'ur' ? 'روانہ شدہ' : 'Shipped'
                              : o.orderStatus === 'delivered'
                              ? lang === 'ur' ? 'ڈیلیور شدہ' : 'Delivered'
                              : lang === 'ur' ? 'منسوخ' : 'Cancelled'}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-end">
                          <button
                            type="button"
                            onClick={() => setActiveTab('orders')}
                            className="min-h-8 py-1 px-3 rounded-lg bg-[#EAF5E5] hover:bg-[#d5ecd0] text-[#075B20] text-xs font-semibold cursor-pointer"
                          >
                            {lang === 'ur' ? 'تفصیل' : 'Details'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <AdminOrdersTab lang={lang} orders={orders} onRefresh={loadAdminData} />
      )}

      {activeTab === 'messages' && (
        <AdminMessagesTab lang={lang} messages={contactMessages} />
      )}

      {(activeTab === 'products' || activeTab === 'categories') && (
        <AdminCatalogTab
          lang={lang}
          mode={activeTab}
          categories={categories}
          products={products}
          onRefresh={loadAdminData}
        />
      )}

      {(activeTab === 'payments' || activeTab === 'website') && (
        <AdminSettingsTab
          lang={lang}
          mode={activeTab}
          publicSettings={publicSettings}
          paymentAccounts={paymentAccounts}
          onRefresh={loadAdminData}
        />
      )}
    </section>
  );
}
