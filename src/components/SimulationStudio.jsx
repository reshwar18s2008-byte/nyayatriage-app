import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  Pause,
  Play,
  RotateCcw,
  StepForward,
  Zap
} from 'lucide-react';
import { PRECEDENTS_POOL, STATUTE_MAPPINGS } from '../data/mockCases.js';
import { getCaseTier } from '../utils/caseOrganizer.js';
import VirtualDocketConsole from './VirtualDocketConsole.jsx';
import SpotlightCard from './SpotlightCard.jsx';

const CLOCKS = ['10:30 AM','11:00 AM','11:30 AM','12:00 PM','12:30 PM','01:00 PM','01:30 PM','02:00 PM','02:30 PM','03:00 PM','03:30 PM','04:30 PM'];

function createSimulationState(cases) {
  const fifoQueue = cases.slice().sort((a, b) => (Number(b.pendencyDays) || 0) - (Number(a.pendencyDays) || 0));
  const aiQueue = cases.slice().sort((a, b) => (Number(b.cuiScore) || 0) - (Number(a.cuiScore) || 0) || String(a.cnrNumber).localeCompare(String(b.cnrNumber)));
  return {
    fifoQueue,
    aiQueue,
    fifoDone: [],
    aiDone: [],
    fifoIndexMap: Object.fromEntries(fifoQueue.map((item, index) => [item.id, index + 1])),
    slot: 0,
    injectionCount: 0,
    narration: 'Replay ready. Both benches start with the same docket.',
    history: [{ time: '10:30 AM', text: 'Simulation reset. No cases heard yet.' }]
  };
}

function ensureBriefShape(caseItem) {
  if (caseItem.paragraphs && caseItem.brief) return caseItem;
  const category = caseItem.category || 'Criminal / Bail';
  return {
    ...caseItem,
    paragraphs: [
      { id: 'p1', vernacularText: caseItem.title, englishText: `${caseItem.title}.` },
      { id: 'p2', vernacularText: `Pendency: ${caseItem.pendencyDays} days`, englishText: `The matter has remained pending for ${caseItem.pendencyDays} days.` },
      { id: 'p3', vernacularText: STATUTE_MAPPINGS[category]?.modern || category, englishText: `Mapped Statute: ${STATUTE_MAPPINGS[category]?.modern || category}.` },
      { id: 'p4', vernacularText: 'Emergency filing summary', englishText: 'Administrative triage draft for judicial review.' }
    ],
    brief: {
      coreFacts: [{ text: `${caseItem.title}; urgent judicial filing.`, paraId: 'p1' }],
      chronology: [{ text: `Pending ${caseItem.pendencyDays} days; filed for expedited review.`, paraId: 'p2' }],
      statutes: [{ text: `Mapped Statute: ${STATUTE_MAPPINGS[category]?.modern || category}.`, paraId: 'p3' }],
      precedents: (PRECEDENTS_POOL[category] || ['Urgent judicial review required']).map((text) => ({ text, paraId: 'p4' }))
    },
    cuiBreakdown: caseItem.cuiBreakdown || { statutoryUrgency: 38, pendencyWeight: 25, readinessScore: 22, clusterBonus: 10 }
  };
}

function makeInjection(kind, id, activeCategory) {
  const designs = {
    bail: ['Urgent Bail Petition', 'Criminal / Bail', 'English', 95, 260],
    senior: ['Senior Citizen Statutory Health Case', 'Family / Custody', 'English', 88, 220],
    kannada: ['ತುರ್ತು ಪ್ರಾಥಮಿಕ ಅರ್ಜಿ — Kannada Emergency Filing', 'Civil / Property', 'Kannada', 85, 180],
    batch: [`Matching Batch Emergency Filing — ${activeCategory || 'Criminal / Bail'}`, activeCategory || 'Criminal / Bail', 'English', 84, 150]
  };
  const [title, category, language, cuiScore, pendencyDays] = designs[kind];
  const statutoryUrgency = cuiScore >= 90 ? 38 : 34;
  return {
    id: `SIM-INJ-${String(id).padStart(3, '0')}`,
    cnrNumber: `SIM-INJ-${String(id).padStart(3, '0')}`,
    title,
    category,
    originalLanguage: language,
    pendencyDays,
    filingDate: '2026-12-28',
    estimatedMinutes: 15,
    clusterTag: kind === 'batch' ? 'Live Matching Batch' : null,
    adjournmentRisk: 82,
    status: 'Scheduled',
    cuiScore,
    injected: true,
    cuiBreakdown: { statutoryUrgency, pendencyWeight: 26, readinessScore: 18, clusterBonus: kind === 'batch' ? 13 : 0 }
  };
}

export default function SimulationStudio({ activeTab, cases = [], caseStatusMap = {}, role, openBriefModal, onLiveApprove, onLiveDefer }) {
  const [mode, setMode] = useState('court');
  const [speed, setSpeed] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [snapshot] = useState(() => (Array.isArray(cases) ? cases.map((item) => ({ ...item })) : []));
  const [simulation, setSimulation] = useState(() => createSimulationState(snapshot));
  const simulationRef = useRef(simulation);
  const stepRef = useRef(null);
  const resetRef = useRef(null);
  const commitSimulation = useCallback((next) => {
    simulationRef.current = next;
    setSimulation(next);
  }, []);

  const reset = useCallback(() => {
    commitSimulation(createSimulationState(snapshot));
    setPlaying(false);
  }, [commitSimulation, snapshot]);

  const step = useCallback(() => {
    const current = simulationRef.current;
    if (current.slot >= 12) return;
    const nextSlot = current.slot + 1;
    const fifoCase = current.fifoQueue[0];
    const aiCase = current.aiQueue[0];
    const urgentWaiting = fifoCase
      ? current.fifoQueue.slice(1).filter((item) => getCaseTier(item) !== 'ROUTINE').length
      : 0;
    const batchText = aiCase?.clusterTag ? ` Batch cluster: ${aiCase.clusterTag}.` : '';
    const narration = aiCase
      ? `${CLOCKS[nextSlot - 1]} · NyayaTriage AI heard ${aiCase.title}.${batchText}`
      : fifoCase
        ? `${CLOCKS[nextSlot - 1]} · FIFO heard ${fifoCase.title}. ${urgentWaiting} urgent petition(s) remain behind this arrival-order case.`
        : `${CLOCKS[nextSlot - 1]} · Both benches completed a hearing slot.`;
    const historyEntries = [];
    if (fifoCase) historyEntries.push({ time: CLOCKS[nextSlot - 1], text: `FIFO heard ${fifoCase.cnrNumber} — ${fifoCase.title}. ${urgentWaiting} urgent case(s) remain behind it.` });
    if (aiCase) historyEntries.push({ time: CLOCKS[nextSlot - 1], text: `AI heard ${aiCase.cnrNumber} — ${aiCase.title}.${batchText}` });
    const next = {
      ...current,
      slot: nextSlot,
      fifoQueue: fifoCase ? current.fifoQueue.slice(1) : current.fifoQueue,
      aiQueue: aiCase ? current.aiQueue.slice(1) : current.aiQueue,
      fifoDone: fifoCase ? [{ ...fifoCase, slot: nextSlot }, ...current.fifoDone].slice(0, 12) : current.fifoDone,
      aiDone: aiCase ? [{ ...aiCase, slot: nextSlot }, ...current.aiDone].slice(0, 12) : current.aiDone,
      narration,
      history: [...historyEntries, ...current.history].slice(0, 30)
    };
    commitSimulation(next);
    if (nextSlot >= 12) setPlaying(false);
  }, [commitSimulation]);

  useEffect(() => {
    stepRef.current = step;
    resetRef.current = reset;
  }, [step, reset]);

  useEffect(() => {
    if (!playing || activeTab !== 'simulation') return undefined;
    const interval = window.setInterval(() => stepRef.current?.(), 2500 / speed);
    return () => window.clearInterval(interval);
  }, [playing, speed, activeTab]);

  useEffect(() => {
    const handleKey = (event) => {
      if (!activeTab || activeTab !== 'simulation') return;
      const tag = event.target?.tagName?.toLowerCase();
      if (['input', 'select', 'textarea', 'button'].includes(tag) || event.target?.isContentEditable) return;
      if (event.code === 'Space') { event.preventDefault(); if (simulationRef.current.slot < 12) setPlaying((value) => !value); }
      if (event.key === 'ArrowRight') { event.preventDefault(); setPlaying(false); stepRef.current?.(); }
      if (event.key.toLowerCase() === 'r') { event.preventDefault(); resetRef.current?.(); }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeTab]);

  const inject = (kind) => {
    const current = simulationRef.current;
    const id = current.injectionCount + 1;
    const activeCategory = current.aiQueue[0]?.category;
    const item = makeInjection(kind, id, activeCategory);
    const fifoNumber = current.fifoQueue.length + 1;
    const fifoQueue = [...current.fifoQueue, item];
    const aiQueue = [...current.aiQueue, item].sort((a, b) => (Number(b.cuiScore) || 0) - (Number(a.cuiScore) || 0));
    const fifoIndexMap = { ...current.fifoIndexMap, [item.id]: fifoNumber };
    const message = kind === 'bail'
      ? `Injected Urgent Bail Petition — FIFO placed it at #${fifoNumber} (end of line). NyayaTriage AI scored it 95 CUI and promoted it to the front.`
      : kind === 'senior'
        ? `Injected Senior Citizen Statutory Case — FIFO placed it at #${fifoNumber}. AI scored it 88 CUI and promoted it ahead of routine matters.`
        : kind === 'kannada'
          ? `Injected Kannada Emergency Filing — FIFO placed it at #${fifoNumber}. AI scored it 85 CUI and added the regional case to the front.`
          : `Injected Matching Batch Case — FIFO placed it at #${fifoNumber}. AI detected the matching docket cluster for same-slot grouping.`;
    commitSimulation({
      ...current,
      injectionCount: id,
      fifoQueue,
      aiQueue,
      fifoIndexMap,
      narration: message,
      history: [{ time: CLOCKS[Math.min(current.slot, 11)], text: message }, ...current.history].slice(0, 30)
    });
  };

  const { slot, fifoQueue, aiQueue, fifoDone, aiDone, fifoIndexMap, narration, history, injectionCount } = simulation;
  const fifoHeard = fifoDone;
  const aiHeard = aiDone;
  const urgentTotal = snapshot.filter((item) => getCaseTier(item) !== 'ROUTINE').length;
  const metric = (heard) => {
    const critical = heard.filter((item) => getCaseTier(item) !== 'ROUTINE');
    const urgentWait = critical.length ? critical.reduce((sum, item) => sum + (Number(item.pendencyDays) || 0), 0) / critical.length : 0;
    const avgCui = heard.length ? heard.reduce((sum, item) => sum + (Number(item.cuiScore) || 0), 0) / heard.length : 0;
    const batchPairs = heard.filter((item) => item.clusterTag || item.injected).length;
    return { critical: critical.length, urgentWait, avgCui, batchSaved: Math.floor(batchPairs / 2) * 12 };
  };
  const fifoMetric = metric(fifoHeard);
  const aiMetric = metric(aiHeard);
  const fifoCurrent = fifoQueue[0] || null;
  const aiCurrent = aiQueue[0] || null;
  const progress = slot / 12;

  if (activeTab !== 'simulation') return null;

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#777982]">Interactive benchmark studio</p>
          <h1 className="mt-1 font-display text-3xl text-[#F4F2EC] sm:text-4xl">Court Day Simulation</h1>
        </div>
        <div className="flex items-center rounded-xl border border-white/[0.07] bg-black/20 p-1">
          <button onClick={() => setMode('court')} className={`relative isolate rounded-lg px-3 py-2 text-[9px] ${mode === 'court' ? 'text-[#F3DAA0]' : 'text-[#777982]'}`}>{mode === 'court' && <motion.span layoutId="simulation-mode" className="absolute inset-0 -z-10 rounded-lg border border-[#DEC06B]/20 bg-[#DEC06B]/[0.09]" />}Court Day Replay</button>
          <button onClick={() => setMode('console')} className={`relative isolate rounded-lg px-3 py-2 text-[9px] ${mode === 'console' ? 'text-[#F3DAA0]' : 'text-[#777982]'}`}>{mode === 'console' && <motion.span layoutId="simulation-mode" className="absolute inset-0 -z-10 rounded-lg border border-[#DEC06B]/20 bg-[#DEC06B]/[0.09]" />}Virtual Docket Console</button>
        </div>
      </div>

      {mode === 'console' ? (
        <VirtualDocketConsole cases={cases} caseStatusMap={caseStatusMap} role={role} openBriefModal={openBriefModal} onLiveApprove={onLiveApprove} onLiveDefer={onLiveDefer} />
      ) : (
        <>
          <SpotlightCard className="rounded-2xl px-4 py-4 sm:px-5">
            <p className="text-xs leading-relaxed text-[#C7C6C0]"><strong className="font-display text-base text-[#F3DAA0]">6-hour Court Day.</strong> The same courtroom handles 12 hearing slots from <span className="font-mono-tech text-[#E8D59F]">10:30 AM</span> to <span className="font-mono-tech text-[#E8D59F]">04:30 PM</span>. Left follows blind arrival order (FIFO). Right uses NyayaTriage AI's Composite Urgency Index (CUI).</p>
          </SpotlightCard>

          <div className="obsidian-panel grid gap-3 rounded-2xl p-3 lg:grid-cols-[auto_1fr] lg:items-center">
            <div className="flex flex-wrap items-center gap-2">
              <button onClick={() => slot < 12 && setPlaying((value) => !value)} className="flex items-center gap-2 rounded-xl bg-[#DEC06B] px-4 py-2.5 text-[10px] font-bold text-[#18140B]">{playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}{playing ? 'Pause' : 'Play'}</button>
              <button onClick={() => { setPlaying(false); step(); }} disabled={slot >= 12} className="flex items-center gap-1.5 rounded-xl border border-white/[0.07] px-3 py-2.5 text-[9px] text-[#C7C6C0] disabled:opacity-35"><StepForward className="h-3.5 w-3.5" />Step +1 Slot</button>
              <button onClick={reset} className="flex items-center gap-1.5 rounded-xl border border-white/[0.07] px-3 py-2.5 text-[9px] text-[#C7C6C0]"><RotateCcw className="h-3.5 w-3.5" />Reset</button>
              <div className="flex rounded-lg border border-white/[0.07] p-1">{[1,2,4].map((value) => <button key={value} onClick={() => setSpeed(value)} className={`rounded-md px-2 py-1 font-mono text-[9px] ${speed === value ? 'bg-[#DEC06B]/10 text-[#F3DAA0]' : 'text-[#777982]'}`}>{value}x</button>)}</div>
            </div>
            <div className="min-w-0">
              <div className="mb-2 flex justify-between font-mono text-[9px] text-[#777982]"><span>{CLOCKS[Math.min(slot, 11)]}</span><span>Slot {slot} / 12</span><span>04:30 PM</span></div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.07]"><motion.div className="h-full origin-left rounded-full bg-[#DEC06B]" animate={{ scaleX: progress }} /></div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
            <MetricCard title="Critical Cases Heard" fifo={`${fifoMetric.critical}/${urgentTotal}`} ai={`${aiMetric.critical}/${urgentTotal}`} />
            <MetricCard title="Avg Wait · Urgent Heard" fifo={`${Math.round(fifoMetric.urgentWait)}d`} ai={`${Math.round(aiMetric.urgentWait)}d`} suffix={`${Math.max(0, Math.round(fifoMetric.urgentWait - aiMetric.urgentWait))}d less`} />
            <MetricCard title="Batch Time Saved" fifo="0 min" ai={`${aiMetric.batchSaved} min`} suffix="simulation estimate" />
            <MetricCard title="Avg CUI Cleared" fifo={fifoMetric.avgCui.toFixed(1)} ai={aiMetric.avgCui.toFixed(1)} />
          </div>

          <SpotlightCard className="rounded-xl px-4 py-3">
            <div className="flex items-start gap-2"><Activity className="mt-0.5 h-4 w-4 shrink-0 text-[#DEC06B]" /><p className="text-xs text-[#E8E5DD]">{narration}</p></div>
          </SpotlightCard>

          <div className="grid gap-4 lg:grid-cols-2">
            <Bench label="Traditional FIFO Bench" tone="steel" now={fifoCurrent} queue={fifoQueue.slice(1)} done={fifoDone} fifoIndexMap={fifoIndexMap} aiMode={false} openBriefModal={openBriefModal} />
            <Bench label="NyayaTriage AI Bench" tone="gold" now={aiCurrent} queue={aiQueue.slice(1)} done={aiDone} fifoIndexMap={fifoIndexMap} aiMode slot={slot} openBriefModal={openBriefModal} />
          </div>

          <div className="obsidian-panel rounded-2xl p-3">
            <p className="mb-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#777982]">Inject a live emergency filing</p>
            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ['bail', '+ Urgent Bail Petition'],
                ['senior', '+ Senior Citizen Case'],
                ['kannada', '+ Kannada Emergency Filing'],
                ['batch', '+ Matching Batch Case']
              ].map(([id, label]) => (
                <button key={id} onClick={() => inject(id)} className="flex items-center justify-between rounded-xl border border-[#DEC06B]/15 bg-[#DEC06B]/[0.035] px-3 py-3 text-[9px] font-semibold text-[#E8D59F] transition hover:bg-[#DEC06B]/[0.08]"><span>{label}</span><Zap className="h-3.5 w-3.5" /></button>
              ))}
            </div>
          </div>

          <div className="obsidian-panel rounded-2xl p-4">
            <p className="mb-3 flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#777982]"><Activity className="h-3.5 w-3.5 text-[#DEC06B]" />Live narration history</p>
            <div data-lenis-prevent className="max-h-44 space-y-2 overflow-y-auto pr-1">
              {history.map((entry, index) => (
                <div key={`${entry.time}-${index}`} className="flex gap-3 rounded-lg border border-white/[0.055] px-3 py-2 text-[10px]"><span className="w-[58px] shrink-0 font-mono-tech text-[#DEC06B]">{entry.time}</span><span className="text-[#A7A8AE]">{entry.text}</span></div>
              ))}
            </div>
          </div>

          {slot >= 12 && (
            <SpotlightCard className="rounded-2xl p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#4CC38A]">End-of-day summary</p>
                  <h2 className="mt-1 font-display text-2xl text-[#F4F2EC]">Day complete</h2>
                </div>
                <button onClick={reset} className="rounded-xl border border-[#DEC06B]/25 px-4 py-2 text-[10px] font-bold text-[#F3DAA0]">Replay Simulation</button>
              </div>
              <div className="mt-4 grid gap-3 text-xs text-[#A1A1AA] sm:grid-cols-2 lg:grid-cols-4">
                <span>Urgent cleared: <strong className="font-mono-tech text-[#F5F2EA]">AI {aiMetric.critical} / FIFO {fifoMetric.critical}</strong></span>
                <span>Routine-first wait avoided: <strong className="font-mono-tech text-[#F5F2EA]">{Math.max(0, Math.round(fifoMetric.urgentWait - aiMetric.urgentWait))}d</strong></span>
                <span>Avg CUI: <strong className="font-mono-tech text-[#F5F2EA]">AI {aiMetric.avgCui.toFixed(1)} / FIFO {fifoMetric.avgCui.toFixed(1)}</strong></span>
                <span>Injected emergencies: <strong className="font-mono-tech text-[#F5F2EA]">{injectionCount}</strong></span>
              </div>
            </SpotlightCard>
          )}
        </>
      )}
    </section>
  );
}

function MetricCard({ title, fifo, ai, suffix }) {
  return (
    <div className="obsidian-panel rounded-xl p-3">
      <p className="min-h-[28px] text-[8px] font-semibold uppercase tracking-[0.10em] text-[#777982]">{title}</p>
      <div className="mt-2 flex items-end justify-between gap-2">
        <div><span className="block text-[8px] text-[#777982]">FIFO</span><strong className="font-mono-tech text-sm text-[#AAB0BB]">{fifo}</strong></div>
        <div className="text-right"><span className="block text-[8px] text-[#777982]">AI</span><strong className="font-mono-tech text-sm text-[#F3DAA0]">{ai}</strong></div>
      </div>
      {suffix && <p className="mt-2 text-[8px] text-[#777982]">{suffix}</p>}
    </div>
  );
}

function Bench({ label, tone, now, queue, done, fifoIndexMap, aiMode, openBriefModal }) {
  const gold = tone === 'gold';
  const urgentBehind = !aiMode && queue.filter((item) => getCaseTier(item) !== 'ROUTINE').length;
  return (
    <div className={`obsidian-panel min-w-0 rounded-2xl p-3 ${gold ? 'border-[#DEC06B]/20' : 'border-[#6B7A90]/15'}`}>
      <div className="mb-3 flex items-center justify-between border-b border-white/[0.07] pb-3">
        <h2 className={`font-display text-xl ${gold ? 'text-[#F3DAA0]' : 'text-[#C0C5CD]'}`}>{label}</h2>
        {gold && <span className="rounded-full border border-[#DEC06B]/20 px-2 py-1 font-mono text-[8px] text-[#DEC06B]">CUI priority</span>}
      </div>
      <AnimatePresence mode="wait">
        {now ? (
          <motion.button layout key={now.id} onClick={() => openBriefModal?.(ensureBriefShape(now))} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className={`w-full rounded-xl border p-4 text-left ${gold ? 'border-[#DEC06B]/25 bg-[#DEC06B]/[0.055]' : 'border-white/[0.08] bg-white/[0.015]'}`}>
            <p className="text-[8px] font-semibold uppercase tracking-[0.14em] text-[#777982]">Now hearing</p>
            <h3 className="mt-2 line-clamp-2 font-display text-lg text-[#F4F2EC]">{now.title}</h3>
            <div className="mt-2 flex flex-wrap gap-2 text-[9px] text-[#777982]"><span className="font-mono-tech">{now.cnrNumber}</span><span>{now.category}</span><span className="font-mono-tech">{now.pendencyDays}d</span></div>
            <div className="mt-3 flex items-center gap-2"><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.07]"><motion.div initial={{ scaleX: 0 }} animate={{ scaleX: (Number(now.cuiScore) || 0) / 100 }} className="h-full origin-left rounded-full" style={{ backgroundColor: gold ? '#DEC06B' : '#6B7A90' }} /></div><span className="font-mono-tech text-[10px] text-[#E8D59F]">{Number(now.cuiScore).toFixed(1)}</span></div>
            {aiMode ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {now.injected && <span className="rounded-full border border-[#F06449]/20 px-2 py-1 text-[8px] text-[#F06449]">Live urgent injection</span>}
                {now.clusterTag && <span className="rounded-full border border-[#DEC06B]/20 px-2 py-1 text-[8px] text-[#DEC06B]">Batch Cluster</span>}
                {fifoIndexMap[now.id] && <span className="rounded-full border border-[#4CC38A]/20 px-2 py-1 text-[8px] text-[#4CC38A]">Promoted from FIFO #{fifoIndexMap[now.id]}</span>}
              </div>
            ) : (
              <p className="mt-3 text-[9px] text-[#777982]">Picked solely because it was filed earlier.</p>
            )}
          </motion.button>
        ) : (
          <div className="rounded-xl border border-white/[0.07] p-5 text-center text-xs text-[#777982]">No remaining cases</div>
        )}
      </AnimatePresence>

      {!aiMode && urgentBehind > 0 && now && (
        <div className="mt-2 rounded-lg border border-[#F06449]/15 bg-[#F06449]/[0.035] px-3 py-2 text-[9px] text-[#D99B8E]">{urgentBehind} urgent petition(s) still waiting behind this routine matter.</div>
      )}

      <div className="mt-4">
        <p className="mb-2 text-[8px] font-semibold uppercase tracking-[0.14em] text-[#777982]">Up Next</p>
        <div data-lenis-prevent className="max-h-44 space-y-1.5 overflow-y-auto">
          {queue.slice(0, 5).map((item) => (
            <motion.button layout key={item.id} onClick={() => openBriefModal?.(ensureBriefShape(item))} className="flex w-full items-center justify-between gap-3 rounded-lg border border-white/[0.055] px-3 py-2 text-left">
              <span className="min-w-0"><span className="block truncate text-[10px] text-[#C9C7BE]">{item.title}</span><span className="font-mono-tech text-[8px] text-[#666873]">{item.cnrNumber}</span></span>
              <span className="font-mono-tech text-[9px] text-[#E8D59F]">{Number(item.cuiScore).toFixed(1)}</span>
            </motion.button>
          ))}
        </div>
      </div>
      <div className="mt-4 border-t border-white/[0.07] pt-3">
        <p className="mb-2 text-[8px] font-semibold uppercase tracking-[0.14em] text-[#777982]">Completed Today</p>
        <div className="flex flex-wrap gap-1.5">{done.slice(0, 12).map((item) => <span key={item.id} title={item.title} className="rounded-full border border-[#4CC38A]/15 px-2 py-1 text-[8px] text-[#86CFA9]">✓ {item.cnrNumber.replace('KA-BLR-', '')}</span>)}</div>
      </div>
    </div>
  );
}
