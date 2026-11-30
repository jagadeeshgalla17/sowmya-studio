import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Coffee,
  CreditCard,
  Frame,
  Layers,
  MessageCircle,
  Printer,
  QrCode,
  ShieldCheck,
  Shirt,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import {
  SERVICES,
  SHOP_NAME,
  WHATSAPP_NUMBER,
  buildWhatsAppUrl,
} from '@/lib/constants';

const SERVICE_ICONS = {
  xerox: Printer,
  lamination: Layers,
  'quick-drop': QrCode,
  'pvc-card': CreditCard,
  'photo-frames': Frame,
  'mug-printing': Coffee,
  'tshirt-printing': Shirt,
} as const;

export default function HomePage() {
  const inquiryWhatsAppUrl = buildWhatsAppUrl(
    WHATSAPP_NUMBER,
    'Hi Sowmya Studio, I have a question about a print order...'
  );

  return (
    <div className="flex flex-col bg-white text-slate-900">
      {/* Bright Airy Studio Gallery Hero */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white py-20 sm:py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[780px] -translate-x-1/2 rounded-full bg-indigo-500/10 blur-[120px]"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-indigo-700">
                <Sparkles className="h-3.5 w-3.5" />
                Digital Print &amp; Photo Atelier
              </span>

              <h1 className="mt-6 text-5xl font-black tracking-tight text-slate-900 sm:text-6xl lg:text-7xl">
                {SHOP_NAME}
              </h1>

              <p className="mt-5 max-w-2xl text-lg font-medium leading-relaxed text-slate-700 sm:text-xl">
                Precision Digital Printing, Custom Framing &amp; Bespoke Merch
                &mdash;{' '}
                <span className="font-bold text-indigo-600">
                  Zero Compression
                </span>
                .
              </p>

              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600">
                For 100% original uncompressed print quality, upload your files
                directly here on our website. Need a custom quote or help? Chat
                or call us on WhatsApp.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Link
                  href="/upload"
                  className="inline-flex min-h-[48px] items-center gap-2.5 rounded-xl bg-indigo-600 px-7 py-4 text-base font-bold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-700 transition-all"
                >
                  <UploadCloud className="h-5 w-5" />
                  Upload Files to Print
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <a
                  href={inquiryWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center gap-2.5 rounded-xl border border-emerald-600 bg-white px-6 py-4 text-base font-bold text-emerald-700 hover:bg-emerald-50 transition-all"
                >
                  <MessageCircle className="h-5 w-5" />
                  Chat / Call on WhatsApp
                </a>
              </div>

              <div className="mt-9 flex flex-wrap gap-x-6 gap-y-2.5 text-xs font-semibold text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-indigo-600" />
                  No Account Required
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-indigo-600" />
                  100% Original DPI Preserved
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-indigo-600" />
                  Private &bull; Auto-Deleted in 20 Days
                </span>
              </div>
            </div>

            {/* Right Studio Workflow Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-7 shadow-md">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-widest text-indigo-600">
                      Fast Studio Workflow
                    </p>
                    <h2 className="mt-1 text-xl font-extrabold text-slate-900">
                      Two Instant Ways to Upload
                    </h2>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-indigo-200 bg-indigo-50 text-indigo-600">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                </div>

                <div className="mt-5 space-y-4">
                  <Link
                    href="/upload"
                    className="block rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:border-indigo-300 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-900">
                        Online Upload &amp; Print
                      </span>
                      <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                        Remote Orders
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600">
                      Enter your Name, Phone, Service &amp; Notes, and upload up
                      to 50 MB raw files from anywhere—no login needed.
                    </p>
                  </Link>

                  <Link
                    href="/quick-print"
                    className="block rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:border-indigo-300 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                        <QrCode className="h-4 w-4 text-indigo-600" />
                        In-Shop Quick Drop
                      </span>
                      <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-bold text-white">
                        Counter Token
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600">
                      Standing inside the shop? Drop files with zero personal
                      info and get a bold{' '}
                      <strong className="text-indigo-700">SHOP-XXX</strong>{' '}
                      token.
                    </p>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Clean White & Slate Bento / Grid Showcase for All 7 Services */}
      <section className="bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold uppercase tracking-widest text-indigo-600">
                Studio Craftsmanship
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
                7 Specialized Print &amp; Photo Services
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600">
                Every print is produced from your raw, uncompressed source
                files uploaded directly on our website. Need a custom quote?
                Chat or call us on WhatsApp anytime.
              </p>
            </div>
            <Link
              href="/upload"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 transition-colors"
            >
              <UploadCloud className="h-4 w-4" />
              Upload Files to Print
            </Link>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service, index) => {
              const Icon =
                SERVICE_ICONS[service.id as keyof typeof SERVICE_ICONS] ||
                Printer;
              const isFeatured = index === 0;

              return (
                <div
                  key={service.id}
                  className={`group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md ${
                    isFeatured ? 'lg:col-span-2' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-600 transition-transform group-hover:scale-105">
                        <Icon className="h-6 w-6" />
                      </div>

                      <div className="flex flex-wrap justify-end gap-1.5">
                        {service.highlights.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <h3 className="mt-5 text-xl font-extrabold text-slate-900">
                      {service.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {service.description}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-col gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
                    <Link
                      href={`/upload?service=${encodeURIComponent(
                        service.title
                      )}`}
                      className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 py-2.5 px-4 text-xs font-bold text-white hover:bg-indigo-700 transition-colors"
                    >
                      <UploadCloud className="h-3.5 w-3.5" />
                      Upload for This Service
                    </Link>
                    <a
                      href={buildWhatsAppUrl(
                        WHATSAPP_NUMBER,
                        `Hi ${SHOP_NAME}, I have a question / need a quote for ${service.title}.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50 transition-colors"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
                      Contact for Quote
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Inline Inquiry & Upload Callout */}
      <section className="border-t border-slate-200 bg-slate-900 py-14 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-indigo-300">
              Direct Studio Desk
            </p>
            <h2 className="mt-1 text-2xl font-black text-white sm:text-3xl">
              Have a Custom Order Question or Bulk Inquiry?
            </h2>
            <p className="mt-2 max-w-xl text-sm text-slate-300">
              Upload your uncompressed files directly on our website for the
              sharpest prints, or chat / call {SHOP_NAME} on WhatsApp for custom
              quotes and timelines.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/upload"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-bold text-white hover:bg-indigo-700 transition-colors"
            >
              <UploadCloud className="h-4 w-4" />
              Upload Files to Print
            </Link>
            <a
              href={inquiryWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white hover:bg-emerald-700 transition-colors"
            >
              <MessageCircle className="h-5 w-5" />
              Chat / Call on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
