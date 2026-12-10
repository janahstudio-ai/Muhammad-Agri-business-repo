import type {
  Category,
  OfferItem,
  PaymentAccountsSettings,
  Product,
  PublicStoreSettings,
} from '../types';

export const PRODUCT_IMAGE_STANDARD = {
  width: 1536,
  height: 1152,
  aspectRatio: '4:3',
} as const;

export const BUILTIN_IMAGES = {
  hero: '/assets/hero/hero-walnut-orchard.webp',
  heroFarmerSowing: '/assets/hero/hero-farmer-sowing.webp',
  heroMaizeMillet: '/assets/hero/hero-maize-millet.webp',
  heroPulsesHarvest: '/assets/hero/hero-pulses-harvest.webp',
  heroKurramRice: '/assets/hero/hero-kurram-rice.webp',
  walnuts: '/assets/products/walnuts.webp',
  kurramRice: '/assets/products/kurram-rice.webp',
  redLobia: '/assets/products/red-lobia.webp',
  tirowalLobia: '/assets/products/tirowal-lobia.webp',
  maizeSeeds: '/assets/products/maize-seeds.webp',
  pearlMillet: '/assets/products/pearl-millet.webp',
  chakor: '/assets/products/chakor.webp',
  blackMash: '/assets/products/black-mash.webp',
  logo: '/assets/muhammad-agri-logo.webp',
} as const;

export const HERO_SLIDESHOW_IMAGES = [
  {
    src: BUILTIN_IMAGES.heroFarmerSowing,
    captionUr: 'کسانوں کے ہاتھوں خالص بیجوں کی بوائی',
    captionEn: 'Farmers Sowing Pure Agricultural Seeds',
  },
  {
    src: BUILTIN_IMAGES.hero,
    captionUr: 'شمالی پہاڑوں کے خالص کاغذی اخروٹ کے باغات',
    captionEn: 'Northern Mountain Walnut Orchards',
  },
  {
    src: BUILTIN_IMAGES.heroMaizeMillet,
    captionUr: 'مکئی اور باجرے کی سرسبز لہلہاتی فصلیں',
    captionEn: 'Lush Maize & Pearl Millet Harvest Fields',
  },
  {
    src: BUILTIN_IMAGES.heroPulsesHarvest,
    captionUr: 'تازہ سرخ لوبیا، کالی ماش اور پہاڑی اناج',
    captionEn: 'Fresh Red Lobia, Black Mash & Mountain Grains',
  },
  {
    src: BUILTIN_IMAGES.heroKurramRice,
    captionUr: 'وادی کرم کے قدرتی چاول کے سرسبز کھیت',
    captionEn: 'Terraced Kurram Valley Rice Paddies',
  },
] as const;

export const LEGACY_DEMO_PRODUCT_IDS = new Set<string>([
  'prod-walnut-kernels',
  'prod-small-white-lobia',
  'prod-dark-brown-lobia',
  'prod-local-long-rice',
  'prod-dry-fruit-mix',
  'prod-mountain-honey',
]);

export const OFFICIAL_CONTACT_EXTRAS = {
  secondaryPhone: '+92 305 9615647',
  tiktokUrl: 'https://vm.tiktok.com/ZS95sG9Hy6rMQ-k1Tjk/',
  youtubeUrl: 'https://youtube.com/@mabmab-u5c?si=2pKZVSkip6TCNOih',
  locationUr: 'کچا پکا، کوہاٹ، خیبر پختونخوا، پاکستان',
  locationEn: 'Kacha Paka, Kohat, Khyber Pakhtunkhwa, Pakistan',
  mapDirectUrl:
    'https://www.google.com/maps/search/?api=1&query=Kacha+Paka+Kohat+Khyber+Pakhtunkhwa+Pakistan',
  mapEmbedUrl:
    'https://maps.google.com/maps?q=Kacha%20Paka%2C%20Kohat%2C%20Khyber%20Pakhtunkhwa%2C%20Pakistan&t=&z=13&ie=UTF8&iwloc=&output=embed',
} as const;

export const DEFAULT_PUBLIC_SETTINGS: PublicStoreSettings = {
  brandNameUr: 'محمد ایگری بزنس',
  brandNameEn: 'Muhammad Agri Business',
  logoUrl: BUILTIN_IMAGES.logo,
  phone: '+92 333 9661512',
  whatsapp: '923339661512',
  email: 'Rokanali939@gmail.com',
  facebookUrl: 'https://www.facebook.com/share/1LxFH9WurT/',
  instagramUrl: 'https://www.instagram.com/muhammd_agri_business?dmpr=MTV3cWNyMnRvc3l3ZA==',
  deliveryChargesPkr: 250,
  freeDeliveryThresholdPkr: 5000,
  estimatedDeliveryNoteUr: 'عام طور پر پورے پاکستان میں 2 تا 4 کاروباری دنوں میں ڈیلیوری کی جاتی ہے',
  estimatedDeliveryNoteEn: 'Nationwide delivery across Pakistan typically within 2 to 4 business days.',
  activeProvinces: [
    'Punjab',
    'Sindh',
    'Khyber Pakhtunkhwa',
    'Islamabad Capital Territory',
    'Balochistan',
    'Azad Jammu & Kashmir',
    'Gilgit-Baltistan',
  ],
  heroHeadlineUr: 'قدرتی اخروٹ، بیج، دالیں اور خالص زرعی پیداوار',
  heroHeadlineEn: 'Pure Walnuts, Seeds, Pulses & Authentic Farm Harvests',
  heroSubtitleUr:
    'شمالی باغات اور زرخیز پاکستانی کھیتوں سے کاغذی اخروٹ، مکئی کے بیج، لوبیا، دالیں اور خالص کرم چاول، براہِ راست آپ کے گھر تک۔',
  heroSubtitleEn:
    'Sourced directly from northern orchards and fertile Pakistani farmlands: premium Kaghzi walnuts, maize seeds, highland pulses, and authentic Kurram rice.',
  heroImageUrl: BUILTIN_IMAGES.hero,
  topBarNoticeUr: 'پورے پاکستان میں تیز رفتار ڈیلیوری · واٹس ایپ اور کیش آن ڈیلیوری دستیاب ہے · معیار کی مکمل ضمانت',
  topBarNoticeEn: 'Nationwide Delivery · WhatsApp & Cash on Delivery Available · Guaranteed Natural Quality',
  aboutStoryUr:
    'محمد ایگری بزنس پاکستان بھر کے کسانوں، کاشتکاروں اور معزز صارفین کے لیے خالص اور معیاری زرعی پیداوار کی فراہمی کا معتبر پلیٹ فارم ہے۔ ہم سوات، کشمیر اور چترال کے اعلیٰ کاغذی اخروٹ، فصلوں کے جاندار بیج، قبائلی علاقوں کا خاص کرم چاول اور منتخب دالیں براہِ راست کسانوں سے حاصل کر کے صفائی اور بہترین پیکنگ کے ساتھ آپ تک پہنچاتے ہیں۔',
  aboutStoryEn:
    'Muhammad Agri Business is a trusted agricultural enterprise bridging fertile local farms, northern orchards, and households across Pakistan. We deliver carefully graded Kaghzi walnuts, crop seeds, indigenous Kurram rice, and farm-fresh pulses with integrity.',
  defaultLanguage: 'ur',
  isDemoNoticeActive: false,
};

export const DEFAULT_PAYMENT_ACCOUNTS: PaymentAccountsSettings = {
  codEnabled: true,
  bankEnabled: true,
  bankName: 'حبیب بینک لمیٹڈ (HBL) / میزان بینک',
  bankAccountTitle: 'Muhammad Agri Business',
  bankAccountNumber: '03339661512',
  bankIban: 'PK00MEZN00000003339661512',
  easypaisaEnabled: true,
  easypaisaTitle: 'Muhammad Agri Business',
  easypaisaNumber: '0333-9661512',
  jazzcashEnabled: true,
  jazzcashTitle: 'Muhammad Agri Business',
  jazzcashNumber: '0333-9661512',
};

// All existing product categories are preserved (including empty categories for future expansion).
export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'cat-walnuts',
    slug: 'walnuts',
    nameUr: 'اخروٹ و خشک میوہ جات',
    nameEn: 'Walnuts & Dry Fruits',
    descriptionUr: 'سوات و شمالی علاقہ جات کے خالص کاغذی اخروٹ اور قدرتی میوہ جات',
    descriptionEn: 'Thin-shell Kaghzi walnuts and natural orchard dry fruits',
    sortOrder: 1,
    isActive: true,
  },
  {
    id: 'cat-seeds-grains',
    slug: 'seeds-grains',
    nameUr: 'زرعی بیج اور اناج',
    nameEn: 'Seeds & Grains',
    descriptionUr: 'مکئی کے بیج، باجرہ، چکور اور اعلیٰ شرح اگاؤ کے زرعی بیج',
    descriptionEn: 'Maize seeds, pearl millet (bajra), chakor, and indigenous farm grains',
    sortOrder: 2,
    isActive: true,
  },
  {
    id: 'cat-pulses-beans',
    slug: 'pulses-beans',
    nameUr: 'دالیں اور لوبیا',
    nameEn: 'Pulses & Lobia',
    descriptionUr: 'سرخ لوبیا، تروال لوبیا اور ثابت دیسی کالی ماش',
    descriptionEn: 'Red lobia, Tirowal lobia, and whole desi black mash',
    sortOrder: 3,
    isActive: true,
  },
  {
    id: 'cat-rice',
    slug: 'rice',
    nameUr: 'کرم اور مقامی چاول',
    nameEn: 'Kurram & Local Farm Rice',
    descriptionUr: 'وادی کرم کے روایتی قدرتی چاول',
    descriptionEn: 'Authentic traditional Kurram valley rice',
    sortOrder: 4,
    isActive: true,
  },
  {
    id: 'cat-natural-produce',
    slug: 'natural-produce',
    nameUr: 'شہد اور قدرتی زرعی مصنوعات',
    nameEn: 'Honey & Farm Produce',
    descriptionUr: 'فارم کی خالص قدرتی زرعی پیداوار اور خصوصی مصنوعات',
    descriptionEn: 'Farm-fresh natural agricultural products and specialty harvests',
    sortOrder: 5,
    isActive: true,
  },
];

// Confirmed 8 Live Launch Products with exact confirmed PKR/kg rates & uniform 4:3 optimized imagery.
export const LIVE_PRODUCTS: Product[] = [
  {
    id: 'prod-kaghzi-walnuts',
    categoryId: 'cat-walnuts',
    categorySlug: 'walnuts',
    nameUr: 'اخروٹ (کاغذی ثابت اخروٹ)',
    nameEn: 'Walnuts',
    descriptionUr:
      'نرم اور باریک چھلکے والے منتخب کاغذی اخروٹ جو آسانی سے ٹوٹ جاتے ہیں۔ اندر سے بھرپور لذیذ گری برآمد ہوتی ہے، بغیر کسی کیمیکل یا پالش کے مکمل قدرتی حالت میں دستیاب۔',
    descriptionEn:
      'Selected thin-shell whole Kaghzi walnuts packed with rich, natural kernels. 100% pure, unpolished orchard produce.',
    originUr: 'سوات و شمالی علاقہ جات',
    originEn: 'Swat & Northern Valleys',
    images: [BUILTIN_IMAGES.walnuts],
    variants: [
      { labelUr: '1 کلوگرام', labelEn: '1kg', weightGrams: 1000, pricePkr: 700, stock: 60 },
    ],
    basePricePkr: 700,
    totalStock: 60,
    isFeatured: true,
    isDemo: false,
    isActive: true,
  },
  {
    id: 'prod-kurram-rice',
    categoryId: 'cat-rice',
    categorySlug: 'rice',
    nameUr: 'کرم والے چاول',
    nameEn: 'Kurram Rice',
    descriptionUr:
      'وادی کرم کی مشہور روایتی زرعی فصل۔ اس کے چھوٹے اور موٹے کریمی دانے قدرتی خوشبو اور منفرد ذائقے کے لیے معروف ہیں، روایتی پکوان اور دیسی لوبیا کے ساتھ بہترین ذائقہ دیتے ہیں۔',
    descriptionEn:
      'Authentic traditional rice from Kurram Valley featuring plump cream-colored grains with natural aroma and genuine local flavor.',
    originUr: 'ضلع کرم (خیبر پختونخوا)',
    originEn: 'Kurram District (KPK)',
    images: [BUILTIN_IMAGES.kurramRice],
    variants: [
      { labelUr: '1 کلوگرام', labelEn: '1kg', weightGrams: 1000, pricePkr: 350, stock: 60 },
    ],
    basePricePkr: 350,
    totalStock: 60,
    isFeatured: true,
    isDemo: false,
    isActive: true,
  },
  {
    id: 'prod-red-lobia',
    categoryId: 'cat-pulses-beans',
    categorySlug: 'pulses-beans',
    nameUr: 'سرخ لوبیا',
    nameEn: 'Red Lobia',
    descriptionUr:
      'شمالی پہاڑی علاقوں کی خالص فصل، قدرتی سرخ لوبیا جو پکنے میں نرم، گاڑھا اور لذیذ رہتا ہے۔ پروٹین اور فائبر کا بہترین ذریعہ، صاف ستھرا اور ملاوٹ سے پاک۔',
    descriptionEn:
      'Pure mountain-grown red lobia beans that cook tender and rich. Cleanly sorted, nutritious, and completely unpolished.',
    originUr: 'کشمیر و شمالی علاقہ جات',
    originEn: 'Kashmir & Northern Foothills',
    images: [BUILTIN_IMAGES.redLobia],
    variants: [
      { labelUr: '1 کلوگرام', labelEn: '1kg', weightGrams: 1000, pricePkr: 350, stock: 75 },
    ],
    basePricePkr: 350,
    totalStock: 75,
    isFeatured: true,
    isDemo: false,
    isActive: true,
  },
  {
    id: 'prod-tirowal-lobia',
    categoryId: 'cat-pulses-beans',
    categorySlug: 'pulses-beans',
    nameUr: 'تروال لوبیا',
    nameEn: 'Tirowal Lobia',
    descriptionUr:
      'مقامی روایتی تروال لوبیا جو اپنے منفرد دیسی ذائقے، بھرپور خوشبو اور کم وقت میں گلنے کی خوبی کی وجہ سے گھریلو صارفین میں بے حد مقبول ہے۔',
    descriptionEn:
      'Authentic indigenous Tirowal Lobia treasured for its rich earthy flavor, quick cooking quality, and wholesome nutrition.',
    originUr: 'وادی کرم و تروال',
    originEn: 'Kurram & Tirowal Valleys',
    images: [BUILTIN_IMAGES.tirowalLobia],
    variants: [
      { labelUr: '1 کلوگرام', labelEn: '1kg', weightGrams: 1000, pricePkr: 330, stock: 60 },
    ],
    basePricePkr: 330,
    totalStock: 60,
    isFeatured: true,
    isDemo: false,
    isActive: true,
  },
  {
    id: 'prod-maize-seeds',
    categoryId: 'cat-seeds-grains',
    categorySlug: 'seeds-grains',
    nameUr: 'مکئی کے بیج',
    nameEn: 'Maize Seeds',
    descriptionUr:
      'اعلیٰ ترین شرح اگاؤ کے حامل سنہری مکئی کے بیج۔ دانہ یکساں، موٹا، صاف ستھرا اور کاشتکاروں کی بہترین فصل کے لیے ایک قابلِ اعتماد زرعی انتخاب۔',
    descriptionEn:
      'High-germination golden yellow maize seeds selected for strong crop vitality and dependable yield.',
    originUr: 'پنجاب و خیبر پختونخوا کے زرعی فارم',
    originEn: 'Punjab & KP Farms',
    images: [BUILTIN_IMAGES.maizeSeeds],
    variants: [
      { labelUr: '1 کلوگرام', labelEn: '1kg', weightGrams: 1000, pricePkr: 350, stock: 60 },
    ],
    basePricePkr: 350,
    totalStock: 60,
    isFeatured: true,
    isDemo: false,
    isActive: true,
  },
  {
    id: 'prod-pearl-millet-bajra',
    categoryId: 'cat-seeds-grains',
    categorySlug: 'seeds-grains',
    nameUr: 'باجرہ',
    nameEn: 'Pearl Millet',
    descriptionUr:
      'غذائیت سے بھرپور خالص دیسی باجرہ۔ موسم سرما کی روایتی روٹی، کھچڑی اور بیج کی بوائی کے لیے صاف ستھرا اور قدرتی حالت میں دستیاب۔',
    descriptionEn:
      'Pure nutrient-dense natural pearl millet (bajra) suitable for wholesome flatbreads, traditional dishes, and farm sowing.',
    originUr: 'پاکستانی دیسی زرعی فارمز',
    originEn: 'Pakistani Indigenous Farms',
    images: [BUILTIN_IMAGES.pearlMillet],
    variants: [
      { labelUr: '1 کلوگرام', labelEn: '1kg', weightGrams: 1000, pricePkr: 110, stock: 60 },
    ],
    basePricePkr: 110,
    totalStock: 60,
    isFeatured: true,
    isDemo: false,
    isActive: true,
  },
  {
    id: 'prod-chakor-seeds',
    categoryId: 'cat-seeds-grains',
    categorySlug: 'seeds-grains',
    nameUr: 'چکور',
    nameEn: 'Chakor',
    descriptionUr:
      'مقامی طور پر معروف روایتی فصل "چکور" کا خالص اور صاف ستھرا اناج و بیج، براہِ راست مقامی کاشتکاروں سے حاصل شدہ۔',
    descriptionEn:
      'Traditional local agricultural crop retained under its authentic name "Chakor", sourced cleanly from native growers.',
    originUr: 'خیبر پختونخوا کے مقامی زرعی علاقے',
    originEn: 'KP Local Agricultural Valleys',
    images: [BUILTIN_IMAGES.chakor],
    variants: [
      { labelUr: '1 کلوگرام', labelEn: '1kg', weightGrams: 1000, pricePkr: 90, stock: 50 },
    ],
    basePricePkr: 90,
    totalStock: 50,
    isFeatured: true,
    isDemo: false,
    isActive: true,
  },
  {
    id: 'prod-mash-black-gram',
    categoryId: 'cat-pulses-beans',
    categorySlug: 'pulses-beans',
    nameUr: 'کالی ماش',
    nameEn: 'Black Mash',
    descriptionUr:
      'قدرتی سیاہ دانے والی خالص دیسی کالی ماش۔ پتھروں اور گرد سے مکمل صاف، روایتی دال ماش اور لذیذ گھریلو پکوان کے لیے کسانوں کی براہِ راست پیداوار۔',
    descriptionEn:
      'Unpolished whole desi black mash (urad gram), carefully cleaned and graded directly from farmers.',
    originUr: 'پوٹھوہار و خیبر پختونخوا',
    originEn: 'Pothohar & KP Farmlands',
    images: [BUILTIN_IMAGES.blackMash],
    variants: [
      { labelUr: '1 کلوگرام', labelEn: '1kg', weightGrams: 1000, pricePkr: 425, stock: 60 },
    ],
    basePricePkr: 425,
    totalStock: 60,
    isFeatured: true,
    isDemo: false,
    isActive: true,
  },
];

// Special offers cleared for live launch; structure kept intact for upcoming real offers.
export const INITIAL_OFFERS: OfferItem[] = [];

// Backwards-compatible aliases
export const DEMO_CATEGORIES = DEFAULT_CATEGORIES;
export const DEMO_PRODUCTS = LIVE_PRODUCTS;
