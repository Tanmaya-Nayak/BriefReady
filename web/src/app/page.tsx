'use client';

/**
 * BriefReady — main page (frontend-owned, Sagnik Mukherjee).
 *
 * Client-orchestrated: paste → POST /api/review → labeled points with
 * verified quotes → editable brief/checklist/questions → client reply
 * diff (POST /api/reply-update). All types come from @/lib/schema; samples
 * from @/lib/samples; pure UI helpers from @/utils/uiLogic.
 */
import { useCallback, useEffect, useState } from 'react';
import {
  replyUpdateResultSchema,
  reviewResultSchema,
  type ReplyUpdateResult,
  type ReviewPoint,
  type ReviewResult,
  type VagueTerm,
} from '@/lib/schema';
import {
  computeCoverageFromPoints,
  deriveChecklistFromPoints,
  deriveSummaryCounts,
} from '@/utils/uiLogic';
import { runLocalExtraction } from '@/utils/localExtractor';
import HeaderBar from '@/components/HeaderBar';
import ApiKeySection from '@/components/ApiKeySection';
import ThemeControls from '@/components/ThemeControls';
import RequestInputPanel from '@/components/RequestInputPanel';
import OriginalRequestPanel from '@/components/OriginalRequestPanel';
import SummaryBar from '@/components/SummaryBar';
import ReviewPointsSection from '@/components/ReviewPointsSection';
import ManualReviewBox from '@/components/ManualReviewBox';
import BriefAndChecklist, {
  type BriefState,
  type ChecklistState,
} from '@/components/BriefAndChecklist';
import QuestionsSection from '@/components/QuestionsSection';
import CoverageScorecard from '@/components/CoverageScorecard';
import ReplyUpdatePanel from '@/components/ReplyUpdatePanel';
import PrivacyModal from '@/components/PrivacyModal';
import AboutModal from '@/components/AboutModal';
import Footer from '@/components/Footer';

const MAX_CHARS = 8000;
type Mode = 'ai' | 'local';

const EMPTY_BRIEF: BriefState = { summary: '', confirmed: [], toBeConfirmed: [] };

export default function Home() {
  // ---- review state ----
  const [inputText, setInputText] = useState('');
  const [mode, setMode] = useState<Mode>('ai');
  const [apiKey, setApiKey] = useState('');
  const [review, setReview] = useState<ReviewResult | null>(null);
  const [points, setPoints] = useState<ReviewPoint[]>([]);
  const [briefState, setBriefState] = useState<BriefState>(EMPTY_BRIEF);
  const [checklistState, setChecklistState] = useState<ChecklistState[]>([]);
  const [selectedPointId, setSelectedPointId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editedLocally, setEditedLocally] = useState(false);

  // ---- reply-update state ----
  const [replyText, setReplyText] = useState('');
  const [isApplyingReply, setIsApplyingReply] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);
  const [replyResult, setReplyResult] = useState<ReplyUpdateResult | null>(null);
  const [snapshot, setSnapshot] = useState<ReviewResult | null>(null);
  const [restoredMessage, setRestoredMessage] = useState<string | null>(null);

  // ---- modals ----
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  // ---- optional user-supplied Gemini API key (stored in this browser only) ----
  useEffect(() => {
    try {
      const saved = localStorage.getItem('briefready_gemini_key');
      if (saved) setApiKey(saved);
    } catch {
      /* localStorage unavailable */
    }
  }, []);

  const updateApiKey = (value: string) => {
    setApiKey(value);
    try {
      if (value) localStorage.setItem('briefready_gemini_key', value);
      else localStorage.removeItem('briefready_gemini_key');
    } catch {
      /* ignore */
    }
  };

  // ---- review flow ----
  const runReview = useCallback(async (text: string, selectedMode: Mode) => {
    const trimmed = text.trim();
    if (!trimmed) {
      setError('Paste a project request to review.');
      return;
    }
    if (text.length > MAX_CHARS) {
      setError(
        'Request is too long (max 8,000 characters). Please trim and try again.',
      );
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      // Local mode: extraction runs ENTIRELY on this device (deterministic
      // rules engine, zero network calls for extraction). The server then
      // re-verifies the candidates through the same quote-verification gate.
      const localPoints =
        selectedMode === 'local' ? runLocalExtraction(text).points : undefined;
      const res = await fetch('/api/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          mode: selectedMode,
          ...(localPoints ? { currentPoints: localPoints } : {}),
          ...(selectedMode === 'ai' && apiKey.trim() ? { apiKey: apiKey.trim() } : {}),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(
          data && typeof data.error === 'string'
            ? data.error
            : 'Something went wrong while reviewing the request. Please try again.',
        );
        return;
      }
      const parsed = reviewResultSchema.safeParse(data);
      if (!parsed.success) {
        setError('The review result did not match the expected format. Please try again.');
        return;
      }
      const result = parsed.data;
      setReview(result);
      setPoints(result.points);
      setBriefState({
        summary: result.brief.summary,
        confirmed: [...result.brief.confirmed],
        toBeConfirmed: [...result.brief.toBeConfirmed],
      });
      setChecklistState(result.checklist.map((c) => ({ ...c })));
      setSelectedPointId(null);
      setReplyResult(null);
      setReplyError(null);
      setSnapshot(null);
      setRestoredMessage(null);
      setEditedLocally(false);
    } catch {
      setError('Network error — could not reach the review service. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [apiKey]);

  const handleSubmit = () => {
    void runReview(inputText, mode);
  };

  const handleClear = () => {
    setInputText('');
    setReview(null);
    setPoints([]);
    setBriefState(EMPTY_BRIEF);
    setChecklistState([]);
    setSelectedPointId(null);
    setReplyText('');
    setReplyResult(null);
    setReplyError(null);
    setSnapshot(null);
    setRestoredMessage(null);
    setError(null);
    setEditedLocally(false);
  };

  const changeMode = (next: Mode) => {
    setMode(next);
    // Auto re-run with the new mode so the effect is immediate.
    if (review) {
      void runReview(
        inputText.trim() ? inputText : review.originalText,
        next,
      );
    }
  };

  // ---- point editing ----
  const savePoint = (edited: ReviewPoint) => {
    setPoints((prev) => prev.map((p) => (p.id === edited.id ? edited : p)));
    setEditedLocally(true);
  };

  const rebuildFromPoints = () => {
    const confirmed = points.filter((p) => p.label === 'Confirmed');
    const unclear = points.filter((p) => p.label === 'Unclear');
    const missing = points.filter((p) => p.label === 'Missing');
    setBriefState({
      summary:
        `Based only on what the client explicitly stated: ${confirmed.length} item(s) confirmed. ` +
        `${unclear.length + missing.length} item(s) still need confirmation before quoting. ` +
        `No assumptions are shown as facts.`,
      confirmed: confirmed.map((p) => p.point),
      toBeConfirmed: [
        ...missing.map((p) => `${p.point} (To be confirmed)`),
        ...unclear.map((p) => `${p.point} (To be confirmed)`),
      ],
    });
    setChecklistState(deriveChecklistFromPoints(points).map((c) => ({ ...c })));
  };

  // ---- reply update ----
  const applyReply = async () => {
    if (!review) return;
    const reply = replyText.trim();
    if (!reply) {
      setReplyError("Paste the client's reply to update the brief.");
      return;
    }
    if (reply.length > MAX_CHARS) {
      setReplyError(
        'Reply is too long (max 8,000 characters). Please trim and try again.',
      );
      return;
    }
    setIsApplyingReply(true);
    setReplyError(null);
    setRestoredMessage(null);
    try {
      const res = await fetch('/api/reply-update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originalText: review.originalText,
          replyText: reply,
          currentPoints: points, // respects any label edits the user made
          mode,
          ...(mode === 'ai' && apiKey.trim() ? { apiKey: apiKey.trim() } : {}),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setReplyError(
          data && typeof data.error === 'string'
            ? data.error
            : 'Something went wrong while applying the reply. Please try again.',
        );
        return;
      }
      const parsed = replyUpdateResultSchema.safeParse(data);
      if (!parsed.success) {
        setReplyError(
          'The reply update did not match the expected format. Please try again.',
        );
        return;
      }
      const updated = parsed.data;
      setSnapshot(review); // remember the pre-reply review for instant reset
      setReplyResult(updated);
      setReview(updated.review);
      setPoints(updated.review.points);
      setBriefState({
        summary: updated.review.brief.summary,
        confirmed: [...updated.review.brief.confirmed],
        toBeConfirmed: [...updated.review.brief.toBeConfirmed],
      });
      setChecklistState(updated.review.checklist.map((c) => ({ ...c })));
      setSelectedPointId(null);
      setEditedLocally(false);
    } catch {
      setReplyError('Network error — could not reach the reply service. Please try again.');
    } finally {
      setIsApplyingReply(false);
    }
  };

  const resetToOriginal = () => {
    if (snapshot) {
      setReview(snapshot);
      setPoints(snapshot.points);
      setBriefState({
        summary: snapshot.brief.summary,
        confirmed: [...snapshot.brief.confirmed],
        toBeConfirmed: [...snapshot.brief.toBeConfirmed],
      });
      setChecklistState(snapshot.checklist.map((c) => ({ ...c })));
      setEditedLocally(false);
      setSelectedPointId(null);
      setRestoredMessage('Restored original review');
    }
    setReplyResult(null);
    setReplyError(null);
  };

  // ---- vague term chip → select matching Unclear point ----
  const onVagueTermClick = (term: VagueTerm) => {
    const match = points.find(
      (p) =>
        p.label === 'Unclear' &&
        p.quote &&
        (p.quote.toLowerCase().includes(term.quote.toLowerCase()) ||
          term.quote.toLowerCase().includes(p.quote.toLowerCase())),
    );
    if (match) setSelectedPointId(match.id);
  };

  // ---- Escape clears evidence selection (when no modal is open) ----
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !privacyOpen && !aboutOpen) {
        setSelectedPointId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [privacyOpen, aboutOpen]);

  // ---- derived (live) values ----
  const selectedPoint =
    points.find((p) => p.id === selectedPointId) ?? null;
  const liveCounts = review
    ? deriveSummaryCounts(points, review.needsManualReview.length, review.vagueTerms.length)
    : null;
  const liveCoverage = review
    ? computeCoverageFromPoints(points, review.originalText, replyText.trim() || undefined)
    : null;

  return (
    <div className="flex min-h-screen flex-col">
      <HeaderBar
        mode={mode}
        onChangeMode={changeMode}
        onOpenPrivacy={() => setPrivacyOpen(true)}
        onOpenAbout={() => setAboutOpen(true)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-8">
        <div className="flex flex-wrap items-start gap-3">
          <div className="min-w-[280px] flex-1">
            <ApiKeySection apiKey={apiKey} onChange={updateApiKey} />
          </div>
          <ThemeControls />
        </div>

        {!review && (
          <section
            aria-labelledby="welcome-heading"
            className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm"
          >
            <h2 id="welcome-heading" className="text-lg font-semibold text-slate-900">
              Welcome to BriefReady
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Turn a messy client request into a clear brief — no assumptions shown as
              facts.
            </p>
            <ol className="mx-auto mt-6 grid max-w-3xl gap-3 text-left text-sm sm:grid-cols-3">
              <li className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <span className="font-bold text-indigo-600">1.</span> Paste or pick a
                sample request
              </li>
              <li className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <span className="font-bold text-indigo-600">2.</span> Click{' '}
                <strong>Review brief</strong>
              </li>
              <li className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <span className="font-bold text-indigo-600">3.</span> Check evidence, fill
                gaps or apply a client reply
              </li>
            </ol>
          </section>
        )}

        <RequestInputPanel
          inputText={inputText}
          onInputChange={setInputText}
          onSubmit={handleSubmit}
          onClear={handleClear}
          isLoading={isLoading}
          error={error}
          mode={mode}
        />

        {review && liveCounts && liveCoverage && (
          <>
            <SummaryBar
              counts={liveCounts}
              meta={review.meta}
              vagueTerms={review.vagueTerms}
              onVagueTermClick={onVagueTermClick}
            />

            <div className="grid gap-6 lg:grid-cols-2">
              <OriginalRequestPanel
                review={review}
                selectedPoint={selectedPoint}
                replyText={replyText.trim() || undefined}
              />
              <ReviewPointsSection
                points={points}
                sourceText={review.originalText}
                replyText={replyText.trim() || undefined}
                selectedPointId={selectedPointId}
                onSelect={setSelectedPointId}
                onSave={savePoint}
                editedLocally={editedLocally}
              />
            </div>

            <ManualReviewBox items={review.needsManualReview} />

            <BriefAndChecklist
              brief={briefState}
              checklist={checklistState}
              onBriefChange={setBriefState}
              onChecklistChange={setChecklistState}
              onRebuild={rebuildFromPoints}
            />

            <QuestionsSection questions={review.questions} />

            <CoverageScorecard
              coverage={liveCoverage}
              beforeCoverage={replyResult?.beforeCoverage}
              afterCoverage={replyResult?.afterCoverage}
            />

            <ReplyUpdatePanel
              replyText={replyText}
              onReplyTextChange={setReplyText}
              onApply={applyReply}
              onReset={resetToOriginal}
              isApplying={isApplyingReply}
              hasReview={Boolean(review)}
              error={replyError}
              replyResult={replyResult}
              restoredMessage={restoredMessage}
            />
          </>
        )}
      </main>

      <Footer />

      {privacyOpen && <PrivacyModal onClose={() => setPrivacyOpen(false)} />}
      {aboutOpen && <AboutModal onClose={() => setAboutOpen(false)} />}
    </div>
  );
}
