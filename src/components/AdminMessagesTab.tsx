import { useState } from 'react';
import { Check, CheckCheck, Mail, MessageCircle, Phone, Search, Trash2 } from 'lucide-react';
import {
  deleteContactMessageAdmin,
  updateContactMessageStatusAdmin,
} from '../firebase/storeService';
import type { ContactMessage, ContactMessageStatus, Language } from '../types';
import { getWhatsAppDirectUrl } from '../utils/whatsappHelper';

interface AdminMessagesTabProps {
  lang: Language;
  messages: ContactMessage[];
}

function formatCreatedAt(val: unknown): string {
  if (!val || typeof val !== 'object') return '';
  const obj = val as { toDate?: () => Date; seconds?: number };
  let date: Date | null = null;
  if (typeof obj.toDate === 'function') {
    date = obj.toDate();
  } else if (typeof obj.seconds === 'number') {
    date = new Date(obj.seconds * 1000);
  }
  if (!date || Number.isNaN(date.getTime())) return '';
  return date.toLocaleString();
}

export function AdminMessagesTab({ lang, messages }: AdminMessagesTabProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ContactMessageStatus>('all');
  const [busyId, setBusyId] = useState('');

  const filtered = messages.filter((m) => {
    if (statusFilter !== 'all' && m.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return `${m.name} ${m.phone} ${m.email} ${m.message}`.toLowerCase().includes(q);
    }
    return true;
  });

  const handleStatus = async (id: string, status: ContactMessageStatus) => {
    setBusyId(id);
    try {
      await updateContactMessageStatusAdmin(id, status);
    } finally {
      setBusyId('');
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      await deleteContactMessageAdmin(id);
    } finally {
      setBusyId('');
    }
  };

  const buildReplyWhatsAppUrl = (msg: ContactMessage) => {
    let digits = msg.phone.replace(/[^0-9]/g, '');
    if (digits.startsWith('0')) {
      digits = `92${digits.slice(1)}`;
    } else if (digits.startsWith('0092')) {
      digits = digits.slice(2);
    } else if (!digits.startsWith('92')) {
      digits = `92${digits}`;
    }
    const replyText =
      lang === 'ur'
        ? `السلام علیکم ${msg.name} صاحب! محمد ایگری بزنس کی جانب سے آپ کے رابطہ پیغام کے جواب میں حاضر ہیں۔`
        : `Assalam-o-Alaikum ${msg.name}! Replying from Muhammad Agri Business regarding your inquiry.`;
    return getWhatsAppDirectUrl(replyText, digits);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#18351E]/10 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative sm:col-span-2">
          <Search className="w-4 h-4 text-[#18351E]/45 absolute top-1/2 -translate-y-1/2 start-3" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              lang === 'ur'
                ? 'نام، فون، ای میل یا پیغام تلاش کریں...'
                : 'Search name, phone, email, or message...'
            }
            className="w-full min-h-10 py-2 ps-9 pe-3 rounded-lg border border-[#18351E]/15 text-sm"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | ContactMessageStatus)}
          className="min-h-10 py-2 px-3 rounded-lg border border-[#18351E]/15 text-sm bg-white"
        >
          <option value="all">{lang === 'ur' ? 'تمام پیغامات' : 'All Messages'}</option>
          <option value="new">{lang === 'ur' ? 'نئے پیغامات' : 'New'}</option>
          <option value="read">{lang === 'ur' ? 'پڑھے گئے' : 'Read'}</option>
          <option value="replied">{lang === 'ur' ? 'جواب شدہ' : 'Replied'}</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#18351E]/10 rounded-xl p-10 text-center text-sm text-[#18351E]/65">
          {lang === 'ur' ? 'ابھی کوئی رابطہ پیغام موجود نہیں ہے۔' : 'No contact inquiries found.'}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((msg) => {
            const isBusy = busyId === msg.id;
            const channelLabel =
              msg.channelPreference === 'both'
                ? lang === 'ur'
                  ? 'واٹس ایپ + ای میل'
                  : 'WhatsApp + Email'
                : msg.channelPreference === 'whatsapp'
                ? lang === 'ur'
                  ? 'واٹس ایپ'
                  : 'WhatsApp'
                : lang === 'ur'
                ? 'ای میل'
                : 'Email';

            const statusBadge =
              msg.status === 'new'
                ? 'bg-amber-100 text-amber-900'
                : msg.status === 'read'
                ? 'bg-blue-100 text-blue-900'
                : 'bg-emerald-100 text-emerald-900';

            const statusText =
              msg.status === 'new'
                ? lang === 'ur'
                  ? 'نیا پیغام'
                  : 'New'
                : msg.status === 'read'
                ? lang === 'ur'
                  ? 'پڑھا گیا'
                  : 'Read'
                : lang === 'ur'
                ? 'جواب دیا گیا'
                : 'Replied';

            return (
              <div
                key={msg.id}
                className={`bg-white rounded-xl p-4 sm:p-5 space-y-3 border ${
                  msg.status === 'new' ? 'border-amber-300 shadow-xs' : 'border-[#18351E]/10'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="font-bold text-[#18351E]">{msg.name}</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${statusBadge}`}>
                        {statusText}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EAF5E5] text-[#075B20]">
                        {channelLabel}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#18351E]/75">
                      <a
                        href={`tel:${msg.phone.replace(/\s+/g, '')}`}
                        dir="ltr"
                        className="inline-flex items-center gap-1 hover:text-[#075B20] tabular-nums font-medium"
                      >
                        <Phone className="w-3.5 h-3.5 text-[#075B20]" />
                        <span>{msg.phone}</span>
                      </a>
                      {msg.email && (
                        <a
                          href={`mailto:${msg.email}`}
                          dir="ltr"
                          className="inline-flex items-center gap-1 hover:text-[#075B20]"
                        >
                          <Mail className="w-3.5 h-3.5 text-[#075B20]" />
                          <span>{msg.email}</span>
                        </a>
                      )}
                    </div>
                  </div>

                  <p className="text-[11px] text-[#18351E]/55 tabular-nums" dir="ltr">
                    {formatCreatedAt(msg.createdAt)}
                  </p>
                </div>

                <div className="bg-[#FAFBF8] rounded-lg p-3.5 text-xs sm:text-sm text-[#18351E] whitespace-pre-wrap leading-[1.95]">
                  {msg.message}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#18351E]/10">
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={buildReplyWhatsAppUrl(msg)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-9 py-1.5 px-3 rounded-lg bg-[#25D366] hover:bg-[#1fba58] text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{lang === 'ur' ? 'واٹس ایپ پر جواب دیں' : 'Reply on WhatsApp'}</span>
                    </a>

                    {msg.email && (
                      <a
                        href={`mailto:${msg.email}?subject=${encodeURIComponent(
                          'Muhammad Agri Business - Reply'
                        )}`}
                        className="min-h-9 py-1.5 px-3 rounded-lg border border-[#18351E]/20 text-[#18351E] hover:bg-[#FAFBF8] text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <Mail className="w-3.5 h-3.5 shrink-0" />
                        <span>{lang === 'ur' ? 'ای میل جواب' : 'Reply Email'}</span>
                      </a>
                    )}

                    {msg.status === 'new' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleStatus(msg.id, 'read')}
                        className="min-h-9 py-1.5 px-3 rounded-lg border border-[#075B20]/25 bg-[#EAF5E5]/60 text-[#075B20] hover:bg-[#EAF5E5] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5 shrink-0" />
                        <span>{lang === 'ur' ? 'پڑھا گیا نشان لگائیں' : 'Mark Read'}</span>
                      </button>
                    )}

                    {msg.status !== 'replied' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleStatus(msg.id, 'replied')}
                        className="min-h-9 py-1.5 px-3 rounded-lg bg-[#075B20] hover:bg-[#054418] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCheck className="w-3.5 h-3.5 shrink-0" />
                        <span>{lang === 'ur' ? 'جواب مکمل' : 'Mark Replied'}</span>
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDelete(msg.id)}
                    className="min-h-9 py-1.5 px-3 rounded-lg text-xs text-red-700 hover:bg-red-50 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{lang === 'ur' ? 'حذف کریں' : 'Delete'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
