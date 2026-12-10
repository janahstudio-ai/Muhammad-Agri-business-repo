import { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { OFFICIAL_CONTACT_EXTRAS } from '../data/defaultData';
import { PAKISTAN_PROVINCES } from '../data/pakistanLocations';
import { submitContactMessage } from '../firebase/storeService';
import { getText } from '../i18n/translations';
import type { ContactChannelPreference, Language, PublicStoreSettings } from '../types';
import { sendContactEmailNotification } from '../utils/notificationHelper';
import { getWhatsAppDirectUrl } from '../utils/whatsappHelper';
import { SafeImage } from './SafeImage';
import { SocialLinksRow } from './SocialLinksRow';

export function AboutView({
  lang,
  settings,
  onBrowseCatalog,
}: {
  lang: Language;
  settings: PublicStoreSettings;
  onBrowseCatalog: () => void;
}) {
  const t = getText(lang);
  const brandName = lang === 'ur' ? settings.brandNameUr : settings.brandNameEn;
  const story = lang === 'ur' ? settings.aboutStoryUr : settings.aboutStoryEn;

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      <div className="bg-white border border-[#18351E]/10 rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
        <div className="md:col-span-5 relative min-h-64 bg-[#F5F7F2]">
          <SafeImage
            src={settings.heroImageUrl}
            alt={brandName}
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-3 start-3 rounded-xl bg-white/95 backdrop-blur-md border border-[#18351E]/10 px-2.5 py-1.5 shadow-md inline-flex items-center">
            <SafeImage
              src={settings.logoUrl}
              alt={brandName}
              className="h-10 w-auto object-contain"
            />
          </div>
        </div>
        <div className="md:col-span-7 p-6 sm:p-10 space-y-4 overflow-visible">
          <h1
            className={`text-2xl sm:text-3xl font-bold text-[#18351E] overflow-visible ${
              lang === 'ur' ? 'font-urdu-display leading-[2.3]' : 'font-en-display'
            }`}
          >
            {t.sections.aboutTitle}
          </h1>
          <p className="text-sm sm:text-base text-[#18351E]/85 leading-[2.15] whitespace-pre-line overflow-visible">
            {story}
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onBrowseCatalog}
              className="min-h-11 py-2.5 px-6 rounded-xl bg-[#075B20] hover:bg-[#054418] text-white text-sm font-bold cursor-pointer leading-[1.9] overflow-visible"
            >
              {t.hero.ctaSecondary}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="bg-white border border-[#18351E]/10 rounded-2xl p-6 space-y-2 overflow-visible">
          <ShieldCheck className="w-6 h-6 text-[#075B20]" />
          <h2
            className={`text-lg font-bold text-[#18351E] overflow-visible ${
              lang === 'ur' ? 'font-urdu-display leading-[2.2]' : ''
            }`}
          >
            {lang === 'ur' ? 'معیار اور صفائی' : 'Quality & Hygiene'}
          </h2>
          <p className="text-sm text-[#18351E]/80 leading-[2.1] overflow-visible">
            {lang === 'ur'
              ? 'ہمارے تمام اخروٹ اور زرعی مصنوعات چھان بین کے بعد محفوظ فوڈ گریڈ پیکنگ میں تیار کی جاتی ہیں۔'
              : 'Every batch of walnuts and farm produce is graded and sealed in moisture-safe packaging.'}
          </p>
        </div>

        <div className="bg-white border border-[#18351E]/10 rounded-2xl p-6 space-y-2 overflow-visible">
          <Truck className="w-6 h-6 text-[#075B20]" />
          <h2
            className={`text-lg font-bold text-[#18351E] overflow-visible ${
              lang === 'ur' ? 'font-urdu-display leading-[2.2]' : ''
            }`}
          >
            {lang === 'ur' ? 'پورے پاکستان میں ترسیل' : 'Nationwide Pakistan Delivery'}
          </h2>
          <p className="text-sm text-[#18351E]/80 leading-[2.1] overflow-visible">
            {lang === 'ur'
              ? 'لاہور، کراچی، اسلام آباد، راولپنڈی، پشاور، کوئٹہ سمیت ملک بھر میں پارسل کی سہولت دستیاب ہے۔'
              : 'Reliable parcel dispatch to major cities and towns across all provinces of Pakistan.'}
          </p>
        </div>
      </div>
    </section>
  );
}

export function ContactView({
  lang,
  settings,
}: {
  lang: Language;
  settings: PublicStoreSettings;
}) {
  const t = getText(lang);
  const whatsappClean = settings.whatsapp.replace(/[^0-9]/g, '');
  const locationLabel =
    lang === 'ur' ? OFFICIAL_CONTACT_EXTRAS.locationUr : OFFICIAL_CONTACT_EXTRAS.locationEn;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [channelPreference, setChannelPreference] = useState<ContactChannelPreference>('both');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<{
    messageId: string;
    name: string;
    phone: string;
    email: string;
    message: string;
    channelPreference: ContactChannelPreference;
    emailSent: boolean;
  } | null>(null);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const cleanEmail = email.trim();
    const cleanMessage = message.trim();

    if (cleanName.length < 2) {
      setFormError(lang === 'ur' ? 'براہِ کرم اپنا نام درج کریں۔' : 'Please enter your name.');
      return;
    }
    if (cleanPhone.replace(/[^0-9]/g, '').length < 7) {
      setFormError(
        lang === 'ur'
          ? 'براہِ کرم درست رابطہ نمبر درج کریں۔'
          : 'Please enter a valid contact phone number.'
      );
      return;
    }
    if (cleanMessage.length < 3) {
      setFormError(
        lang === 'ur' ? 'براہِ کرم اپنا پیغام یا تفصیل لکھیں۔' : 'Please write your inquiry message.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const messageId = await submitContactMessage({
        name: cleanName,
        phone: cleanPhone,
        email: cleanEmail,
        message: cleanMessage,
        channelPreference,
      });

      let emailSent = false;
      if (channelPreference === 'both' || channelPreference === 'email') {
        const res = await sendContactEmailNotification({
          messageId,
          name: cleanName,
          phone: cleanPhone,
          email: cleanEmail,
          message: cleanMessage,
          channelPreference,
        });
        emailSent = res.emailSent;
      }

      setSubmittedRecord({
        messageId,
        name: cleanName,
        phone: cleanPhone,
        email: cleanEmail,
        message: cleanMessage,
        channelPreference,
        emailSent,
      });
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : lang === 'ur'
          ? 'پیغام محفوظ کرنے میں دشواری آئی، براہِ کرم دوبارہ کوشش کریں۔'
          : 'Unable to submit message. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const buildSubmittedWhatsAppUrl = (rec: NonNullable<typeof submittedRecord>) => {
    const text =
      lang === 'ur'
        ? `السلام علیکم محمد ایگری بزنس!\n\n` +
          `• نام: ${rec.name}\n` +
          `• رابطہ نمبر: ${rec.phone}\n` +
          (rec.email ? `• ای میل: ${rec.email}\n` : '') +
          `• پیغام / تفصیل:\n${rec.message}`
        : `Assalam-o-Alaikum Muhammad Agri Business!\n\n` +
          `• Name: ${rec.name}\n` +
          `• Contact Phone: ${rec.phone}\n` +
          (rec.email ? `• Email: ${rec.email}\n` : '') +
          `• Message:\n${rec.message}`;
    return getWhatsAppDirectUrl(text, settings.whatsapp);
  };

  const buildSubmittedMailtoUrl = (rec: NonNullable<typeof submittedRecord>) => {
    const subject = encodeURIComponent(
      `Muhammad Agri Business Inquiry - ${rec.name} (${rec.phone})`
    );
    const body = encodeURIComponent(
      `Name: ${rec.name}\nPhone: ${rec.phone}\n${
        rec.email ? `Email: ${rec.email}\n` : ''
      }Ref: ${rec.messageId}\n\nMessage:\n${rec.message}`
    );
    return `mailto:${settings.email}?subject=${subject}&body=${body}`;
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div className="space-y-2 overflow-visible">
        <h1
          className={`text-2xl sm:text-3xl font-bold text-[#18351E] overflow-visible ${
            lang === 'ur' ? 'font-urdu-display leading-[2.3]' : 'font-en-display'
          }`}
        >
          {t.sections.contactTitle}
        </h1>
        <p className="text-sm sm:text-base text-[#18351E]/80 leading-[2.1] overflow-visible">
          {lang === 'ur'
            ? 'آرڈر، تھوک خریداری یا ادائیگی کی تصدیق کے لیے نیچے دیے گئے فارم یا نمبرز کے ذریعے ہم سے براہِ راست رابطہ کریں۔'
            : 'Reach out directly via our quick inquiry form, phone numbers, email, or WhatsApp.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-[#18351E]/10 rounded-2xl p-6 space-y-2.5 overflow-visible">
          <Phone className="w-6 h-6 text-[#075B20]" />
          <h2 className="text-sm font-bold text-[#18351E] leading-[2.0] overflow-visible">
            {t.sections.phoneSupport}
          </h2>
          <div className="flex flex-col gap-1.5 items-start">
            <a
              href={`tel:${settings.phone.replace(/\s+/g, '')}`}
              className="inline-block text-sm font-semibold tabular-nums text-[#075B20] hover:underline"
              dir="ltr"
            >
              {settings.phone}
            </a>
            <a
              href={`tel:${OFFICIAL_CONTACT_EXTRAS.secondaryPhone.replace(/\s+/g, '')}`}
              className="inline-block text-sm font-semibold tabular-nums text-[#075B20] hover:underline"
              dir="ltr"
            >
              {OFFICIAL_CONTACT_EXTRAS.secondaryPhone}
            </a>
          </div>
        </div>

        <div className="bg-white border border-[#18351E]/10 rounded-2xl p-6 space-y-2.5 overflow-visible">
          <Mail className="w-6 h-6 text-[#075B20]" />
          <h2 className="text-sm font-bold text-[#18351E] leading-[2.0] overflow-visible">
            {t.sections.emailSupport}
          </h2>
          <a
            href={`mailto:${settings.email}`}
            className="inline-block text-sm font-semibold text-[#075B20] hover:underline break-all"
            dir="ltr"
          >
            {settings.email}
          </a>
        </div>

        <div className="bg-white border border-[#18351E]/10 rounded-2xl p-6 space-y-3 overflow-visible">
          <MessageCircle className="w-6 h-6 text-[#38A923]" />
          <h2 className="text-sm font-bold text-[#18351E]">WhatsApp</h2>
          {whatsappClean ? (
            <a
              href={`https://wa.me/${whatsappClean}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-wrap items-center gap-2 min-h-10 py-2 px-4 rounded-xl bg-[#38A923] hover:bg-[#2f921d] text-white text-xs font-bold leading-[1.9] overflow-visible"
            >
              {t.sections.whatsappSupport}
            </a>
          ) : (
            <p className="text-xs text-[#18351E]/60">Configure in Admin Panel</p>
          )}
        </div>
      </div>

      {/* Quick Shortcut Contact Form with Dual Delivery (WhatsApp + Email) */}
      <div className="bg-white border border-[#18351E]/12 rounded-2xl p-6 sm:p-8 shadow-xs space-y-5 overflow-visible">
        <div className="space-y-1">
          <h2
            className={`text-xl sm:text-2xl font-bold text-[#18351E] overflow-visible ${
              lang === 'ur' ? 'font-urdu-display leading-[2.2]' : 'font-en-display'
            }`}
          >
            {lang === 'ur' ? 'فوری رابطہ فارم (پیغام بھیجیں)' : 'Quick Contact Form'}
          </h2>
          <p className="text-xs sm:text-sm text-[#18351E]/75 leading-[2.0] overflow-visible">
            {lang === 'ur'
              ? 'اپنا نام، رابطہ نمبر اور مختصر تفصیل درج کریں۔ آپ اپنا پیغام ای میل، واٹس ایپ یا دونوں پر بیک وقت بھیج سکتے ہیں۔'
              : 'Leave your name, contact number, and message. Choose Email, WhatsApp, or Both.'}
          </p>
        </div>

        {submittedRecord ? (
          <div className="p-5 sm:p-6 rounded-2xl bg-[#EAF5E5]/65 border border-[#075B20]/20 space-y-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-[#075B20] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="text-base font-bold text-[#18351E] leading-[2.0] overflow-visible">
                  {lang === 'ur'
                    ? 'آپ کا پیغام کامیابی سے موصول ہو گیا ہے!'
                    : 'Your inquiry has been received!'}
                </h3>
                <p className="text-xs sm:text-sm text-[#18351E]/80 leading-[2.0] overflow-visible">
                  {submittedRecord.emailSent
                    ? lang === 'ur'
                      ? 'آپ کا پیغام ہمارے ایڈمن ڈیش بورڈ اور آفیشل ای میل پر خودکار طریقے سے بھیج دیا گیا ہے۔'
                      : 'Your message was delivered to our Admin Dashboard and official email automatically.'
                    : lang === 'ur'
                    ? 'آپ کا پیغام فوری طور پر ہمارے ایڈمن ڈیش بورڈ میں درج کر دیا گیا ہے۔ مزید براہِ راست بھیجنے کے لیے نیچے دیے گئے بٹن استعمال کریں:'
                    : 'Your message has been logged in real time for our team. Use the quick action below to also send via WhatsApp or Email:'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {(submittedRecord.channelPreference === 'both' ||
                submittedRecord.channelPreference === 'whatsapp') && (
                <a
                  href={buildSubmittedWhatsAppUrl(submittedRecord)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-11 py-2.5 px-5 rounded-xl bg-[#25D366] hover:bg-[#1fba58] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-xs transition-colors"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>
                    {lang === 'ur' ? 'واٹس ایپ پر بھی بھیجیں' : 'Send on WhatsApp Now'}
                  </span>
                </a>
              )}

              {(submittedRecord.channelPreference === 'both' ||
                submittedRecord.channelPreference === 'email') &&
                !submittedRecord.emailSent && (
                  <a
                    href={buildSubmittedMailtoUrl(submittedRecord)}
                    className="min-h-11 py-2.5 px-5 rounded-xl bg-[#075B20] hover:bg-[#054418] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-xs transition-colors"
                  >
                    <Mail className="w-4 h-4 shrink-0" />
                    <span>
                      {lang === 'ur' ? 'ای میل ایپ سے بھیجیں' : 'Open in Email App'}
                    </span>
                  </a>
                )}

              <button
                type="button"
                onClick={() => setSubmittedRecord(null)}
                className="min-h-11 py-2.5 px-4 rounded-xl border border-[#18351E]/20 bg-white hover:bg-[#FAFBF8] text-xs sm:text-sm font-semibold text-[#18351E] cursor-pointer"
              >
                {lang === 'ur' ? 'نیا پیغام لکھیں' : 'Send Another Message'}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleContactSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-[#18351E] mb-1.5">
                  {lang === 'ur' ? 'آپ کا نام *' : 'Your Name *'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={lang === 'ur' ? 'مثلاً: محمد علی' : 'e.g. Muhammad Ali'}
                  className="w-full min-h-11 py-2 px-3.5 rounded-xl border border-[#18351E]/15 bg-[#FAFBF8] text-sm focus:outline-none focus:border-[#075B20] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-semibold text-[#18351E] mb-1.5">
                  {lang === 'ur' ? 'فون / واٹس ایپ نمبر *' : 'Phone / WhatsApp Number *'}
                </label>
                <input
                  type="tel"
                  required
                  dir="ltr"
                  maxLength={24}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="03XX-XXXXXXX"
                  className="w-full min-h-11 py-2 px-3.5 rounded-xl border border-[#18351E]/15 bg-[#FAFBF8] text-sm focus:outline-none focus:border-[#075B20] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-semibold text-[#18351E] mb-1.5">
                  {lang === 'ur' ? 'ای میل (اختیاری)' : 'Email (Optional)'}
                </label>
                <input
                  type="email"
                  dir="ltr"
                  maxLength={120}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full min-h-11 py-2 px-3.5 rounded-xl border border-[#18351E]/15 bg-[#FAFBF8] text-sm focus:outline-none focus:border-[#075B20] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-semibold text-[#18351E] mb-1.5">
                {lang === 'ur' ? 'پیغام / تفصیل *' : 'Message / Description *'}
              </label>
              <textarea
                required
                rows={3}
                maxLength={1200}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  lang === 'ur'
                    ? 'آپ کس پروڈکٹ یا مقدار کے بارے میں پوچھنا چاہتے ہیں؟ مختصر تفصیل لکھیں...'
                    : 'Tell us which products, quantity, or question you would like help with...'
                }
                className="w-full p-3.5 rounded-xl border border-[#18351E]/15 bg-[#FAFBF8] text-sm focus:outline-none focus:border-[#075B20] focus:bg-white"
              />
            </div>

            {/* Delivery Platform Choice */}
            <div className="space-y-2">
              <p className="text-xs sm:text-sm font-semibold text-[#18351E]">
                {lang === 'ur'
                  ? 'آپ پیغام کہاں بھیجنا چاہتے ہیں؟'
                  : 'Preferred Delivery Platform:'}
              </p>
              <div className="flex flex-wrap gap-2.5">
                {(
                  [
                    {
                      id: 'both',
                      ur: 'دونوں پر (واٹس ایپ اور ای میل)',
                      en: 'Both (WhatsApp & Email)',
                    },
                    { id: 'whatsapp', ur: 'واٹس ایپ پر', en: 'WhatsApp Only' },
                    { id: 'email', ur: 'ای میل پر', en: 'Email Only' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setChannelPreference(opt.id)}
                    className={`min-h-10 py-2 px-4 rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer leading-[1.8] ${
                      channelPreference === opt.id
                        ? 'border-[#075B20] bg-[#EAF5E5] text-[#075B20]'
                        : 'border-[#18351E]/15 bg-[#FAFBF8] text-[#18351E]/80 hover:bg-white'
                    }`}
                  >
                    {lang === 'ur' ? opt.ur : opt.en}
                  </button>
                ))}
              </div>
            </div>

            {formError && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm"
              >
                {formError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="min-h-12 py-3 px-7 rounded-xl bg-[#075B20] hover:bg-[#054418] disabled:opacity-50 text-white text-sm sm:text-base font-bold inline-flex items-center gap-2 shadow-sm transition-colors cursor-pointer leading-[1.85]"
            >
              <Send className="w-4 h-4 shrink-0" />
              <span>
                {submitting
                  ? lang === 'ur'
                    ? 'بھیجا جا رہا ہے...'
                    : 'Sending...'
                  : lang === 'ur'
                  ? 'پیغام بھیجیں'
                  : 'Send Inquiry'}
              </span>
            </button>
          </form>
        )}
      </div>

      {/* Social Media Channels */}
      <div className="bg-white border border-[#18351E]/10 rounded-2xl p-6 space-y-3.5 overflow-visible">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-[#18351E] leading-[2.0] overflow-visible">
            {lang === 'ur' ? 'سوشل میڈیا چینلز' : 'Official Social Media Channels'}
          </h2>
          <p className="text-xs sm:text-sm text-[#18351E]/75 leading-[2.0] overflow-visible">
            {lang === 'ur'
              ? 'تازہ ترین فصلوں، ریٹس اور ویڈیوز کے لیے ہمارے سوشل میڈیا صفحات وزٹ کریں۔'
              : 'Follow Muhammad Agri Business on social platforms for fresh harvest updates and rates.'}
          </p>
        </div>
        <SocialLinksRow settings={settings} lang={lang} variant="card" />
      </div>

      {/* Kohat Zone Location & Embedded Map */}
      <div className="bg-white border border-[#18351E]/10 rounded-2xl p-6 space-y-4 overflow-visible">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-[#075B20] font-bold text-base leading-[2.0] overflow-visible">
              <MapPin className="w-5 h-5 shrink-0" />
              <span>{lang === 'ur' ? 'ہمارا مرکزی مقام (کوہاٹ زون)' : 'Our Location (Kohat Zone)'}</span>
            </div>
            <p className="text-sm font-medium text-[#18351E]/85 leading-[2.0] overflow-visible">
              {locationLabel}
            </p>
          </div>

          <a
            href={OFFICIAL_CONTACT_EXTRAS.mapDirectUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-10 py-2 px-4 rounded-xl bg-[#EAF5E5] hover:bg-[#d8edd1] border border-[#075B20]/20 text-[#075B20] text-xs font-bold inline-flex items-center gap-2 transition-colors leading-[1.9] overflow-visible"
          >
            <span>{lang === 'ur' ? 'Google Maps میں کھولیں' : 'Open in Google Maps'}</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          </a>
        </div>

        <div className="w-full h-64 sm:h-80 rounded-xl overflow-hidden border border-[#18351E]/10 bg-[#FAFBF8]">
          <iframe
            title={locationLabel}
            src={OFFICIAL_CONTACT_EXTRAS.mapEmbedUrl}
            className="w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>

      <div className="bg-white border border-[#18351E]/10 rounded-2xl p-6 space-y-3 overflow-visible">
        <div className="flex flex-wrap items-center gap-2 text-[#075B20] font-bold text-base leading-[2.0] overflow-visible">
          <MapPin className="w-5 h-5 shrink-0" />
          <span>{lang === 'ur' ? 'فعال ڈیلیوری علاقے' : 'Active Delivery Coverage'}</span>
        </div>
        <div className="flex flex-wrap gap-2 text-xs sm:text-sm text-[#18351E]/85">
          {PAKISTAN_PROVINCES.filter((p) => settings.activeProvinces.includes(p.id)).map((p) => (
            <span
              key={p.id}
              className="px-3.5 py-2 rounded-xl bg-[#EAF5E5]/70 border border-[#075B20]/15 font-medium leading-[1.9] overflow-visible"
            >
              {lang === 'ur' ? p.nameUr : p.nameEn}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
