import { useEffect, useState } from 'react';

function App() {
  const [msg, setMsg] = useState<string>('');
  const [status, setStatus] = useState<string>('checking...');

  useEffect(() => {
    // Check backend health
    fetch('/health')
      .then((r) => r.json())
      .then((data) => setStatus(data.status ?? 'unknown'))
      .catch(() => setStatus('unreachable'));

    // Fetch sample API
    fetch('/api/hello')
      .then((r) => r.json())
      .then((data) => setMsg(data.message ?? ''))
      .catch(() => setMsg(''));
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-3xl px-6 py-16">
        <h1 className="text-3xl font-bold tracking-tight">Monorepo Starter</h1>
        <p className="mt-2 text-slate-300">
          Frontend: React + TypeScript + TailwindCSS
          <br />
          Backend: Flask (proxied in dev)
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-800 bg-slate-900 p-5">
            <h2 className="font-semibold">Backend health</h2>
            <p className="mt-1 text-sm text-slate-400">/health</p>
            <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-slate-800 px-3 py-1 text-sm">
              <span
                className={`h-2 w-2 rounded-full ${
                  status === 'ok' ? 'bg-emerald-500' : 'bg-rose-500'
                }`}
              />
              <span>{status}</span>
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-900 p-5">
            <h2 className="font-semibold">Sample API</h2>
            <p className="mt-1 text-sm text-slate-400">/api/hello</p>
            <pre className="mt-3 rounded bg-slate-800 p-3 text-sm">
              {msg ? JSON.stringify({ messagess: msg }, null, 2) : '...'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
