export type Language = 'ur' | 'en';

export type PaymentMethod = 'cod' | 'bank_transfer' | 'easypaisa' | 'jazzcash';
export type PaymentStatus = 'unpaid' | 'awaiting_verification' | 'verified' | 'rejected';
export type OrderStatus = 'pending' | 'confirmed' | 'packing' | 'shipped' | 'delivered' | 'cancelled';

export interface Category {
  id: string;
  slug: string;
  nameUr: string;
  nameEn: string;
  descriptionUr: string;
  descriptionEn: string;
  sortOrder: number;
  isActive: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProductVariant {
  labelUr: string;
  labelEn: string;
  weightGrams: number;
  pricePkr: number;
  stock: number;
}

export interface Product {
  id: string;
  categoryId: string;
  categorySlug: string;
  nameUr: string;
  nameEn: string;
  descriptionUr: string;
  descriptionEn: string;
  originUr: string;
  originEn: string;
  images: string[];
  variants: ProductVariant[];
  basePricePkr: number;
  totalStock: number;
  isFeatured: boolean;
  isDemo: boolean;
  isActive: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PublicStoreSettings {
  brandNameUr: string;
  brandNameEn: string;
  logoUrl: string;
  phone: string;
  whatsapp: string;
  email: string;
  facebookUrl: string;
  instagramUrl: string;
  deliveryChargesPkr: number;
  freeDeliveryThresholdPkr: number;
  estimatedDeliveryNoteUr: string;
  estimatedDeliveryNoteEn: string;
  activeProvinces: string[];
  heroHeadlineUr: string;
  heroHeadlineEn: string;
  heroSubtitleUr: string;
  heroSubtitleEn: string;
  heroImageUrl: string;
  topBarNoticeUr: string;
  topBarNoticeEn: string;
  aboutStoryUr: string;
  aboutStoryEn: string;
  defaultLanguage: Language;
  isDemoNoticeActive: boolean;
  updatedAt?: unknown;
}

export interface PaymentAccountsSettings {
  codEnabled: boolean;
  bankEnabled: boolean;
  bankName: string;
  bankAccountTitle: string;
  bankAccountNumber: string;
  bankIban: string;
  easypaisaEnabled: boolean;
  easypaisaTitle: string;
  easypaisaNumber: string;
  jazzcashEnabled: boolean;
  jazzcashTitle: string;
  jazzcashNumber: string;
  updatedAt?: unknown;
}

export interface CartItem {
  productId: string;
  variantIndex: number;
  nameUr: string;
  nameEn: string;
  variantLabelUr: string;
  variantLabelEn: string;
  pricePkr: number;
  quantity: number;
  image: string;
  maxStock: number;
}

export interface OrderItem {
  productId: string;
  nameUr: string;
  nameEn: string;
  variantLabelUr: string;
  variantLabelEn: string;
  pricePkr: number;
  quantity: number;
  lineTotalPkr: number;
}

export interface Order {
  id: string;
  trackingCode: string;
  customerName: string;
  mobile: string;
  whatsapp: string;
  province: string;
  city: string;
  address: string;
  notes: string;
  paymentMethod: PaymentMethod;
  transactionRef: string;
  hasReceipt: boolean;
  items: OrderItem[];
  subtotalPkr: number;
  deliveryChargePkr: number;
  totalPkr: number;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  courierNoteUr: string;
  courierNoteEn: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderTracking {
  trackingCode: string;
  orderId: string;
  province: string;
  city: string;
  itemCount: number;
  totalPkr: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  courierNoteUr: string;
  courierNoteEn: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderReceipt {
  orderId: string;
  receiptDataUrl: string;
  fileName: string;
  createdAt?: unknown;
}

export interface OfferItem {
  id: string;
  productId: string;
  variantIndex: number;
  titleUr: string;
  titleEn: string;
  badgeUr: string;
  badgeEn: string;
  discountPercent?: number;
  isActive: boolean;
}

export type ContactChannelPreference = 'both' | 'whatsapp' | 'email';
export type ContactMessageStatus = 'new' | 'read' | 'replied';

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  channelPreference: ContactChannelPreference;
  status: ContactMessageStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type AppView =
  | 'home'
  | 'catalog'
  | 'product'
  | 'checkout'
  | 'order-confirmed'
  | 'track'
  | 'about'
  | 'contact'
  | 'admin';
