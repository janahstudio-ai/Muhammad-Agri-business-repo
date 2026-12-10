import { useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  MessageCircle,
  Package,
  Search,
  Trash2,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import {
  deleteOrderAdmin,
  fetchOrderReceiptAdmin,
  updateOrderAdmin,
} from '../firebase/storeService';
import { getText } from '../i18n/translations';
import type { Language, Order, OrderStatus, PaymentStatus } from '../types';

interface AdminOrdersTabProps {
  lang: Language;
  orders: Order[];
  onRefresh: () => Promise<void>;
}

export function AdminOrdersTab({ lang, orders, onRefresh }: AdminOrdersTabProps) {
  const t = getText(lang);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [paymentFilter, setPaymentFilter] = useState<'all' | PaymentStatus>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'last7' | 'last30'>('all');
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [orderStatus, setOrderStatus] = useState<OrderStatus>('pending');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('unpaid');
  const [courierNoteUr, setCourierNoteUr] = useState('');
  const [courierNoteEn, setCourierNoteEn] = useState('');
  const [saving, setSaving] = useState(false);
  const [receiptModal, setReceiptModal] = useState<{
    orderCode: string;
    dataUrl: string;
    fileName: string;
  } | null>(null);
  const [receiptLoading, setReceiptLoading] = useState(false);

  const isWithinDateFilter = (dateVal: unknown) => {
    if (dateFilter === 'all') return true;
    if (!dateVal) return true;
    let orderDate: Date | null = null;
    if (typeof dateVal === 'string' || typeof dateVal === 'number') {
      orderDate = new Date(dateVal);
    } else if (
      dateVal &&
      typeof dateVal === 'object' &&
      'toDate' in dateVal &&
      typeof (dateVal as { toDate: () => Date }).toDate === 'function'
    ) {
      orderDate = (dateVal as { toDate: () => Date }).toDate();
    }
    if (!orderDate || isNaN(orderDate.getTime())) return true;
    const now = new Date();
    if (dateFilter === 'today') {
      return (
        orderDate.getFullYear() === now.getFullYear() &&
        orderDate.getMonth() === now.getMonth() &&
        orderDate.getDate() === now.getDate()
      );
    }
    const diffMs = now.getTime() - orderDate.getTime();
    if (dateFilter === 'last7') {
      return diffMs <= 7 * 24 * 60 * 60 * 1000;
    }
    if (dateFilter === 'last30') {
      return diffMs <= 30 * 24 * 60 * 60 * 1000;
    }
    return true;
  };

  const filtered = orders.filter((o) => {
    if (statusFilter !== 'all' && o.orderStatus !== statusFilter) return false;
    if (paymentFilter !== 'all' && o.paymentStatus !== paymentFilter) return false;
    if (!isWithinDateFilter(o.createdAt)) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const hay = `${o.trackingCode} ${o.customerName} ${o.mobile} ${o.city} ${o.transactionRef}`.toLowerCase();
      return hay.includes(q);
    }
    return true;
  });

  const openCustomerWhatsApp = (order: Order) => {
    let raw = order.mobile.replace(/[^0-9]/g, '');
    if (raw.startsWith('0')) {
      raw = '92' + raw.slice(1);
    } else if (raw.startsWith('0092')) {
      raw = raw.slice(2);
    } else if (!raw.startsWith('92')) {
      raw = '92' + raw;
    }

    const statusLabel = t.statuses[order.orderStatus];
    const text =
      lang === 'ur'
        ? `السلام علیکم ${order.customerName} صاحب!\nمحمد ایگری بزنس کی جانب سے آپ کے آرڈر کا اپ ڈیٹ:\n\n` +
          `• ٹریکنگ کوڈ: ${order.trackingCode}\n` +
          `• موجودہ اسٹیٹس: ${statusLabel}\n` +
          `• کل رقم: ${order.totalPkr.toLocaleString()} روپے\n` +
          `• ترسیلی پتہ: ${order.address}، ${order.city}\n\n` +
          `اگر آپ کا کوئی سوال ہو تو آپ ہم سے رابطہ کر سکتے ہیں۔ شکریہ!`
        : `Assalam-o-Alaikum ${order.customerName}!\nUpdate regarding your Muhammad Agri Business Order:\n\n` +
          `• Tracking Code: ${order.trackingCode}\n` +
          `• Current Status: ${statusLabel}\n` +
          `• Total Amount: ${order.totalPkr.toLocaleString()} PKR\n` +
          `• Delivery Address: ${order.address}, ${order.city}\n\n` +
          `Thank you for choosing Muhammad Agri Business!`;

    const url = `https://wa.me/${raw}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const handleQuickStatusChange = async (order: Order, nextStatus: OrderStatus) => {
    setSaving(true);
    try {
      await updateOrderAdmin(order, {
        orderStatus: nextStatus,
        paymentStatus: order.paymentStatus,
        courierNoteUr: order.courierNoteUr,
        courierNoteEn: order.courierNoteEn,
      });
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (order: Order) => {
    setEditingOrder(order);
    setOrderStatus(order.orderStatus);
    setPaymentStatus(order.paymentStatus);
    setCourierNoteUr(order.courierNoteUr || '');
    setCourierNoteEn(order.courierNoteEn || '');
  };

  const handleSaveOrder = async () => {
    if (!editingOrder) return;
    setSaving(true);
    try {
      await updateOrderAdmin(editingOrder, {
        orderStatus,
        paymentStatus,
        courierNoteUr,
        courierNoteEn,
      });
      setEditingOrder(null);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleQuickVerify = async (order: Order, nextPay: PaymentStatus) => {
    setSaving(true);
    try {
      await updateOrderAdmin(order, {
        orderStatus:
          nextPay === 'verified' && order.orderStatus === 'pending'
            ? 'confirmed'
            : order.orderStatus,
        paymentStatus: nextPay,
        courierNoteUr: order.courierNoteUr,
        courierNoteEn: order.courierNoteEn,
      });
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleViewReceipt = async (order: Order) => {
    setReceiptLoading(true);
    try {
      const rec = await fetchOrderReceiptAdmin(order.id);
      if (rec) {
        setReceiptModal({
          orderCode: order.trackingCode,
          dataUrl: rec.receiptDataUrl,
          fileName: rec.fileName,
        });
      }
    } finally {
      setReceiptLoading(false);
    }
  };

  const handleDeleteOrder = async (order: Order) => {
    setSaving(true);
    try {
      await deleteOrderAdmin(order.id, order.trackingCode);
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Filters Bar */}
      <div className="bg-white border border-[#18351E]/10 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-[#18351E]/45 absolute top-1/2 -translate-y-1/2 start-3" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              lang === 'ur'
                ? 'ٹریکنگ کوڈ، نام، فون یا شہر تلاش کریں...'
                : 'Search tracking code, customer, phone, city...'
            }
            className="w-full min-h-10 py-2 ps-9 pe-3 rounded-lg border border-[#18351E]/15 text-sm"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | OrderStatus)}
          className="min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm bg-white"
        >
          <option value="all">{lang === 'ur' ? 'تمام آرڈر اسٹیٹس' : 'All Order Statuses'}</option>
          {(Object.keys(t.statuses) as OrderStatus[]).map((st) => (
            <option key={st} value={st}>
              {t.statuses[st]}
            </option>
          ))}
        </select>

        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value as 'all' | PaymentStatus)}
          className="min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm bg-white"
        >
          <option value="all">
            {lang === 'ur' ? 'تمام ادائیگی اسٹیٹس' : 'All Payment Statuses'}
          </option>
          {(Object.keys(t.paymentStatuses) as PaymentStatus[]).map((ps) => (
            <option key={ps} value={ps}>
              {t.paymentStatuses[ps]}
            </option>
          ))}
        </select>

        <select
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value as 'all' | 'today' | 'last7' | 'last30')}
          className="min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm bg-white"
        >
          <option value="all">{lang === 'ur' ? 'تمام تاریخیں' : 'All Dates'}</option>
          <option value="today">{lang === 'ur' ? 'آج کے آرڈرز' : 'Today'}</option>
          <option value="last7">{lang === 'ur' ? 'گزشتہ 7 دن' : 'Last 7 Days'}</option>
          <option value="last30">{lang === 'ur' ? 'گزشتہ 30 دن' : 'Last 30 Days'}</option>
        </select>
      </div>

      {/* Orders List */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#18351E]/10 rounded-xl p-10 text-center text-sm text-[#18351E]/65">
          {lang === 'ur' ? 'کوئی آرڈر موجود نہیں ہے۔' : 'No matching orders found.'}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => (
            <div
              key={order.id}
              className="bg-white border border-[#18351E]/10 rounded-xl p-4 sm:p-5 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-bold text-[#075B20] tabular-nums" dir="ltr">
                      {order.trackingCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-bold text-[#18351E]">{order.customerName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums text-[#18351E]/75" dir="ltr">
                      {order.mobile}
                    </span>
                  </div>
                  <p className="text-xs text-[#18351E]/70 mt-1">
                    {order.address} — {order.city}, {order.province}
                  </p>
                  {order.notes && (
                    <p className="text-xs text-[#8B542C] mt-1">
                      {lang === 'ur' ? 'نوٹ:' : 'Note:'} {order.notes}
                    </p>
                  )}
                </div>

                <div className="text-end">
                  <p className="text-base font-bold text-[#075B20] tabular-nums">
                    {order.totalPkr.toLocaleString()} PKR
                  </p>
                  <p className="text-xs text-[#18351E]/70">
                    {t.paymentMethods[order.paymentMethod]} · {t.paymentStatuses[order.paymentStatus]}
                  </p>
                  <p className="text-xs font-semibold text-[#18351E] mt-0.5">
                    {t.statuses[order.orderStatus]}
                  </p>
                </div>
              </div>

              {/* Items Summary */}
              <div className="bg-[#FAFBF8] rounded-lg p-3 text-xs space-y-1">
                {order.items.map((item, i) => (
                  <div key={`${item.productId}-${i}`} className="flex justify-between gap-2">
                    <span>
                      {lang === 'ur' ? item.nameUr : item.nameEn} (
                      {lang === 'ur' ? item.variantLabelUr : item.variantLabelEn}) × {item.quantity}
                    </span>
                    <span className="tabular-nums font-semibold">
                      {item.lineTotalPkr.toLocaleString()} PKR
                    </span>
                  </div>
                ))}
                {order.transactionRef && (
                  <div className="pt-1.5 border-t border-[#18351E]/10 text-[#8B542C] font-semibold">
                    {lang === 'ur' ? 'ٹرانزیکشن ریفرنس:' : 'Transaction Ref:'}{' '}
                    <span dir="ltr">{order.transactionRef}</span>
                  </div>
                )}
                {order.courierNoteUr && (
                  <div className="pt-1 text-[#075B20]">
                    <span className="font-semibold">{lang === 'ur' ? 'کورئیر نوٹ:' : 'Courier Note:'}</span> {order.courierNoteUr}
                  </div>
                )}
              </div>

              {/* Quick Actions & Status Workflow */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#18351E]/10">
                <div className="flex flex-wrap items-center gap-2">
                  {/* WhatsApp Customer direct message */}
                  <button
                    type="button"
                    onClick={() => openCustomerWhatsApp(order)}
                    className="min-h-9 py-1.5 px-3 rounded-lg bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                    title={lang === 'ur' ? 'کسٹمر کو واٹس ایپ میسج بھیجیں' : 'Send WhatsApp update to customer'}
                  >
                    <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{lang === 'ur' ? 'کسٹمر واٹس ایپ' : 'WhatsApp Customer'}</span>
                  </button>

                  {/* Quick Status Workflow Progress */}
                  {order.orderStatus === 'pending' && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleQuickStatusChange(order, 'confirmed')}
                      className="min-h-9 py-1.5 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>{lang === 'ur' ? 'تصدیق کریں' : 'Confirm Order'}</span>
                    </button>
                  )}

                  {order.orderStatus === 'confirmed' && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleQuickStatusChange(order, 'packing')}
                      className="min-h-9 py-1.5 px-3 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Package className="w-3.5 h-3.5 shrink-0" />
                      <span>{lang === 'ur' ? 'پیکنگ میں منتقل' : 'Move to Packing'}</span>
                    </button>
                  )}

                  {order.orderStatus === 'packing' && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleQuickStatusChange(order, 'shipped')}
                      className="min-h-9 py-1.5 px-3 rounded-lg bg-purple-700 hover:bg-purple-800 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Truck className="w-3.5 h-3.5 shrink-0" />
                      <span>{lang === 'ur' ? 'روانہ کریں' : 'Mark Shipped'}</span>
                    </button>
                  )}

                  {order.orderStatus === 'shipped' && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleQuickStatusChange(order, 'delivered')}
                      className="min-h-9 py-1.5 px-3 rounded-lg bg-[#075B20] hover:bg-[#054418] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{lang === 'ur' ? 'ڈیلیور ہو گیا' : 'Mark Delivered'}</span>
                    </button>
                  )}

                  {order.orderStatus !== 'cancelled' && order.orderStatus !== 'delivered' && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleQuickStatusChange(order, 'cancelled')}
                      className="min-h-9 py-1.5 px-2.5 rounded-lg border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-semibold cursor-pointer"
                    >
                      {lang === 'ur' ? 'منسوخ' : 'Cancel'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => openEdit(order)}
                    className="min-h-9 py-1.5 px-3 rounded-lg border border-[#18351E]/20 text-[#18351E] text-xs font-semibold hover:bg-[#FAFBF8] cursor-pointer"
                  >
                    {lang === 'ur' ? 'ترمیم / ٹریکنگ' : 'Edit / Tracking'}
                  </button>

                  {order.paymentMethod !== 'cod' &&
                    order.paymentStatus === 'awaiting_verification' && (
                      <>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleQuickVerify(order, 'verified')}
                          className="min-h-9 py-1.5 px-3 rounded-lg bg-[#38A923] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>{lang === 'ur' ? 'ادائیگی تصدیق' : 'Verify Pay'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleQuickVerify(order, 'rejected')}
                          className="min-h-9 py-1.5 px-3 rounded-lg border border-red-300 text-red-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{lang === 'ur' ? 'مسترد' : 'Reject Pay'}</span>
                        </button>
                      </>
                    )}

                  {order.hasReceipt && (
                    <button
                      type="button"
                      disabled={receiptLoading}
                      onClick={() => handleViewReceipt(order)}
                      className="min-h-9 py-1.5 px-3 rounded-lg border border-[#18351E]/20 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#EAF5E5] cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 shrink-0" />
                      <span>{lang === 'ur' ? 'رسید دیکھیں' : 'View Receipt'}</span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleDeleteOrder(order)}
                  className="min-h-9 py-1.5 px-3 rounded-lg text-xs text-red-700 hover:bg-red-50 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{lang === 'ur' ? 'حذف کریں' : 'Delete'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Update Order Modal */}
      {editingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#18351E]">
                {editingOrder.trackingCode} — {editingOrder.customerName}
              </h3>
              <button
                type="button"
                onClick={() => setEditingOrder(null)}
                className="p-1.5 rounded-lg hover:bg-[#EAF5E5] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  {lang === 'ur' ? 'آرڈر اسٹیٹس' : 'Order Status'}
                </label>
                <select
                  value={orderStatus}
                  onChange={(e) => setOrderStatus(e.target.value as OrderStatus)}
                  className="w-full min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
                >
                  {(Object.keys(t.statuses) as OrderStatus[]).map((st) => (
                    <option key={st} value={st}>
                      {t.statuses[st]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  {lang === 'ur' ? 'ادائیگی اسٹیٹس' : 'Payment Status'}
                </label>
                <select
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                  className="w-full min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
                >
                  {(Object.keys(t.paymentStatuses) as PaymentStatus[]).map((ps) => (
                    <option key={ps} value={ps}>
                      {t.paymentStatuses[ps]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                {lang === 'ur' ? 'کورئیر / ٹریکنگ نوٹ (اردو)' : 'Courier / Tracking Note (Urdu)'}
              </label>
              <input
                type="text"
                maxLength={240}
                value={courierNoteUr}
                onChange={(e) => setCourierNoteUr(e.target.value)}
                placeholder="مثلاً: پارسل TCS کے ذریعے روانہ کر دیا گیا ہے"
                className="w-full min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                {lang === 'ur'
                  ? 'کورئیر / ٹریکنگ نوٹ (انگریزی)'
                  : 'Courier / Tracking Note (English)'}
              </label>
              <input
                type="text"
                dir="ltr"
                maxLength={240}
                value={courierNoteEn}
                onChange={(e) => setCourierNoteEn(e.target.value)}
                placeholder="e.g. Dispatched via TCS Tracking #..."
                className="w-full min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm"
              />
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingOrder(null)}
                className="min-h-10 py-2 px-4 rounded-lg border border-[#18351E]/15 text-sm font-semibold cursor-pointer"
              >
                {lang === 'ur' ? 'منسوخ' : 'Cancel'}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveOrder}
                className="min-h-10 py-2 px-5 rounded-lg bg-[#075B20] text-white text-sm font-bold cursor-pointer"
              >
                {saving ? '...' : lang === 'ur' ? 'محفوظ کریں' : 'Save Update'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Receipt Preview Modal */}
      {receiptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#18351E]">
                {receiptModal.orderCode} — {receiptModal.fileName}
              </h3>
              <button
                type="button"
                onClick={() => setReceiptModal(null)}
                className="p-1.5 rounded-lg hover:bg-[#EAF5E5] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="max-h-[70vh] overflow-auto rounded-xl border border-[#18351E]/10 bg-[#FAFBF8] p-2">
              <img
                src={receiptModal.dataUrl}
                alt={receiptModal.fileName}
                className="w-full h-auto object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
