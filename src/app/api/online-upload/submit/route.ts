import { createClient } from '@supabase/supabase-js';
import { NextResponse, type NextRequest } from 'next/server';
import {
  MAX_UPLOAD_BYTES,
  SERVICE_CATEGORIES,
  type UploadedFileMeta,
} from '@/lib/constants';

export async function POST(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json(
      { error: 'Server database credentials are not configured.' },
      { status: 500 }
    );
  }

  let body: {
    customer_name?: string;
    phone?: string;
    service_category?: string;
    instructions?: string;
    file_paths?: UploadedFileMeta[];
    total_size_bytes?: number;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const customerName = body.customer_name?.trim();
  const phone = body.phone?.trim();
  if (!customerName || !phone) {
    return NextResponse.json(
      { error: 'Customer name and phone number are required.' },
      { status: 400 }
    );
  }

  const serviceCategory = body.service_category || SERVICE_CATEGORIES[0];
  if (!(SERVICE_CATEGORIES as readonly string[]).includes(serviceCategory)) {
    return NextResponse.json(
      { error: 'Invalid service category.' },
      { status: 400 }
    );
  }

  const filePaths = Array.isArray(body.file_paths) ? body.file_paths : [];
  const totalSizeBytes = Number(body.total_size_bytes) || 0;

  if (filePaths.length === 0) {
    return NextResponse.json(
      { error: 'At least one uploaded file is required.' },
      { status: 400 }
    );
  }

  if (totalSizeBytes > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: 'Total file size exceeds 50 MB limit.' },
      { status: 400 }
    );
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error: insertError } = await supabaseAdmin
    .from('print_orders')
    .insert({
      order_type: 'online',
      token_number: null,
      user_id: null,
      customer_name: customerName,
      phone,
      service_category: serviceCategory,
      instructions: body.instructions?.trim() || null,
      file_paths: filePaths,
      total_size_bytes: totalSizeBytes,
      status: 'Pending',
    })
    .select('id')
    .single();

  if (insertError) {
    return NextResponse.json(
      { error: `Failed to save order: ${insertError.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({ id: data.id });
}
