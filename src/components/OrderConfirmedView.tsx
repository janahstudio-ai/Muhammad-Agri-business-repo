import { useState } from 'react';
import { Check, CheckCircle2, Copy, MessageCircle, PackageSearch } from 'lucide-react';
import { getText } from '../i18n/translations';
import type { Language, PaymentMethod, PaymentStatus } from '../types';

interface OrderConfirmedViewProps {
  lang: Language;
  orderResult: {
    orderId: string;
    trackingCode: string;
    paymentMethod: PaymentMethod;
    paymentStatus: PaymentStatus;
    totalPkr: number;
    whatsappMessage?: string;
    whatsappUrl?: string;
  };
  onTrackOrder: (trackingCode: string) => void;
  onContinueShopping: () => void;
}

export function OrderConfirmedView({
  lang,
  orderResult,
  onTrackOrder,
  onContinueShopping,
}: OrderConfirmedViewProps) {
  const t = getText(lang);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(orderResult.trackingCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <section className="max-w-2xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="bg-white border border-[#18351E]/10 rounded-2xl p-6 sm:p-10 text-center space-y-6">
        <div className="w-14 h-14 rounded-2xl bg-[#EAF5E5] text-[#075B20] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h1
            className={`text-2xl sm:text-3xl font-bold text-[#18351E] ${
              lang === 'ur' ? 'font-urdu-display' : 'font-en-display'
            }`}
          >
            {t.confirmation.title}
          </h1>
          <p className="text-sm sm:text-base text-[#18351E]/75">{t.confirmation.subtitle}</p>
        </div>

        <div className="bg-[#FAFBF8] border border-[#18351E]/12 rounded-xl p-5 space-y-2">
          <p className="text-xs font-semibold text-[#18351E]/65">
            {t.confirmation.trackingCodeLabel}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="text-2xl font-bold tracking-wider text-[#075B20] tabular-nums" dir="ltr">
              {orderResult.trackingCode}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="min-h-9 py-1.5 px-3 rounded-lg border border-[#075B20]/30 text-[#075B20] hover:bg-[#EAF5E5] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer leading-[1.9] overflow-visible"
            >
              {copied ? <Check className="w-3.5 h-3.5 shrink-0" /> : <Copy className="w-3.5 h-3.5 shrink-0" />}
              <span>{copied ? t.checkout.copied : t.checkout.copy}</span>
            </button>
          </div>
          <p className="text-xs text-[#18351E]/65 leading-[1.9] overflow-visible">
            {t.confirmation.saveCodeHint}
          </p>
        </div>

        <div className="text-sm space-y-1.5 text-[#18351E]/85 leading-[2.0] overflow-visible">
          <p>
            {t.tracking.totalAmount}:{' '}
            <strong className="tabular-nums text-[#075B20]">
              {orderResult.totalPkr.toLocaleString()} {t.product.pkr}
            </strong>
          </p>
          <p>
            {t.tracking.paymentMethod}:{' '}
            <strong>{t.paymentMethods[orderResult.paymentMethod]}</strong>
          </p>
          <p>
            {t.tracking.paymentStatus}:{' '}
            <strong>{t.paymentStatuses[orderResult.paymentStatus]}</strong>
          </p>
        </div>

        {orderResult.whatsappUrl && (
          <div className="bg-[#25D366]/10 border-2 border-[#25D366]/40 rounded-2xl p-5 space-y-3 text-start sm:text-center">
            <div className="flex items-center sm:justify-center gap-2 font-bold text-[#18351E] text-sm sm:text-base">
              <MessageCircle className="w-5 h-5 text-[#25D366] shrink-0" />
              <span>
                {lang === 'ur'
                  ? 'واٹس ایپ پر آرڈر میسج بھیجیں اور فوری تصدیق پائیں'
                  : 'Send Order Summary on WhatsApp for Quick Confirmation'}
              </span>
            </div>
            <p className="text-xs text-[#18351E]/75 leading-relaxed font-urdu-body">
              {lang === 'ur'
                ? 'آپ کا آرڈر سسٹم میں کامیابی سے درج ہو چکا ہے۔ اپنے آرڈر کی تیز ترین ترسیل کے لیے نیچے دیے گئے بٹن پر کلک کر کے واٹس ایپ پر میسج ارسال کریں۔'
                : 'Your order is recorded in the system. To expedite dispatch, tap the button below to send your pre-filled order summary via WhatsApp.'}
            </p>
            <a
              href={orderResult.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-12 py-3 px-6 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2.5 shadow-md w-full transition-all cursor-pointer leading-[1.85]"
            >
              <MessageCircle className="w-5 h-5 shrink-0" />
              <span>
                {lang === 'ur' ? 'واٹس ایپ پر آرڈر بھیجیں' : 'Send Order on WhatsApp'}
              </span>
            </a>
          </div>
        )}

        {orderResult.paymentStatus === 'awaiting_verification' && (
          <p className="text-xs sm:text-sm text-[#8B542C] bg-[#8B542C]/10 rounded-xl p-4 font-medium leading-[2.0] overflow-visible">
            {t.confirmation.awaitingVerifNotice}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onTrackOrder(orderResult.trackingCode)}
            className="min-h-11 py-2.5 px-6 rounded-xl bg-[#075B20] hover:bg-[#054418] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer leading-[1.9] overflow-visible"
          >
            <PackageSearch className="w-4 h-4 shrink-0" />
            <span>{t.confirmation.trackNow}</span>
          </button>

          <button
            type="button"
            onClick={onContinueShopping}
            className="min-h-11 py-2.5 px-6 rounded-xl border border-[#18351E]/20 text-[#18351E] hover:bg-[#EAF5E5] text-sm font-semibold cursor-pointer leading-[1.9] overflow-visible"
          >
            {t.confirmation.continueShopping}
          </button>
        </div>
      </div>
    </section>
  );
}
