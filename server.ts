import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DHARA_EMAIL = 'dharathakker9@gmail.com';
const DATA_DIR = path.resolve(__dirname, 'data');
const BOOKINGS_FILE = path.join(DATA_DIR, 'bookings.json');

interface StoredBooking {
  referenceId: string;
  slotKey: string;
  dateIso: string;
  date: string;
  time24: string;
  time: string;
  focusAreas: string[];
  language: string;
  wardrobe: string;
  fullName: string;
  email: string;
  goals: string;
  selfieFileName: string;
  selfieDataUrl?: string;
  recipientEmail: string;
  dispatchedVia: 'resend' | 'logged';
  bookedAt: string;
}

interface PublicBookedSlot {
  slotKey: string;
  dateIso: string;
  date: string;
  time24: string;
  time: string;
  bookedAt: string;
}

function ensureStorage(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(BOOKINGS_FILE)) {
    fs.writeFileSync(BOOKINGS_FILE, '[]', 'utf-8');
  }
}

function readBookings(): StoredBooking[] {
  ensureStorage();
  try {
    const raw = fs.readFileSync(BOOKINGS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredBooking[]) : [];
  } catch {
    return [];
  }
}

function writeBookings(bookings: StoredBooking[]): void {
  ensureStorage();
  fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(bookings, null, 2), 'utf-8');
}

function toPublicSlots(bookings: StoredBooking[]): PublicBookedSlot[] {
  return bookings.map((b) => ({
    slotKey: b.slotKey,
    dateIso: b.dateIso,
    date: b.date,
    time24: b.time24,
    time: b.time,
    bookedAt: b.bookedAt,
  }));
}

function parseTimeToMinutes(time24: string): number | null {
  if (!time24 || !time24.includes(':')) return null;
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) {
    return null;
  }
  return h * 60 + m;
}

function doesTimeOverlapOneHour(time24A: string, time24B: string): boolean {
  const minsA = parseTimeToMinutes(time24A);
  const minsB = parseTimeToMinutes(time24B);
  if (minsA === null || minsB === null) return false;
  return Math.abs(minsA - minsB) < 60;
}

async function dispatchBookingToDhara(booking: StoredBooking): Promise<'resend' | 'logged'> {
  const summaryLines = [
    `New Winged Online Consultation Booking (${booking.referenceId})`,
    `--------------------------------------------------`,
    `Client Name: ${booking.fullName}`,
    `Client Email: ${booking.email}`,
    `Date & Time: ${booking.date} · ${booking.time}`,
    `Consultation Language: ${booking.language}`,
    `Focus Areas: ${booking.focusAreas.join(', ')}`,
    `Wardrobe Preference: ${booking.wardrobe}`,
    `Selfie Attached: ${booking.selfieFileName || 'Yes'}`,
    `Goals / Notes: ${booking.goals || 'None provided'}`,
    `Fee: ₹3,000 + ₹75 Platform Fees = ₹3,075 Total (Early Bird Offer — ₹10,000 waived)`,
    `Booked At: ${booking.bookedAt}`,
  ].join('\n');

  const resendApiKey = process.env.RESEND_API_KEY;
  if (resendApiKey) {
    try {
      const attachments =
        booking.selfieDataUrl && booking.selfieDataUrl.includes(',')
          ? [
              {
                filename: booking.selfieFileName || 'client-selfie.jpg',
                content: booking.selfieDataUrl.split(',')[1],
              },
            ]
          : [];

      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || 'Winged Bookings <onboarding@resend.dev>',
          to: [DHARA_EMAIL],
          reply_to: booking.email,
          subject: `New Winged Booking: ${booking.fullName} (${booking.date} · ${booking.time})`,
          text: summaryLines,
          attachments,
        }),
      });
      if (resp.ok) {
        return 'resend';
      }
      console.warn('Resend email dispatch returned non-OK status:', resp.status);
    } catch (err) {
      console.warn('Resend email dispatch failed, falling back to local log:', err);
    }
  }

  console.info(`[BOOKING DISPATCH -> ${DHARA_EMAIL}]\n${summaryLines}`);
  return 'logged';
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.get('/api/bookings', (_req, res) => {
    const bookings = readBookings();
    res.json({ bookedSlots: toPublicSlots(bookings) });
  });

  app.post('/api/bookings', async (req, res) => {
    try {
      const body = req.body as Partial<StoredBooking>;
      const dateIso = typeof body.dateIso === 'string' ? body.dateIso.trim() : '';
      const time24 = typeof body.time24 === 'string' ? body.time24.trim() : '';
      const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
      const email = typeof body.email === 'string' ? body.email.trim() : '';

      if (!dateIso || !time24 || !fullName || !email) {
        res.status(400).json({ error: 'Missing required booking fields.' });
        return;
      }

      const minutes = parseTimeToMinutes(time24);
      if (minutes === null || minutes < 8 * 60 || minutes > 22 * 60) {
        res.status(400).json({
          error: 'Bookings are only allowed between 8:00 AM and 10:00 PM IST.',
        });
        return;
      }

      const slotKey = `${dateIso}_${time24}`;
      const bookings = readBookings();
      const existing = bookings.find(
        (b) => b.dateIso === dateIso && doesTimeOverlapOneHour(b.time24, time24)
      );

      if (existing) {
        res.status(409).json({
          error: `This time overlaps with an already booked 1-hour session (${existing.date} · ${existing.time}). Please select a time at least 1 hour apart.`,
          bookedSlots: toPublicSlots(bookings),
        });
        return;
      }

      const randomDigits = Math.floor(1000 + Math.random() * 9000);
      const newBooking: StoredBooking = {
        referenceId: `WNG-${randomDigits}-IST`,
        slotKey,
        dateIso,
        date: typeof body.date === 'string' ? body.date : dateIso,
        time24,
        time: typeof body.time === 'string' ? body.time : time24,
        focusAreas: Array.isArray(body.focusAreas) ? body.focusAreas : ['Color Analysis'],
        language: typeof body.language === 'string' ? body.language : 'English',
        wardrobe: typeof body.wardrobe === 'string' ? body.wardrobe : 'Gender-Neutral / Mix',
        fullName,
        email,
        goals: typeof body.goals === 'string' ? body.goals.trim() : '',
        selfieFileName: typeof body.selfieFileName === 'string' ? body.selfieFileName : 'selfie.jpg',
        selfieDataUrl:
          typeof body.selfieDataUrl === 'string' && body.selfieDataUrl.startsWith('data:image/')
            ? body.selfieDataUrl
            : undefined,
        recipientEmail: DHARA_EMAIL,
        dispatchedVia: 'logged',
        bookedAt: new Date().toISOString(),
      };

      newBooking.dispatchedVia = await dispatchBookingToDhara(newBooking);

      // Keep stored JSON compact while retaining the latest selfie metadata
      const nextBookings = [...bookings, newBooking];
      writeBookings(nextBookings);

      res.status(201).json({
        booking: {
          referenceId: newBooking.referenceId,
          focusAreas: newBooking.focusAreas,
          dateIso: newBooking.dateIso,
          date: newBooking.date,
          time24: newBooking.time24,
          time: newBooking.time,
          language: newBooking.language,
          wardrobe: newBooking.wardrobe,
          fullName: newBooking.fullName,
          email: newBooking.email,
          goals: newBooking.goals,
          selfieVerified: true,
          selfieFileName: newBooking.selfieFileName,
          recipientEmail: DHARA_EMAIL,
          dispatchedVia: newBooking.dispatchedVia,
          bookedAt: newBooking.bookedAt,
        },
        bookedSlots: toPublicSlots(nextBookings),
      });
    } catch (err) {
      console.error('Failed to save booking:', err);
      res.status(500).json({ error: 'Unable to save booking right now. Please try again.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

createApp();
