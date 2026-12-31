/**
 * POST /api/reply-update — apply a client reply to the current review.
 * Body: { originalText, replyText, currentPoints?, mode? }.
 * 400 { error } for empty/oversized/malformed input. AI failures NEVER 500:
 * the reply merge falls back to rules-only extraction with meta.warning.
 */
import { NextResponse } from 'next/server';
import { replyUpdateRequestSchema } from '@/lib/schema';
import { runReplyMerge, InputError } from '@/lib/replyMerge';

export const runtime = 'nodejs';

export async function POST(req: Request): Promise<NextResponse> {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = replyUpdateRequestSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  try {
    const result = await runReplyMerge({
      originalText: parsed.data.originalText,
      replyText: parsed.data.replyText,
      currentPoints: parsed.data.currentPoints,
      mode: parsed.data.mode,
      apiKey: parsed.data.apiKey,
    });
    return NextResponse.json(result);
  } catch (e) {
    if (e instanceof InputError) {
      return NextResponse.json({ error: e.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: 'Something went wrong while applying the reply. Please try again.' },
      { status: 500 },
    );
  }
}
