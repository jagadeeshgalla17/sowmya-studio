export const MAX_UPLOAD_BYTES = 52_428_800; // 50 MB exact limit
export const RETENTION_DAYS = 20;

export const ADMIN_EMAIL = 'sowmya@studio.com';

export const SHOP_NAME =
  process.env.NEXT_PUBLIC_SHOP_NAME || 'Sowmya Studio';

export const WHATSAPP_NUMBER = (
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919876543210'
).replace(/\D/g, '');

export const SHOP_ADDRESS =
  process.env.NEXT_PUBLIC_SHOP_ADDRESS ||
  'Near SBI Bank, Unnava Road, Boyapalem, Edlapadu (Mandal), Andhra Pradesh';

export const SHOP_HOURS =
  process.env.NEXT_PUBLIC_SHOP_HOURS ||
  'Sun – Sat: 8:00 AM – 10:00 PM (Open All 7 Days)';

export const SERVICES = [
  {
    id: 'xerox',
    title: 'Xerox & Document Printing',
    description:
      'High-speed B&W and vivid color laser prints, thesis & project reports, and neat spiral binding.',
    highlights: ['B&W & Color', 'A4 / A3 / Legal', 'Spiral Binding'],
  },
  {
    id: 'lamination',
    title: 'Lamination',
    description:
      'Crystal-clear thermal pouch lamination to protect Aadhaar, PAN, marksheets, certificates, and posters.',
    highlights: ['ID Card', 'A4', 'A3'],
  },
  {
    id: 'quick-drop',
    title: 'Instant Counter Print / Quick Drop',
    description:
      'Standing inside the shop? Drop your PDFs, tickets, or photos directly via QR token for zero-compression counter printing.',
    highlights: ['No Login Needed', 'Zero Compression', 'Instant Token'],
  },
  {
    id: 'pvc-card',
    title: 'PVC Card Printing',
    description:
      'Durable, waterproof, credit-card-thickness PVC printing for employee IDs, school cards, and smart cards.',
    highlights: ['ID Cards', 'Smart Cards', 'Double-Sided'],
  },
  {
    id: 'photo-frames',
    title: 'Custom Photo Frames',
    description:
      'Studio-grade photo prints mounted in handcrafted wooden, synthetic, and modern frameless acrylic frames.',
    highlights: ['Collages', 'Wooden Frames', 'Acrylic Frames'],
  },
  {
    id: 'mug-printing',
    title: 'Mug Printing',
    description:
      'Vibrant, dishwasher-safe sublimation printing on classic white ceramic mugs and heat-reveal magic mugs.',
    highlights: ['Photo Mugs', 'Magic Mugs', 'Gift Box Ready'],
  },
  {
    id: 'tshirt-printing',
    title: 'T-Shirt Printing',
    description:
      'Custom graphic tees, corporate uniforms, and event jerseys using crisp sublimation and heat-transfer printing.',
    highlights: ['Custom Prints', 'Sublimation', 'Bulk Orders'],
  },
] as const;

export const SERVICE_CATEGORIES = SERVICES.map((s) => s.title);

export const ORDER_STATUS_STEPS = [
  {
    value: 'Pending',
    label: 'Pending',
    subtitle: 'Order Received',
    nextActionLabel: 'Mark as Processing',
  },
  {
    value: 'Processing',
    label: 'Processing',
    subtitle: 'Preparing / Editing',
    nextActionLabel: 'Mark as Printing',
  },
  {
    value: 'Printing',
    label: 'Printing',
    subtitle: 'On Printer',
    nextActionLabel: 'Mark as Done',
  },
  {
    value: 'Done',
    label: 'Done',
    subtitle: 'Ready for Pickup',
    nextActionLabel: null,
  },
] as const;

export type OrderStatus = (typeof ORDER_STATUS_STEPS)[number]['value'];

export interface UploadedFileMeta {
  name: string;
  path: string;
  size: number;
  type: string;
}

export interface PrintOrder {
  id: string;
  order_type: 'online' | 'in_shop';
  token_number: string | null;
  user_id: string | null;
  customer_name: string | null;
  phone: string | null;
  service_category: string;
  instructions: string | null;
  file_paths: UploadedFileMeta[];
  total_size_bytes: number;
  status: string;
  created_at: string;
}

export function normalizeOrderStatus(rawStatus: string): OrderStatus {
  if (rawStatus === 'Processing') return 'Processing';
  if (rawStatus === 'Printing' || rawStatus === 'Printed') return 'Printing';
  if (rawStatus === 'Done' || rawStatus === 'Completed') return 'Done';
  return 'Pending';
}

export function isAdminEmail(email?: string | null): boolean {
  return (email || '').trim().toLowerCase() === ADMIN_EMAIL;
}

export function formatBytes(bytes: number): string {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function normalizePhoneForWhatsApp(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const normalized = normalizePhoneForWhatsApp(phone);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function getDaysRemaining(createdAt: string): number {
  const createdMs = new Date(createdAt).getTime();
  const daysElapsed = Math.floor((Date.now() - createdMs) / 86_400_000);
  return Math.max(0, RETENTION_DAYS - daysElapsed);
}
