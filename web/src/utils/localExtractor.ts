/**
 * BriefReady — on-device (local) extraction helper (frontend-owned).
 *
 * "Local AI" mode extracts candidate points ENTIRELY in the browser using the
 * shared deterministic rules engine (@/lib/rulesEngine) — no network calls,
 * no external AI, the pasted text never leaves the device. The result is then
 * sent to the server only for quote verification + brief building, where the
 * same rules candidates are re-verified (server is authoritative).
 *
 * When a real in-browser model becomes available (e.g. WebLLM/Transformers.js),
 * it can replace `runLocalExtraction` behind this same interface without
 * touching the verification gate or the UI contract.
 */
import { runRules } from '@/lib/rulesEngine';
import type { ReviewPoint } from '@/lib/schema';

export interface LocalExtractionResult {
  /** Candidates extracted on-device (quotes are exact substrings by construction). */
  points: ReviewPoint[];
  /** True when the deterministic engine found at least one candidate. */
  hasCandidates: boolean;
}

/**
 * Extract stated points locally using the deterministic rules engine.
 * Runs in the browser; performs ZERO network calls.
 */
export function runLocalExtraction(text: string): LocalExtractionResult {
  const rules = runRules(text);
  const points: ReviewPoint[] = rules.candidates.map((c, i) => ({
    id: `local-p${i + 1}`,
    point: c.point,
    category: c.category,
    label: c.label,
    quote: c.quote,
    reason: c.reason,
    source: 'rules' as const,
    ...(c.fieldKey ? { fieldKey: c.fieldKey } : {}),
    quoteSource: 'original' as const,
  }));
  return { points, hasCandidates: points.length > 0 };
}
