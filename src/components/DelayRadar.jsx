import { useMemo } from 'react';
import { AlertTriangle, CheckCircle2, Send } from 'lucide-react';
import { motion } from 'motion/react';
import SpotlightCard from './SpotlightCard.jsx';

function RiskDistribution({ cases }) {
  const buckets = useMemo(
    () => [
      { label: '70–79', count: cases.filter((caseItem) => caseItem.adjournmentRisk < 80).length, color: '#E6B85C' },
      { label: '80–89', count: cases.filter((caseItem) => caseItem.adjournmentRisk >= 80 && caseItem.adjournmentRisk < 90).length, color: '#F06449' },
      { label: '90+', count: cases.filter((caseItem) => caseItem.adjournmentRisk >= 90).length, color: '#F06449' }
    ],
    [cases]
  );
  const max = Math.max(1, ...buckets.map((bucket) => bucket.count));

  return (
    <svg viewBox="0 0 280 100" role="img" aria-label="Distribution of cases by adjournment risk" className="h-[110px] w-full">
      <path d="M12 82 H268" stroke="rgba(245,242,234,.09)" strokeWidth="1" />
      <path d="M18 72 C 74 66, 104 24, 140 30 S 205 72, 262 59" fill="none" stroke="rgba(240,100,73,.18)" strokeWidth="1" strokeDasharray="3 5" />
      {buckets.map((bucket, index) => {
        const x = 52 + index * 88;
        const height = 50 * (bucket.count / max);
        return (
          <g key={bucket.label}>
            <motion.rect
              x={x - 11}
              y={82 - height}
              width="22"
              height={height}
              rx="4"
              fill={bucket.color}
              fillOpacity=".56"
              style={{ transformBox: 'fill-box', transformOrigin: 'bottom' }}
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true }}
              transition={{ type: 'spring', stiffness: 120, damping: 22, delay: index * 0.08 }}
              tabIndex="0"
              aria-label={`${bucket.count} cases at ${bucket.label} percent risk`}
            >
              <title>{bucket.count} cases · {bucket.label}% risk</title>
            </motion.rect>
            <circle cx={x} cy={82 - height} r="2.5" fill="#F5F2EA" fillOpacity=".7" />
            <text x={x} y="96" textAnchor="middle" fill="#777982" fontSize="8" fontFamily="Geist Mono">{bucket.label}%</text>
          </g>
        );
      })}
    </svg>
  );
}

function RiskCurve({ risk }) {
  const control = 25 - (risk / 100) * 13;
  const path = `M 2 24 C 34 24, 42 ${control + 5}, 74 ${control} S 132 ${control + 5}, 198 ${Math.max(3, control - 8)}`;
  return (
    <svg viewBox="0 0 200 30" role="img" aria-label={`Adjournment risk ${risk} percent`} className="h-7 w-full">
      <path d="M 0 25 H 200" stroke="rgba(245,242,234,.07)" strokeWidth="1" />
      <motion.path
        d={path}
        fill="none"
        stroke={risk >= 85 ? '#F06449' : '#E6B85C'}
        strokeWidth="2"
        strokeLinecap="round"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
      />
    </svg>
  );
}

export default function DelayRadar({
  activeTab,
  filteredCases,
  openBriefModal,
  handleSendComplianceNotice
}) {
  const highRiskCases = filteredCases.filter((caseItem) => caseItem.adjournmentRisk >= 70);

  return (
    <>
      {activeTab === 'radar' && (
        <section className="space-y-5">
          <div className="grid gap-4 lg:grid-cols-12">
            <SpotlightCard className="flex flex-col justify-between gap-5 rounded-2xl p-5 sm:p-6 lg:col-span-7">
              <div>
                <p className="mb-1 text-[9px] font-semibold uppercase tracking-[0.17em] text-[#E6B85C]">Pre-hearing compliance</p>
                <h2 className="font-display text-3xl text-[#F5F2EA] sm:text-4xl">Delay observatory</h2>
                <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#9A9BA3]">
                  A focused view of cases likely to lose another hearing to missing forensic reports, unserved summons, or incomplete records.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-3 border-t border-white/[0.07] pt-4">
                <div>
                  <span className="font-mono-tech text-2xl text-[#F06449]">{highRiskCases.length}</span>
                  <span className="mt-1 block text-[8px] uppercase tracking-[0.12em] text-[#777982]">High-risk files</span>
                </div>
                <div>
                  <span className="font-mono-tech text-2xl text-[#F5F2EA]">{highRiskCases.filter((caseItem) => caseItem.noticeSent).length}</span>
                  <span className="mt-1 block text-[8px] uppercase tracking-[0.12em] text-[#777982]">Notices sent</span>
                </div>
                <div>
                  <span className="font-mono-tech text-2xl text-[#E6B85C]">70<span className="text-sm">%</span></span>
                  <span className="mt-1 block text-[8px] uppercase tracking-[0.12em] text-[#777982]">Risk threshold</span>
                </div>
              </div>
            </SpotlightCard>

            <SpotlightCard className="rounded-2xl p-5 sm:p-6 lg:col-span-5">
              <div className="mb-1 flex items-start justify-between">
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#777982]">Risk distribution</p>
                  <p className="mt-1 text-[10px] text-[#9A9BA3]">Filtered docket · adjournment likelihood</p>
                </div>
                <AlertTriangle className="h-4 w-4 text-[#F06449]" />
              </div>
              <RiskDistribution cases={highRiskCases} />
            </SpotlightCard>
          </div>

          {highRiskCases.length === 0 ? (
            <div className="obsidian-panel rounded-2xl p-10 text-center text-sm text-[#9A9BA3]">
              No high-risk cases match the current filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {highRiskCases.map((caseItem, index) => (
                <SpotlightCard
                  key={caseItem.id}
                  intensity={2.2}
                  className="flex flex-col justify-between gap-4 rounded-2xl p-4 sm:p-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span className="font-mono-tech text-[9px] text-[#DEC06B]">{caseItem.cnrNumber}</span>
                        <h3 className="mt-1 text-xs font-semibold leading-relaxed text-[#F5F2EA]">{caseItem.title}</h3>
                      </div>
                      <span className="font-mono-tech shrink-0 text-sm text-[#F06449]">{caseItem.adjournmentRisk}%</span>
                    </div>

                    <div className="rounded-lg border border-white/[0.055] bg-black/15 px-2.5 py-1">
                      <RiskCurve risk={caseItem.adjournmentRisk} />
                    </div>

                    <div className="rounded-xl border border-white/[0.065] bg-black/15 p-3">
                      <div className="mb-2 text-[8px] font-semibold uppercase tracking-[0.13em] text-[#777982]">Procedural bottlenecks</div>
                      <ul className="space-y-1.5">
                        {caseItem.missingDocs.map((document, documentIndex) => (
                          <li key={`${document}-${documentIndex}`} className="flex items-center gap-2 text-[10px] text-[#CF9C8F]">
                            <span className="h-1 w-1 shrink-0 rounded-full bg-[#F06449]" />
                            {document}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-white/[0.07] pt-3">
                    <button
                      onClick={() => openBriefModal(caseItem)}
                      className="rounded-lg border border-white/[0.08] px-3 py-2 text-[9px] font-semibold text-[#B6B6B1] transition hover:border-[#DEC06B]/25 hover:text-[#F3DAA0]"
                    >
                      Inspect file
                    </button>
                    {caseItem.noticeSent ? (
                      <span className="inline-flex items-center gap-1.5 text-[9px] text-[#4CC38A]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Dispatched
                      </span>
                    ) : (
                      <button
                        onClick={() => handleSendComplianceNotice(caseItem.id, caseItem.cnrNumber)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#F06449]/20 px-3 py-2 text-[9px] font-semibold text-[#E9A394] transition hover:bg-[#F06449]/[0.06]"
                      >
                        <Send className="h-3 w-3" />
                        Send notice
                      </button>
                    )}
                  </div>
                  <span aria-hidden="true" className="sr-only">Risk file {index + 1}</span>
                </SpotlightCard>
              ))}
            </div>
          )}
        </section>
      )}
    </>
  );
}
