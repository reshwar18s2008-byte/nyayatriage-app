import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Radio,
  RotateCcw,
  Volume2,
  VolumeX
} from 'lucide-react';
import { getCaseTier } from '../utils/caseOrganizer.js';
import { STATUTE_MAPPINGS, PRECEDENTS_POOL } from '../data/mockCases.js';
import SpotlightCard from './SpotlightCard.jsx';

function ensureBriefShape(caseItem) {
  if (caseItem.paragraphs && caseItem.brief) return caseItem;
  const category = caseItem.category || 'Criminal / Bail';
  const paragraphs = [
    { id: 'p1', vernacularText: caseItem.title, englishText: `${caseItem.title}.` },
    { id: 'p2', vernacularText: `Pendency: ${caseItem.pendencyDays} days`, englishText: `The matter has remained pending for ${caseItem.pendencyDays} days.` },
    { id: 'p3', vernacularText: STATUTE_MAPPINGS[category]?.modern || category, englishText: `Mapped statute: ${STATUTE_MAPPINGS[category]?.modern || category}.` },
    { id: 'p4', vernacularText: 'Judicial verification complete', englishText: 'The summary is suitable for administrative judicial review.' }
  ];
  return {
    ...caseItem,
    paragraphs,
    brief: {
      coreFacts: [{ text: `${caseItem.title}; urgent administrative docket item.`, paraId: 'p1' }],
      chronology: [{ text: `Filed ${caseItem.filingDate}; pending ${caseItem.pendencyDays} days.`, paraId: 'p2' }],
      statutes: [{ text: `Mapped Statute: ${STATUTE_MAPPINGS[category]?.modern || category}.`, paraId: 'p3' }],
      precedents: (PRECEDENTS_POOL[category] || ['Urgent judicial review required']).map((text) => ({ text, paraId: 'p4' }))
    },
    cuiBreakdown: caseItem.cuiBreakdown || { statutoryUrgency: 38, pendencyWeight: 25, readinessScore: 22, clusterBonus: 10 }
  };
}

export default function VirtualDocketConsole({ cases = [], caseStatusMap = {}, role, openBriefModal, onLiveApprove, onLiveDefer }) {
  const [liveMode, setLiveMode] = useState(false);
  const [index, setIndex] = useState(0);
  const [sandboxStatus, setSandboxStatus] = useState({});
  const [activeRole, setActiveRole] = useState(role === 'clerk' ? 'REGISTRY' : 'JUDGE');
  const [soundOn, setSoundOn] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [dialAngle, setDialAngle] = useState(0);
  const [logs, setLogs] = useState([]);
  const pendingCases = useMemo(() => {
    const source = liveMode
      ? cases.map((caseItem) => ({ ...caseItem, status: caseStatusMap[caseItem.id] || caseItem.status }))
      : cases.map((caseItem) => ({ ...caseItem, status: sandboxStatus[caseItem.id] || caseItem.status }));
    return source.filter((caseItem) => !['APPROVED', 'DEFERRED'].includes(String(caseItem.status).toUpperCase())
      && !['APPROVED', 'DEFERRED'].includes(String(sandboxStatus[caseItem.id] || '').toUpperCase()));
  }, [cases, liveMode, sandboxStatus, caseStatusMap]);
  const safeIndex = pendingCases.length ? Math.min(index, pendingCases.length - 1) : 0;
  const active = pendingCases[safeIndex] || null;
  const tier = active ? getCaseTier(active) : 'ROUTINE';

  const ledColor = !active ? '#4CC38A'
    : tier === 'CRITICAL' ? '#F06449'
      : tier === 'HIGH' ? '#E6B85C'
        : '#6B7A90';

  const chime = () => {
    if (!soundOn) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const context = new AudioContext();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = 660;
      gain.gain.setValueAtTime(0.04, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.12);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.12);
    } catch {
      // Audio is optional and never blocks the hardware twin.
    }
  };

  const addLog = (event, extra = {}) => {
    const ts = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLogs((previous) => [{ ts, event, ...extra }, ...previous].slice(0, 25));
  };

  const move = (delta) => {
    if (!pendingCases.length) return;
    setIndex((previous) => (previous + delta + pendingCases.length) % pendingCases.length);
    setDialAngle((previous) => previous + delta * 30);
    setFeedback('');
    if (active) addLog('ENCODER', { delta, cnr: active.cnrNumber, rank: safeIndex + 1 });
  };

  const approve = () => {
    if (!active) return;
    setFeedback('APPROVED ✓');
    chime();
    addLog('BUTTON', { action: 'APPROVE', cui: Number(active.cuiScore).toFixed(1), cnr: active.cnrNumber });
    if (liveMode) onLiveApprove?.(ensureBriefShape(active));
    else setSandboxStatus((previous) => ({ ...previous, [active.id]: 'APPROVED' }));
  };

  const defer = () => {
    if (!active) return;
    setFeedback('DEFERRED');
    chime();
    addLog('BUTTON', { action: 'DEFER', cui: Number(active.cuiScore).toFixed(1), cnr: active.cnrNumber });
    if (liveMode) onLiveDefer?.(ensureBriefShape(active));
    else setSandboxStatus((previous) => ({ ...previous, [active.id]: 'DEFERRED' }));
  };

  const brief = () => {
    if (!active) return;
    setFeedback('BRIEF OPENED');
    chime();
    addLog('BUTTON', { action: '1_PAGE_BRIEF', cnr: active.cnrNumber });
    openBriefModal?.(ensureBriefShape(active));
  };

  const tapBadge = (roleName, uid) => {
    setActiveRole(roleName);
    setFeedback(`AUTH OK: ${roleName}`);
    chime();
    addLog('RFID', { role: roleName, uid });
  };

  const logText = logs.map((entry) => JSON.stringify(entry)).join('\n');

  return (
    <section className="grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(300px,.85fr)]">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#777982]">ESP32 / Pico 2 W concept</p>
            <h2 className="mt-1 font-display text-2xl text-[#F4F2EC]">Desk-Top Docket Console</h2>
          </div>
          <div className="flex items-center rounded-xl border border-white/[0.07] bg-black/20 p-1">
            <button onClick={() => setLiveMode(false)} className={`rounded-lg px-3 py-2 text-[9px] ${!liveMode ? 'border border-[#DEC06B]/20 bg-[#DEC06B]/[0.09] text-[#F3DAA0]' : 'text-[#777982]'}`}>Sandbox Mode</button>
            <button onClick={() => setLiveMode(true)} className={`rounded-lg px-3 py-2 text-[9px] ${liveMode ? 'border border-[#DEC06B]/20 bg-[#DEC06B]/[0.09] text-[#F3DAA0]' : 'text-[#777982]'}`}>Live Cause List</button>
          </div>
        </div>

        <SpotlightCard className="relative overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#090A0C] p-4 sm:p-6">
          <motion.div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl" animate={{ backgroundColor: ledColor, opacity: active ? 0.12 : 0.06 }} />
          <div className="relative mx-auto max-w-[620px] rounded-[24px] border border-white/[0.10] bg-gradient-to-b from-[#17191D] to-[#0B0C0F] p-4 shadow-[0_24px_70px_-35px_rgba(0,0,0,.95),inset_0_1px_0_rgba(255,255,255,.05)] sm:p-6">
            <div className="mb-5 flex justify-center">
              <motion.div animate={{ boxShadow: `0 0 ${active ? 38 : 18}px ${ledColor}55` }} className="relative h-14 w-14 rounded-full border-4 border-[#25272C]">
                <motion.div className="absolute inset-2 rounded-full" animate={{ backgroundColor: ledColor, opacity: active ? 1 : 0.45 }} />
                {Array.from({ length: 12 }).map((_, number) => (
                  <span key={number} className="absolute left-1/2 top-1/2 h-1 w-1 rounded-full bg-[#111217]" style={{ transform: `rotate(${number * 30}deg) translateY(-31px)` }} />
                ))}
              </motion.div>
            </div>

            <div className="grid gap-4 sm:grid-cols-[1fr_150px]">
              <div className="rounded-lg border-2 border-[#C6C2B3]/20 bg-[#D7D2BF] p-3 text-[#171815] shadow-[inset_0_0_18px_rgba(62,66,56,.20)]">
                <div className="flex items-center justify-between border-b border-[#171815]/15 pb-1 font-mono text-[8px] font-bold uppercase">
                  <span>NYAYA DOCKET · {String(safeIndex + 1).padStart(2, '0')}</span><span>{activeRole}</span>
                </div>
                {active ? (
                  <div className="mt-2 min-h-[78px] font-mono text-[9px] leading-relaxed">
                    <p className="font-bold">{active.cnrNumber}</p>
                    <p className="mt-1 line-clamp-2 text-[10px]">{active.title}</p>
                    <p className="mt-2 flex justify-between"><span>{active.originalLanguage}</span><span>{active.pendencyDays}d · {tier}</span></p>
                    {feedback && <p className="mt-1 text-right font-bold">{feedback}</p>}
                  </div>
                ) : (
                  <div className="mt-2 flex min-h-[78px] items-center justify-center text-center font-mono text-xs font-bold">ALL CASES CLEARED ✓</div>
                )}
              </div>
              <div className="flex flex-col items-center justify-center rounded-xl border border-[#DEC06B]/15 bg-black/35 p-3">
                <span className="font-mono text-3xl tracking-[0.12em] text-[#F3DAA0]" style={{ textShadow: '0 0 14px rgba(243,218,160,.75)' }}>{active ? String(active.cuiScore).padStart(4, '0').slice(0, 4) : '0000'}</span>
                <span className="mt-2 font-mono text-[8px] text-[#777982]">CUI · #{active ? String(safeIndex + 1).padStart(2, '0') : '00'}</span>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-center gap-5">
              <button onClick={() => move(-1)} className="rounded-xl border border-white/[0.08] p-3 text-[#777982] hover:text-[#F3DAA0]" aria-label="Previous case"><ChevronLeft className="h-5 w-5" /></button>
              <motion.button
                animate={{ rotate: dialAngle }}
                transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                onClick={() => move(1)}
                className="h-20 w-20 rounded-full border-[7px] border-[#24262B] bg-[radial-gradient(circle_at_35%_30%,#4B4D53,#17181C_70%)] shadow-[0_10px_22px_rgba(0,0,0,.6),inset_0_1px_3px_rgba(255,255,255,.10)]"
                aria-label="Next case"
              >
                <span className="mx-auto block h-8 w-[2px] rounded-full bg-[#DEC06B]/70" />
              </motion.button>
              <button onClick={() => move(1)} className="rounded-xl border border-white/[0.08] p-3 text-[#777982] hover:text-[#F3DAA0]" aria-label="Next case"><ChevronRight className="h-5 w-5" /></button>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3">
              <button onClick={approve} className="rounded-xl border border-[#4CC38A]/25 bg-[#4CC38A]/[0.08] px-2 py-3 text-[9px] font-bold text-[#A7DFC3] active:translate-y-1">APPROVE</button>
              <button onClick={brief} className="rounded-xl border border-[#D7D2BF]/25 bg-[#D7D2BF]/[0.08] px-2 py-3 text-[9px] font-bold text-[#D7D2BF] active:translate-y-1">1-PAGE BRIEF</button>
              <button onClick={defer} className="rounded-xl border border-[#F06449]/25 bg-[#F06449]/[0.08] px-2 py-3 text-[9px] font-bold text-[#F49A88] active:translate-y-1">DEFER / FLAG</button>
            </div>
          </div>
        </SpotlightCard>

        <div className="grid gap-3 sm:grid-cols-2">
          <button onClick={() => tapBadge('JUDGE', 'A4B29C10')} className="relative overflow-hidden rounded-xl border border-[#DEC06B]/20 bg-[#DEC06B]/[0.04] px-4 py-3 text-left">
            <motion.span animate={{ scale: [1, 1.8, 1], opacity: [0.25, 0, 0.25] }} transition={{ repeat: Infinity, duration: 2 }} className="absolute right-3 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full border border-[#DEC06B]/50" />
            <span className="block text-[9px] font-bold text-[#F3DAA0]">Presiding Judge Card</span><span className="font-mono text-[8px] text-[#777982]">UID A4B29C10 · 13.56 MHz</span>
          </button>
          <button onClick={() => tapBadge('REGISTRY', '7C91E220')} className="relative overflow-hidden rounded-xl border border-white/[0.08] px-4 py-3 text-left">
            <motion.span animate={{ scale: [1, 1.8, 1], opacity: [0.18, 0, 0.18] }} transition={{ repeat: Infinity, duration: 2 }} className="absolute right-3 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full border border-white/30" />
            <span className="block text-[9px] font-bold text-[#C9C7BE]">Registry Clerk Tag</span><span className="font-mono text-[8px] text-[#777982]">UID 7C91E220 · 13.56 MHz</span>
          </button>
        </div>
      </div>

      <aside className="obsidian-panel min-w-0 rounded-2xl p-4">
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] pb-3">
          <div>
            <p className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#D9B45A]"><Radio className="h-3.5 w-3.5" />Simulated Web Serial Stream</p>
            <p className="mt-1 text-[9px] text-[#777982]">ESP32 / Pico 2 W Ready · no physical USB claimed</p>
          </div>
          <button onClick={() => setSoundOn((value) => !value)} className="rounded-lg border border-white/[0.07] p-2 text-[#777982]" title={soundOn ? 'Chime on' : 'Muted'}>{soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}</button>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button onClick={async () => { try { await navigator.clipboard.writeText(logText); setFeedback('LOG COPIED'); } catch {} }} className="flex items-center justify-center gap-1.5 rounded-lg border border-white/[0.07] py-2 text-[9px] text-[#A1A1AA]"><Copy className="h-3 w-3" />Copy JSON Log</button>
          <button onClick={() => setLogs([])} className="flex items-center justify-center gap-1.5 rounded-lg border border-white/[0.07] py-2 text-[9px] text-[#A1A1AA]"><RotateCcw className="h-3 w-3" />Clear Log</button>
        </div>
        <div data-lenis-prevent className="mt-3 max-h-[520px] min-h-[240px] overflow-y-auto rounded-xl border border-white/[0.07] bg-black/30 p-3">
          {logs.length ? logs.map((entry, indexNumber) => (
            <pre key={`${entry.ts}-${indexNumber}`} className="mb-2 whitespace-pre-wrap break-all font-mono text-[8px] leading-relaxed text-[#AEB0B5]">{JSON.stringify(entry)}</pre>
          )) : (
            <div className="flex h-[220px] items-center justify-center text-center font-mono text-[9px] text-[#555762]">Waiting for encoder, button,<br />or RFID events…</div>
          )}
        </div>
      </aside>
    </section>
  );
}
