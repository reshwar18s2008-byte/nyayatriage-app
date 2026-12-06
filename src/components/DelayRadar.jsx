import { AlertTriangle, CheckCircle2, Send } from 'lucide-react';

export default function DelayRadar({
  activeTab,
  filteredCases,
  openBriefModal,
  handleSendComplianceNotice
}) {
  return (
    <>
        {activeTab === 'radar' && (
          <section className="space-y-4">
            <div className="bg-[#141417] border border-orange-500/30 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-[#FAFAFA] flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-orange-400" />
                  Pre-Hearing Delay Prediction & Readiness Radar
                </h2>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  Cases below exhibit â‰¥70% Adjournment Risk due to missing forensic reports, unserved summons, or incomplete records. Dispatch automated pre-hearing compliance notices before allocating courtroom minutes.
                </p>
              </div>
              <div className="shrink-0 text-right">
                <span className="inline-block px-3 py-1.5 rounded-lg bg-orange-500/15 border border-orange-500/40 text-orange-300 text-xs font-extrabold">
                  {filteredCases.filter((c) => c.adjournmentRisk >= 70).length} High-Risk Cases Flagged
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredCases
                .filter((c) => c.adjournmentRisk >= 70)
                .map((c) => (
                  <div
                    key={c.id}
                    className="bg-[#141417] border border-[#27272A] hover:border-orange-500/50 rounded-xl p-4 flex flex-col justify-between gap-4 transition"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-xs font-mono text-[#FACC15]">{c.cnrNumber}</span>
                          <h3 className="text-sm font-bold text-[#FAFAFA] mt-0.5">{c.title}</h3>
                        </div>
                        <span className="px-2.5 py-1 rounded-md bg-orange-500/15 border border-orange-500/40 text-orange-300 text-xs font-extrabold shrink-0">
                          {c.adjournmentRisk}% Delay Risk
                        </span>
                      </div>

                      {/* Risk Progress Bar */}
                      <div className="w-full h-2 bg-[#09090B] rounded-full overflow-hidden border border-[#27272A]">
                        <div
                          className="h-full bg-gradient-to-r from-[#FACC15] to-orange-500"
                          style={{ width: `${c.adjournmentRisk}%` }}
                        />
                      </div>

                      {/* Missing Documents List */}
                      <div className="bg-[#09090B] border border-[#27272A] rounded-lg p-3">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#A1A1AA] mb-1.5">
                          Detected Procedural Bottlenecks:
                        </div>
                        <ul className="space-y-1">
                          {c.missingDocs.map((doc, i) => (
                            <li
                              key={i}
                              className="text-xs text-orange-200 flex items-center gap-2"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
                              {doc}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#27272A]">
                      <button
                        onClick={() => openBriefModal(c)}
                        className="px-3 py-2 rounded-lg bg-[#09090B] border border-[#27272A] hover:border-[#FACC15] text-xs font-semibold text-[#FAFAFA] transition cursor-pointer"
                      >
                        Inspect File
                      </button>

                      {c.noticeSent ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 text-xs font-extrabold">
                          <CheckCircle2 className="w-4 h-4" />
                          Notice Dispatched
                        </span>
                      ) : (
                        <button
                          onClick={() => handleSendComplianceNotice(c.id, c.cnrNumber)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FACC15] hover:bg-[#EAB308] text-[#09090B] text-xs font-extrabold transition cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                          Send Pre-Hearing Compliance Notice
                        </button>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </section>
        )}
    </>
  );
}
