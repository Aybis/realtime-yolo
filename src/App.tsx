import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';

function App() {
  const [msg, setMsg] = useState<string>('');
  const [status, setStatus] = useState<string>('checking...');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [detecting, setDetecting] = useState(false);
  const [counts, setCounts] = useState<Record<string, number> | null>(null);
  const [annotated, setAnnotated] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/health')
      .then((r) => r.json())
      .then((data) => setStatus(data.status ?? 'unknown'))
      .catch(() => setStatus('unreachable'));

    fetch('/api/hello')
      .then((r) => r.json())
      .then((data) => setMsg(data.message ?? ''))
      .catch(() => setMsg(''));
  }, []);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setCounts(null);
    setAnnotated(null);
    if (!file) {
      setError('Please choose an image file');
      return;
    }
    try {
      setDetecting(true);
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/detect-image', {
        method: 'POST',
        body: fd,
      });
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      const data = await res.json();
      setCounts(data.counts || {});
      setAnnotated(data.annotated_image || null);
    } catch (err: unknown) {
      const e = err as Error;
      setError(e?.message ?? 'Detection failed');
    } finally {
      setDetecting(false);
    }
  };

  const countBadges = useMemo(() => {
    if (!counts) return null;
    const entries = Object.entries(counts);
    if (!entries.length)
      return <p className="text-sm text-slate-400">No objects found.</p>;
    return (
      <div className="mt-2 flex flex-wrap gap-2">
        {entries.map(([label, n]) => (
          <span
            key={label}
            className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-xs"
          >
            <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
              {n}
            </span>
            <span className="text-slate-200">{label}</span>
          </span>
        ))}
      </div>
    );
  }, [counts]);

  const total = useMemo(() => {
    if (!counts) return 0;
    let sum = 0;
    for (const k in counts) sum += counts[k] ?? 0;
    return sum;
  }, [counts]);

  const onFileChange = (f: File | null) => {
    setFile(f);
    setCounts(null);
    setAnnotated(null);
    if (f) {
      const url = URL.createObjectURL(f);
      setPreview(url);
    } else {
      setPreview(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-gradient-to-b from-slate-900/60 to-transparent">
        <div className="mx-auto max-w-6xl px-6 py-6">
          <h1 className="text-2xl font-bold tracking-tight">
            YOLO Object Detection
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            React + TypeScript + TailwindCSS · Flask (proxied in dev)
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-1">
            <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 shadow-sm">
              <h2 className="font-semibold">Backend health</h2>
              <p className="mt-1 text-xs text-slate-400">GET /health</p>
              <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-800/60 px-3 py-1 text-sm">
                <span
                  className={`h-2 w-2 rounded-full ${
                    status === 'ok' ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                />
                <span className="text-slate-200">{status}</span>
              </div>
            </section>

            <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 shadow-sm">
              <h2 className="font-semibold">Sample API</h2>
              <p className="mt-1 text-xs text-slate-400">GET /api/hello</p>
              <pre className="mt-3 rounded-lg border border-slate-800 bg-slate-950 p-3 text-xs">
                {msg ? JSON.stringify({ message: msg }, null, 2) : '...'}
              </pre>
            </section>

            <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 shadow-sm">
              <h2 className="font-semibold">Upload image</h2>
              <p className="mt-1 text-xs text-slate-400">
                POST /api/detect-image
              </p>

              <form onSubmit={onSubmit} className="mt-4 space-y-3">
                <label className="block cursor-pointer rounded-lg border border-dashed border-slate-700 bg-slate-900/40 p-4 text-center hover:bg-slate-900/70">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => onFileChange(e.target.files?.[0] ?? null)}
                  />
                  <div className="text-sm text-slate-300">
                    {file ? file.name : 'Click to choose an image'}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    PNG, JPG up to a few MB
                  </div>
                </label>

                <button
                  type="submit"
                  disabled={detecting || !file}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {detecting ? (
                    <>
                      <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      Detecting…
                    </>
                  ) : (
                    'Run detection'
                  )}
                </button>
                {error && (
                  <p className="text-sm text-rose-400" role="alert">
                    {error}
                  </p>
                )}
              </form>

              {preview && (
                <div className="mt-4">
                  <h3 className="text-sm font-semibold text-slate-200">
                    Selected
                  </h3>
                  <img
                    src={preview}
                    alt="selected"
                    className="mt-2 max-h-64 w-full rounded-lg border border-slate-800 object-contain"
                  />
                </div>
              )}
            </section>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 shadow-sm">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-semibold">Results</h2>
                {counts && (
                  <div className="text-xs text-slate-400">{total} total</div>
                )}
              </div>
              <div className="mt-3">{countBadges}</div>
            </section>

            <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 shadow-sm">
              <h2 className="font-semibold">Annotated</h2>
              {annotated ? (
                <img
                  src={annotated}
                  alt="annotated"
                  className="mt-3 max-h-[640px] w-full rounded-lg border border-slate-800 object-contain"
                />
              ) : (
                <p className="mt-2 text-sm text-slate-400">
                  Run a detection to see the annotated preview.
                </p>
              )}
            </section>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-800 py-6 text-center text-xs text-slate-500">
        Built with Ultralytics YOLOv8, Flask, React, and Vite.
      </footer>
    </div>
  );
}

export default App;
