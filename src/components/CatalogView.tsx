import { Search } from 'lucide-react';
import { getText } from '../i18n/translations';
import type { CartItem, Category, Language, Product } from '../types';
import { ProductCard } from './ProductCard';

interface CatalogViewProps {
  lang: Language;
  categories: Category[];
  products: Product[];
  cart: CartItem[];
  selectedCategorySlug: string;
  onSelectCategorySlug: (slug: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, variantIndex: number) => void;
  onUpdateQuantity: (productId: string, variantIndex: number, quantity: number) => void;
}

export function CatalogView({
  lang,
  categories,
  products,
  cart,
  selectedCategorySlug,
  onSelectCategorySlug,
  searchQuery,
  onSearchChange,
  onSelectProduct,
  onAddToCart,
  onUpdateQuantity,
}: CatalogViewProps) {
  const t = getText(lang);
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = products.filter((p) => {
    if (!p.isActive || p.isDemo) return false;
    if (selectedCategorySlug !== 'all' && p.categorySlug !== selectedCategorySlug) {
      return false;
    }
    if (normalizedQuery) {
      const hay = `${p.nameUr} ${p.nameEn} ${p.descriptionUr} ${p.descriptionEn} ${p.originUr} ${p.originEn}`.toLowerCase();
      return hay.includes(normalizedQuery);
    }
    return true;
  });

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="overflow-visible">
          <h1
            className={`text-2xl sm:text-3xl font-bold text-[#18351E] overflow-visible ${
              lang === 'ur' ? 'font-urdu-display leading-[2.3]' : 'font-en-display'
            }`}
          >
            {t.nav.allProducts}
          </h1>
          <p className="text-sm text-[#18351E]/65 mt-1 tabular-nums leading-[2.0] overflow-visible">
            {filtered.length} {lang === 'ur' ? 'مصنوعات دستیاب' : 'products'}
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-[#18351E]/45 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.nav.searchPlaceholder}
            className="w-full min-h-11 py-2 ps-10 pe-4 rounded-xl bg-white border border-[#18351E]/15 text-sm text-[#18351E] focus:outline-none focus:border-[#075B20]"
          />
        </div>
      </div>

      {/* Interactive Category Tabs (Flex-wrap + min-h + overflow-visible) */}
      <div className="flex flex-wrap items-center gap-2 pb-1 overflow-visible">
        <button
          type="button"
          onClick={() => onSelectCategorySlug('all')}
          className={`min-h-10 py-2 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer leading-[1.9] overflow-visible ${
            selectedCategorySlug === 'all'
              ? 'bg-[#075B20] text-white'
              : 'bg-white border border-[#18351E]/12 text-[#18351E] hover:bg-[#EAF5E5]'
          }`}
        >
          {t.product.allCategories}
        </button>

        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelectCategorySlug(cat.slug)}
            className={`min-h-10 py-2 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer leading-[1.9] overflow-visible ${
              selectedCategorySlug === cat.slug
                ? 'bg-[#075B20] text-white'
                : 'bg-white border border-[#18351E]/12 text-[#18351E] hover:bg-[#EAF5E5]'
            }`}
          >
            {lang === 'ur' ? cat.nameUr : cat.nameEn}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#18351E]/10 rounded-2xl p-10 text-center space-y-3">
          <p className="text-sm sm:text-base text-[#18351E]/75 leading-[2.0] overflow-visible">
            {normalizedQuery
              ? t.product.noResults
              : lang === 'ur'
              ? 'اس کیٹیگری میں فی الحال کوئی مصنوعات شامل نہیں ہیں۔ براہِ کرم تمام مصنوعات دیکھیں۔'
              : 'No products are currently listed in this category yet. Browse all available products.'}
          </p>
          <button
            type="button"
            onClick={() => {
              onSelectCategorySlug('all');
              onSearchChange('');
            }}
            className="min-h-10 py-2 px-5 rounded-xl bg-[#075B20] text-white text-sm font-semibold cursor-pointer"
          >
            {t.product.allCategories}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              lang={lang}
              cart={cart}
              onSelectProduct={onSelectProduct}
              onAddToCart={onAddToCart}
              onUpdateQuantity={onUpdateQuantity}
            />
          ))}
        </div>
      )}
    </section>
  );
}
