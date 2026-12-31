'use client';

/**
 * ApiKeySection — optional user-supplied Gemini API key (AI mode only).
 * Stored in this browser's localStorage and sent with AI-mode requests;
 * never stored on the server.
 */
export default function ApiKeySection({
  apiKey,
  onChange,
}: {
  apiKey: string;
  onChange: (value: string) => void;
}) {
  return (
    <section
      aria-labelledby="api-key-heading"
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="flex flex-wrap items-center gap-3">
        <label
          htmlFor="user-api-key"
          id="api-key-heading"
          className="text-sm font-semibold text-slate-900"
        >
          Your Gemini API key{' '}
          <span className="font-normal text-slate-500">(optional)</span>
        </label>
        <input
          id="user-api-key"
          type="password"
          value={apiKey}
          onChange={(e) => onChange(e.target.value)}
          placeholder="AIza… — used for AI mode only"
          autoComplete="off"
          spellCheck={false}
          className="min-w-[220px] flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        />
        {apiKey && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Clear
          </button>
        )}
      </div>
      <p className="mt-2 text-xs text-slate-500">
        Stored only in this browser and sent with your AI-mode requests. Leave empty to
        use the server key — never saved on our server.
      </p>
    </section>
  );
}
