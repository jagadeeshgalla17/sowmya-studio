'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Layers,
  Loader2,
  Lock,
  LogOut,
  MessageCircle,
  Phone,
  Printer,
  QrCode,
  RefreshCw,
  Search,
  Trash2,
  User,
  X,
} from 'lucide-react';
import {
  ORDER_STATUS_STEPS,
  SHOP_NAME,
  buildWhatsAppUrl,
  formatBytes,
  getDaysRemaining,
  normalizeOrderStatus,
  type OrderStatus,
  type PrintOrder,
  type UploadedFileMeta,
} from '@/lib/constants';
import { createClient } from '@/lib/supabase/client';

const STATUS_BADGE_STYLES: Record<OrderStatus, string> = {
  Pending: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200',
  Processing: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200',
  Printing: 'bg-violet-50 text-violet-700 ring-1 ring-violet-200',
  Done: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
};

function isImageFile(file: UploadedFileMeta): boolean {
  const lower = file.name.toLowerCase();
  return (
    file.type.startsWith('image/') ||
    lower.endsWith('.jpg') ||
    lower.endsWith('.jpeg') ||
    lower.endsWith('.png') ||
    lower.endsWith('.webp')
  );
}

function isPdfFile(file: UploadedFileMeta): boolean {
  const lower = file.name.toLowerCase();
  return file.type === 'application/pdf' || lower.endsWith('.pdf');
}

export default function AdminDashboardClient({
  initialOrders,
  adminEmail,
}: {
  initialOrders: PrintOrder[];
  adminEmail: string;
}) {
  const router = useRouter();
  const [orders, setOrders] = useState<PrintOrder[]>(initialOrders);
  const [activeTab, setActiveTab] = useState<'all' | 'online' | 'in_shop'>(
    'all'
  );
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [search, setSearch] = useState('');
  const [busyKey, setBusyKey] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const [previewFile, setPreviewFile] = useState<{
    file: UploadedFileMeta;
    signedUrl: string;
  } | null>(null);

  const refreshOrders = async () => {
    setRefreshing(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from('print_orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setOrders(data as PrintOrder[]);
    }
    setRefreshing(false);
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  const handleAdvanceStatus = async (
    orderId: string,
    currentStatusRaw: string
  ) => {
    const current = normalizeOrderStatus(currentStatusRaw);
    const currentIdx = ORDER_STATUS_STEPS.findIndex((s) => s.value === current);
    if (currentIdx === -1 || currentIdx >= ORDER_STATUS_STEPS.length - 1) {
      return; // Already Done — forward-only lock
    }

    const nextStatus = ORDER_STATUS_STEPS[currentIdx + 1].value;
    setBusyKey(`status-${orderId}`);

    const supabase = createClient();
    const { error } = await supabase
      .from('print_orders')
      .update({ status: nextStatus })
      .eq('id', orderId);

    if (error) {
      alert(`Failed to update status: ${error.message}`);
    } else {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
      );
    }
    setBusyKey('');
  };

  const handlePreviewFile = async (file: UploadedFileMeta) => {
    setBusyKey(`preview-${file.path}`);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.storage
        .from('print-orders')
        .createSignedUrl(file.path, 300);

      if (error || !data) throw error || new Error('Could not generate URL');
      setPreviewFile({ file, signedUrl: data.signedUrl });
    } catch (err) {
      alert(
        err instanceof Error
          ? `Preview failed: ${err.message}`
          : 'Preview failed'
      );
    } finally {
      setBusyKey('');
    }
  };

  const handlePrintNow = async (file: UploadedFileMeta) => {
    setBusyKey(`print-${file.path}`);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.storage
        .from('print-orders')
        .createSignedUrl(file.path, 300);

      if (error || !data) throw error || new Error('Could not generate URL');

      const signedUrl = data.signedUrl;

      if (isImageFile(file)) {
        const printWin = window.open('', '_blank', 'width=900,height=700');
        if (!printWin) {
          alert('Please allow pop-ups to print directly from the browser.');
          return;
        }
        printWin.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Print — ${file.name}</title>
              <style>
                @page { margin: 0; }
                body { margin: 0; display: flex; align-items: center; justify-content: center; min-height: 100vh; background: #fff; }
                img { max-width: 100%; max-height: 100vh; object-fit: contain; }
              </style>
            </head>
            <body>
              <img src="${signedUrl}" alt="${file.name}" onload="setTimeout(() => { window.focus(); window.print(); }, 250);" />
            </body>
          </html>
        `);
        printWin.document.close();
      } else {
        const printWin = window.open(signedUrl, '_blank');
        if (!printWin) {
          alert('Please allow pop-ups to open the print-ready view.');
          return;
        }
        printWin.addEventListener('load', () => {
          setTimeout(() => {
            try {
              printWin.focus();
              printWin.print();
            } catch {
              // Cross-origin PDF viewer handles Ctrl+P / Print button natively
            }
          }, 400);
        });
      }
    } catch (err) {
      alert(
        err instanceof Error ? `Print failed: ${err.message}` : 'Print failed'
      );
    } finally {
      setBusyKey('');
    }
  };

  const handleDownloadOriginal = async (file: UploadedFileMeta) => {
    setBusyKey(`dl-${file.path}`);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.storage
        .from('print-orders')
        .createSignedUrl(file.path, 120, { download: file.name });

      if (error || !data) throw error || new Error('Could not generate URL');
      window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      alert(
        err instanceof Error
          ? `Download failed: ${err.message}`
          : 'Download failed'
      );
    } finally {
      setBusyKey('');
    }
  };

  const handleDeleteOrder = async (order: PrintOrder) => {
    const label =
      order.order_type === 'in_shop'
        ? order.token_number || 'Walk-In Drop'
        : order.customer_name || 'Customer Order';

    if (
      !window.confirm(
        `Delete "${label}" and permanently remove all its raw files from storage?`
      )
    ) {
      return;
    }

    setBusyKey(`del-${order.id}`);
    try {
      const supabase = createClient();
      const paths = (order.file_paths || [])
        .map((f) => f.path)
        .filter(Boolean);

      if (paths.length > 0) {
        const { error: storageError } = await supabase.storage
          .from('print-orders')
          .remove(paths);
        if (storageError) throw storageError;
      }

      const { error: dbError } = await supabase
        .from('print_orders')
        .delete()
        .eq('id', order.id);

      if (dbError) throw dbError;

      setOrders((prev) => prev.filter((o) => o.id !== order.id));
    } catch (err) {
      alert(
        err instanceof Error ? `Delete failed: ${err.message}` : 'Delete failed'
      );
    } finally {
      setBusyKey('');
    }
  };

  const counts = useMemo(
    () => ({
      all: orders.length,
      online: orders.filter((o) => o.order_type === 'online').length,
      in_shop: orders.filter((o) => o.order_type === 'in_shop').length,
    }),
    [orders]
  );

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (activeTab !== 'all' && order.order_type !== activeTab) return false;

      const normalized = normalizeOrderStatus(order.status);
      if (statusFilter !== 'All' && normalized !== statusFilter) return false;

      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const nameMatch = (order.customer_name || '').toLowerCase().includes(q);
        const phoneMatch = (order.phone || '').toLowerCase().includes(q);
        const tokenMatch = (order.token_number || '').toLowerCase().includes(q);
        return nameMatch || phoneMatch || tokenMatch;
      }
      return true;
    });
  }, [orders, activeTab, statusFilter, search]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            {SHOP_NAME} &mdash; Admin Panel
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Admin: <strong className="text-indigo-600">{adminEmail}</strong>{' '}
            &bull; Raw files auto-delete 20 days after upload
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={refreshOrders}
            disabled={refreshing}
            className="inline-flex min-h-[44px] flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`}
            />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex min-h-[44px] flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Primary Tabs: All Orders | Online Customer Orders | In-Shop Walk-In Drops */}
      <div className="mt-6 grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
        <button
          type="button"
          onClick={() => setActiveTab('all')}
          className={`inline-flex min-h-[44px] items-center justify-between sm:justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all cursor-pointer ${
            activeTab === 'all'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <Layers className="h-4 w-4" />
            All Orders
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs ${
              activeTab === 'all'
                ? 'bg-white text-indigo-700'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            {counts.all}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('online')}
          className={`inline-flex min-h-[44px] items-center justify-between sm:justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all cursor-pointer ${
            activeTab === 'online'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <User className="h-4 w-4" />
            Online Customer Orders
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs ${
              activeTab === 'online'
                ? 'bg-white text-indigo-700'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            {counts.online}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('in_shop')}
          className={`inline-flex min-h-[44px] items-center justify-between sm:justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all cursor-pointer ${
            activeTab === 'in_shop'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <QrCode className="h-4 w-4" />
            In-Shop Walk-In Drops
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs ${
              activeTab === 'in_shop'
                ? 'bg-white text-indigo-700'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            {counts.in_shop}
          </span>
        </button>
      </div>

      {/* Status Filter & Search */}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {(
            ['All', ...ORDER_STATUS_STEPS.map((s) => s.value)] as const
          ).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                statusFilter === status
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search #token, name, or phone..."
            className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3.5 text-xs text-slate-900 placeholder-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
          />
        </div>
      </div>

      {/* Orders Feed */}
      <div className="mt-6 space-y-4">
        {filteredOrders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <p className="text-sm font-bold text-slate-700">
              No matching orders found
            </p>
          </div>
        ) : (
          filteredOrders.map((order) => {
            const daysLeft = getDaysRemaining(order.created_at);
            const isWalkIn = order.order_type === 'in_shop';
            const currentStatus = normalizeOrderStatus(order.status);
            const currentStepIdx = ORDER_STATUS_STEPS.findIndex(
              (s) => s.value === currentStatus
            );
            const currentStepObj = ORDER_STATUS_STEPS[currentStepIdx];

            const whatsappUrl =
              !isWalkIn && order.phone
                ? buildWhatsAppUrl(
                    order.phone,
                    `Hello ${order.customer_name || ''}! Your print order at ${SHOP_NAME} for "${
                      order.service_category
                    }" is currently: ${currentStatus}.`
                  )
                : '';

            return (
              <div
                key={order.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
              >
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                  {/* Left: Order Details, Step Tracker & Files */}
                  <div className="flex-1 space-y-4">
                    {/* Top Row: Source Badge + Name/Token + Current Status + Countdown */}
                    <div className="flex flex-wrap items-center gap-2">
                      {isWalkIn ? (
                        <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-sm font-black tracking-tight text-white">
                          <QrCode className="h-3.5 w-3.5 text-indigo-300" />
                          In-Shop &bull; {order.token_number || 'SHOP-WALKIN'}
                        </span>
                      ) : (
                        <>
                          <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700">
                            <User className="h-3 w-3" />
                            Online Order
                          </span>
                          <h2 className="text-lg font-extrabold text-slate-900">
                            {order.customer_name || 'Customer'}
                          </h2>
                        </>
                      )}

                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-bold ${STATUS_BADGE_STYLES[currentStatus]}`}
                      >
                        {currentStatus}
                      </span>

                      <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700">
                        <Clock className="h-3 w-3 text-indigo-600" />
                        Deletes in {daysLeft} {daysLeft === 1 ? 'day' : 'days'}
                      </span>
                    </div>

                    {/* Metadata Row */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                      {!isWalkIn && order.phone && (
                        <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                          <Phone className="h-3.5 w-3.5 text-indigo-600" />
                          {order.phone}
                        </span>
                      )}
                      <span className="rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 font-bold text-indigo-700">
                        {order.service_category}
                      </span>
                      <span>
                        {new Date(order.created_at).toLocaleString()} &bull;{' '}
                        {formatBytes(order.total_size_bytes)}
                      </span>
                    </div>

                    {order.instructions && (
                      <p className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-800">
                        <strong className="text-slate-900">
                          {isWalkIn ? 'Print Note: ' : 'Instructions: '}
                        </strong>
                        {order.instructions}
                      </p>
                    )}

                    {/* Forward-Only 4-Step Visual Progress Bar */}
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                      <div className="mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <span>Order Progress (Forward-Only)</span>
                        <span className="inline-flex items-center gap-1 text-slate-500">
                          <Lock className="h-3 w-3" />
                          Previous steps locked
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {ORDER_STATUS_STEPS.map((step, idx) => {
                          const isCompleted = idx < currentStepIdx;
                          const isCurrent = idx === currentStepIdx;

                          return (
                            <div
                              key={step.value}
                              className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs transition-colors ${
                                isCompleted
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                  : isCurrent
                                  ? 'border-indigo-300 bg-indigo-600 text-white shadow-sm'
                                  : 'border-slate-200 bg-white text-slate-400'
                              }`}
                            >
                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold ${
                                  isCompleted
                                    ? 'bg-emerald-600 text-white'
                                    : isCurrent
                                    ? 'bg-white text-indigo-700'
                                    : 'bg-slate-100 text-slate-500'
                                }`}
                              >
                                {isCompleted ? (
                                  <Check className="h-3 w-3" />
                                ) : (
                                  idx + 1
                                )}
                              </span>
                              <div className="min-w-0 leading-tight">
                                <span className="block truncate font-bold">
                                  {step.label}
                                </span>
                                <span
                                  className={`block truncate text-[10px] ${
                                    isCurrent
                                      ? 'text-indigo-100'
                                      : isCompleted
                                      ? 'text-emerald-700'
                                      : 'text-slate-400'
                                  }`}
                                >
                                  {step.subtitle}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* File List with Preview, Print Now, and Download Original */}
                    <div className="space-y-2 pt-1">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Original Uncompressed Files
                      </p>
                      {(order.file_paths || []).map((file, idx) => (
                        <div
                          key={`${file.path}-${idx}`}
                          className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <FileText className="h-4 w-4 shrink-0 text-indigo-600" />
                            <span className="truncate font-semibold text-slate-900">
                              {file.name}
                            </span>
                            <span className="shrink-0 text-slate-500">
                              ({formatBytes(file.size)})
                            </span>
                          </div>

                          <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center">
                            <button
                              type="button"
                              onClick={() => handlePreviewFile(file)}
                              disabled={busyKey === `preview-${file.path}`}
                              className="inline-flex min-h-[44px] sm:min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 disabled:opacity-60 cursor-pointer"
                            >
                              {busyKey === `preview-${file.path}` ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Eye className="h-3.5 w-3.5" />
                              )}
                              Open / Preview
                            </button>

                            <button
                              type="button"
                              onClick={() => handlePrintNow(file)}
                              disabled={busyKey === `print-${file.path}`}
                              className="inline-flex min-h-[44px] sm:min-h-[36px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 disabled:opacity-60 cursor-pointer"
                            >
                              {busyKey === `print-${file.path}` ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Printer className="h-3.5 w-3.5 text-indigo-600" />
                              )}
                              Print Now
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDownloadOriginal(file)}
                              disabled={busyKey === `dl-${file.path}`}
                              className="inline-flex min-h-[44px] sm:min-h-[36px] items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
                            >
                              {busyKey === `dl-${file.path}` ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Download className="h-3.5 w-3.5" />
                              )}
                              Download Original
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right: Forward-Only Action, WhatsApp & Delete */}
                  <div className="flex flex-col gap-2.5 border-t border-slate-200 pt-4 lg:w-64 lg:shrink-0 lg:border-t-0 lg:border-l lg:pl-5 lg:pt-0">
                    {currentStepObj.nextActionLabel ? (
                      <button
                        type="button"
                        disabled={busyKey === `status-${order.id}`}
                        onClick={() =>
                          handleAdvanceStatus(order.id, order.status)
                        }
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        {busyKey === `status-${order.id}` ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <ArrowRight className="h-4 w-4" />
                        )}
                        {currentStepObj.nextActionLabel}
                      </button>
                    ) : (
                      <div className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" />
                        Done &bull; Ready for Pickup
                      </div>
                    )}

                    {whatsappUrl && (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition-colors"
                      >
                        <MessageCircle className="h-4 w-4" />
                        WhatsApp Customer
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDeleteOrder(order)}
                      disabled={busyKey === `del-${order.id}`}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      {busyKey === `del-${order.id}` ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                      Delete Order &amp; Files
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* In-App File Preview Modal */}
      {previewFile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-3 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${previewFile.file.name}`}
        >
          <div className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="h-4 w-4 shrink-0 text-indigo-600" />
                <span className="truncate text-sm font-bold text-slate-900">
                  {previewFile.file.name}
                </span>
                <span className="shrink-0 text-xs text-slate-500">
                  ({formatBytes(previewFile.file.size)})
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handlePrintNow(previewFile.file)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-100 cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5 text-indigo-600" />
                  Print Now
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadOriginal(previewFile.file)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewFile(null)}
                  className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
                  aria-label="Close preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-slate-100 p-4 flex items-center justify-center">
              {isImageFile(previewFile.file) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewFile.signedUrl}
                  alt={previewFile.file.name}
                  className="max-h-full max-w-full rounded-lg object-contain shadow-md bg-white"
                />
              ) : isPdfFile(previewFile.file) ? (
                <iframe
                  src={previewFile.signedUrl}
                  title={previewFile.file.name}
                  className="h-full w-full rounded-lg border border-slate-200 bg-white"
                />
              ) : (
                <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                  <FileText className="mx-auto h-12 w-12 text-indigo-600" />
                  <h3 className="mt-4 text-base font-bold text-slate-900">
                    Browser Preview Not Supported
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-600">
                    This file format ({previewFile.file.name}) cannot be
                    rendered inline. Download the uncompressed original or open
                    it in a new tab.
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                    <a
                      href={previewFile.signedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Open in New Tab
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDownloadOriginal(previewFile.file)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download Original
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
