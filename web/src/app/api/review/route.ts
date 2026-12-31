/**
 * POST /api/review — review a project request.
 * Body: { text: string, mode?: 'ai' | 'rules-only' } (default 'ai').
 * 400 { error } for empty/oversized/malformed input. AI failures NEVER 500:
 * they return HTTP 200 with meta.modeUsed 'rules-only-fallback' + warning.
 */
import { NextResponse } from 'next/server';
import { reviewRequestSchema } from '@/lib/schema';
import { runReview, InputError } from '@/lib/pipeline';

export const runtime = 'nodejs';

export async function POST(req: Request): Promise<NextResponse> {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = reviewRequestSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  try {
    const result = await runReview({
      text: parsed.data.text,
      mode: parsed.data.mode,
      currentPoints: parsed.data.currentPoints,
      apiKey: parsed.data.apiKey,
    });
    return NextResponse.json(result);
  } catch (e) {
    if (e instanceof InputError) {
      return NextResponse.json({ error: e.message }, { status: 400 });
    }
    // unexpected errors: friendly message, never a stack trace
    return NextResponse.json(
      { error: 'Something went wrong while reviewing the request. Please try again.' },
      { status: 500 },
    );
  }
}
