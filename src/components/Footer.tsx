import { Lock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { OFFICIAL_CONTACT_EXTRAS } from '../data/defaultData';
import { getText } from '../i18n/translations';
import type { AppView, Language, PublicStoreSettings } from '../types';
import { SafeImage } from './SafeImage';
import { SocialLinksRow } from './SocialLinksRow';

interface FooterProps {
  lang: Language;
  settings: PublicStoreSettings;
  onNavigate: (view: AppView, opts?: { categorySlug?: string }) => void;
}

export function Footer({ lang, settings, onNavigate }: FooterProps) {
  const t = getText(lang);
  const brandName = lang === 'ur' ? settings.brandNameUr : settings.brandNameEn;
  const aboutText = lang === 'ur' ? settings.aboutStoryUr : settings.aboutStoryEn;
  const whatsappClean = settings.whatsapp.replace(/[^0-9]/g, '');
  const locationText =
    lang === 'ur' ? OFFICIAL_CONTACT_EXTRAS.locationUr : OFFICIAL_CONTACT_EXTRAS.locationEn;

  return (
    <footer className="bg-[#18351E] text-white/90 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-8 grid grid-cols-1 md:grid-cols-12 gap-8 sm:gap-10">
        {/* Brand & About */}
        <div className="md:col-span-5 space-y-4">
          <div className="flex flex-wrap items-center gap-3.5">
            <div className="min-h-16 w-auto rounded-xl bg-white px-3 py-2 shrink-0 inline-flex items-center justify-center">
              <SafeImage
                src={settings.logoUrl}
                alt={brandName}
                className="h-14 w-auto object-contain"
              />
            </div>
            <div className="overflow-visible">
              <h2
                className={`text-lg font-bold text-white overflow-visible ${
                  lang === 'ur' ? 'font-urdu-display leading-[2.2]' : 'font-en-display'
                }`}
              >
                {brandName}
              </h2>
              <p className="text-xs text-[#EAF5E5]/80">
                {lang === 'ur' ? settings.brandNameEn : settings.brandNameUr}
              </p>
            </div>
          </div>
          <p className="text-sm text-white/80 leading-[2.1] max-w-md overflow-visible">
            {aboutText}
          </p>
        </div>

        {/* Quick Links */}
        <div className="md:col-span-3 space-y-3">
          <h3
            className={`text-sm font-bold text-white overflow-visible ${
              lang === 'ur' ? 'font-urdu-display leading-[2.2]' : ''
            }`}
          >
            {t.footer.quickLinks}
          </h3>
          <ul className="space-y-2 text-sm text-white/80">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="hover:text-white cursor-pointer py-0.5 leading-[2.0] overflow-visible"
              >
                {t.nav.home}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('catalog', { categorySlug: 'all' })}
                className="hover:text-white cursor-pointer py-0.5 leading-[2.0] overflow-visible"
              >
                {t.nav.allProducts}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('catalog', { categorySlug: 'walnuts' })}
                className="hover:text-white cursor-pointer py-0.5 leading-[2.0] overflow-visible"
              >
                {t.nav.walnuts}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('track')}
                className="hover:text-white cursor-pointer py-0.5 leading-[2.0] overflow-visible"
              >
                {t.nav.trackOrder}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="hover:text-white cursor-pointer py-0.5 leading-[2.0] overflow-visible"
              >
                {t.nav.about}
              </button>
            </li>
          </ul>
        </div>

        {/* Contact & WhatsApp */}
        <div className="md:col-span-4 space-y-3">
          <h3
            className={`text-sm font-bold text-white overflow-visible ${
              lang === 'ur' ? 'font-urdu-display leading-[2.2]' : ''
            }`}
          >
            {t.footer.supportTitle}
          </h3>
          <div className="space-y-2.5 text-sm text-white/85">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <a
                href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-2 hover:text-white"
              >
                <Phone className="w-4 h-4 text-[#38A923] shrink-0" />
                <span className="tabular-nums" dir="ltr">
                  {settings.phone}
                </span>
              </a>
              <span className="text-white/30" aria-hidden="true">
                |
              </span>
              <a
                href={`tel:${OFFICIAL_CONTACT_EXTRAS.secondaryPhone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 hover:text-white"
              >
                <span className="tabular-nums" dir="ltr">
                  {OFFICIAL_CONTACT_EXTRAS.secondaryPhone}
                </span>
              </a>
            </div>

            <a
              href={`mailto:${settings.email}`}
              className="flex flex-wrap items-center gap-2 hover:text-white"
            >
              <Mail className="w-4 h-4 text-[#38A923] shrink-0" />
              <span className="break-all" dir="ltr">
                {settings.email}
              </span>
            </a>

            <a
              href={OFFICIAL_CONTACT_EXTRAS.mapDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-2 hover:text-white leading-[1.9] overflow-visible"
            >
              <MapPin className="w-4 h-4 text-[#38A923] shrink-0 mt-1" />
              <span>{locationText}</span>
            </a>

            {whatsappClean && (
              <a
                href={`https://wa.me/${whatsappClean}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-wrap items-center gap-2 min-h-10 py-2 px-4 rounded-xl bg-[#38A923] hover:bg-[#2f921d] text-white text-xs font-bold transition-colors mt-1"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>{t.sections.whatsappSupport}</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Social Media Icons Strip directly above bottom copyright bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3.5">
            <span className="text-xs font-semibold text-white/80 leading-[1.9] overflow-visible">
              {lang === 'ur' ? 'سوشل میڈیا پر ہمیں فالو کریں:' : 'Find Us on Social Media:'}
            </span>
            <SocialLinksRow settings={settings} lang={lang} variant="footer" />
          </div>

          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="inline-flex items-center gap-1.5 text-xs text-white/75 hover:text-white cursor-pointer py-1.5 px-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
          >
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>{t.nav.admin}</span>
          </button>
        </div>
      </div>

      {/* Bottom Copyright & Subtle Developer Credit */}
      <div className="border-t border-white/10 bg-[#122917]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-white/65">
          <p className="leading-[2.0] overflow-visible">
            © {new Date().getFullYear()} {t.footer.rights}
          </p>

          <p className="leading-[2.0] overflow-visible">
            {lang === 'ur' ? 'ڈویلپ بائے ' : 'Developed by '}
            <a
              href="https://janahstudio.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/85 hover:text-white underline decoration-white/30 underline-offset-4 transition-colors"
            >
              {lang === 'ur' ? 'جناح اسٹوڈیو' : 'Janah Studio'}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
