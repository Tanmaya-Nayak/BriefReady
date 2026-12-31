'use client';

import Modal from './Modal';

/**
 * PrivacyModal — what happens to pasted text (per UI/UX spec §7).
 */
export default function PrivacyModal({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="Privacy note" onClose={onClose}>
      <p>
        <strong>What happens to your text:</strong> it is processed in server memory for
        that single request. No database, no account, no stored history on the server.
      </p>
      <p>
        <strong>AI mode ON:</strong> the pasted text is sent to the Google AI Studio
        Gemini API (<code className="rounded bg-slate-100 px-1">gemini-2.5-flash</code>,
        fallback <code className="rounded bg-slate-100 px-1">gemini-3.1-flash-lite</code>)
        for extraction.
      </p>
      <p>
        <strong>Local mode:</strong> extraction runs entirely in your browser — your text
        is processed on this device and never sent for AI extraction. (The review result
        is still assembled on the BriefReady server for quote verification; no external
        AI is called.)
      </p>
      <p>
        <strong>Your own API key (optional):</strong> if you add a Gemini key in the key
        section, it is stored only in this browser and sent with your AI-mode requests —
        never saved on our server.
      </p>
      <p>
        <strong>No auto-send:</strong> nothing is ever sent to a client automatically.
        Copying is always manual.
      </p>
      <p className="rounded-lg bg-amber-50 p-3 text-amber-900">
        Tip: avoid pasting confidential personal data; use anonymised requests for testing.
      </p>
    </Modal>
  );
}
