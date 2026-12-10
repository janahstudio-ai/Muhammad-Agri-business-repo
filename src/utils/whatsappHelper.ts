import type { CartItem, PaymentMethod } from '../types';

export const BUSINESS_WHATSAPP_NUMBER = '923339661512';
export const BUSINESS_PHONE_DISPLAY = '+92 333 9661512';

interface GenerateOrderWhatsAppInput {
  orderId: string;
  trackingCode: string;
  customerName: string;
  mobile: string;
  whatsapp?: string;
  province: string;
  city: string;
  address: string;
  notes?: string;
  items: CartItem[];
  subtotalPkr: number;
  deliveryChargePkr: number;
  totalPkr: number;
  paymentMethod: PaymentMethod;
  transactionRef?: string;
}

export function formatOrderWhatsAppMessage(input: GenerateOrderWhatsAppInput): string {
  const methodUrdu: Record<PaymentMethod, string> = {
    cod: 'کیش آن ڈیلیوری (سامان ملنے پر نقد ادائیگی)',
    bank_transfer: 'بینک ٹرانسفر',
    easypaisa: 'ایزی پیسہ',
    jazzcash: 'جاز کیش',
  };

  const itemsList = input.items
    .map(
      (item, idx) =>
        `${idx + 1}. *${item.nameUr}* (${item.variantLabelUr})\n   تعداد: ${item.quantity} | رقم: ${(
          item.pricePkr * item.quantity
        ).toLocaleString()} روپے`
    )
    .join('\n');

  const deliveryText =
    input.deliveryChargePkr === 0 ? 'مفت (Free Delivery)' : `${input.deliveryChargePkr.toLocaleString()} روپے`;

  const dateStr = new Date().toLocaleDateString('ur-PK', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return `*السلام علیکم! محمد ایگری بزنس*
میں نے آپ کی ویب سائٹ پر نیا زرعی آرڈر درج کیا ہے۔ براہِ کرم تصدیق فرمائیں:

📋 *آرڈر کی تفصیلات:*
• *آرڈر آئی ڈی:* ${input.orderId}
• *ٹریکنگ کوڈ:* ${input.trackingCode}
• *تاریخ:* ${dateStr}

👤 *گاہک کی معلومات:*
• *نام:* ${input.customerName}
• *موبائل نمبر:* ${input.mobile}
${input.whatsapp ? `• *واٹس ایپ نمبر:* ${input.whatsapp}\n` : ''}• *شہر و صوبہ:* ${input.city}، ${input.province}
• *مکمل پتہ:* ${input.address}
${input.notes ? `• *ہدایات:* ${input.notes}\n` : ''}
🛒 *منتخب کردہ مصنوعات:*
${itemsList}

💰 *کل بل:*
• *ذیلی رقم (Subtotal):* ${input.subtotalPkr.toLocaleString()} روپے
• *ڈیلیوری چارجز:* ${deliveryText}
• *کل واجب الادا رقم:* *${input.totalPkr.toLocaleString()} روپے*
• *ادائیگی کا طریقہ:* ${methodUrdu[input.paymentMethod]}
${input.transactionRef ? `• *ٹرانزیکشن ریفرنس:* ${input.transactionRef}\n` : ''}
براہِ کرم آرڈر کنفرم کر کے روانگی کا وقت بتا دیں۔ شکریہ!
محمد ایگری بزنس (www.muhammadagribusiness.com)`;
}

export function formatSingleProductWhatsAppMessage(opts: {
  nameUr: string;
  nameEn: string;
  variantLabelUr: string;
  pricePkr: number;
  quantity: number;
  originUr?: string;
}): string {
  const lineTotal = opts.pricePkr * opts.quantity;
  return `*السلام علیکم! محمد ایگری بزنس*
میں آپ کی ویب سائٹ پر یہ پروڈکٹ دیکھ کر واٹس ایپ پر آرڈر کرنا چاہتا/چاہتی ہوں:

🌾 *مصنوعات:* ${opts.nameUr} (${opts.nameEn})
📦 *پیکنگ / وزن:* ${opts.variantLabelUr}
🔢 *تعداد:* ${opts.quantity}
💵 *فی یونٹ قیمت:* ${opts.pricePkr.toLocaleString()} روپے
💰 *کل رقم:* *${lineTotal.toLocaleString()} روپے*
${opts.originUr ? `📍 *علاقہ / ماخذ:* ${opts.originUr}\n` : ''}
براہِ کرم اس کا اسٹاک اور ڈیلیوری کا طریقہ بتا دیں۔ شکریہ!`;
}

export function getWhatsAppDirectUrl(messageText: string, customPhone?: string): string {
  const phone = (customPhone || BUSINESS_WHATSAPP_NUMBER).replace(/[^0-9]/g, '');
  return `https://wa.me/${phone}?text=${encodeURIComponent(messageText)}`;
}
