'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Camera, Menu, QrCode, UploadCloud, X } from 'lucide-react';
import { SHOP_NAME } from '@/lib/constants';

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const linkClass = (href: string) =>
    `rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
      pathname === href
        ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200'
        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 group min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm transition-transform group-hover:scale-105">
            <Camera className="h-5 w-5" />
          </div>
          <div className="leading-tight truncate">
            <span className="block truncate text-base font-extrabold tracking-tight text-slate-900">
              {SHOP_NAME}
            </span>
            <span className="block text-[11px] font-semibold tracking-wide text-indigo-600">
              Print &amp; Photo Atelier
            </span>
          </div>
        </Link>

        {/* Desktop Nav — Customers only see Home, Upload & Print, In-Shop Quick Drop */}
        <nav className="hidden items-center gap-2 md:flex">
          <Link href="/" className={linkClass('/')}>
            Home
          </Link>
          <Link
            href="/upload"
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
              pathname === '/upload'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-700 hover:bg-indigo-50 hover:text-indigo-700'
            }`}
          >
            <UploadCloud className="h-4 w-4" />
            Upload &amp; Print
          </Link>
          <Link
            href="/quick-print"
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
              pathname === '/quick-print'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
            }`}
          >
            <QrCode className="h-4 w-4" />
            In-Shop Quick Drop
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl p-2 text-slate-700 hover:bg-slate-100 hover:text-slate-900 md:hidden"
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Hamburger Menu */}
      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-2">
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className={`flex min-h-[44px] items-center ${linkClass('/')}`}
            >
              Home
            </Link>
            <Link
              href="/upload"
              onClick={() => setOpen(false)}
              className={`flex min-h-[44px] items-center gap-2 ${linkClass(
                '/upload'
              )}`}
            >
              <UploadCloud className="h-4 w-4" />
              Upload &amp; Print
            </Link>
            <Link
              href="/quick-print"
              onClick={() => setOpen(false)}
              className={`flex min-h-[44px] items-center gap-2 ${linkClass(
                '/quick-print'
              )}`}
            >
              <QrCode className="h-4 w-4" />
              In-Shop Quick Drop
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
