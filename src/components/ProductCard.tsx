import { Check, Minus, Plus, ShoppingCart } from 'lucide-react';
import { getText } from '../i18n/translations';
import type { CartItem, Language, Product } from '../types';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
  lang: Language;
  cart: CartItem[];
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, variantIndex: number) => void;
  onUpdateQuantity: (productId: string, variantIndex: number, quantity: number) => void;
}

export function ProductCard({
  product,
  lang,
  cart,
  onSelectProduct,
  onAddToCart,
  onUpdateQuantity,
}: ProductCardProps) {
  const t = getText(lang);
  const productCartItems = cart.filter((item) => item.productId === product.id && item.quantity > 0);
  const totalProductInCart = productCartItems.reduce((sum, item) => sum + item.quantity, 0);

  const variant0Item = productCartItems.find((item) => item.variantIndex === 0);
  const activeCartItem = variant0Item || productCartItems[0];
  const activeVariantIdx = activeCartItem ? activeCartItem.variantIndex : 0;
  const activeVariant = product.variants[activeVariantIdx] || product.variants[0];

  const activeQty = activeCartItem?.quantity ?? 0;
  const maxStock = activeVariant?.stock ?? product.totalStock;
  const displayName = lang === 'ur' ? product.nameUr : product.nameEn;
  const secondaryName = lang === 'ur' ? product.nameEn : product.nameUr;
  const variantLabel = activeVariant
    ? lang === 'ur'
      ? activeVariant.labelUr
      : activeVariant.labelEn
    : '';
  const price = activeVariant?.pricePkr ?? product.basePricePkr;
  const inStock = product.totalStock > 0;

  return (
    <article
      className={`group bg-white border rounded-2xl p-2 sm:p-2.5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-10px_rgba(7,91,32,0.16)] overflow-visible ${
        totalProductInCart > 0
          ? 'border-[#075B20]/40 shadow-[0_6px_20px_-10px_rgba(7,91,32,0.18)]'
          : 'border-[#18351E]/10 hover:border-[#075B20]/30'
      }`}
    >
      <div className="overflow-visible">
        {/* 4:3 Studio Product Photography + Live Cart Quantity Badge */}
        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          className="relative aspect-[4/3] w-full rounded-xl bg-[#F4F6F0] overflow-hidden cursor-pointer block"
        >
          <SafeImage
            src={product.images[0]}
            alt={`${product.nameUr} - ${product.nameEn}`}
            fallbackLabel={displayName}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />

          {totalProductInCart > 0 && (
            <span
              aria-label={`${totalProductInCart} ${t.product.inCartLabel}`}
              className="absolute top-2 end-2 min-w-7 h-7 px-2 rounded-full bg-[#075B20] text-white ring-2 ring-white shadow-md text-xs font-bold tabular-nums flex items-center justify-center transition-transform duration-150"
            >
              {totalProductInCart}
            </span>
          )}
        </button>

        {/* Product Info (No clipping line-clamp on Urdu Nastaliq) */}
        <div className="px-1.5 pt-2.5 space-y-1 overflow-visible">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-[#18351E]/65 overflow-visible leading-[1.9]">
            <span>{variantLabel}</span>
            <span aria-hidden="true">·</span>
            <span className={inStock ? 'text-[#075B20] font-semibold' : 'text-[#8B542C] font-semibold'}>
              {inStock ? t.product.inStock : t.product.outOfStock}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onSelectProduct(product)}
            className="text-start w-full cursor-pointer block overflow-visible"
          >
            <h3
              className={`text-sm sm:text-[15px] font-bold text-[#18351E] group-hover:text-[#075B20] transition-colors overflow-visible ${
                lang === 'ur' ? 'font-urdu-display leading-[2.2]' : 'leading-snug'
              }`}
            >
              {displayName}
            </h3>
            <p className="text-[11px] text-[#18351E]/60 mt-0.5 leading-[1.85] overflow-visible">
              {secondaryName}
            </p>
          </button>
        </div>
      </div>

      {/* Price & Single Unified Shopping Control */}
      <div className="px-1.5 pt-2.5 pb-1 mt-2 border-t border-[#18351E]/8 space-y-2 overflow-visible">
        <div className="flex flex-wrap items-baseline justify-between gap-1.5">
          <span className="text-sm sm:text-base font-bold text-[#075B20] tabular-nums">
            {price.toLocaleString()}{' '}
            <span className="text-[11px] font-semibold text-[#18351E]/70">{t.product.pkr}</span>
          </span>
          {product.variants.length > 1 && (
            <span className="text-[11px] text-[#18351E]/60 leading-[1.9] overflow-visible">
              {product.variants.length} {lang === 'ur' ? 'سائز' : 'sizes'}
            </span>
          )}
        </div>

        {activeQty === 0 ? (
          <button
            type="button"
            disabled={!inStock}
            onClick={() => onAddToCart(product, 0)}
            aria-label={`${t.product.addToCart} — ${displayName}`}
            className="w-full min-h-10 py-2 px-3 rounded-xl bg-[#075B20] hover:bg-[#054418] text-white disabled:opacity-40 disabled:cursor-not-allowed text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer leading-[1.85] overflow-visible shadow-xs"
          >
            <ShoppingCart className="w-4 h-4 shrink-0" />
            <span>{t.product.addToCart}</span>
          </button>
        ) : (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-1 text-[11px] font-semibold text-[#075B20] leading-[1.7] overflow-visible">
              <span className="inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span>{t.product.addedToCart}</span>
              </span>
              {totalProductInCart > activeQty && (
                <span className="text-[#18351E]/65 tabular-nums">
                  ({totalProductInCart} {t.product.inCartLabel})
                </span>
              )}
            </div>

            <div className="w-full min-h-10 rounded-xl bg-[#EAF5E5] border border-[#075B20]/30 flex items-center justify-between overflow-hidden">
              <button
                type="button"
                onClick={() => onUpdateQuantity(product.id, activeVariantIdx, activeQty - 1)}
                aria-label={`${t.product.decreaseQty} — ${displayName}`}
                className="min-w-10 min-h-10 px-3 flex items-center justify-center bg-[#075B20] hover:bg-[#054418] text-white transition-colors cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>

              <span
                aria-live="polite"
                className="flex-1 text-center text-sm font-bold text-[#18351E] tabular-nums select-none px-2"
              >
                {activeQty}
              </span>

              <button
                type="button"
                disabled={activeQty >= maxStock}
                onClick={() => onUpdateQuantity(product.id, activeVariantIdx, activeQty + 1)}
                aria-label={`${t.product.increaseQty} — ${displayName}`}
                className="min-w-10 min-h-10 px-3 flex items-center justify-center bg-[#075B20] hover:bg-[#054418] text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
