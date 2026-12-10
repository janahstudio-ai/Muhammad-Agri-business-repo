import { OFFICIAL_CONTACT_EXTRAS } from '../data/defaultData';
import type { Language, PublicStoreSettings } from '../types';
import { isSafeExternalLink } from '../utils/imageHelpers';

interface SocialLinksRowProps {
  settings: PublicStoreSettings;
  lang: Language;
  variant?: 'footer' | 'card';
}

interface SocialItem {
  id: 'facebook' | 'instagram' | 'tiktok' | 'youtube';
  labelEn: string;
  labelUr: string;
  url: string;
  hoverBg: string;
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
      <path d="M13.5 22v-8.8h2.95l.44-3.42H13.5V7.6c0-.99.28-1.67 1.7-1.67H17V2.87C16.68 2.83 15.6 2.74 14.37 2.74c-2.61 0-4.4 1.59-4.4 4.52v2.52H7v3.42h2.97V22h3.53z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-4 h-4 fill-none stroke-current"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.3a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.73a8.19 8.19 0 0 0 4.76 1.52V6.8a4.83 4.83 0 0 1-1-.11z" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
      <path d="M23.498 6.186a3.02 3.02 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.376.505A3.02 3.02 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.02 3.02 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.376-.505a3.02 3.02 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function renderIcon(id: SocialItem['id']) {
  switch (id) {
    case 'facebook':
      return <FacebookIcon />;
    case 'instagram':
      return <InstagramIcon />;
    case 'tiktok':
      return <TikTokIcon />;
    case 'youtube':
      return <YouTubeIcon />;
  }
}

export function SocialLinksRow({ settings, lang, variant = 'footer' }: SocialLinksRowProps) {
  const rawItems: SocialItem[] = [
    {
      id: 'facebook',
      labelEn: 'Facebook',
      labelUr: 'فیس بک',
      url: settings.facebookUrl || 'https://www.facebook.com/share/1LxFH9WurT/',
      hoverBg: 'hover:bg-[#1877F2] hover:border-[#1877F2] hover:text-white',
    },
    {
      id: 'instagram',
      labelEn: 'Instagram',
      labelUr: 'انسٹاگرام',
      url:
        settings.instagramUrl ||
        'https://www.instagram.com/muhammd_agri_business?dmpr=MTV3cWNyMnRvc3l3ZA==',
      hoverBg: 'hover:bg-[#E4405F] hover:border-[#E4405F] hover:text-white',
    },
    {
      id: 'tiktok',
      labelEn: 'TikTok',
      labelUr: 'ٹک ٹاک',
      url: OFFICIAL_CONTACT_EXTRAS.tiktokUrl,
      hoverBg: 'hover:bg-[#111111] hover:border-white/40 hover:text-white',
    },
    {
      id: 'youtube',
      labelEn: 'YouTube',
      labelUr: 'یوٹیوب',
      url: OFFICIAL_CONTACT_EXTRAS.youtubeUrl,
      hoverBg: 'hover:bg-[#FF0000] hover:border-[#FF0000] hover:text-white',
    },
  ];
  const items = rawItems.filter((item) => isSafeExternalLink(item.url));

  if (items.length === 0) return null;

  if (variant === 'card') {
    return (
      <div className="flex flex-wrap items-center gap-2.5">
        {items.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={lang === 'ur' ? item.labelUr : item.labelEn}
            title={lang === 'ur' ? item.labelUr : item.labelEn}
            className={`inline-flex items-center gap-2 min-h-10 px-3.5 py-2 rounded-xl bg-[#FAFBF8] border border-[#18351E]/15 text-[#18351E] text-xs font-bold transition-all duration-200 ${item.hoverBg}`}
          >
            {renderIcon(item.id)}
            <span>{lang === 'ur' ? item.labelUr : item.labelEn}</span>
          </a>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {items.map((item) => (
        <a
          key={item.id}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={lang === 'ur' ? item.labelUr : item.labelEn}
          title={lang === 'ur' ? item.labelUr : item.labelEn}
          className={`w-10 h-10 rounded-xl bg-white/10 border border-white/15 text-white flex items-center justify-center transition-all duration-200 shadow-xs hover:-translate-y-0.5 ${item.hoverBg}`}
        >
          {renderIcon(item.id)}
        </a>
      ))}
    </div>
  );
}
