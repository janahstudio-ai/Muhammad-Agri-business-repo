import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Package, Search, ShieldAlert, Truck } from 'lucide-react';
import { subscribeToOrderTracking } from '../firebase/storeService';
import { getText } from '../i18n/translations';
import type { Language, OrderStatus, OrderTracking } from '../types';

interface TrackOrderViewProps {
  lang: Language;
  initialTrackingCode?: string;
  recentTrackingCodes: string[];
}

const ORDERED_STAGES: OrderStatus[] = ['pending', 'confirmed', 'packing', 'shipped', 'delivered'];

export function TrackOrderView({
  lang,
  initialTrackingCode = '',
  recentTrackingCodes,
}: TrackOrderViewProps) {
  const t = getText(lang);
  const [inputCode, setInputCode] = useState(initialTrackingCode);
  const [activeCode, setActiveCode] = useState(initialTrackingCode);
  const [tracking, setTracking] = useState<OrderTracking | null>(null);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (initialTrackingCode) {
      setInputCode(initialTrackingCode);
      setActiveCode(initialTrackingCode);
    }
  }, [initialTrackingCode]);

  useEffect(() => {
    const clean = activeCode.trim().toUpperCase();
    if (!clean) {
      setTracking(null);
      setNotFound(false);
      return;
    }

    setLoading(true);
    setNotFound(false);

    const unsubscribe = subscribeToOrderTracking(
      clean,
      (data) => {
        setLoading(false);
        if (!data) {
          setTracking(null);
          setNotFound(true);
        } else {
          setTracking(data);
          setNotFound(false);
        }
      },
      () => {
        setLoading(false);
        setTracking(null);
        setNotFound(true);
      }
    );

    return () => unsubscribe();
  }, [activeCode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveCode(inputCode.trim().toUpperCase());
  };

  const currentStageIndex = tracking
    ? ORDERED_STAGES.indexOf(tracking.orderStatus)
    : -1;

  const stageIcons = [Clock, CheckCircle2, Package, Truck, CheckCircle2];

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-14 space-y-8">
      <div className="text-center space-y-2">
        <h1
          className={`text-2xl sm:text-3xl font-bold text-[#18351E] ${
            lang === 'ur' ? 'font-urdu-display' : 'font-en-display'
          }`}
        >
          {t.tracking.title}
        </h1>
        <p className="text-sm sm:text-base text-[#18351E]/75 max-w-xl mx-auto">
          {t.tracking.subtitle}
        </p>
      </div>

      {/* Search Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#18351E]/10 rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row gap-3"
      >
        <input
          type="text"
          dir="ltr"
          maxLength={20}
          value={inputCode}
          onChange={(e) => setInputCode(e.target.value.toUpperCase())}
          placeholder={t.tracking.placeholder}
          className="flex-1 min-h-12 py-2.5 px-4 rounded-xl border border-[#18351E]/15 bg-[#FAFBF8] text-sm font-semibold uppercase tracking-wider focus:outline-none focus:border-[#075B20]"
        />
        <button
          type="submit"
          className="min-h-12 py-2.5 px-6 rounded-xl bg-[#075B20] hover:bg-[#054418] text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer shrink-0 leading-[1.9] overflow-visible"
        >
          <Search className="w-4 h-4 shrink-0" />
          <span>{t.tracking.searchBtn}</span>
        </button>
      </form>

      {/* Recent Codes */}
      {recentTrackingCodes.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#18351E]/70">
          <span className="font-semibold">{t.tracking.recentOrders}:</span>
          {recentTrackingCodes.map((code) => (
            <button
              key={code}
              type="button"
              dir="ltr"
              onClick={() => {
                setInputCode(code);
                setActiveCode(code);
              }}
              className="px-3 py-1.5 rounded-lg bg-white border border-[#18351E]/15 hover:border-[#075B20] text-[#075B20] font-bold tabular-nums cursor-pointer"
            >
              {code}
            </button>
          ))}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="bg-white border border-[#18351E]/10 rounded-2xl p-10 text-center text-sm text-[#18351E]/65">
          ...
        </div>
      )}

      {/* Not Found */}
      {!loading && notFound && activeCode && (
        <div className="bg-white border border-[#8B542C]/25 rounded-2xl p-8 text-center text-sm font-medium text-[#8B542C]">
          {t.tracking.notFound}
        </div>
      )}

      {/* Live Order Result */}
      {!loading && tracking && (
        <div className="bg-white border border-[#18351E]/10 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#18351E]/10">
            <div>
              <p className="text-xs text-[#18351E]/60">{t.confirmation.trackingCodeLabel}</p>
              <h2 className="text-xl font-bold text-[#075B20] tabular-nums" dir="ltr">
                {tracking.trackingCode}
              </h2>
            </div>
            <div className="text-xs font-semibold text-[#075B20] bg-[#EAF5E5] px-3 py-1.5 rounded-lg">
              {t.tracking.liveBadge}
            </div>
          </div>

          {tracking.orderStatus === 'cancelled' ? (
            <div className="p-5 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3 text-red-800 text-sm font-semibold">
              <ShieldAlert className="w-5 h-5 shrink-0" />
              <span>{t.tracking.cancelledTitle}</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              {ORDERED_STAGES.map((stage, idx) => {
                const Icon = stageIcons[idx];
                const reached = idx <= currentStageIndex;
                return (
                  <div
                    key={stage}
                    className={`p-3.5 rounded-xl border flex sm:flex-col items-center sm:text-center gap-3 sm:gap-2 transition-colors ${
                      reached
                        ? 'bg-[#EAF5E5]/70 border-[#075B20]/30 text-[#075B20]'
                        : 'bg-[#FAFBF8] border-[#18351E]/10 text-[#18351E]/45'
                    }`}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    <span className="text-xs font-bold">{t.statuses[stage]}</span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 text-sm">
            <div className="p-3.5 rounded-xl bg-[#FAFBF8] border border-[#18351E]/8">
              <p className="text-xs text-[#18351E]/60">{t.tracking.destination}</p>
              <p className="font-bold text-[#18351E] mt-1">
                {tracking.city}, {tracking.province}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FAFBF8] border border-[#18351E]/8">
              <p className="text-xs text-[#18351E]/60">{t.tracking.totalAmount}</p>
              <p className="font-bold text-[#075B20] tabular-nums mt-1">
                {tracking.totalPkr.toLocaleString()} {t.product.pkr}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FAFBF8] border border-[#18351E]/8">
              <p className="text-xs text-[#18351E]/60">{t.tracking.paymentMethod}</p>
              <p className="font-bold text-[#18351E] mt-1">
                {t.paymentMethods[tracking.paymentMethod]}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#FAFBF8] border border-[#18351E]/8">
              <p className="text-xs text-[#18351E]/60">{t.tracking.paymentStatus}</p>
              <p className="font-bold text-[#8B542C] mt-1">
                {t.paymentStatuses[tracking.paymentStatus]}
              </p>
            </div>
          </div>

          {(tracking.courierNoteUr || tracking.courierNoteEn) && (
            <div className="p-4 rounded-xl bg-[#EAF5E5]/50 border border-[#075B20]/15 text-sm">
              <p className="text-xs font-semibold text-[#075B20] mb-1">{t.tracking.courierNote}</p>
              <p className="text-[#18351E]">
                {lang === 'ur'
                  ? tracking.courierNoteUr || tracking.courierNoteEn
                  : tracking.courierNoteEn || tracking.courierNoteUr}
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
