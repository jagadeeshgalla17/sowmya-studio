import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import AdminDashboardClient from '@/components/AdminDashboardClient';
import { isAdminEmail, type PrintOrder } from '@/lib/constants';
import { createClient } from '@/lib/supabase/server';

async function AdminContent() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  if (!isAdminEmail(user.email)) {
    redirect('/dashboard');
  }

  const { data: orders, error } = await supabase
    .from('print_orders')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Failed to load print orders:', error.message);
  }

  return (
    <AdminDashboardClient
      initialOrders={(orders as PrintOrder[]) || []}
      adminEmail={user.email || 'sowmya@studio.com'}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm font-medium text-slate-600">
          Loading admin dashboard...
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
