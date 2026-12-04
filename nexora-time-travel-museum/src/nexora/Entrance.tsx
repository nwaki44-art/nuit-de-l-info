import { useEffect, useState } from 'react';

const MOTES = Array.from({ length: 28 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: (i * 0.53) % 7,
  dur: 7 + ((i * 1.7) % 6),
  size: 1 + (i % 3),
}));

export function NexoraStage({ children }: { children?: React.ReactNode }) {
  return (
    <div className="nx-stage fixed inset-0 overflow-hidden">
      <div className="nx-ring nx-anim absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2" style={{ animation: 'nx-spin 60s linear infinite' }} />
      <div className="nx-ring nx-anim absolute left-1/2 top-1/2 h-[46vmin] w-[46vmin] -translate-x-1/2 -translate-y-1/2 border-dashed opacity-60" style={{ animation: 'nx-spin 40s linear infinite reverse' }} />
      <div className="nx-anim absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-nx-cyan to-transparent" style={{ animation: 'nx-beam 4s ease-in-out infinite' }} />
      {MOTES.map((m, i) => (
        <span
          key={i}
          className="nx-anim absolute bottom-0 rounded-full bg-nx-ice"
          style={{ left: `${m.left}%`, width: m.size, height: m.size, animation: `nx-mote ${m.dur}s linear ${m.delay}s infinite` }}
        />
      ))}
      <div className="relative flex h-full flex-col items-center justify-center px-6 text-center">{children}</div>
    </div>
  );
}

export function NexoraLoading() {
  return (
    <NexoraStage>
      <div className="nx-wordmark font-display text-5xl font-extrabold tracking-[0.35em] sm:text-7xl">NEXORA</div>
      <div className="mt-6 font-mono text-[11px] uppercase tracking-[0.4em] text-nx-cyan">Calibrating sanctuary · 2046</div>
    </NexoraStage>
  );
}

const KEY = 'nexora_entered_v1';

export function NexoraEntrance() {
  const [state, setState] = useState<'hidden' | 'shown' | 'leaving'>('hidden');
  useEffect(() => {
    try {
      if (!sessionStorage.getItem(KEY)) setState('shown');
    } catch {
      setState('shown');
    }
  }, []);
  if (state === 'hidden') return null;
  const enter = () => {
    try { sessionStorage.setItem(KEY, '1'); } catch {}
    setState('leaving');
    window.setTimeout(() => setState('hidden'), 900);
  };
  return (
    <div className="fixed inset-0 z-[100]" style={state === 'leaving' ? { animation: 'nx-exit .9s ease-in forwards' } : undefined}>
      <NexoraStage>
        <div className="nx-anim font-mono text-[11px] uppercase tracking-[0.45em] text-nx-cyan" style={{ animation: 'nx-rise 1.2s ease-out both' }}>
          Archival Sanctuary · Year 2046
        </div>
        <h1 className="nx-wordmark nx-anim mt-5 font-display text-6xl font-extrabold tracking-[0.3em] sm:text-8xl md:text-9xl" style={{ animation: 'nx-rise 1.6s .2s cubic-bezier(.2,.7,.2,1) both' }}>
          NEXORA
        </h1>
        <p className="nx-anim mt-5 max-w-md text-sm text-nx-ice/70" style={{ animation: 'nx-rise 1.4s .6s ease-out both' }}>
          The future is not what you expect.
        </p>
        <button type="button" onClick={enter} className="nx-glass-btn nx-anim mt-10 rounded-full px-8 py-3 font-mono text-xs uppercase tracking-[0.35em]" style={{ animation: 'nx-rise 1.2s 1s ease-out both' }}>
          Enter the Museum
        </button>
      </NexoraStage>
    </div>
  );
}
