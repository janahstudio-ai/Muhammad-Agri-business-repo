import { Minus, Plus, Trash2, X } from 'lucide-react';
import { getText } from '../i18n/translations';
import type { CartItem, Language, PublicStoreSettings } from '../types';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  items: CartItem[];
  settings: PublicStoreSettings;
  onUpdateQuantity: (productId: string, variantIndex: number, quantity: number) => void;
  onRemoveItem: (productId: string, variantIndex: number) => void;
  onCheckout: () => void;
  onBrowseCatalog: () => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  lang,
  items,
  settings,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
  onBrowseCatalog,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const t = getText(lang);
  const subtotal = items.reduce((sum, item) => sum + item.pricePkr * item.quantity, 0);
  const isFreeDelivery =
    subtotal > 0 &&
    settings.freeDeliveryThresholdPkr > 0 &&
    subtotal >= settings.freeDeliveryThresholdPkr;
  const deliveryCharge = items.length === 0 ? 0 : isFreeDelivery ? 0 : settings.deliveryChargesPkr;
  const total = subtotal + deliveryCharge;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <aside
        role="dialog"
        aria-label={t.cart.title}
        className="relative w-full max-w-md bg-white min-h-full max-h-full flex flex-col shadow-2xl border-s border-[#18351E]/10"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#18351E]/10 flex items-center justify-between gap-2">
          <h2
            className={`text-lg font-bold text-[#18351E] overflow-visible ${
              lang === 'ur' ? 'font-urdu-display leading-[2.2]' : ''
            }`}
          >
            {t.cart.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="min-w-9 min-h-9 p-2 rounded-lg hover:bg-[#EAF5E5] flex items-center justify-center text-[#18351E] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <p className="text-sm text-[#18351E]/75 leading-[2.0] overflow-visible">
                {t.cart.empty}
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBrowseCatalog();
                }}
                className="min-h-10 py-2 px-5 rounded-xl bg-[#075B20] text-white text-sm font-semibold cursor-pointer"
              >
                {t.cart.browseProducts}
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.productId}-${item.variantIndex}`}
                className="flex gap-3 pb-4 border-b border-[#18351E]/10 overflow-visible"
              >
                <div className="w-20 h-16 rounded-xl overflow-hidden bg-[#F5F7F2] shrink-0">
                  <SafeImage
                    src={item.image}
                    alt={lang === 'ur' ? item.nameUr : item.nameEn}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-1.5 overflow-visible">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#18351E] leading-[2.0] overflow-visible">
                      {lang === 'ur' ? item.nameUr : item.nameEn}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.productId, item.variantIndex)}
                      aria-label={t.cart.remove}
                      className="text-[#8B542C] hover:text-red-700 p-1 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-[#18351E]/65 leading-[1.9] overflow-visible">
                    {lang === 'ur' ? item.variantLabelUr : item.variantLabelEn} ·{' '}
                    <span className="tabular-nums font-semibold text-[#075B20]">
                      {item.pricePkr.toLocaleString()} {t.product.pkr}
                    </span>
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="inline-flex items-center border border-[#18351E]/15 rounded-lg">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateQuantity(item.productId, item.variantIndex, item.quantity - 1)
                        }
                        aria-label={t.product.decreaseQty}
                        className="min-w-8 min-h-8 p-1.5 flex items-center justify-center hover:bg-[#EAF5E5] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="min-w-8 text-center text-xs font-bold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={item.quantity >= item.maxStock}
                        onClick={() =>
                          onUpdateQuantity(item.productId, item.variantIndex, item.quantity + 1)
                        }
                        aria-label={t.product.increaseQty}
                        className="min-w-8 min-h-8 p-1.5 flex items-center justify-center hover:bg-[#EAF5E5] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="text-sm font-bold text-[#18351E] tabular-nums">
                      {(item.pricePkr * item.quantity).toLocaleString()} {t.product.pkr}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Totals */}
        {items.length > 0 && (
          <div className="p-5 bg-[#FAFBF8] border-t border-[#18351E]/10 space-y-3 overflow-visible">
            {isFreeDelivery && (
              <p className="text-xs font-semibold text-[#075B20] bg-[#EAF5E5] px-3 py-2 rounded-xl leading-[1.9] overflow-visible">
                {t.cart.freeDeliveryBanner}
              </p>
            )}

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between gap-2 text-[#18351E]/75">
                <span>{t.cart.subtotal}</span>
                <span className="tabular-nums font-semibold shrink-0">
                  {subtotal.toLocaleString()} {t.product.pkr}
                </span>
              </div>
              <div className="flex justify-between gap-2 text-[#18351E]/75">
                <span>{t.cart.delivery}</span>
                <span className="tabular-nums font-semibold shrink-0">
                  {deliveryCharge === 0
                    ? t.cart.free
                    : `${deliveryCharge.toLocaleString()} ${t.product.pkr}`}
                </span>
              </div>
              <div className="flex justify-between gap-2 text-base font-bold text-[#18351E] pt-2 border-t border-[#18351E]/10">
                <span>{t.cart.total}</span>
                <span className="tabular-nums text-[#075B20] shrink-0">
                  {total.toLocaleString()} {t.product.pkr}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onCheckout();
              }}
              className="w-full min-h-11 py-2.5 px-4 rounded-xl bg-[#075B20] hover:bg-[#054418] text-white font-bold text-sm transition-colors cursor-pointer leading-[1.9] overflow-visible"
            >
              {t.cart.proceedCheckout}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
