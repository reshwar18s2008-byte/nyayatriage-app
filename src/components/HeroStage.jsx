import { useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Command, Layers3, Orbit } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import SpotlightCard from './SpotlightCard.jsx';

const docketDots = Array.from({ length: 10 }, (_, index) => ({
  id: index,
  score: 98 - index * 6,
  fifoSlot: (index * 3) % 10,
  prioritySlot: index
}));

function dotColor(score) {
  if (score >= 90) return '#F06449';
  if (score >= 80) return '#DEC06B';
  return '#6B7A90';
}

export default function HeroStage({
  caseCount,
  urgentCount,
  setActiveTab,
  onOpenCommandPalette
}) {
  const [priorityMode, setPriorityMode] = useState(false);
  const reduceMotion = useReducedMotion();

  const jumpToCauseList = () => {
    setActiveTab('triage');
  };

  return (
    <section id="hero-stage" className="grid scroll-mt-24 items-center gap-8 pb-4 pt-10 lg:grid-cols-12 lg:gap-10 lg:pt-14">
      <div className="lg:col-span-5">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: 'easeOut' }}
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#DEC06B]/20 bg-[#DEC06B]/[0.045] px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#D7C48F]"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#4CC38A] shadow-[0_0_10px_rgba(76,195,138,.55)]" />
          Bench intelligence · Karnataka High Court simulation
        </motion.div>

        <motion.h1
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.58, delay: 0.04, ease: 'easeOut' }}
          className="max-w-3xl text-[clamp(2.8rem,5.6vw,5.3rem)] font-semibold leading-[0.98] tracking-[-0.06em] text-[#F5F2EA]"
        >
          Court backlogs,
          <span className="mt-1 block font-display text-[1.08em] font-normal italic tracking-[-0.035em] text-[#DEC06B]">
            ordered by urgency.
          </span>
        </motion.h1>

        <motion.p
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.12, ease: 'easeOut' }}
          className="mt-5 max-w-xl text-sm leading-7 text-[#9A9BA3] sm:text-[15px]"
        >
          A living docket that brings urgency, readiness, and bilingual case briefs into one considered view.
        </motion.p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <motion.button
            whileHover={reduceMotion ? undefined : { y: -2 }}
            whileTap={reduceMotion ? undefined : { scale: 0.97 }}
            onClick={jumpToCauseList}
            className="inline-flex items-center gap-2 rounded-xl border border-[#DEC06B]/30 bg-[#DEC06B]/[0.045] px-5 py-3 text-xs font-semibold text-[#F3DAA0] transition-colors hover:bg-[#DEC06B]/[0.09]"
          >
            Open live cause list
            <ArrowDownRight className="h-4 w-4" />
          </motion.button>
          <button
            onClick={onOpenCommandPalette}
            className="inline-flex items-center gap-2 rounded-xl border border-white/[0.09] px-4 py-3 text-xs font-medium text-[#C7C6C0] transition hover:border-[#DEC06B]/30 hover:text-[#F5F2EA]"
          >
            <Command className="h-3.5 w-3.5" />
            Explore actions
            <span className="font-mono-tech text-[9px] text-[#5E6068]">⌘K</span>
          </button>
        </div>

        <div className="mt-8 flex items-center gap-6 border-t border-white/[0.07] pt-5">
          <div>
            <span className="font-mono-tech text-lg text-[#F5F2EA]">{caseCount}</span>
            <span className="ml-2 text-[10px] text-[#777982]">active matters</span>
          </div>
          <div className="h-6 w-px bg-white/[0.08]" />
          <div>
            <span className="font-mono-tech text-lg text-[#F06449]">{urgentCount}</span>
            <span className="ml-2 text-[10px] text-[#777982]">urgent flags</span>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7">
        <SpotlightCard className="px-5 pb-5 pt-4 sm:px-7 sm:pb-6 sm:pt-5" intensity={2.2}>
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DEC06B]/20 bg-[#DEC06B]/[0.06] text-[#DEC06B]">
                <Orbit className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[11px] font-semibold text-[#F5F2EA]">Priority stream</p>
                <p className="text-[9px] text-[#777982]">A live comparison of queue order</p>
              </div>
            </div>
            <div className="inline-flex rounded-lg border border-white/[0.08] bg-black/20 p-1">
              {[
                { label: 'FIFO', selected: !priorityMode, value: false },
                { label: 'AI CUI', selected: priorityMode, value: true }
              ].map(({ label, selected, value }) => (
                <button
                  type="button"
                  key={label}
                  onClick={() => setPriorityMode(value)}
                  className={`relative z-10 isolate cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-[9px] font-semibold tracking-wide transition-colors ${
                    selected ? 'text-[#F3DAA0]' : 'text-[#777982] hover:text-[#F5F2EA]'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="hero-queue-toggle"
                      className="pointer-events-none absolute inset-0 -z-10 rounded-md border border-[#DEC06B]/20 bg-[#DEC06B]/[0.09]"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="obsidian-panel relative mt-5 overflow-hidden rounded-2xl px-2 py-3 sm:px-4">
            <svg
              viewBox="0 0 460 244"
              role="img"
              aria-label={priorityMode ? 'Docket dots reordered by urgency' : 'Docket dots in chronological order'}
              className="relative z-10 h-auto w-full"
            >
              <defs>
                <linearGradient id="queue-path" x1="0" x2="1">
                  <stop offset="0" stopColor="#DEC06B" stopOpacity="0" />
                  <stop offset=".5" stopColor="#DEC06B" stopOpacity=".28" />
                  <stop offset="1" stopColor="#DEC06B" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M92 32 C 190 44, 260 40, 365 30" fill="none" stroke="url(#queue-path)" strokeWidth="1" strokeDasharray="3 7" />
              <path d="M92 214 C 195 194, 268 202, 365 214" fill="none" stroke="url(#queue-path)" strokeWidth="1" strokeDasharray="3 7" />
              <path d="M223 31 C 203 89 248 156 223 214" fill="none" stroke="rgba(222,192,107,.09)" strokeWidth="1" />
              <path d="M90 50 C 175 4 282 1 370 47" fill="none" stroke="rgba(222,192,107,.07)" strokeWidth="1" />
              <path d="M90 195 C 180 239 285 239 370 194" fill="none" stroke="rgba(222,192,107,.06)" strokeWidth="1" />
              <text x="20" y="20" fill="#777982" fontSize="8" letterSpacing="1.6">FIFO BACKLOG</text>
              <text x="332" y="20" fill="#777982" fontSize="8" letterSpacing="1.6">AI CUI PRIORITY</text>
              <text x="202" y="126" fill="#5E6068" fontSize="8" letterSpacing="1.3">REORDER</text>
              <line x1="90" x2="90" y1="37" y2="207" stroke="rgba(245,242,234,.09)" strokeWidth="1" />
              <line x1="370" x2="370" y1="37" y2="207" stroke="rgba(245,242,234,.09)" strokeWidth="1" />
              {docketDots.map((dot, index) => {
                const fifoY = 50 + dot.fifoSlot * 16;
                const priorityY = 50 + dot.prioritySlot * 16;
                return (
                  <g key={dot.id}>
                    <motion.path
                      d={`M 96 ${fifoY} C 178 ${fifoY}, 282 ${priorityY}, 364 ${priorityY}`}
                      fill="none"
                      stroke={dotColor(dot.score)}
                      strokeWidth="1"
                      strokeDasharray="3 7"
                      initial={false}
                      animate={{ opacity: priorityMode ? 0.38 : 0.14 }}
                      transition={{ duration: reduceMotion ? 0 : 0.24, ease: 'easeOut' }}
                    />
                    <motion.circle
                      cx="90"
                      cy={fifoY}
                      r={index < 3 ? 5 : 4}
                      fill={dotColor(dot.score)}
                      stroke={priorityMode ? 'rgba(255,255,255,.18)' : '#F3DAA0'}
                      strokeWidth={priorityMode ? 0.5 : 1}
                      initial={false}
                      animate={{ opacity: priorityMode ? 0.64 : 1, scale: priorityMode ? 0.92 : 1 }}
                      transition={{ duration: reduceMotion ? 0 : 0.24, ease: 'easeOut' }}
                      style={{ transformBox: 'fill-box', transformOrigin: 'center', filter: index < 3 ? `drop-shadow(0 0 5px ${dotColor(dot.score)}66)` : undefined }}
                    />
                    <motion.circle
                      cx="370"
                      cy={priorityY}
                      r={index < 3 ? 5 : 4}
                      fill={dotColor(dot.score)}
                      stroke={priorityMode ? '#F3DAA0' : 'rgba(255,255,255,.18)'}
                      strokeWidth={priorityMode ? 1 : 0.5}
                      initial={false}
                      animate={{ opacity: priorityMode ? 1 : 0.64, scale: priorityMode ? 1 : 0.92 }}
                      transition={{ duration: reduceMotion ? 0 : 0.24, ease: 'easeOut' }}
                      style={{ transformBox: 'fill-box', transformOrigin: 'center', filter: index < 3 ? `drop-shadow(0 0 5px ${dotColor(dot.score)}66)` : undefined }}
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-t border-white/[0.07] pt-4">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#777982]">Urgent wait cut</p>
              <div className="mt-1 flex items-baseline gap-2">
                <motion.span
                  key={priorityMode ? 'cut' : 'baseline'}
                  initial={reduceMotion ? false : { opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="font-mono-tech text-2xl text-[#DEC06B]"
                >
                  {priorityMode ? '−68%' : '—'}
                </motion.span>
                <span className="text-[10px] text-[#777982]">simulated average delay</span>
              </div>
            </div>
            <div className="flex items-center gap-2 text-[9px] text-[#777982]">
              <Layers3 className="h-3.5 w-3.5 text-[#DEC06B]" />
              {priorityMode ? 'Urgency rises to the bench' : 'Oldest filings reach the bench first'}
              <ArrowUpRight className="h-3 w-3" />
            </div>
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
}
