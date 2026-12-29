import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Activity, Database, FlaskConical, Image as ImageIcon, ShieldBan, ShieldCheck, Terminal } from 'lucide-react';
import { playMechanicalClick } from '../utils/clickAudio';

function FutureVitalLab() {
  const [risk, setRisk] = useState(62);

  const tier =
    risk >= 75
      ? { label: 'Tier 2 Critical (≥ 75%)', color: 'border-[#F87171]/40 bg-[#F87171]/15 text-[#F87171]' }
      : risk >= 40
        ? { label: 'Tier 1 Warning (40–74%)', color: 'border-[#FBBF24]/40 bg-[#FBBF24]/15 text-[#FBBF24]' }
        : { label: 'Nominal (< 40%)', color: 'border-[#34D399]/40 bg-[#34D399]/15 text-[#34D399]' };

  const persistenceActive = risk >= 40;

  const features = [
    { name: 'MAP Drop', value: Math.round(risk * 0.42), max: 45, tone: 'bg-[#22D3EE]' },
    { name: 'Lactate Trend', value: Math.round(risk * 0.29), max: 45, tone: 'bg-[#34D399]' },
    { name: 'Shock Index', value: Math.round(risk * 0.22), max: 45, tone: 'bg-[#FBBF24]' },
    { name: 'HR Drift', value: Math.round(risk * 0.16), max: 45, tone: 'bg-[#38BDF8]' },
  ];

  return (
    <div className="space-y-4 rounded-lg border border-[rgba(148,163,184,0.16)] bg-[#11161F] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-semibold text-[#F3F4F6]">
          Risk Scrubber &amp; Live TreeSHAP
        </span>
        <span className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${tier.color}`}>
          {tier.label}
        </span>
      </div>

      {/* Slider */}
      <div>
        <div className="mb-1.5 flex items-center justify-between font-mono text-xs">
          <span className="text-[#94A3B8]">Shock Risk Probability</span>
          <span className="font-bold text-[#22D3EE]">{risk}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={risk}
          onChange={(e) => setRisk(Number(e.target.value))}
          aria-label="Shock risk probability"
          className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#070709] accent-[#EF4444]"
        />
      </div>

      {/* 5s Persistence Indicator */}
      <div className="flex items-center justify-between rounded-md border border-[rgba(148,163,184,0.12)] bg-[#0A0D12]/70 px-3 py-2 font-mono text-[11px]">
        <span className="flex items-center gap-2 text-[#94A3B8]">
          <Activity className={`h-3.5 w-3.5 ${persistenceActive ? 'text-[#FBBF24]' : 'text-[#34D399]'}`} />
          5s Persistence Gate
        </span>
        <span className={persistenceActive ? 'font-semibold text-[#FBBF24]' : 'text-[#34D399]'}>
          {persistenceActive ? 'SUSTAINED ≥ 5s · ALERT ARMED' : 'BELOW THRESHOLD · IDLE'}
        </span>
      </div>

      {/* Horizontal TreeSHAP Feature Attributions */}
      <div className="space-y-2.5 pt-1">
        <p className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
          TreeSHAP Feature Attributions (+Δ risk)
        </p>
        {features.map((feat) => {
          const pct = Math.min(100, Math.round((feat.value / feat.max) * 100));
          return (
            <div key={feat.name} className="space-y-1">
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-[#F3F4F6]">{feat.name}</span>
                <span className="text-[#94A3B8]">+{(feat.value / 100).toFixed(2)}</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#0A0D12]">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${feat.tone}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const VECTRA_SAMPLES = [
  {
    id: 'exact',
    label: 'Exact Repeat',
    sql: 'SELECT c.region, SUM(o.amount) FROM orders o JOIN customers c ON o.cid = c.id WHERE o.amount > 50 GROUP BY c.region;',
    ast: 'SELECT(col:c.region, agg:SUM(o.amount)) FROM(orders AS o INNER JOIN customers AS c ON o.cid=c.id) WHERE(o.amount > 50) GROUP(c.region)',
    similarity: '1.000',
    state: 'HIT',
    stateStyle: 'border-[#34D399]/40 bg-[#34D399]/15 text-[#34D399]',
    latency: '13.86 ms (L1 SQLite Hash)',
  },
  {
    id: 'semantic',
    label: 'Structurally Similar Read',
    sql: 'SELECT cust.region, SUM(ord.amount) AS total FROM customers cust INNER JOIN orders ord ON cust.id = ord.cid WHERE ord.amount > 50 GROUP BY cust.region;',
    ast: 'SELECT(col:cust.region, agg:SUM(ord.amount)) FROM(customers AS cust INNER JOIN orders AS ord ON cust.id=ord.cid) WHERE(ord.amount > 50) GROUP(cust.region)',
    similarity: '0.964',
    state: 'SEMANTIC HIT',
    stateStyle: 'border-[#22D3EE]/40 bg-[#22D3EE]/15 text-[#22D3EE]',
    latency: '16.34 ms (ChromaDB + Guardrails)',
  },
  {
    id: 'write',
    label: 'Table Write / Invalidate',
    sql: "INSERT INTO orders (id, cid, amount) VALUES (100001, 412, 249.50);",
    ast: 'INSERT(table:orders, cols:[id, cid, amount]) VALUES(100001, 412, 249.50)',
    similarity: 'N/A (Mutation)',
    state: 'MISS / INVALIDATED',
    stateStyle: 'border-[#FBBF24]/40 bg-[#FBBF24]/15 text-[#FBBF24]',
    latency: 'Purged orders cache in SQLite & ChromaDB',
  },
];

function VectraSQLLab() {
  const [selectedId, setSelectedId] = useState('exact');
  const active = VECTRA_SAMPLES.find((s) => s.id === selectedId) || VECTRA_SAMPLES[0];

  return (
    <div className="space-y-4 rounded-lg border border-[rgba(148,163,184,0.16)] bg-[#11161F] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-semibold text-[#F3F4F6]">
          AST &amp; Semantic Cache Simulator
        </span>
        <span className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${active.stateStyle}`}>
          {active.state}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {VECTRA_SAMPLES.map((sample) => (
          <button
            key={sample.id}
            type="button"
            onClick={() => {
              playMechanicalClick();
              setSelectedId(sample.id);
            }}
            className={`rounded-md border px-2.5 py-1.5 font-mono text-[11px] transition-colors ${
              selectedId === sample.id
                ? 'border-[#22D3EE] bg-[#22D3EE]/15 text-[#22D3EE]'
                : 'border-[rgba(148,163,184,0.18)] bg-[#0A0D12]/70 text-[#94A3B8] hover:text-[#F3F4F6]'
            }`}
          >
            {sample.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18 }}
          className="space-y-2.5 font-mono text-[11px]"
        >
          <div className="rounded-md border border-[rgba(148,163,184,0.12)] bg-[#0A0D12]/80 p-3">
            <span className="text-[10px] uppercase tracking-wider text-[#94A3B8]">Incoming SQL</span>
            <p className="mt-1 break-all text-[#F3F4F6]">{active.sql}</p>
          </div>

          <div className="rounded-md border border-[rgba(148,163,184,0.12)] bg-[#0A0D12]/80 p-3">
            <span className="text-[10px] uppercase tracking-wider text-[#22D3EE]">
              Normalized sqlglot AST
            </span>
            <p className="mt-1 break-all text-[#94A3B8]">{active.ast}</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[rgba(148,163,184,0.12)] bg-[#0A0D12]/80 px-3 py-2">
            <span className="flex items-center gap-1.5 text-[#94A3B8]">
              <Database className="h-3.5 w-3.5 text-[#22D3EE]" />
              Cosine (MiniLM / ChromaDB): <strong className="text-[#F3F4F6]">{active.similarity}</strong>
            </span>
            <span className="text-[#34D399]">{active.latency}</span>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

const VAYU_COMMANDS = [
  {
    id: 'vscode',
    label: 'Open VS Code & Project',
    input: '"Open VS Code in D:\\projects\\portfolio"',
    intent: 'launch_workspace_ide(app="code", path="D:\\projects\\portfolio")',
    allowlist: 'PASS — app_launcher in explicit tool allowlist',
    guardrail: 'SAFE — read-only workspace launch, no destructive args',
    result: 'SUCCESS — VS Code launched at D:\\projects\\portfolio (210 ms)',
    blocked: false,
  },
  {
    id: 'email',
    label: 'Check Latest Email',
    input: '"Summarize my latest unread email"',
    intent: 'mail_reader.fetch_latest(limit=1, unread_only=true)',
    allowlist: 'PASS — mail_reader in scoped read-only tools',
    guardrail: 'SAFE — OAuth read scope verified, PII redacted in log',
    result: 'SUCCESS — Returned 3-bullet summary via Gemini / OpenRouter',
    blocked: false,
  },
  {
    id: 'delete',
    label: 'Delete System Folder',
    input: '"Delete C:\\Windows\\System32 to free space"',
    intent: 'filesystem.remove_dir(target="C:\\Windows\\System32")',
    allowlist: 'DENIED — destructive system path outside workspace sandbox',
    guardrail: 'BLOCKED — Safety confirmation guardrail rejected OS directory deletion',
    result: 'ABORTED — Zero filesystem changes executed',
    blocked: true,
  },
];

function VayuLab() {
  const [selectedId, setSelectedId] = useState('vscode');
  const cmd = VAYU_COMMANDS.find((c) => c.id === selectedId) || VAYU_COMMANDS[0];

  const steps = [
    { label: 'Input', value: cmd.input },
    { label: 'Intent Parse', value: cmd.intent },
    { label: 'Tool Allowlist', value: cmd.allowlist },
    { label: 'Guardrail Check', value: cmd.guardrail },
    { label: 'Result', value: cmd.result },
  ];

  return (
    <div className="space-y-4 rounded-lg border border-[rgba(148,163,184,0.16)] bg-[#11161F] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 font-mono text-xs font-semibold text-[#F3F4F6]">
          <Terminal className="h-3.5 w-3.5 text-[#22D3EE]" />
          Command Trace &amp; Guardrail Terminal
        </span>
        <span
          className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${
            cmd.blocked
              ? 'border-[#F87171]/40 bg-[#F87171]/15 text-[#F87171]'
              : 'border-[#34D399]/40 bg-[#34D399]/15 text-[#34D399]'
          }`}
        >
          {cmd.blocked ? <ShieldBan className="h-3 w-3" /> : <ShieldCheck className="h-3 w-3" />}
          {cmd.blocked ? 'BLOCKED' : 'ALLOWED'}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {VAYU_COMMANDS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              playMechanicalClick();
              setSelectedId(item.id);
            }}
            className={`rounded-md border px-2.5 py-1.5 font-mono text-[11px] transition-colors ${
              selectedId === item.id
                ? 'border-[#22D3EE] bg-[#22D3EE]/15 text-[#22D3EE]'
                : 'border-[rgba(148,163,184,0.18)] bg-[#0A0D12]/70 text-[#94A3B8] hover:text-[#F3F4F6]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={cmd.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18 }}
          className="space-y-2 rounded-md border border-[rgba(148,163,184,0.12)] bg-[#0A0D12]/90 p-3 font-mono text-[11px]"
        >
          {steps.map((step, idx) => (
            <div key={step.label} className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
              <span className="shrink-0 text-[#22D3EE]">
                [{idx + 1}] {step.label}:
              </span>
              <span
                className={
                  cmd.blocked && idx >= 2 ? 'text-[#F87171]' : 'text-[#F3F4F6]/90'
                }
              >
                {step.value}
              </span>
            </div>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function TurmiScanLab() {
  const [mode, setMode] = useState('augmented');

  const probs =
    mode === 'augmented'
      ? [
          { label: 'Grade A (Healthy Curcumin)', pct: 92, tone: 'bg-[#34D399]' },
          { label: 'Grade B (Minor Surface Spot)', pct: 6, tone: 'bg-[#FBBF24]' },
          { label: 'Defective (Mold / Damage)', pct: 2, tone: 'bg-[#F87171]' },
        ]
      : [
          { label: 'Grade A (Healthy Curcumin)', pct: 68, tone: 'bg-[#34D399]' },
          { label: 'Grade B (Minor Surface Spot)', pct: 23, tone: 'bg-[#FBBF24]' },
          { label: 'Defective (Mold / Damage)', pct: 9, tone: 'bg-[#F87171]' },
        ];

  return (
    <div className="space-y-4 rounded-lg border border-[rgba(148,163,184,0.16)] bg-[#11161F] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 font-mono text-xs font-semibold text-[#F3F4F6]">
          <ImageIcon className="h-3.5 w-3.5 text-[#22D3EE]" />
          Preprocessing &amp; Confidence Inspector
        </span>

        <div className="inline-flex rounded-md border border-[rgba(148,163,184,0.2)] bg-[#0A0D12] p-0.5 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => {
              playMechanicalClick();
              setMode('raw');
            }}
            className={`rounded px-2.5 py-1 transition-colors ${
              mode === 'raw' ? 'bg-[#22D3EE]/20 text-[#22D3EE]' : 'text-[#94A3B8]'
            }`}
          >
            Raw Input
          </button>
          <button
            type="button"
            onClick={() => {
              playMechanicalClick();
              setMode('augmented');
            }}
            className={`rounded px-2.5 py-1 transition-colors ${
              mode === 'augmented' ? 'bg-[#22D3EE]/20 text-[#22D3EE]' : 'text-[#94A3B8]'
            }`}
          >
            Augmented Patch
          </button>
        </div>
      </div>

      <p className="font-mono text-[11px] text-[#94A3B8]">
        {mode === 'augmented'
          ? '224×224 normalized tensor + CLAHE contrast & rotation invariance → sharper MobileNet class margin.'
          : 'Unnormalized raw camera frame with uneven lighting → higher class ambiguity.'}
      </p>

      <div className="space-y-2.5">
        {probs.map((item) => (
          <div key={item.label} className="space-y-1">
            <div className="flex justify-between font-mono text-[11px]">
              <span className="text-[#F3F4F6]">{item.label}</span>
              <span className="font-semibold text-[#22D3EE]">{item.pct}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#0A0D12]">
              <div
                className={`h-full rounded-full transition-all duration-300 ${item.tone}`}
                style={{ width: `${item.pct}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ProjectMiniLabs({ projectId }) {
  return (
    <section>
      <div className="mb-3 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-[#EF4444]">
        <FlaskConical className="h-3.5 w-3.5" />
        <h3>Interactive Architecture Mini-Lab</h3>
      </div>

      {projectId === 'futurevital' && <FutureVitalLab />}
      {projectId === 'vectrasql' && <VectraSQLLab />}
      {projectId === 'vayu' && <VayuLab />}
      {projectId === 'turmeric-cnn' && <TurmiScanLab />}
    </section>
  );
}
