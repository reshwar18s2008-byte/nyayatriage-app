import { CheckCircle2, Send } from 'lucide-react';
import { motion } from 'motion/react';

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
          <div className="obsidian-panel flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.17em] text-orange-300">Pre-hearing compliance</p>
              <h2 className="font-display text-2xl text-[#F4F2EC] sm:text-3xl">
                Delay prediction &amp; readiness radar
              </h2>
              <p className="mt-2 max-w-3xl text-xs leading-relaxed text-[#8C8D94]">
                Files below carry 70% or greater adjournment risk due to missing forensic reports, unserved summons, or incomplete records. Dispatch notices before allocating courtroom minutes.
              </p>
            </div>
            <div className="shrink-0 border-l border-white/[0.07] pl-5">
              <span className="block font-mono-tech text-3xl text-orange-200">{highRiskCases.length}</span>
              <span className="text-[10px] uppercase tracking-[0.12em] text-[#8C8D94]">high-risk cases</span>
            </div>
          </div>

          {highRiskCases.length === 0 ? (
            <div className="obsidian-panel rounded-2xl p-10 text-center text-sm text-[#8C8D94]">
              No high-risk cases match the current filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {highRiskCases.map((caseItem) => (
                <article key={caseItem.id} className="obsidian-panel flex flex-col justify-between gap-5 rounded-2xl p-5 transition hover:border-orange-300/20">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span className="font-mono-tech text-[10px] text-[#D9B45A]">{caseItem.cnrNumber}</span>
                        <h3 className="mt-1 text-sm font-semibold leading-snug text-[#F4F2EC]">{caseItem.title}</h3>
                      </div>
                      <span className="font-mono-tech shrink-0 text-sm text-orange-200">{caseItem.adjournmentRisk}%</span>
                    </div>

                    <div>
                      <div className="mb-1.5 flex justify-between text-[9px] uppercase tracking-[0.12em] text-[#8C8D94]">
                        <span>Adjournment risk</span>
                        <span>Readiness {100 - caseItem.adjournmentRisk}%</span>
                      </div>
                      <div className="h-1 overflow-hidden rounded-full bg-white/[0.07]">
                        <motion.div
                          className="h-full origin-left rounded-full bg-gradient-to-r from-[#D9B45A] to-orange-300"
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: caseItem.adjournmentRisk / 100 }}
                          transition={{ duration: 0.65, ease: 'easeOut' }}
                        />
                      </div>
                    </div>

                    <div className="rounded-xl border border-white/[0.07] bg-black/15 p-3.5">
                      <div className="mb-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#8C8D94]">
                        Detected procedural bottlenecks
                      </div>
                      <ul className="space-y-1.5">
                        {caseItem.missingDocs.map((document, index) => (
                          <li key={`${document}-${index}`} className="flex items-center gap-2 text-xs text-orange-100/80">
                            <span className="h-1 w-1 rounded-full bg-orange-300" />
                            {document}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
                    <button
                      onClick={() => openBriefModal(caseItem)}
                      className="rounded-lg border border-white/[0.07] px-3 py-2 text-xs font-medium text-[#C3C2BC] transition hover:border-[#D9B45A]/25 hover:text-[#F0CF78]"
                    >
                      Inspect file
                    </button>
                    {caseItem.noticeSent ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                        <CheckCircle2 className="h-4 w-4" />
                        Notice dispatched
                      </span>
                    ) : (
                      <button
                        onClick={() => handleSendComplianceNotice(caseItem.id, caseItem.cnrNumber)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-orange-300/20 px-3.5 py-2 text-xs font-semibold text-orange-100 transition hover:bg-orange-300/[0.06]"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Send compliance notice
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </>
  );
}
