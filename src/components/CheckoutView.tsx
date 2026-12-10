import { useMemo, useState } from 'react';
import { Banknote, Building2, Check, Copy, MessageCircle, Smartphone, Upload, X } from 'lucide-react';
import { PAKISTAN_PROVINCES } from '../data/pakistanLocations';
import { submitOrderBatch } from '../firebase/storeService';
import { getText } from '../i18n/translations';
import type {
  CartItem,
  Language,
  PaymentAccountsSettings,
  PaymentMethod,
  PaymentStatus,
  PublicStoreSettings,
} from '../types';
import { compressImageFile } from '../utils/imageHelpers';
import { sendOrderEmailNotification } from '../utils/notificationHelper';
import {
  formatOrderWhatsAppMessage,
  getWhatsAppDirectUrl,
} from '../utils/whatsappHelper';

interface CheckoutViewProps {
  lang: Language;
  items: CartItem[];
  settings: PublicStoreSettings;
  paymentAccounts: PaymentAccountsSettings;
  onOrderSuccess: (result: {
    orderId: string;
    trackingCode: string;
    paymentMethod: PaymentMethod;
    paymentStatus: PaymentStatus;
    totalPkr: number;
    whatsappMessage?: string;
    whatsappUrl?: string;
  }) => void;
  onBrowseCatalog: () => void;
}

export function CheckoutView({
  lang,
  items,
  settings,
  paymentAccounts,
  onOrderSuccess,
  onBrowseCatalog,
}: CheckoutViewProps) {
  const t = getText(lang);

  const availableProvinces = useMemo(() => {
    const active = new Set(settings.activeProvinces);
    const filtered = PAKISTAN_PROVINCES.filter((p) => active.has(p.id));
    return filtered.length > 0 ? filtered : PAKISTAN_PROVINCES;
  }, [settings.activeProvinces]);

  const availableMethods = useMemo(() => {
    const list: PaymentMethod[] = [];
    if (paymentAccounts.codEnabled) list.push('cod');
    if (paymentAccounts.bankEnabled) list.push('bank_transfer');
    if (paymentAccounts.easypaisaEnabled) list.push('easypaisa');
    if (paymentAccounts.jazzcashEnabled) list.push('jazzcash');
    return list;
  }, [paymentAccounts]);

  const [customerName, setCustomerName] = useState('');
  const [mobile, setMobile] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [province, setProvince] = useState(availableProvinces[0]?.id || 'Punjab');
  const [city, setCity] = useState(availableProvinces[0]?.cities[0]?.en || 'Lahore');
  const [customCity, setCustomCity] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    availableMethods[0] || 'cod'
  );
  const [transactionRef, setTransactionRef] = useState('');
  const [receiptDataUrl, setReceiptDataUrl] = useState('');
  const [receiptFileName, setReceiptFileName] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const selectedProvinceObj = useMemo(
    () => availableProvinces.find((p) => p.id === province) || availableProvinces[0],
    [availableProvinces, province]
  );

  const subtotal = items.reduce((sum, item) => sum + item.pricePkr * item.quantity, 0);
  const isFreeDelivery =
    subtotal > 0 &&
    settings.freeDeliveryThresholdPkr > 0 &&
    subtotal >= settings.freeDeliveryThresholdPkr;
  const deliveryCharge = items.length === 0 ? 0 : isFreeDelivery ? 0 : settings.deliveryChargesPkr;
  const total = subtotal + deliveryCharge;

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleReceiptChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    try {
      const compressed = await compressImageFile(file, 1000, 260_000);
      setReceiptDataUrl(compressed);
      setReceiptFileName(file.name.slice(0, 100));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to process receipt image.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (items.length === 0) {
      setErrorMsg(t.checkout.validation.emptyCart);
      return;
    }
    if (customerName.trim().length < 2) {
      setErrorMsg(t.checkout.validation.nameRequired);
      return;
    }
    const mobileDigits = mobile.replace(/[^0-9]/g, '');
    if (mobileDigits.length < 10 || mobileDigits.length > 15) {
      setErrorMsg(t.checkout.validation.mobileRequired);
      return;
    }
    if (!province.trim()) {
      setErrorMsg(t.checkout.validation.provinceRequired);
      return;
    }
    const finalCity = customCity.trim() || city.trim();
    if (finalCity.length < 2) {
      setErrorMsg(t.checkout.validation.cityRequired);
      return;
    }
    if (address.trim().length < 5) {
      setErrorMsg(t.checkout.validation.addressRequired);
      return;
    }
    if (availableMethods.length === 0) {
      setErrorMsg(t.checkout.validation.noPaymentMethod);
      return;
    }
    if (paymentMethod !== 'cod' && transactionRef.trim().length < 3) {
      setErrorMsg(t.checkout.validation.txRequired);
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitOrderBatch({
        customerName: customerName.trim(),
        mobile: mobile.trim(),
        whatsapp: whatsapp.trim(),
        province,
        city: finalCity,
        address: address.trim(),
        notes: notes.trim(),
        paymentMethod,
        transactionRef: paymentMethod === 'cod' ? '' : transactionRef.trim(),
        receiptDataUrl: paymentMethod === 'cod' ? '' : receiptDataUrl,
        receiptFileName: paymentMethod === 'cod' ? '' : receiptFileName,
        items: items.map((i) => ({
          productId: i.productId,
          nameUr: i.nameUr,
          nameEn: i.nameEn,
          variantLabelUr: i.variantLabelUr,
          variantLabelEn: i.variantLabelEn,
          pricePkr: i.pricePkr,
          quantity: i.quantity,
          lineTotalPkr: i.pricePkr * i.quantity,
        })),
        subtotalPkr: subtotal,
        deliveryChargePkr: deliveryCharge,
        totalPkr: total,
      });

      void sendOrderEmailNotification({
        trackingCode: res.trackingCode,
        customerName: customerName.trim(),
        mobile: mobile.trim(),
        city: finalCity,
        province,
        address: address.trim(),
        paymentMethod,
        totalPkr: total,
        items: items.map((i) => ({
          productId: i.productId,
          nameUr: i.nameUr,
          nameEn: i.nameEn,
          variantLabelUr: i.variantLabelUr,
          variantLabelEn: i.variantLabelEn,
          pricePkr: i.pricePkr,
          quantity: i.quantity,
          lineTotalPkr: i.pricePkr * i.quantity,
        })),
      });

      const whatsappMsg = formatOrderWhatsAppMessage({
        orderId: res.orderId,
        trackingCode: res.trackingCode,
        customerName: customerName.trim(),
        mobile: mobile.trim(),
        whatsapp: whatsapp.trim() || undefined,
        province,
        city: finalCity,
        address: address.trim(),
        notes: notes.trim() || undefined,
        items,
        subtotalPkr: subtotal,
        deliveryChargePkr: deliveryCharge,
        totalPkr: total,
        paymentMethod,
        transactionRef: transactionRef.trim() || undefined,
      });

      const whatsappUrl = getWhatsAppDirectUrl(whatsappMsg, settings.whatsapp);

      // Automatically open WhatsApp in new tab for customer handoff
      try {
        window.open(whatsappUrl, '_blank');
      } catch {
        // window.open may be blocked by browser popup blockers; confirmation screen provides direct button
      }

      onOrderSuccess({
        orderId: res.orderId,
        trackingCode: res.trackingCode,
        paymentMethod,
        paymentStatus: res.paymentStatus,
        totalPkr: total,
        whatsappMessage: whatsappMsg,
        whatsappUrl,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#18351E]">{t.cart.empty}</h1>
        <button
          type="button"
          onClick={onBrowseCatalog}
          className="min-h-11 py-2 px-6 rounded-xl bg-[#075B20] text-white font-semibold text-sm cursor-pointer leading-[1.9] overflow-visible"
        >
          {t.cart.browseProducts}
        </button>
      </section>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <h1
        className={`text-2xl sm:text-3xl font-bold text-[#18351E] mb-8 ${
          lang === 'ur' ? 'font-urdu-display' : 'font-en-display'
        }`}
      >
        {t.checkout.title}
      </h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Customer Form + Payment Methods */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#18351E]/10 rounded-2xl p-5 sm:p-7 space-y-5">
            <h2 className="text-lg font-bold text-[#075B20]">{t.checkout.customerInfo}</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs sm:text-sm font-semibold text-[#18351E] mb-1.5">
                  {t.checkout.fullName}
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full min-h-11 py-2 px-3.5 rounded-lg border border-[#18351E]/15 bg-[#FAFBF8] text-sm focus:outline-none focus:border-[#075B20]"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-semibold text-[#18351E] mb-1.5">
                  {t.checkout.mobile}
                </label>
                <input
                  type="tel"
                  required
                  dir="ltr"
                  maxLength={24}
                  placeholder="03XX-XXXXXXX"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full min-h-11 py-2 px-3.5 rounded-lg border border-[#18351E]/15 bg-[#FAFBF8] text-sm focus:outline-none focus:border-[#075B20]"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-semibold text-[#18351E] mb-1.5">
                  {t.checkout.whatsapp}
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  maxLength={24}
                  placeholder="03XX-XXXXXXX"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="w-full min-h-11 py-2 px-3.5 rounded-lg border border-[#18351E]/15 bg-[#FAFBF8] text-sm focus:outline-none focus:border-[#075B20]"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-semibold text-[#18351E] mb-1.5">
                  {t.checkout.province}
                </label>
                <select
                  value={province}
                  onChange={(e) => {
                    const nextProv = e.target.value;
                    setProvince(nextProv);
                    const found = availableProvinces.find((p) => p.id === nextProv);
                    setCity(found?.cities[0]?.en || '');
                    setCustomCity('');
                  }}
                  className="w-full min-h-11 py-2 px-3 rounded-lg border border-[#18351E]/15 bg-[#FAFBF8] text-sm focus:outline-none focus:border-[#075B20]"
                >
                  {availableProvinces.map((p) => (
                    <option key={p.id} value={p.id}>
                      {lang === 'ur' ? `${p.nameUr} (${p.nameEn})` : p.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-semibold text-[#18351E] mb-1.5">
                  {t.checkout.city}
                </label>
                <select
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value);
                    setCustomCity('');
                  }}
                  className="w-full min-h-11 py-2 px-3 rounded-lg border border-[#18351E]/15 bg-[#FAFBF8] text-sm focus:outline-none focus:border-[#075B20]"
                >
                  {(selectedProvinceObj?.cities || []).map((c) => (
                    <option key={c.en} value={c.en}>
                      {lang === 'ur' ? `${c.ur} (${c.en})` : c.en}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <input
                  type="text"
                  maxLength={80}
                  value={customCity}
                  onChange={(e) => setCustomCity(e.target.value)}
                  placeholder={t.checkout.customCity}
                  className="w-full min-h-10 py-2 px-3.5 rounded-lg border border-[#18351E]/12 bg-white text-xs sm:text-sm focus:outline-none focus:border-[#075B20]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs sm:text-sm font-semibold text-[#18351E] mb-1.5">
                  {t.checkout.address}
                </label>
                <textarea
                  required
                  rows={2}
                  maxLength={360}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full p-3.5 rounded-lg border border-[#18351E]/15 bg-[#FAFBF8] text-sm focus:outline-none focus:border-[#075B20]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs sm:text-sm font-semibold text-[#18351E] mb-1.5">
                  {t.checkout.notes}
                </label>
                <input
                  type="text"
                  maxLength={500}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full min-h-11 py-2 px-3.5 rounded-lg border border-[#18351E]/15 bg-[#FAFBF8] text-sm focus:outline-none focus:border-[#075B20]"
                />
              </div>
            </div>
          </div>

          {/* Payment Method Section */}
          <div className="bg-white border border-[#18351E]/10 rounded-2xl p-5 sm:p-7 space-y-5">
            <h2 className="text-lg font-bold text-[#075B20]">{t.checkout.paymentTitle}</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {paymentAccounts.codEnabled && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-4 rounded-xl border text-start flex items-center gap-3 transition-colors cursor-pointer ${
                    paymentMethod === 'cod'
                      ? 'border-[#075B20] bg-[#EAF5E5]/60 text-[#075B20]'
                      : 'border-[#18351E]/12 bg-white hover:bg-[#FAFBF8]'
                  }`}
                >
                  <Banknote className="w-5 h-5 shrink-0" />
                  <span className="text-sm font-bold">{t.checkout.codTitle}</span>
                </button>
              )}

              {paymentAccounts.bankEnabled && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('bank_transfer')}
                  className={`p-4 rounded-xl border text-start flex items-center gap-3 transition-colors cursor-pointer ${
                    paymentMethod === 'bank_transfer'
                      ? 'border-[#075B20] bg-[#EAF5E5]/60 text-[#075B20]'
                      : 'border-[#18351E]/12 bg-white hover:bg-[#FAFBF8]'
                  }`}
                >
                  <Building2 className="w-5 h-5 shrink-0" />
                  <span className="text-sm font-bold">{t.checkout.bankTitle}</span>
                </button>
              )}

              {paymentAccounts.easypaisaEnabled && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('easypaisa')}
                  className={`p-4 rounded-xl border text-start flex items-center gap-3 transition-colors cursor-pointer ${
                    paymentMethod === 'easypaisa'
                      ? 'border-[#075B20] bg-[#EAF5E5]/60 text-[#075B20]'
                      : 'border-[#18351E]/12 bg-white hover:bg-[#FAFBF8]'
                  }`}
                >
                  <Smartphone className="w-5 h-5 shrink-0" />
                  <span className="text-sm font-bold">{t.checkout.easypaisaTitle}</span>
                </button>
              )}

              {paymentAccounts.jazzcashEnabled && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('jazzcash')}
                  className={`p-4 rounded-xl border text-start flex items-center gap-3 transition-colors cursor-pointer ${
                    paymentMethod === 'jazzcash'
                      ? 'border-[#075B20] bg-[#EAF5E5]/60 text-[#075B20]'
                      : 'border-[#18351E]/12 bg-white hover:bg-[#FAFBF8]'
                  }`}
                >
                  <Smartphone className="w-5 h-5 shrink-0" />
                  <span className="text-sm font-bold">{t.checkout.jazzcashTitle}</span>
                </button>
              )}
            </div>

            {/* Active Payment Instructions */}
            {paymentMethod === 'cod' ? (
              <div className="p-4 rounded-xl bg-[#EAF5E5]/50 border border-[#075B20]/15 text-sm text-[#18351E]">
                {t.checkout.codDesc}
              </div>
            ) : (
              <div className="space-y-4 p-4 sm:p-5 rounded-xl bg-[#FAFBF8] border border-[#18351E]/12">
                {paymentMethod === 'bank_transfer' && (
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between gap-2">
                      <span className="text-[#18351E]/65">{t.checkout.bankName}:</span>
                      <span className="font-bold">{paymentAccounts.bankName}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#18351E]/65">{t.checkout.accountTitle}:</span>
                      <span className="font-bold">{paymentAccounts.bankAccountTitle}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#18351E]/65">{t.checkout.accountNumber}:</span>
                      <div className="flex items-center gap-2">
                        <span className="font-bold tabular-nums" dir="ltr">
                          {paymentAccounts.bankAccountNumber}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy('bankAcc', paymentAccounts.bankAccountNumber)}
                          className="text-xs font-semibold text-[#075B20] flex items-center gap-1 cursor-pointer"
                        >
                          {copiedKey === 'bankAcc' ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedKey === 'bankAcc' ? t.checkout.copied : t.checkout.copy}</span>
                        </button>
                      </div>
                    </div>
                    {paymentAccounts.bankIban && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#18351E]/65">{t.checkout.iban}:</span>
                        <div className="flex items-center gap-2">
                          <span className="font-bold tabular-nums text-xs sm:text-sm" dir="ltr">
                            {paymentAccounts.bankIban}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy('bankIban', paymentAccounts.bankIban)}
                            className="text-xs font-semibold text-[#075B20] flex items-center gap-1 cursor-pointer"
                          >
                            {copiedKey === 'bankIban' ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            <span>
                              {copiedKey === 'bankIban' ? t.checkout.copied : t.checkout.copy}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {paymentMethod === 'easypaisa' && (
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between gap-2">
                      <span className="text-[#18351E]/65">{t.checkout.accountTitle}:</span>
                      <span className="font-bold">{paymentAccounts.easypaisaTitle}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#18351E]/65">{t.checkout.accountNumber}:</span>
                      <div className="flex items-center gap-2">
                        <span className="font-bold tabular-nums" dir="ltr">
                          {paymentAccounts.easypaisaNumber}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy('ep', paymentAccounts.easypaisaNumber)}
                          className="text-xs font-semibold text-[#075B20] flex items-center gap-1 cursor-pointer"
                        >
                          {copiedKey === 'ep' ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedKey === 'ep' ? t.checkout.copied : t.checkout.copy}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === 'jazzcash' && (
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between gap-2">
                      <span className="text-[#18351E]/65">{t.checkout.accountTitle}:</span>
                      <span className="font-bold">{paymentAccounts.jazzcashTitle}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#18351E]/65">{t.checkout.accountNumber}:</span>
                      <div className="flex items-center gap-2">
                        <span className="font-bold tabular-nums" dir="ltr">
                          {paymentAccounts.jazzcashNumber}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy('jc', paymentAccounts.jazzcashNumber)}
                          className="text-xs font-semibold text-[#075B20] flex items-center gap-1 cursor-pointer"
                        >
                          {copiedKey === 'jc' ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedKey === 'jc' ? t.checkout.copied : t.checkout.copy}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="pt-3 border-t border-[#18351E]/10 space-y-3">
                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-[#18351E] mb-1.5">
                      {t.checkout.transactionRef}
                    </label>
                    <input
                      type="text"
                      required
                      dir="ltr"
                      maxLength={120}
                      placeholder={t.checkout.transactionPlaceholder}
                      value={transactionRef}
                      onChange={(e) => setTransactionRef(e.target.value)}
                      className="w-full min-h-11 py-2 px-3.5 rounded-lg border border-[#18351E]/15 bg-white text-sm focus:outline-none focus:border-[#075B20]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-[#18351E] mb-1.5">
                      {t.checkout.uploadReceipt}
                    </label>
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="min-h-10 py-2 px-4 rounded-lg border border-[#075B20] text-[#075B20] hover:bg-[#EAF5E5] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer leading-[1.9] overflow-visible">
                        <Upload className="w-4 h-4 shrink-0" />
                        <span>{receiptFileName || t.checkout.uploadReceipt}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleReceiptChange}
                          className="sr-only"
                        />
                      </label>
                      {receiptDataUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setReceiptDataUrl('');
                            setReceiptFileName('');
                          }}
                          className="text-xs text-[#8B542C] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>{t.cart.remove}</span>
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-[#18351E]/60 mt-1 leading-[1.9] overflow-visible">
                      {t.checkout.uploadHint}
                    </p>
                    {receiptDataUrl && (
                      <img
                        src={receiptDataUrl}
                        alt="Receipt preview"
                        className="mt-2 max-h-28 rounded-lg border border-[#18351E]/15 object-contain bg-white"
                      />
                    )}
                  </div>

                  <p className="text-xs text-[#8B542C] font-medium leading-[2.0] overflow-visible">
                    {t.checkout.manualVerificationNote}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5 bg-white border border-[#18351E]/10 rounded-2xl p-5 sm:p-7 space-y-5 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold text-[#18351E] leading-[2.0] overflow-visible">
            {t.checkout.orderSummary}
          </h2>

          <div className="space-y-3 max-h-80 overflow-y-auto pe-1">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.variantIndex}`}
                className="flex flex-wrap items-center justify-between gap-3 text-sm pb-3 border-b border-[#18351E]/8"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[#18351E] leading-[2.0] overflow-visible">
                    {lang === 'ur' ? item.nameUr : item.nameEn}
                  </p>
                  <p className="text-xs text-[#18351E]/60 tabular-nums">
                    {lang === 'ur' ? item.variantLabelUr : item.variantLabelEn} × {item.quantity}
                  </p>
                </div>
                <span className="font-bold text-[#18351E] tabular-nums shrink-0">
                  {(item.pricePkr * item.quantity).toLocaleString()} {t.product.pkr}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-sm pt-1">
            <div className="flex justify-between text-[#18351E]/75">
              <span>{t.cart.subtotal}</span>
              <span className="tabular-nums font-semibold">
                {subtotal.toLocaleString()} {t.product.pkr}
              </span>
            </div>
            <div className="flex justify-between text-[#18351E]/75">
              <span>{t.cart.delivery}</span>
              <span className="tabular-nums font-semibold">
                {deliveryCharge === 0
                  ? t.cart.free
                  : `${deliveryCharge.toLocaleString()} ${t.product.pkr}`}
              </span>
            </div>
            <div className="flex justify-between text-lg font-bold text-[#18351E] pt-3 border-t border-[#18351E]/10">
              <span>{t.cart.total}</span>
              <span className="tabular-nums text-[#075B20]">
                {total.toLocaleString()} {t.product.pkr}
              </span>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm font-medium leading-[2.0] overflow-visible"
            >
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-12 py-3 px-4 rounded-xl bg-[#075B20] hover:bg-[#054418] disabled:opacity-50 text-white font-bold text-sm sm:text-base transition-colors cursor-pointer leading-[1.9] overflow-visible shadow-md flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-5 h-5 text-[#38A923] shrink-0" />
            <span>{submitting ? t.checkout.placingOrder : t.checkout.placeOrder}</span>
          </button>
          <p className="text-[11px] text-center text-[#18351E]/65 leading-relaxed font-urdu-body">
            {lang === 'ur'
              ? 'آرڈر محفوظ ہونے کے بعد خودکار واٹس ایپ ونڈو کھلے گی جس میں مکمل آرڈر کی تفصیلات درج ہوں گی۔'
              : 'Submitting will save your order and automatically open WhatsApp with the complete order summary.'}
          </p>
        </aside>
      </form>
    </section>
  );
}
