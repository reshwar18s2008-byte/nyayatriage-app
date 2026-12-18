import { useMemo } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, ArrowUpRight, Layers3, TimerReset } from 'lucide-react';
import SpotlightCard from './SpotlightCard.jsx';

function makeSparkline(cases) {
  const dates = cases
    .map((caseItem) => new Date(caseItem.filingDate).getTime())
    .filter(Number.isFinite)
    .sort((left, right) => left - right);
  const bins = Array.from({ length: 7 }, () => 0);

  if (dates.length) {
    const first = dates[0];
    const span = Math.max(1, dates[dates.length - 1] - first);
    dates.forEach((date) => {
      const bin = Math.min(6, Math.floor(((date - first) / span) * 7));
      bins[bin] += 1;
    });
  }

  const peak = Math.max(1, ...bins);
  const points = bins.map((count, index) => ({
    x: 8 + (index * 184) / (bins.length - 1),
    y: 40 - (count / peak) * 30
  }));
  const line = points.reduce(
    (path, point, index) => `${path}${index ? ' L' : 'M'} ${point.x} ${point.y}`,
    ''
  );
  const area = `${line} L 192 48 L 8 48 Z`;
  return { line, area };
}

export default function TelemetryGrid({ cases, filteredCount, kpis }) {
  const telemetry = useMemo(() => {
    const meanCui = cases.length
      ? cases.reduce((sum, caseItem) => sum + caseItem.cuiScore, 0) / cases.length / 10
      : 0;
    const oldestCase = cases.reduce(
      (oldest, caseItem) => (!oldest || caseItem.pendencyDays > oldest.pendencyDays ? caseItem : oldest),
      null
    );
    const fifoDelta = oldestCase ? meanCui - oldestCase.cuiScore / 10 : 0;
    const ageBuckets = [
      { label: '>90d', count: cases.filter((caseItem) => caseItem.pendencyDays > 90).length },
      { label: '>180d', count: cases.filter((caseItem) => caseItem.pendencyDays > 180).length },
      { label: '>365d', count: cases.filter((caseItem) => caseItem.pendencyDays > 365).length }
    ];
    const clusters = Object.entries(
      cases.reduce((counts, caseItem) => {
        if (caseItem.clusterTag) counts[caseItem.clusterTag] = (counts[caseItem.clusterTag] || 0) + 1;
        return counts;
      }, {})
    ).sort((left, right) => right[1] - left[1]);
    return {
      meanCui,
      fifoDelta,
      ageBuckets,
      clusters,
      sparkline: makeSparkline(cases)
    };
  }, [cases]);

  const total = Math.max(1, cases.length);
  const critical = cases.filter((caseItem) => caseItem.cuiScore >= 90).length;
  const high = cases.filter((caseItem) => caseItem.cuiScore >= 80 && caseItem.cuiScore < 90).length;
  const routine = Math.max(0, cases.length - critical - high);
  const circumference = 2 * Math.PI * 43;
  const agePeak = Math.max(1, ...telemetry.ageBuckets.map((bucket) => bucket.count));

  return (
    <section aria-label="Docket telemetry" className="grid grid-cols-2 gap-3 md:grid-cols-6 lg:grid-cols-12 lg:gap-4">
      <SpotlightCard className="col-span-2 min-h-[220px] p-5 sm:p-6 md:col-span-6 lg:col-span-5">
        <div className="flex h-full flex-col">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#777982]">Active docket</p>
              <p className="mt-1 text-[11px] text-[#9A9BA3]">Live matters across all categories</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#4CC38A]/20 bg-[#4CC38A]/[0.045] px-2.5 py-1 text-[9px] text-[#83D6AB]">
              <span className="h-1 w-1 rounded-full bg-[#4CC38A]" />
              LIVE
            </span>
          </div>

          <div className="mt-5 flex items-end justify-between gap-4">
            <div className="flex items-baseline gap-2">
              <motion.span
                key={cases.length}
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                className="font-mono-tech text-5xl tracking-[-0.06em] text-[#F5F2EA] sm:text-6xl"
              >
                {cases.length}
              </motion.span>
              <span className="text-[10px] text-[#777982]">files</span>
            </div>
            <span className="font-mono-tech text-[10px] text-[#9A9BA3]">{filteredCount} in view</span>
          </div>

          <div className="mt-4">
            <div className="mb-2 flex justify-between text-[9px] text-[#777982]">
              <span>Priority mix</span>
              <span className="font-mono-tech">{critical} critical · {high} high · {routine} routine</span>
            </div>
            <div className="flex h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
              <motion.span
                className="h-full bg-[#F06449]"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                style={{ width: `${(critical / total) * 100}%`, transformOrigin: 'left' }}
                viewport={{ once: true }}
                transition={{ type: 'spring', stiffness: 120, damping: 24 }}
              />
              <motion.span
                className="h-full bg-[#DEC06B]"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                style={{ width: `${(high / total) * 100}%`, transformOrigin: 'left' }}
                viewport={{ once: true }}
                transition={{ type: 'spring', stiffness: 120, damping: 24, delay: 0.08 }}
              />
              <motion.span
                className="h-full bg-[#6B7A90]"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                style={{ width: `${(routine / total) * 100}%`, transformOrigin: 'left' }}
                viewport={{ once: true }}
                transition={{ type: 'spring', stiffness: 120, damping: 24, delay: 0.14 }}
              />
            </div>
          </div>

          <div className="mt-auto pt-5">
            <div className="flex items-center justify-between text-[9px] text-[#777982]">
              <span className="flex items-center gap-1.5"><TimerReset className="h-3 w-3 text-[#DEC06B]" /> Filing cadence</span>
              <span>oldest → recent</span>
            </div>
            <svg viewBox="0 0 200 52" aria-label="Docket filing cadence trend" className="mt-2 h-12 w-full overflow-visible">
              <defs>
                <linearGradient id="filing-area" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="#DEC06B" stopOpacity=".23" />
                  <stop offset="1" stopColor="#DEC06B" stopOpacity="0" />
                </linearGradient>
              </defs>
              <motion.path
                d={telemetry.sparkline.area}
                fill="url(#filing-area)"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              />
              <motion.path
                d={telemetry.sparkline.line}
                fill="none"
                stroke="#DEC06B"
                strokeOpacity=".78"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              />
            </svg>
          </div>
        </div>
      </SpotlightCard>

      <SpotlightCard className="col-span-2 min-h-[220px] p-5 sm:p-6 md:col-span-3 lg:col-span-3">
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between">
            <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#777982]">Average CUI</p>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#DEC06B]" />
          </div>
          <div className="flex flex-1 items-center justify-center">
            <div className="relative grid h-32 w-32 place-items-center">
              <svg viewBox="0 0 104 104" className="absolute inset-0 h-full w-full -rotate-90">
                <circle cx="52" cy="52" r="43" fill="none" stroke="rgba(245,242,234,.07)" strokeWidth="4" />
                <motion.circle
                  cx="52"
                  cy="52"
                  r="43"
                  fill="none"
                  stroke="#DEC06B"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference * (1 - telemetry.meanCui / 10)}
                  initial={{ scale: 0.88, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.1, ease: 'easeOut' }}
                  style={{
                    filter: 'drop-shadow(0 0 5px rgba(222,192,107,.35))',
                    transformBox: 'fill-box',
                    transformOrigin: 'center'
                  }}
                />
              </svg>
              <div className="text-center">
                <span className="font-mono-tech text-3xl tracking-tight text-[#F5F2EA]">{telemetry.meanCui.toFixed(1)}</span>
                <span className="mt-0.5 block text-[8px] uppercase tracking-[0.14em] text-[#777982]">of 10 severity</span>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-white/[0.07] pt-3">
            <span className="text-[9px] text-[#777982]">vs. oldest FIFO filing</span>
            <span className={`font-mono-tech text-[9px] ${telemetry.fifoDelta >= 0 ? 'text-[#DEC06B]' : 'text-[#6B7A90]'}`}>
              {telemetry.fifoDelta >= 0 ? '+' : ''}{telemetry.fifoDelta.toFixed(1)}
            </span>
          </div>
        </div>
      </SpotlightCard>

      <SpotlightCard className="col-span-1 min-h-[220px] p-4 sm:p-5 md:col-span-3 lg:col-span-2">
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between">
            <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#777982]">Risk profile</p>
            <AlertCircle className="h-3.5 w-3.5 text-[#F06449]" />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-mono-tech text-4xl text-[#F06449]">{kpis.highRiskCount}</span>
            <span className="text-[9px] leading-4 text-[#777982]">high-risk<br />files</span>
          </div>
          <div className="mt-auto flex h-16 items-end justify-around gap-2 border-b border-white/[0.07] pb-1">
            {telemetry.ageBuckets.map((bucket) => (
              <div key={bucket.label} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                <motion.span
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: bucket.count / agePeak }}
                  viewport={{ once: true }}
                  transition={{ type: 'spring', stiffness: 130, damping: 22, delay: 0.08 }}
                  style={{ height: `${Math.max(4, (bucket.count / agePeak) * 44)}px`, transformOrigin: 'bottom' }}
                  className="w-full max-w-5 rounded-t-sm bg-gradient-to-t from-[#F06449]/25 to-[#F06449]/75"
                  title={`${bucket.count} cases pending more than ${bucket.label.slice(1)}`}
                />
                <span className="font-mono-tech text-[8px] text-[#777982]">{bucket.label}</span>
              </div>
            ))}
          </div>
        </div>
      </SpotlightCard>

      <SpotlightCard className="col-span-1 min-h-[220px] p-4 sm:p-5 md:col-span-3 lg:col-span-2">
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between">
            <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#777982]">Batch groups</p>
            <Layers3 className="h-3.5 w-3.5 text-[#DEC06B]" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono-tech text-3xl text-[#F5F2EA]">{telemetry.clusters.length}</span>
            <span className="text-[9px] text-[#777982]">active clusters</span>
          </div>
          <div className="relative mt-3 flex min-h-14 flex-1 items-center justify-center">
            {telemetry.clusters.slice(0, 3).map(([name], index) => (
              <motion.div
                key={name}
                whileHover={{ y: -7, rotate: (index - 1) * 2 }}
                transition={{ type: 'spring', stiffness: 280, damping: 20 }}
                className="absolute flex h-10 w-[76%] items-center justify-center rounded-lg border border-[#DEC06B]/15 bg-[#111318]/90 text-[8px] text-[#9A9BA3] shadow-lg"
                style={{
                  transform: `translateY(${(index - 1) * 7}px) rotate(${(index - 1) * 3}deg)`,
                  zIndex: 3 - index
                }}
                title={name}
              >
                <span className="max-w-[90%] truncate">{name}</span>
              </motion.div>
            ))}
            {!telemetry.clusters.length && <span className="text-[9px] text-[#5E6068]">No linked matters</span>}
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-white/[0.07] pt-3">
            <span className="text-[9px] text-[#777982]">Bench time saved</span>
            <span className="font-mono-tech text-[10px] text-[#DEC06B]">{kpis.hoursSaved}h</span>
          </div>
        </div>
      </SpotlightCard>
    </section>
  );
}
