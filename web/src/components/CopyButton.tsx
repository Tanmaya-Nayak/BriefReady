'use client';

import { useState } from 'react';
import { SAMPLES } from '@/lib/samples';
import { copyTextToClipboard } from '@/utils/uiLogic';

/**
 * CopyButton — shared copy action with "Copied!" feedback and a selectable
 * textarea fallback when the browser blocks clipboard access.
 */
export default function CopyButton({
  label,
  getText,
  small = false,
}: {
  label: string;
  getText: () => string;
  small?: boolean;
}) {
  const [state, setState] = useState<'idle' | 'copied' | 'fallback'>('idle');

  const handleCopy = async () => {
    const result = await copyTextToClipboard(getText());
    setState(result === 'copied' ? 'copied' : 'fallback');
    if (result === 'copied') {
      window.setTimeout(() => setState('idle'), 2000);
    }
  };

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button
        onClick={handleCopy}
        className={`rounded-lg font-medium focus-visible:ring-2 focus-visible:ring-indigo-500 ${
          small
            ? 'border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-50'
            : 'bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700'
        }`}
      >
        {state === 'copied' ? 'Copied! ✓' : label}
      </button>
      <span aria-live="polite" className="sr-only">
        {state === 'copied' ? 'Copied to clipboard' : ''}
      </span>
      {state === 'fallback' && (
        <div className="w-full max-w-md rounded-lg border border-amber-300 bg-amber-50 p-2">
          <p className="mb-1 text-xs text-amber-900">
            Clipboard access was blocked by the browser — press Ctrl+C (or Cmd+C on Mac)
            to copy.
          </p>
          <textarea
            readOnly
            defaultValue={getText()}
            autoFocus
            onFocus={(e) => e.target.select()}
            className="h-20 w-full rounded border border-amber-300 bg-white p-2 font-mono text-xs"
            aria-label="Text to copy manually"
          />
        </div>
      )}
    </div>
  );
}
