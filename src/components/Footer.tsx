import Link from 'next/link';
import { Clock, MapPin, Phone, ShieldCheck } from 'lucide-react';
import {
  SHOP_ADDRESS,
  SHOP_HOURS,
  SHOP_NAME,
  WHATSAPP_NUMBER,
  buildWhatsAppUrl,
} from '@/lib/constants';

export default function Footer() {
  const quoteWhatsAppUrl = buildWhatsAppUrl(
    WHATSAPP_NUMBER,
    `Hello ${SHOP_NAME}! I would like to request a quote for printing.`
  );

  return (
    <footer className="border-t border-slate-200 bg-white pt-12 pb-24 text-slate-600 sm:pb-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">
              {SHOP_NAME}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Precision Digital Printing, Custom Framing &amp; Bespoke Merch
              &mdash; Zero Compression. Private storage with automatic 20-day
              deletion.
            </p>
          </div>

          <div className="space-y-3 text-sm">
            <h4 className="font-bold text-slate-900">
              Studio Location &amp; Hours
            </h4>
            <p className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 shrink-0 text-indigo-600 mt-0.5" />
              <span>{SHOP_ADDRESS}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 shrink-0 text-indigo-600" />
              <span>{SHOP_HOURS}</span>
            </p>
          </div>

          <div className="space-y-3 text-sm">
            <h4 className="font-bold text-slate-900">Quick Links &amp; Contact</h4>
            <p className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-indigo-600" />
              <span>+{WHATSAPP_NUMBER}</span>
            </p>
            <div className="pt-2 flex flex-wrap gap-2.5">
              <Link
                href="/upload"
                className="inline-flex min-h-[40px] items-center rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700"
              >
                Upload &amp; Print
              </Link>
              <Link
                href="/quick-print"
                className="inline-flex min-h-[40px] items-center rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
              >
                In-Shop Quick Drop
              </Link>
              <a
                href={quoteWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
              >
                Contact for Quote
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 pb-24 text-xs text-slate-500 sm:flex-row">
          <p>
            &copy; 2026 {SHOP_NAME}. All uploaded files are private and
            automatically deleted after 20 days.
          </p>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Staff / Admin Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
