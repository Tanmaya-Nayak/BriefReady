'use client';

import Modal from './Modal';

/**
 * AboutModal — team, AI models, disclosures (per UI/UX spec §7).
 */
export default function AboutModal({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="About & AI disclosure" onClose={onClose}>
      <p>
        <strong>Team HOGWARTS_COD3RS</strong> — KIIT University, 3rd-year BTech CS.
      </p>
      <ul className="list-disc space-y-1 pl-5">
        <li>
          <a
            href="https://github.com/Tanmaya-Nayak"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-indigo-700 underline hover:text-indigo-900"
          >
            Sai Tanmaya Nayak
          </a>{' '}
          — Backend &amp; verification (rules engine, quote verification, Gemini AI
          adapter, API routes).
        </li>
        <li>
          <a
            href="https://github.com/sagnikmukherjeecode"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-indigo-700 underline hover:text-indigo-900"
          >
            Sagnik Mukherjee
          </a>{' '}
          — Frontend &amp; UI/UX (interactive review dashboard, evidence highlighting,
          reply update &amp; diff views, accessibility, usability testing &amp;
          documentation).
        </li>
      </ul>
      <p>
        <strong>AI models in the product:</strong>{' '}
        <code className="rounded bg-slate-100 px-1">gemini-2.5-flash</code> (primary) and{' '}
        <code className="rounded bg-slate-100 px-1">gemini-3.1-flash-lite</code> (fallback)
        via the Google AI Studio API when AI mode is on. Rules-only mode makes zero
        external AI calls.
      </p>
      <p>
        <strong>AI coding assistance:</strong> built with AI-assisted coding tools during
        the official build window; all code was reviewed and tested by the team.
      </p>
      <p className="text-slate-500">
        Background reference: ISO/IEC/IEEE 29148-2018 requirement-quality concepts.
      </p>
    </Modal>
  );
}
