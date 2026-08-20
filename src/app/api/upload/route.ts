import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { requireAuth } from '@/lib/require-auth';

export const dynamic = 'force-dynamic';

const BUCKET = 'bot-assets';
const MAX_BYTES = 2 * 1024 * 1024; // 2MB
const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'image/x-icon', 'image/vnd.microsoft.icon'];

// POST: Upload a logo or favicon image for a bot. Dashboard-only.
// Expects multipart/form-data with fields: file, botId, kind ('logo' | 'favicon').
export async function POST(req: Request) {
  const unauthorized = await requireAuth();
  if (unauthorized) return unauthorized;

  try {
    const formData = await req.formData();
    const file = formData.get('file');
    const botId = formData.get('botId');
    const kind = formData.get('kind');

    if (!(file instanceof File) || typeof botId !== 'string' || !botId) {
      return NextResponse.json({ error: 'file and botId are required' }, { status: 400 });
    }
    if (kind !== 'logo' && kind !== 'favicon') {
      return NextResponse.json({ error: "kind must be 'logo' or 'favicon'" }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: 'File must be under 2MB' }, { status: 400 });
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({ error: 'Unsupported file type. Use PNG, JPEG, WebP, SVG, or ICO.' }, { status: 400 });
    }

    const ext = file.name.split('.').pop() || 'png';
    const path = `${botId}/${kind}-${Date.now()}.${ext}`;
    const bytes = new Uint8Array(await file.arrayBuffer());

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(path, bytes, { contentType: file.type, upsert: true });

    if (uploadError) {
      console.error('Storage upload failed:', uploadError);
      return NextResponse.json(
        {
          error:
            `Upload failed: ${uploadError.message}. If this is the first upload, make sure a public bucket named ` +
            `"${BUCKET}" exists in Supabase Storage (Dashboard → Storage → New bucket → Public).`,
        },
        { status: 500 }
      );
    }

    const { data: publicUrlData } = supabase.storage.from(BUCKET).getPublicUrl(path);

    return NextResponse.json({ success: true, url: publicUrlData.publicUrl }, { status: 200 });
  } catch (err) {
    console.error('Upload error:', err);
    return NextResponse.json({ error: 'Server error during upload' }, { status: 500 });
  }
}