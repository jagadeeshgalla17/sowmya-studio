'use client';

import { usePathname } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
import { WHATSAPP_NUMBER, buildWhatsAppUrl } from '@/lib/constants';

export default function FloatingWhatsApp() {
  const pathname = usePathname();

  if (
    pathname?.startsWith('/quick-print') ||
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/login')
  ) {
    return null;
  }

  const url = buildWhatsAppUrl(
    WHATSAPP_NUMBER,
    'Hi Sowmya Studio, I have a question about a print order...'
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat / Call Studio on WhatsApp"
      className="fixed bottom-4 right-4 z-50 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-900/20 hover:bg-emerald-700 transition-transform hover:scale-105 sm:bottom-5 sm:right-5 sm:px-5 sm:py-3.5 sm:text-sm"
    >
      <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5" />
      <span>Chat / Call Studio</span>
    </a>
  );
}
