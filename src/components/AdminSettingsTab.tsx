import { useEffect, useState } from 'react';
import { Upload } from 'lucide-react';
import { PAKISTAN_PROVINCES } from '../data/pakistanLocations';
import {
  savePaymentAccountsAdmin,
  savePublicSettingsAdmin,
} from '../firebase/storeService';
import type { Language, PaymentAccountsSettings, PublicStoreSettings } from '../types';
import { compressImageFile } from '../utils/imageHelpers';
import { SafeImage } from './SafeImage';

interface AdminSettingsTabProps {
  lang: Language;
  mode: 'payments' | 'website';
  publicSettings: PublicStoreSettings;
  paymentAccounts: PaymentAccountsSettings;
  onRefresh: () => Promise<void>;
}

export function AdminSettingsTab({
  lang,
  mode,
  publicSettings,
  paymentAccounts,
  onRefresh,
}: AdminSettingsTabProps) {
  const [pub, setPub] = useState<PublicStoreSettings>(publicSettings);
  const [pay, setPay] = useState<PaymentAccountsSettings>(paymentAccounts);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    setPub(publicSettings);
  }, [publicSettings]);

  useEffect(() => {
    setPay(paymentAccounts);
  }, [paymentAccounts]);

  const handleUploadImage = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'logoUrl' | 'heroImageUrl'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const maxW = field === 'logoUrl' ? 500 : 1200;
    const compressed = await compressImageFile(file, maxW, 240_000);
    setPub((prev) => ({ ...prev, [field]: compressed }));
  };

  const handleSavePayments = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      await savePaymentAccountsAdmin(pay);
      await onRefresh();
      setSavedMsg(lang === 'ur' ? 'ادائیگی کی ترتیبات محفوظ ہو گئیں' : 'Payment settings saved.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveWebsite = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      await savePublicSettingsAdmin(pub);
      await onRefresh();
      setSavedMsg(lang === 'ur' ? 'ویب سائٹ کی ترتیبات محفوظ ہو گئیں' : 'Website settings saved.');
    } finally {
      setSaving(false);
    }
  };

  if (mode === 'payments') {
    return (
      <form
        onSubmit={handleSavePayments}
        className="bg-white border border-[#18351E]/10 rounded-2xl p-6 space-y-6"
      >
        <h2 className="text-lg font-bold text-[#18351E]">
          {lang === 'ur' ? 'ادائیگی کے طریقے اور اکاؤنٹس' : 'Manual Payment Methods & Accounts'}
        </h2>

        <div className="space-y-4">
          <label className="flex items-center gap-2.5 text-sm font-bold text-[#075B20]">
            <input
              type="checkbox"
              checked={pay.codEnabled}
              onChange={(e) => setPay({ ...pay, codEnabled: e.target.checked })}
            />
            <span>Cash on Delivery (COD) Enabled</span>
          </label>

          {/* Bank */}
          <div className="p-4 rounded-xl border border-[#18351E]/12 space-y-3">
            <label className="flex items-center gap-2.5 text-sm font-bold text-[#075B20]">
              <input
                type="checkbox"
                checked={pay.bankEnabled}
                onChange={(e) => setPay({ ...pay, bankEnabled: e.target.checked })}
              />
              <span>Direct Bank Transfer Enabled</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                placeholder="Bank Name"
                value={pay.bankName}
                onChange={(e) => setPay({ ...pay, bankName: e.target.value })}
                className="min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
              />
              <input
                placeholder="Account Title"
                value={pay.bankAccountTitle}
                onChange={(e) => setPay({ ...pay, bankAccountTitle: e.target.value })}
                className="min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
              />
              <input
                dir="ltr"
                placeholder="Account Number"
                value={pay.bankAccountNumber}
                onChange={(e) => setPay({ ...pay, bankAccountNumber: e.target.value })}
                className="min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
              />
              <input
                dir="ltr"
                placeholder="IBAN"
                value={pay.bankIban}
                onChange={(e) => setPay({ ...pay, bankIban: e.target.value })}
                className="min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
              />
            </div>
          </div>

          {/* Easypaisa */}
          <div className="p-4 rounded-xl border border-[#18351E]/12 space-y-3">
            <label className="flex items-center gap-2.5 text-sm font-bold text-[#075B20]">
              <input
                type="checkbox"
                checked={pay.easypaisaEnabled}
                onChange={(e) => setPay({ ...pay, easypaisaEnabled: e.target.checked })}
              />
              <span>Easypaisa Enabled</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                placeholder="Easypaisa Account Title"
                value={pay.easypaisaTitle}
                onChange={(e) => setPay({ ...pay, easypaisaTitle: e.target.value })}
                className="min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
              />
              <input
                dir="ltr"
                placeholder="Easypaisa Mobile Number"
                value={pay.easypaisaNumber}
                onChange={(e) => setPay({ ...pay, easypaisaNumber: e.target.value })}
                className="min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
              />
            </div>
          </div>

          {/* JazzCash */}
          <div className="p-4 rounded-xl border border-[#18351E]/12 space-y-3">
            <label className="flex items-center gap-2.5 text-sm font-bold text-[#075B20]">
              <input
                type="checkbox"
                checked={pay.jazzcashEnabled}
                onChange={(e) => setPay({ ...pay, jazzcashEnabled: e.target.checked })}
              />
              <span>JazzCash Enabled</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                placeholder="JazzCash Account Title"
                value={pay.jazzcashTitle}
                onChange={(e) => setPay({ ...pay, jazzcashTitle: e.target.value })}
                className="min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
              />
              <input
                dir="ltr"
                placeholder="JazzCash Mobile Number"
                value={pay.jazzcashNumber}
                onChange={(e) => setPay({ ...pay, jazzcashNumber: e.target.value })}
                className="min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
              />
            </div>
          </div>
        </div>

        {savedMsg && <p className="text-sm font-semibold text-[#075B20]">{savedMsg}</p>}

        <button
          type="submit"
          disabled={saving}
          className="min-h-11 py-2.5 px-6 rounded-lg bg-[#075B20] text-white text-sm font-bold cursor-pointer leading-[1.9] overflow-visible"
        >
          {saving ? '...' : lang === 'ur' ? 'محفوظ کریں' : 'Save Payment Settings'}
        </button>
      </form>
    );
  }

  // Website & Delivery Settings
  return (
    <form
      onSubmit={handleSaveWebsite}
      className="bg-white border border-[#18351E]/10 rounded-2xl p-6 space-y-6"
    >
      <h2 className="text-lg font-bold text-[#18351E]">
        {lang === 'ur' ? 'ویب سائٹ، لوگو اور ڈیلیوری ترتیبات' : 'Website, Logo & Delivery Settings'}
      </h2>

      {/* Logo Upload */}
      <div className="flex flex-wrap items-center gap-4 p-4 rounded-xl bg-[#FAFBF8] border border-[#18351E]/10">
        <div className="w-16 h-16 rounded-xl bg-white border border-[#18351E]/10 p-1 overflow-hidden">
          <SafeImage src={pub.logoUrl} alt="Brand logo" className="w-full h-full object-contain" />
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-bold text-[#18351E]">Official Brand Logo (Preserved Aspect Ratio)</p>
          <div className="flex flex-wrap gap-2">
            <label className="min-h-9 py-1.5 px-3 rounded-lg border border-[#075B20] text-[#075B20] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5 shrink-0" />
              <span>Upload Logo</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleUploadImage(e, 'logoUrl')}
                className="sr-only"
              />
            </label>
            <input
              dir="ltr"
              placeholder="Or paste logo URL"
              value={pub.logoUrl}
              onChange={(e) => setPub({ ...pub, logoUrl: e.target.value })}
              className="min-h-9 py-1.5 px-3 rounded-lg border border-[#18351E]/15 text-xs w-full sm:w-64"
            />
          </div>
        </div>
      </div>

      {/* Contact & Social */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-semibold mb-1">Phone</label>
          <input
            dir="ltr"
            value={pub.phone}
            onChange={(e) => setPub({ ...pub, phone: e.target.value })}
            className="w-full min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">WhatsApp (923XXXXXXXXX)</label>
          <input
            dir="ltr"
            value={pub.whatsapp}
            onChange={(e) => setPub({ ...pub, whatsapp: e.target.value })}
            className="w-full min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Email</label>
          <input
            dir="ltr"
            value={pub.email}
            onChange={(e) => setPub({ ...pub, email: e.target.value })}
            className="w-full min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Facebook URL</label>
          <input
            dir="ltr"
            value={pub.facebookUrl}
            onChange={(e) => setPub({ ...pub, facebookUrl: e.target.value })}
            className="w-full min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Instagram URL</label>
          <input
            dir="ltr"
            value={pub.instagramUrl}
            onChange={(e) => setPub({ ...pub, instagramUrl: e.target.value })}
            className="w-full min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Default Language</label>
          <select
            value={pub.defaultLanguage}
            onChange={(e) => setPub({ ...pub, defaultLanguage: e.target.value as 'ur' | 'en' })}
            className="w-full min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
          >
            <option value="ur">Urdu (Primary)</option>
            <option value="en">English</option>
          </select>
        </div>
      </div>

      {/* Delivery Settings */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#18351E]/10">
        <div>
          <label className="block text-xs font-semibold mb-1">Delivery Charges (PKR)</label>
          <input
            type="number"
            min={0}
            value={pub.deliveryChargesPkr}
            onChange={(e) => setPub({ ...pub, deliveryChargesPkr: Number(e.target.value) })}
            className="w-full min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">
            Free Delivery Threshold (PKR, 0 = disabled)
          </label>
          <input
            type="number"
            min={0}
            value={pub.freeDeliveryThresholdPkr}
            onChange={(e) => setPub({ ...pub, freeDeliveryThresholdPkr: Number(e.target.value) })}
            className="w-full min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">
            Estimated Delivery Note (Urdu, optional)
          </label>
          <input
            value={pub.estimatedDeliveryNoteUr}
            onChange={(e) => setPub({ ...pub, estimatedDeliveryNoteUr: e.target.value })}
            className="w-full min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">
            Estimated Delivery Note (English, optional)
          </label>
          <input
            dir="ltr"
            value={pub.estimatedDeliveryNoteEn}
            onChange={(e) => setPub({ ...pub, estimatedDeliveryNoteEn: e.target.value })}
            className="w-full min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
          />
        </div>
      </div>

      {/* Active Provinces */}
      <div className="space-y-2">
        <p className="text-xs font-bold text-[#075B20]">Active Delivery Provinces</p>
        <div className="flex flex-wrap gap-3 text-xs">
          {PAKISTAN_PROVINCES.map((prov) => {
            const checked = pub.activeProvinces.includes(prov.id);
            return (
              <label key={prov.id} className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => {
                    const next = e.target.checked
                      ? [...pub.activeProvinces, prov.id]
                      : pub.activeProvinces.filter((id) => id !== prov.id);
                    if (next.length > 0) setPub({ ...pub, activeProvinces: next });
                  }}
                />
                <span>{prov.nameEn}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Banner & Content */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#18351E]/10">
        <div>
          <label className="block text-xs font-semibold mb-1">Hero Headline (Urdu)</label>
          <input
            value={pub.heroHeadlineUr}
            onChange={(e) => setPub({ ...pub, heroHeadlineUr: e.target.value })}
            className="w-full min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Hero Headline (English)</label>
          <input
            dir="ltr"
            value={pub.heroHeadlineEn}
            onChange={(e) => setPub({ ...pub, heroHeadlineEn: e.target.value })}
            className="w-full min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Hero Subtitle (Urdu)</label>
          <input
            value={pub.heroSubtitleUr}
            onChange={(e) => setPub({ ...pub, heroSubtitleUr: e.target.value })}
            className="w-full min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Hero Subtitle (English)</label>
          <input
            dir="ltr"
            value={pub.heroSubtitleEn}
            onChange={(e) => setPub({ ...pub, heroSubtitleEn: e.target.value })}
            className="w-full min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          checked={pub.isDemoNoticeActive}
          onChange={(e) => setPub({ ...pub, isDemoNoticeActive: e.target.checked })}
        />
        <span>Show Demo Data Disclaimer Banner on Storefront</span>
      </label>

      {savedMsg && <p className="text-sm font-semibold text-[#075B20]">{savedMsg}</p>}

      <button
        type="submit"
        disabled={saving}
        className="min-h-11 py-2.5 px-6 rounded-lg bg-[#075B20] text-white text-sm font-bold cursor-pointer leading-[1.9] overflow-visible"
      >
        {saving ? '...' : lang === 'ur' ? 'تمام ترتیبات محفوظ کریں' : 'Save Website Settings'}
      </button>
    </form>
  );
}
