import type { VisualKind } from './projectsData';

/**
 * Stylised, image-free previews for each project. Pure SVG/CSS so they stay
 * crisp at any size and cost nothing to load. Swap for <img> screenshots later.
 */
export function ProjectVisual({ kind }: { kind: VisualKind }) {
  switch (kind) {
    case 'rag':
      return <RagVisual />;
    case 'mesh':
      return <MeshVisual />;
    case 'ledger':
      return <LedgerVisual />;
    case 'threads':
      return <ThreadsVisual />;
  }
}

const stroke = 'rgba(255,255,255,0.18)';

function RagVisual() {
  const lines = [62, 40, 78, 30, 55, 70, 24, 48];
  return (
    <div className="absolute inset-0 flex items-center justify-center gap-6 p-8 sm:gap-10">
      {/* code column */}
      <div className="hidden w-[34%] flex-col gap-2 sm:flex">
        {lines.map((w, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="w-4 text-right font-mono text-[9px] text-white/20">{i + 1}</span>
            <span
              className={`h-1.5 rounded-full ${i % 3 === 0 ? 'bg-blue-400/50' : 'bg-white/15'}`}
              style={{ width: `${w}%` }}
            />
          </div>
        ))}
      </div>
      {/* vector cluster */}
      <svg viewBox="0 0 160 120" className="h-[70%] w-auto">
        {[
          [30, 30], [55, 18], [48, 48], [80, 36], [70, 70], [100, 58], [118, 26], [128, 84], [92, 96], [40, 88],
        ].map(([x, y], i, arr) => (
          <g key={i}>
            {i > 0 && (
              <line x1={arr[i - 1][0]} y1={arr[i - 1][1]} x2={x} y2={y} stroke={stroke} strokeWidth="0.6" />
            )}
            <circle
              cx={x}
              cy={y}
              r={i === 4 ? 5 : i === 1 || i === 7 ? 3.4 : 2.6}
              fill={i === 4 ? '#60a5fa' : i === 1 || i === 7 ? '#fb7185' : 'rgba(255,255,255,0.55)'}
              style={
                i === 4
                  ? { filter: 'drop-shadow(0 0 4px rgba(96,165,250,0.9))' }
                  : i === 1 || i === 7
                    ? { filter: 'drop-shadow(0 0 4px rgba(251,113,133,0.9))' }
                    : undefined
              }
            />
          </g>
        ))}
        <circle cx="70" cy="70" r="20" fill="none" stroke="rgba(96,165,250,0.45)" strokeDasharray="2 3" />
      </svg>
      {/* streamed chat bubble */}
      <div className="absolute bottom-6 right-6 flex items-center gap-1.5 rounded-full border border-white/10 bg-black/40 px-3 py-1.5 backdrop-blur">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-400" />
        <span className="font-mono text-[10px] text-white/50">event: token</span>
      </div>
    </div>
  );
}

function MeshVisual() {
  const nodes: [number, number, string][] = [
    [40, 60, 'GW'], [100, 25, 'AUTH'], [100, 95, 'BOOK'], [165, 25, 'SEAT'], [165, 95, 'PAY'], [225, 60, 'KAFKA'],
  ];
  const edges = [[0, 1], [0, 2], [1, 3], [2, 4], [2, 3], [3, 5], [4, 5]];
  return (
    <svg viewBox="0 0 265 120" className="absolute inset-0 m-auto h-[72%] w-[86%]">
      {edges.map(([a, b], i) => (
        <line key={i} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} stroke={stroke} strokeWidth="0.8" />
      ))}
      {nodes.map(([x, y, label], i) => (
        <g key={label}>
          <rect
            x={x - 20} y={y - 9} width="40" height="18" rx="9"
            fill={i === 5 ? 'rgba(96,165,250,0.16)' : 'rgba(255,255,255,0.05)'}
            stroke={i === 5 ? 'rgba(96,165,250,0.6)' : 'rgba(255,255,255,0.2)'}
            strokeWidth="0.7"
          />
          <text x={x} y={y + 2.5} textAnchor="middle" fontSize="6.5" fontFamily="ui-monospace, monospace" fill="rgba(255,255,255,0.6)">
            {label}
          </text>
        </g>
      ))}
    </svg>
  );
}

function LedgerVisual() {
  const rows = [
    ['tx_8f2a', 'DEBIT', '-1,200.00', 'ok'],
    ['tx_8f2a', 'CREDIT', '+1,200.00', 'ok'],
    ['tx_8f2a', 'RETRY', 'idempotent', 'skip'],
    ['tx_91c4', 'DEBIT', '-48.50', 'lock'],
  ];
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-5 sm:p-8">
      <div className="grid w-full max-w-md grid-cols-3 gap-2 font-mono">
        {[
          ['$36k', 'Transaction'],
          ['128k', 'Records'],
          ['$225', 'Totals'],
        ].map(([value, label], i) => (
          <div key={label} className="rounded-lg border border-white/10 bg-black/30 px-3 py-1.5">
            <div className={`text-xs sm:text-sm ${i === 0 ? 'text-rose-300' : i === 1 ? 'text-blue-300' : 'text-white/80'}`}>{value}</div>
            <div className="text-[9px] uppercase tracking-wider text-white/35">{label}</div>
          </div>
        ))}
      </div>
      <div className="w-full max-w-md overflow-hidden rounded-xl border border-white/10 bg-black/30 font-mono text-[10px] sm:text-[11px]">
        {rows.map(([id, type, amt, state], i) => (
          <div key={i} className="flex items-center justify-between border-b border-white/5 px-4 py-1.5 last:border-0 sm:py-2">
            <span className="text-white/35">{id}</span>
            <span className="text-white/60">{type}</span>
            <span className={amt.startsWith('-') ? 'text-white/70' : 'text-white/45'}>{amt}</span>
            <span
              className={`rounded-full px-2 py-0.5 ${
                state === 'skip'
                  ? 'bg-blue-500/15 text-blue-300'
                  : state === 'lock'
                    ? 'bg-white/10 text-white/60'
                    : 'text-white/30'
              }`}
            >
              {state}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ThreadsVisual() {
  const bars = [
    [0, 38], [10, 52], [4, 30], [22, 44], [14, 60], [30, 36], [8, 48], [26, 40],
  ];
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-2 px-8 sm:px-14">
      {bars.map(([start, len], i) => (
        <div key={i} className="flex items-center gap-3">
          <span className="w-16 shrink-0 font-mono text-[9px] text-white/30">worker-{i + 1}</span>
          <div className="relative h-2 flex-1 rounded-full bg-white/[0.04]">
            <div
              className={`absolute inset-y-0 rounded-full ${i === 4 ? 'bg-blue-400/60' : 'bg-white/20'}`}
              style={{ left: `${start}%`, width: `${len}%` }}
            />
          </div>
        </div>
      ))}
      <div className="mt-2 flex justify-end gap-4 font-mono text-[10px] text-white/40">
        <span>p99 <span className="text-white/70">18ms</span></span>
        <span>rps <span className="text-white/70">12.4k</span></span>
      </div>
    </div>
  );
}
