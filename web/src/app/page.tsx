// PLACEHOLDER ONLY — Sagnik Mukherjee owns and replaces this file with full UI/UX
export default function Home() {
  return (
    <main style={{ fontFamily: 'sans-serif', padding: '2rem' }}>
      <h1>BriefReady</h1>
      <p>
        Turn a messy request into a clear brief. No assumptions shown as
        facts.
      </p>
      <p>
        The BriefReady backend API is ready. The UI is being built separately
        by Sagnik Mukherjee against <code>docs/API_CONTRACT.md</code>.
      </p>
      <ul>
        <li>
          <code>POST /api/review</code> — review a project request (body:{' '}
          <code>{'{ text, mode }'}</code>)
        </li>
        <li>
          <code>POST /api/reply-update</code> — apply a client reply (body:{' '}
          <code>{'{ originalText, replyText, currentPoints?, mode? }'}</code>)
        </li>
      </ul>
    </main>
  );
}
