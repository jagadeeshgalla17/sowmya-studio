import { createClient } from '@supabase/supabase-js';
import { NextResponse, type NextRequest } from 'next/server';
import { RETENTION_DAYS, type UploadedFileMeta } from '@/lib/constants';

function isAuthorized(request: NextRequest): boolean {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) return false;

  const authHeader = request.headers.get('authorization');
  const customHeader = request.headers.get('x-cron-secret');

  return authHeader === `Bearer ${cronSecret}` || customHeader === cronSecret;
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json(
      { error: 'Missing Supabase server credentials' },
      { status: 500 }
    );
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const cutoffDate = new Date(
    Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000
  );
  const cutoffIso = cutoffDate.toISOString();

  // 1. Find all orders older than 20 days
  const { data: expiredOrders, error: fetchError } = await supabaseAdmin
    .from('print_orders')
    .select('id, file_paths')
    .lt('created_at', cutoffIso);

  if (fetchError) {
    return NextResponse.json(
      { error: `Database query failed: ${fetchError.message}` },
      { status: 500 }
    );
  }

  if (!expiredOrders || expiredOrders.length === 0) {
    return NextResponse.json({
      message: 'No expired orders to clean up.',
      deletedOrders: 0,
      deletedFiles: 0,
      cutoffIso,
    });
  }

  // 2. Collect all storage file paths from expired orders
  const pathsToDelete: string[] = [];
  const orderIds: string[] = [];

  for (const order of expiredOrders) {
    orderIds.push(order.id);
    const files = Array.isArray(order.file_paths)
      ? (order.file_paths as UploadedFileMeta[])
      : [];
    for (const file of files) {
      if (file?.path) {
        pathsToDelete.push(file.path);
      }
    }
  }

  // 3. Delete files from private `print-orders` bucket in chunks of 100
  let deletedFilesCount = 0;
  for (let i = 0; i < pathsToDelete.length; i += 100) {
    const chunk = pathsToDelete.slice(i, i + 100);
    const { error: storageError } = await supabaseAdmin.storage
      .from('print-orders')
      .remove(chunk);

    if (storageError) {
      return NextResponse.json(
        { error: `Storage cleanup failed: ${storageError.message}` },
        { status: 500 }
      );
    }
    deletedFilesCount += chunk.length;
  }

  // 4. Delete expired database records
  const { error: deleteError } = await supabaseAdmin
    .from('print_orders')
    .delete()
    .in('id', orderIds);

  if (deleteError) {
    return NextResponse.json(
      { error: `Order deletion failed: ${deleteError.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({
    message: 'Expired orders and storage files deleted successfully.',
    deletedOrders: orderIds.length,
    deletedFiles: deletedFilesCount,
    cutoffIso,
  });
}

// Allow POST as well for manual webhook triggers
export async function POST(request: NextRequest) {
  return GET(request);
}
