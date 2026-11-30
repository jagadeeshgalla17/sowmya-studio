import { createClient } from '@supabase/supabase-js';
import { NextResponse, type NextRequest } from 'next/server';
import { MAX_UPLOAD_BYTES } from '@/lib/constants';

interface RequestedFile {
  name: string;
  size: number;
  type: string;
}

export async function POST(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json(
      { error: 'Server storage credentials are not configured.' },
      { status: 500 }
    );
  }

  let body: { files?: RequestedFile[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const files = Array.isArray(body.files) ? body.files : [];
  if (files.length === 0) {
    return NextResponse.json(
      { error: 'Please select at least one file.' },
      { status: 400 }
    );
  }

  const totalSize = files.reduce((sum, f) => sum + (Number(f.size) || 0), 0);
  if (totalSize > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      {
        error:
          'Total combined file size exceeds the 50 MB (52,428,800 bytes) limit.',
      },
      { status: 400 }
    );
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const batchFolder = `walkin/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;

  const signedUploads = [];
  for (const file of files) {
    const safeName = (file.name || 'file').replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `${batchFolder}/${safeName}`;

    const { data, error } = await supabaseAdmin.storage
      .from('print-orders')
      .createSignedUploadUrl(path);

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || `Could not sign upload for ${file.name}` },
        { status: 500 }
      );
    }

    signedUploads.push({
      name: file.name,
      path: data.path,
      token: data.token,
      signedUrl: data.signedUrl,
      size: file.size,
      type: file.type || 'application/octet-stream',
    });
  }

  return NextResponse.json({ signedUploads });
}
