import { useState } from 'react';
import { Edit3, Plus, Trash2, Upload, X } from 'lucide-react';
import { BUILTIN_IMAGES } from '../data/defaultData';
import {
  deleteCategoryAdmin,
  deleteProductAdmin,
  saveCategoryAdmin,
  saveProductAdmin,
} from '../firebase/storeService';
import type { Category, Language, Product, ProductVariant } from '../types';
import { compressImageFile } from '../utils/imageHelpers';
import { SafeImage } from './SafeImage';

interface AdminCatalogTabProps {
  lang: Language;
  mode: 'products' | 'categories';
  categories: Category[];
  products: Product[];
  onRefresh: () => Promise<void>;
}

export function AdminCatalogTab({
  lang,
  mode,
  categories,
  products,
  onRefresh,
}: AdminCatalogTabProps) {
  const [saving, setSaving] = useState(false);
  const [productFilter, setProductFilter] = useState<'live' | 'archived' | 'all'>('live');
  const [catDeleteError, setCatDeleteError] = useState('');

  // Category Form State
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [catSlug, setCatSlug] = useState('');
  const [catNameUr, setCatNameUr] = useState('');
  const [catNameEn, setCatNameEn] = useState('');
  const [catDescUr, setCatDescUr] = useState('');
  const [catDescEn, setCatDescEn] = useState('');
  const [catSortOrder, setCatSortOrder] = useState(1);
  const [catActive, setCatActive] = useState(true);

  // Product Form State
  const [editingProd, setEditingProd] = useState<Product | null>(null);
  const [prodModalOpen, setProdModalOpen] = useState(false);
  const [prodCategoryId, setProdCategoryId] = useState('');
  const [prodNameUr, setProdNameUr] = useState('');
  const [prodNameEn, setProdNameEn] = useState('');
  const [prodDescUr, setProdDescUr] = useState('');
  const [prodDescEn, setProdDescEn] = useState('');
  const [prodOriginUr, setProdOriginUr] = useState('');
  const [prodOriginEn, setProdOriginEn] = useState('');
  const [prodImages, setProdImages] = useState<string[]>([]);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [prodVariants, setProdVariants] = useState<ProductVariant[]>([
    { labelUr: '500 گرام', labelEn: '500g', weightGrams: 500, pricePkr: 1000, stock: 20 },
  ]);
  const [prodFeatured, setProdFeatured] = useState(true);
  const [prodDemo, setProdDemo] = useState(false);
  const [prodActive, setProdActive] = useState(true);
  const [formError, setFormError] = useState('');

  const openNewCategory = () => {
    setEditingCat(null);
    setCatSlug('');
    setCatNameUr('');
    setCatNameEn('');
    setCatDescUr('');
    setCatDescEn('');
    setCatSortOrder(categories.length + 1);
    setCatActive(true);
    setCatModalOpen(true);
  };

  const openEditCategory = (cat: Category) => {
    setEditingCat(cat);
    setCatSlug(cat.slug);
    setCatNameUr(cat.nameUr);
    setCatNameEn(cat.nameEn);
    setCatDescUr(cat.descriptionUr);
    setCatDescEn(cat.descriptionEn);
    setCatSortOrder(cat.sortOrder);
    setCatActive(cat.isActive);
    setCatModalOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const id = editingCat?.id || `cat-${Date.now()}`;
      await saveCategoryAdmin(
        {
          id,
          slug: catSlug || catNameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          nameUr: catNameUr,
          nameEn: catNameEn,
          descriptionUr: catDescUr,
          descriptionEn: catDescEn,
          sortOrder: catSortOrder,
          isActive: catActive,
          createdAt: editingCat?.createdAt,
        },
        !editingCat
      );
      setCatModalOpen(false);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const openNewProduct = () => {
    setEditingProd(null);
    setFormError('');
    setProdCategoryId(categories[0]?.id || 'cat-walnuts');
    setProdNameUr('');
    setProdNameEn('');
    setProdDescUr('');
    setProdDescEn('');
    setProdOriginUr('');
    setProdOriginEn('');
    setProdImages([BUILTIN_IMAGES.walnuts]);
    setProdVariants([
      { labelUr: '1 کلوگرام پیک', labelEn: '1kg Pack', weightGrams: 1000, pricePkr: 700, stock: 25 },
    ]);
    setProdFeatured(true);
    setProdDemo(false);
    setProdActive(true);
    setProdModalOpen(true);
  };

  const openEditProduct = (prod: Product) => {
    setEditingProd(prod);
    setFormError('');
    setProdCategoryId(prod.categoryId);
    setProdNameUr(prod.nameUr);
    setProdNameEn(prod.nameEn);
    setProdDescUr(prod.descriptionUr);
    setProdDescEn(prod.descriptionEn);
    setProdOriginUr(prod.originUr);
    setProdOriginEn(prod.originEn);
    setProdImages(prod.images.length > 0 ? prod.images : [BUILTIN_IMAGES.walnuts]);
    setProdVariants(prod.variants);
    setProdFeatured(prod.isFeatured);
    setProdDemo(prod.isDemo);
    setProdActive(prod.isActive);
    setProdModalOpen(true);
  };

  const handleUploadProdImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError('');
    try {
      const compressed = await compressImageFile(file, 1536, 220_000, { enforceAspect4x3: true });
      setProdImages((prev) => [...prev.slice(0, 7), compressed]);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Image upload failed');
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const cat = categories.find((c) => c.id === prodCategoryId);
    if (!cat) {
      setFormError('Please select a valid category (create/seed categories first).');
      return;
    }
    if (prodImages.length === 0) {
      setFormError('Please add at least one product image.');
      return;
    }
    if (prodVariants.length === 0) {
      setFormError('Please add at least one package variant.');
      return;
    }

    setSaving(true);
    try {
      const id = editingProd?.id || `prod-${Date.now()}`;
      const basePricePkr = prodVariants.reduce(
        (m, v) => Math.min(m, Number(v.pricePkr) || 0),
        Number(prodVariants[0].pricePkr) || 0
      );
      const totalStock = prodVariants.reduce((s, v) => s + (Number(v.stock) || 0), 0);

      await saveProductAdmin(
        {
          id,
          categoryId: cat.id,
          categorySlug: cat.slug,
          nameUr: prodNameUr,
          nameEn: prodNameEn,
          descriptionUr: prodDescUr,
          descriptionEn: prodDescEn,
          originUr: prodOriginUr,
          originEn: prodOriginEn,
          images: prodImages,
          variants: prodVariants,
          basePricePkr,
          totalStock,
          isFeatured: prodFeatured,
          isDemo: prodDemo,
          isActive: prodActive,
          createdAt: editingProd?.createdAt,
        },
        !editingProd
      );
      setProdModalOpen(false);
      await onRefresh();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  if (mode === 'categories') {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#18351E]">
            {lang === 'ur' ? 'اقسام کا انتظام' : 'Manage Categories'}
          </h2>
          <button
            type="button"
            onClick={openNewCategory}
            className="min-h-10 py-2 px-4 rounded-lg bg-[#075B20] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>{lang === 'ur' ? 'نئی قسم شامل کریں' : 'Add Category'}</span>
          </button>
        </div>

        {catDeleteError && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
            {catDeleteError}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {categories.map((cat) => {
            const catProductCount = products.filter(
              (p) => !p.isDemo && (p.categoryId === cat.id || p.categorySlug === cat.slug)
            ).length;
            return (
              <div
                key={cat.id}
                className="bg-white border border-[#18351E]/10 rounded-xl p-4 flex items-start justify-between gap-3"
              >
                <div>
                  <h3 className="font-bold text-[#075B20]">
                    {cat.nameUr} / {cat.nameEn}
                  </h3>
                  <p className="text-xs text-[#18351E]/60 mt-0.5">
                    slug: {cat.slug} · order: {cat.sortOrder} · {catProductCount}{' '}
                    {lang === 'ur' ? 'مصنوعات' : 'products'} ·{' '}
                    {cat.isActive ? 'Active' : 'Hidden'}
                  </p>
                  <p className="text-xs text-[#18351E]/75 mt-2">{cat.descriptionUr}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditCategory(cat)}
                    className="p-2 rounded-lg hover:bg-[#EAF5E5] text-[#075B20] cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (catProductCount > 0) {
                        setCatDeleteError(
                          lang === 'ur'
                            ? `قسم "${cat.nameUr}" میں ${catProductCount} فعال مصنوعات موجود ہیں، پہلے انہیں دوسری قسم میں منتقل کریں۔`
                            : `Category "${cat.nameEn}" still has ${catProductCount} active product(s). Move or reassign them first.`
                        );
                        return;
                      }
                      setCatDeleteError('');
                      await deleteCategoryAdmin(cat.id);
                      await onRefresh();
                    }}
                    className="p-2 rounded-lg hover:bg-red-50 text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {catModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <form
              onSubmit={handleSaveCategory}
              className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold">
                  {editingCat
                    ? lang === 'ur'
                      ? 'قسم میں ترمیم'
                      : 'Edit Category'
                    : lang === 'ur'
                    ? 'نئی قسم'
                    : 'New Category'}
                </h3>
                <button
                  type="button"
                  onClick={() => setCatModalOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-[#EAF5E5] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Urdu Name (اردو نام)"
                  value={catNameUr}
                  onChange={(e) => setCatNameUr(e.target.value)}
                  className="min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
                />
                <input
                  required
                  dir="ltr"
                  placeholder="English Name"
                  value={catNameEn}
                  onChange={(e) => setCatNameEn(e.target.value)}
                  className="min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
                />
                <input
                  required
                  dir="ltr"
                  placeholder="slug (e.g. walnuts)"
                  value={catSlug}
                  onChange={(e) => setCatSlug(e.target.value)}
                  className="min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
                />
                <input
                  type="number"
                  min={0}
                  value={catSortOrder}
                  onChange={(e) => setCatSortOrder(Number(e.target.value))}
                  className="min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
                />
              </div>
              <input
                placeholder="Urdu Description"
                value={catDescUr}
                onChange={(e) => setCatDescUr(e.target.value)}
                className="w-full min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
              />
              <input
                dir="ltr"
                placeholder="English Description"
                value={catDescEn}
                onChange={(e) => setCatDescEn(e.target.value)}
                className="w-full min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
              />

              <label className="flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={catActive}
                  onChange={(e) => setCatActive(e.target.checked)}
                />
                <span>{lang === 'ur' ? 'اسٹور پر فعال دکھائیں' : 'Active on storefront'}</span>
              </label>

              <div className="flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCatModalOpen(false)}
                  className="min-h-10 py-2 px-4 rounded-lg border border-[#18351E]/15 text-sm cursor-pointer"
                >
                  {lang === 'ur' ? 'منسوخ' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-10 py-2 px-5 rounded-lg bg-[#075B20] text-white text-sm font-bold cursor-pointer"
                >
                  {saving ? '...' : lang === 'ur' ? 'محفوظ کریں' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  // Products Mode
  const liveProducts = products.filter((p) => !p.isDemo && p.isActive);
  const archivedProducts = products.filter((p) => p.isDemo || !p.isActive);
  const displayedProducts =
    productFilter === 'live'
      ? liveProducts
      : productFilter === 'archived'
      ? archivedProducts
      : products;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-bold text-[#18351E]">
            {lang === 'ur' ? 'مصنوعات کا انتظام' : 'Manage Products'}
          </h2>
          <div className="inline-flex items-center gap-1 bg-[#EAF5E5]/60 p-1 rounded-lg border border-[#18351E]/10 text-xs">
            <button
              type="button"
              onClick={() => setProductFilter('live')}
              className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                productFilter === 'live' ? 'bg-[#075B20] text-white' : 'text-[#18351E]/75'
              }`}
            >
              {lang === 'ur' ? `لائیو (${liveProducts.length})` : `Live (${liveProducts.length})`}
            </button>
            {archivedProducts.length > 0 && (
              <button
                type="button"
                onClick={() => setProductFilter('archived')}
                className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                  productFilter === 'archived' ? 'bg-[#075B20] text-white' : 'text-[#18351E]/75'
                }`}
              >
                {lang === 'ur'
                  ? `آرکائیو (${archivedProducts.length})`
                  : `Archived (${archivedProducts.length})`}
              </button>
            )}
            <button
              type="button"
              onClick={() => setProductFilter('all')}
              className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                productFilter === 'all' ? 'bg-[#075B20] text-white' : 'text-[#18351E]/75'
              }`}
            >
              {lang === 'ur' ? `تمام (${products.length})` : `All (${products.length})`}
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={openNewProduct}
          className="min-h-10 py-2 px-4 rounded-lg bg-[#075B20] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>{lang === 'ur' ? 'نئی پروڈکٹ شامل کریں' : 'Add Product'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {displayedProducts.map((prod) => (
          <div
            key={prod.id}
            className="bg-white border border-[#18351E]/10 rounded-xl p-4 flex gap-3.5 items-start"
          >
            <div className="w-24 aspect-[4/3] rounded-lg overflow-hidden bg-[#FAFBF8] shrink-0">
              <SafeImage src={prod.images[0]} alt={prod.nameEn} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0 overflow-visible">
              <h3 className="font-bold text-sm text-[#18351E] leading-[2.0] overflow-visible">
                {prod.nameUr}
              </h3>
              <p className="text-xs text-[#18351E]/65 overflow-visible">{prod.nameEn}</p>
              <p className="text-xs font-semibold text-[#075B20] tabular-nums mt-1">
                From {prod.basePricePkr.toLocaleString()} PKR · Stock: {prod.totalStock}
                {prod.isFeatured ? ' · Featured' : ''}
                {prod.isDemo || !prod.isActive ? ' · Archived' : ''}
              </p>
              <div className="flex items-center gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => openEditProduct(prod)}
                  className="text-xs font-semibold text-[#075B20] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{lang === 'ur' ? 'ترمیم' : 'Edit'}</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteProductAdmin(prod.id);
                    await onRefresh();
                  }}
                  className="text-xs font-semibold text-red-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{lang === 'ur' ? 'حذف' : 'Delete'}</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {prodModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSaveProduct}
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#18351E]">
                {editingProd
                  ? lang === 'ur'
                    ? 'پروڈکٹ میں ترمیم'
                    : 'Edit Product'
                  : lang === 'ur'
                  ? 'نئی پروڈکٹ'
                  : 'New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setProdModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[#EAF5E5] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Category</label>
                <select
                  value={prodCategoryId}
                  onChange={(e) => setProdCategoryId(e.target.value)}
                  className="w-full min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameUr} ({c.nameEn})
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-wrap items-end gap-4 pb-2 text-xs font-semibold">
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={prodFeatured}
                    onChange={(e) => setProdFeatured(e.target.checked)}
                  />
                  <span>Featured</span>
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={prodActive}
                    onChange={(e) => setProdActive(e.target.checked)}
                  />
                  <span>Active</span>
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={prodDemo}
                    onChange={(e) => setProdDemo(e.target.checked)}
                  />
                  <span>Demo Label</span>
                </label>
              </div>

              <input
                required
                placeholder="Urdu Product Name"
                value={prodNameUr}
                onChange={(e) => setProdNameUr(e.target.value)}
                className="min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
              />
              <input
                required
                dir="ltr"
                placeholder="English Product Name"
                value={prodNameEn}
                onChange={(e) => setProdNameEn(e.target.value)}
                className="min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
              />
              <input
                placeholder="Origin (Urdu)"
                value={prodOriginUr}
                onChange={(e) => setProdOriginUr(e.target.value)}
                className="min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
              />
              <input
                dir="ltr"
                placeholder="Origin (English)"
                value={prodOriginEn}
                onChange={(e) => setProdOriginEn(e.target.value)}
                className="min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
              />
            </div>

            <textarea
              rows={2}
              placeholder="Urdu Description"
              value={prodDescUr}
              onChange={(e) => setProdDescUr(e.target.value)}
              className="w-full p-3 rounded-lg border border-[#18351E]/15 text-sm"
            />
            <textarea
              rows={2}
              dir="ltr"
              placeholder="English Description"
              value={prodDescEn}
              onChange={(e) => setProdDescEn(e.target.value)}
              className="w-full p-3 rounded-lg border border-[#18351E]/15 text-sm"
            />

            {/* Images */}
            <div className="space-y-2 border-t border-[#18351E]/10 pt-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#075B20]">
                  Product Images — Standard Size: 1536 × 1152 Pixels (4:3)
                </p>
                <span className="text-[11px] text-[#18351E]/60">
                  {lang === 'ur' ? 'اپ لوڈ پر خودکار 4:3 کراپ لاگو ہوگا' : 'Auto-cropped to 4:3 on upload'}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {prodImages.map((img, idx) => (
                  <div key={`${img.slice(0, 20)}-${idx}`} className="relative w-20 aspect-[4/3] rounded-lg overflow-hidden border">
                    <SafeImage src={img} alt="preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setProdImages((prev) => prev.filter((_, i) => i !== idx))}
                      className="absolute top-0.5 end-0.5 bg-black/70 text-white rounded-full p-0.5 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="min-h-9 py-1.5 px-3 rounded-lg border border-[#075B20] text-[#075B20] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5 shrink-0" />
                  <span>Upload Image</span>
                  <input type="file" accept="image/*" onChange={handleUploadProdImage} className="sr-only" />
                </label>
                <input
                  dir="ltr"
                  placeholder="Or paste image URL..."
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  className="flex-1 min-h-9 py-1.5 px-3 rounded-lg border border-[#18351E]/15 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newImageUrl.trim()) {
                      setProdImages((p) => [...p.slice(0, 7), newImageUrl.trim()]);
                      setNewImageUrl('');
                    }
                  }}
                  className="min-h-9 py-1.5 px-3 rounded-lg bg-[#EAF5E5] text-[#075B20] text-xs font-bold cursor-pointer"
                >
                  Add URL
                </button>
              </div>
            </div>

            {/* Variants */}
            <div className="space-y-2 border-t border-[#18351E]/10 pt-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#075B20]">Package Sizes & Prices (PKR)</p>
                <button
                  type="button"
                  onClick={() =>
                    setProdVariants((v) => [
                      ...v,
                      { labelUr: '1 کلوگرام', labelEn: '1kg', weightGrams: 1000, pricePkr: 1800, stock: 10 },
                    ])
                  }
                  className="text-xs font-bold text-[#075B20] hover:underline cursor-pointer"
                >
                  + Add Size
                </button>
              </div>
              <div className="space-y-2">
                {prodVariants.map((v, idx) => (
                  <div key={idx} className="grid grid-cols-2 sm:grid-cols-5 gap-2 items-center">
                    <input
                      placeholder="Label Ur"
                      value={v.labelUr}
                      onChange={(e) => {
                        const copy = [...prodVariants];
                        copy[idx] = { ...v, labelUr: e.target.value };
                        setProdVariants(copy);
                      }}
                      className="min-h-9 py-1.5 px-2 rounded border text-xs"
                    />
                    <input
                      dir="ltr"
                      placeholder="Label En"
                      value={v.labelEn}
                      onChange={(e) => {
                        const copy = [...prodVariants];
                        copy[idx] = { ...v, labelEn: e.target.value };
                        setProdVariants(copy);
                      }}
                      className="min-h-9 py-1.5 px-2 rounded border text-xs"
                    />
                    <input
                      type="number"
                      min={1}
                      placeholder="Grams"
                      value={v.weightGrams}
                      onChange={(e) => {
                        const copy = [...prodVariants];
                        copy[idx] = { ...v, weightGrams: Number(e.target.value) };
                        setProdVariants(copy);
                      }}
                      className="min-h-9 py-1.5 px-2 rounded border text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      placeholder="Price PKR"
                      value={v.pricePkr}
                      onChange={(e) => {
                        const copy = [...prodVariants];
                        copy[idx] = { ...v, pricePkr: Number(e.target.value) };
                        setProdVariants(copy);
                      }}
                      className="min-h-9 py-1.5 px-2 rounded border text-xs"
                    />
                    <div className="flex items-center gap-1 col-span-2 sm:col-span-1">
                      <input
                        type="number"
                        min={0}
                        placeholder="Stock"
                        value={v.stock}
                        onChange={(e) => {
                          const copy = [...prodVariants];
                          copy[idx] = { ...v, stock: Number(e.target.value) };
                          setProdVariants(copy);
                        }}
                        className="w-full min-h-9 py-1.5 px-2 rounded border text-xs"
                      />
                      {prodVariants.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setProdVariants((prev) => prev.filter((_, i) => i !== idx))}
                          className="text-red-700 p-1 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {formError && (
              <p className="text-xs text-red-700 bg-red-50 p-2.5 rounded-lg">{formError}</p>
            )}

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setProdModalOpen(false)}
                className="min-h-10 py-2 px-4 rounded-lg border border-[#18351E]/15 text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-10 py-2 px-6 rounded-lg bg-[#075B20] text-white text-sm font-bold cursor-pointer"
              >
                {saving ? '...' : 'Save Product'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
