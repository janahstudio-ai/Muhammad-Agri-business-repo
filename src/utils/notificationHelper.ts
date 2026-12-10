import type { ContactChannelPreference, OrderItem, PaymentMethod } from '../types';

export async function fetchEmailNotificationStatus(): Promise<{
  emailConfigured: boolean;
}> {
  try {
    const res = await fetch('/api/notify/status');
    if (!res.ok) return { emailConfigured: false };
    const data = (await res.json()) as { emailConfigured?: boolean };
    return { emailConfigured: Boolean(data?.emailConfigured) };
  } catch {
    return { emailConfigured: false };
  }
}

export async function sendContactEmailNotification(payload: {
  messageId: string;
  name: string;
  phone: string;
  email?: string;
  message: string;
  channelPreference: ContactChannelPreference;
}): Promise<{ ok: boolean; emailSent: boolean }> {
  try {
    const res = await fetch('/api/notify/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false, emailSent: false };
    const data = (await res.json()) as { ok?: boolean; emailSent?: boolean };
    return {
      ok: Boolean(data?.ok),
      emailSent: Boolean(data?.emailSent),
    };
  } catch {
    return { ok: false, emailSent: false };
  }
}

export async function sendOrderEmailNotification(payload: {
  trackingCode: string;
  customerName: string;
  mobile: string;
  city: string;
  province: string;
  address: string;
  paymentMethod: PaymentMethod;
  totalPkr: number;
  items: OrderItem[];
}): Promise<{ ok: boolean; emailSent: boolean }> {
  try {
    const res = await fetch('/api/notify/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false, emailSent: false };
    const data = (await res.json()) as { ok?: boolean; emailSent?: boolean };
    return {
      ok: Boolean(data?.ok),
      emailSent: Boolean(data?.emailSent),
    };
  } catch {
    return { ok: false, emailSent: false };
  }
}

export function playAdminAlertChime(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playTone = (freq: number, startOffset: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.18, now + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    playTone(659.25, 0, 0.16);
    playTone(880, 0.14, 0.24);
  } catch {
    // Browser audio autoplay policy may require prior user interaction
  }
}

export function showBrowserPushAlert(title: string, body: string): void {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;
  try {
    new Notification(title, {
      body,
      icon: '/assets/muhammad-agri-logo.webp',
    });
  } catch {
    // Ignore unsupported notification environments
  }
}
