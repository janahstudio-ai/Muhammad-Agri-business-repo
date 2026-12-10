import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const IS_PROD = process.env.NODE_ENV === 'production';

function getCliArg(name: string): string | undefined {
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === `--${name}` && args[i + 1]) {
      return args[i + 1];
    }
    if (arg.startsWith(`--${name}=`)) {
      return arg.slice(name.length + 3);
    }
  }
  return undefined;
}

function resolvePort(): number {
  const cliPort = Number(getCliArg('port'));
  if (Number.isFinite(cliPort) && cliPort > 0) {
    return cliPort;
  }
  const envPort = Number(process.env.PORT);
  if (Number.isFinite(envPort) && envPort > 0) {
    return envPort;
  }
  return 3000;
}

const PORT = resolvePort();
const HOST = getCliArg('host') || '0.0.0.0';
const DEFAULT_NOTIFY_EMAIL = 'Rokanali939@gmail.com';

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeText(value: unknown, maxLen: number): string {
  return String(value ?? '').trim().slice(0, maxLen);
}

function sanitizeHeaderLine(value: unknown, maxLen: number): string {
  return String(value ?? '')
    .replace(/[\r\n]+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function isValidEmailAddress(email: string): boolean {
  return email.length <= 120 && /^[^\s@\r\n]+@[^\s@\r\n]+\.[^\s@\r\n]+$/.test(email);
}

function getSmtpConfig() {
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();
  const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const port = Number(process.env.SMTP_PORT || 465);
  const toEmailRaw = (process.env.NOTIFY_TO_EMAIL || DEFAULT_NOTIFY_EMAIL).trim();
  const toEmail = isValidEmailAddress(toEmailRaw) ? toEmailRaw : DEFAULT_NOTIFY_EMAIL;

  return {
    configured: Boolean(user && pass),
    user,
    pass,
    host,
    port: Number.isFinite(port) && port > 0 ? port : 465,
    toEmail,
  };
}

async function createTransporter() {
  const cfg = getSmtpConfig();
  if (!cfg.configured) return null;
  const nodemailer = (await import('nodemailer')).default;
  return {
    cfg,
    transporter: nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.port === 465,
      auth: {
        user: cfg.user,
        pass: cfg.pass,
      },
    }),
  };
}

interface OrderEmailItem {
  nameEn: string;
  nameUr: string;
  variantLabelEn: string;
  quantity: number;
  lineTotalPkr: number;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '128kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/notify/status', (_req: Request, res: Response) => {
    const cfg = getSmtpConfig();
    res.json({
      emailConfigured: cfg.configured,
      recipientConfigured: isValidEmailAddress(cfg.toEmail),
    });
  });

  app.post('/api/notify/contact', async (req: Request, res: Response) => {
    try {
      const body = req.body as Record<string, unknown>;
      const name = sanitizeText(body?.name, 120);
      const phone = sanitizeText(body?.phone, 24);
      const email = sanitizeText(body?.email, 120);
      const message = sanitizeText(body?.message, 1200);
      const channelPreference = sanitizeText(body?.channelPreference, 20);
      const messageId = sanitizeText(body?.messageId, 128);

      if (name.length < 2 || phone.length < 7 || message.length < 3) {
        res.status(400).json({ ok: false, error: 'Missing required contact fields.' });
        return;
      }

      const mailer = await createTransporter();
      if (!mailer) {
        res.json({ ok: true, emailSent: false, reason: 'smtp_not_configured' });
        return;
      }

      const safeReplyTo = isValidEmailAddress(email) ? email : undefined;
      const subject = sanitizeHeaderLine(
        `[Muhammad Agri Business] New Contact Inquiry from ${name}`,
        180
      );

      const html = `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #d6e3d3;border-radius:12px;overflow:hidden;">
          <div style="background:#075B20;color:#ffffff;padding:18px 24px;">
            <h2 style="margin:0;font-size:18px;">New Customer Contact Inquiry</h2>
            <p style="margin:4px 0 0;font-size:13px;opacity:0.9;">Muhammad Agri Business — Contact Form Alert</p>
          </div>
          <div style="padding:20px 24px;background:#ffffff;color:#18351E;font-size:14px;line-height:1.6;">
            <p><strong>Name:</strong> ${escapeHtml(name)}</p>
            <p><strong>Phone / WhatsApp:</strong> ${escapeHtml(phone)}</p>
            ${email ? `<p><strong>Email:</strong> ${escapeHtml(email)}</p>` : ''}
            <p><strong>Preferred Channel:</strong> ${escapeHtml(channelPreference || 'both')}</p>
            ${messageId ? `<p><strong>Reference ID:</strong> ${escapeHtml(messageId)}</p>` : ''}
            <div style="margin-top:14px;padding:14px;background:#FAFBF8;border-left:4px solid #38A923;border-radius:6px;">
              <strong>Message:</strong><br/>
              <span style="white-space:pre-wrap;">${escapeHtml(message)}</span>
            </div>
          </div>
        </div>
      `;

      await mailer.transporter.sendMail({
        from: `"Muhammad Agri Business" <${mailer.cfg.user}>`,
        to: mailer.cfg.toEmail,
        replyTo: safeReplyTo,
        subject,
        text: `New Inquiry\nName: ${name}\nPhone: ${phone}\nEmail: ${email || 'N/A'}\nChannel: ${channelPreference}\n\nMessage:\n${message}`,
        html,
      });

      res.json({ ok: true, emailSent: true });
    } catch (err) {
      console.error('Contact email notification error:', err instanceof Error ? err.message : err);
      res.status(200).json({ ok: false, emailSent: false, reason: 'send_failed' });
    }
  });

  app.post('/api/notify/order', async (req: Request, res: Response) => {
    try {
      const body = req.body as Record<string, unknown>;
      const trackingCode = sanitizeHeaderLine(body?.trackingCode, 20);
      const customerName = sanitizeText(body?.customerName, 120);
      const mobile = sanitizeText(body?.mobile, 24);
      const city = sanitizeText(body?.city, 80);
      const province = sanitizeText(body?.province, 64);
      const address = sanitizeText(body?.address, 360);
      const paymentMethod = sanitizeText(body?.paymentMethod, 32);
      const totalPkr = Math.max(0, Number(body?.totalPkr) || 0);
      const rawItems = Array.isArray(body?.items) ? body.items.slice(0, 25) : [];

      if (!/^MAB-[A-Z0-9]{6,10}$/.test(trackingCode) || customerName.length < 2) {
        res.status(400).json({ ok: false, error: 'Invalid order payload.' });
        return;
      }

      const mailer = await createTransporter();
      if (!mailer) {
        res.json({ ok: true, emailSent: false, reason: 'smtp_not_configured' });
        return;
      }

      const itemsList: OrderEmailItem[] = rawItems.map((it) => {
        const obj = (it && typeof it === 'object' ? it : {}) as Record<string, unknown>;
        return {
          nameEn: sanitizeText(obj.nameEn, 140),
          nameUr: sanitizeText(obj.nameUr, 140),
          variantLabelEn: sanitizeText(obj.variantLabelEn, 60),
          quantity: Math.max(1, Math.min(500, Math.round(Number(obj.quantity) || 1))),
          lineTotalPkr: Math.max(0, Number(obj.lineTotalPkr) || 0),
        };
      });

      const itemsHtml = itemsList
        .map(
          (i) =>
            `<tr>
              <td style="padding:8px;border-bottom:1px solid #eee;">${escapeHtml(i.nameEn || i.nameUr)} (${escapeHtml(i.variantLabelEn)})</td>
              <td style="padding:8px;border-bottom:1px solid #eee;text-align:center;">${i.quantity}</td>
              <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">${i.lineTotalPkr.toLocaleString()} PKR</td>
            </tr>`
        )
        .join('');

      const subject = sanitizeHeaderLine(
        `[New Order ${trackingCode}] ${totalPkr.toLocaleString()} PKR — ${customerName} (${city})`,
        180
      );

      const html = `
        <div style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;border:1px solid #d6e3d3;border-radius:12px;overflow:hidden;">
          <div style="background:#075B20;color:#ffffff;padding:18px 24px;">
            <h2 style="margin:0;font-size:18px;">New Customer Order Received!</h2>
            <p style="margin:4px 0 0;font-size:13px;opacity:0.9;">Tracking Code: <strong>${escapeHtml(trackingCode)}</strong></p>
          </div>
          <div style="padding:20px 24px;background:#ffffff;color:#18351E;font-size:14px;line-height:1.6;">
            <p><strong>Customer:</strong> ${escapeHtml(customerName)}</p>
            <p><strong>Mobile:</strong> ${escapeHtml(mobile)}</p>
            <p><strong>Location:</strong> ${escapeHtml(address)}, ${escapeHtml(city)}, ${escapeHtml(province)}</p>
            <p><strong>Payment Method:</strong> ${escapeHtml(paymentMethod.toUpperCase())}</p>
            <p style="font-size:16px;color:#075B20;"><strong>Order Total: ${totalPkr.toLocaleString()} PKR</strong></p>
            <table style="width:100%;border-collapse:collapse;margin-top:12px;font-size:13px;">
              <thead>
                <tr style="background:#FAFBF8;">
                  <th style="padding:8px;text-align:left;border-bottom:2px solid #d6e3d3;">Item</th>
                  <th style="padding:8px;text-align:center;border-bottom:2px solid #d6e3d3;">Qty</th>
                  <th style="padding:8px;text-align:right;border-bottom:2px solid #d6e3d3;">Subtotal</th>
                </tr>
              </thead>
              <tbody>${itemsHtml}</tbody>
            </table>
          </div>
        </div>
      `;

      await mailer.transporter.sendMail({
        from: `"Muhammad Agri Business" <${mailer.cfg.user}>`,
        to: mailer.cfg.toEmail,
        subject,
        text: `New Order ${trackingCode}\nCustomer: ${customerName}\nMobile: ${mobile}\nCity: ${city}, ${province}\nAddress: ${address}\nPayment: ${paymentMethod}\nTotal: ${totalPkr} PKR`,
        html,
      });

      res.json({ ok: true, emailSent: true });
    } catch (err) {
      console.error('Order email notification error:', err instanceof Error ? err.message : err);
      res.status(200).json({ ok: false, emailSent: false, reason: 'send_failed' });
    }
  });

  if (!IS_PROD) {
    const viteReady = (async () => {
      const { createServer: createViteServer } = await import('vite');
      return createViteServer({
        server: {
          middlewareMode: true,
          hmr: process.env.DISABLE_HMR === 'true' ? false : undefined,
        },
        appType: 'spa',
      });
    })();

    viteReady.catch((err) => {
      console.error('Failed to initialize Vite middleware:', err);
    });

    app.use(async (req: Request, res: Response, next: NextFunction) => {
      try {
        const vite = await viteReady;
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Not found');
      }
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Server running on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
