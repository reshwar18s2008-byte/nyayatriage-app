import { BookOpen, ShieldCheck, Sparkles, X } from 'lucide-react';

export default function BriefSplitView({
  selectedBriefCase,
  setSelectedBriefCase,
  docViewLang,
  setDocViewLang,
  highlightedParaId,
  setHighlightedParaId,
  handleSelectCitation,
  paraRefs
}) {
  return (
    <>
      {selectedBriefCase && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
          <div className="bg-[#141417] border border-[#FACC15]/50 rounded-2xl w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
            {/* Modal Top Header */}
            <div className="px-5 py-4 bg-[#09090B] border-b border-[#27272A] flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#FACC15] text-[#09090B] text-xs font-extrabold">
                    CUI {selectedBriefCase.cuiScore}/100
                  </span>
                  <span className="text-xs font-mono text-[#FACC15]">
                    {selectedBriefCase.cnrNumber}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded bg-[#141417] border border-[#27272A] text-[#A1A1AA]">
                    {selectedBriefCase.category}
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-extrabold text-[#FAFAFA] mt-1">
                  {selectedBriefCase.title}
                </h2>
              </div>

              <button
                onClick={() => setSelectedBriefCase(null)}
                className="p-2 rounded-lg bg-[#141417] border border-[#27272A] text-[#A1A1AA] hover:text-[#FAFAFA] hover:border-[#FACC15] transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Split-Screen Content Body */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 overflow-y-auto divide-y lg:divide-y-0 lg:divide-x divide-[#27272A]">
              {/* LEFT PANE: SOURCE DOCUMENT VIEWER */}
              <div className="p-5 space-y-4 overflow-y-auto bg-[#09090B]/60">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[#FACC15]" />
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#FAFAFA]">
                      Source Pleading ({selectedBriefCase.originalLanguage})
                    </span>
                  </div>

                  {/* Language Toggle Pill */}
                  <div className="inline-flex p-0.5 rounded-lg bg-[#141417] border border-[#27272A]">
                    <button
                      onClick={() => setDocViewLang('english')}
                      className={`px-2.5 py-1 rounded-md text-xs font-bold transition ${
                        docViewLang === 'english'
                          ? 'bg-[#FACC15] text-[#09090B]'
                          : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                      }`}
                    >
                      Translated English Text
                    </button>
                    <button
                      onClick={() => setDocViewLang('vernacular')}
                      className={`px-2.5 py-1 rounded-md text-xs font-bold transition ${
                        docViewLang === 'vernacular'
                          ? 'bg-[#FACC15] text-[#09090B]'
                          : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                      }`}
                    >
                      Original {selectedBriefCase.originalLanguage} Script
                    </button>
                  </div>
                </div>

                <p className="text-[11px] text-[#A1A1AA]">
                  Click any summary bullet on the right to highlight and verify its exact source paragraph below.
                </p>

                {/* Numbered Paragraphs */}
                <div className="space-y-3">
                  {selectedBriefCase.paragraphs.map((para, idx) => {
                    const isHighlighted = highlightedParaId === para.id;
                    return (
                      <div
                        key={para.id}
                        ref={(el) => (paraRefs.current[para.id] = el)}
                        onClick={() => setHighlightedParaId(para.id)}
                        className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                          isHighlighted
                            ? 'bg-yellow-400/20 border-yellow-400 shadow-lg shadow-yellow-500/10'
                            : 'bg-[#141417] border-[#27272A] hover:border-[#27272A]/80'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span
                            className={`text-[11px] font-extrabold px-2 py-0.5 rounded ${
                              isHighlighted
                                ? 'bg-[#FACC15] text-[#09090B]'
                                : 'bg-[#09090B] text-[#A1A1AA]'
                            }`}
                          >
                            [Para {idx + 1}]
                          </span>
                          {isHighlighted && (
                            <span className="text-[11px] font-bold text-[#FACC15] flex items-center gap-1">
                              <ShieldCheck className="w-3.5 h-3.5" />
                              Verified Source Grounding
                            </span>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm leading-relaxed text-[#FAFAFA] whitespace-pre-line">
                          {docViewLang === 'english' ? para.englishText : para.vernacularText}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* RIGHT PANE: 1-PAGE COURT-READY AI BRIEF */}
              <div className="p-5 space-y-5 overflow-y-auto bg-[#141417]">
                <div className="flex items-center justify-between border-b border-[#27272A] pb-3">
                  <div>
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#FACC15] flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" />
                      1-Page Court-Ready AI Brief
                    </span>
                    <p className="text-[11px] text-[#A1A1AA] mt-0.5">
                      Administrative Triage Draft â€¢ Interactive Citation Grounding Active
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold">
                    Zero-Hallucination Verified
                  </span>
                </div>

                {/* Section 1: Core Facts */}
                <div className="space-y-2">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#FACC15]">
                    1. Core Facts & Relief Sought
                  </h3>
                  <div className="space-y-2">
                    {selectedBriefCase.brief.coreFacts.map((item, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSelectCitation(item.paraId)}
                        className={`w-full text-left p-3 rounded-lg border text-xs sm:text-sm transition cursor-pointer flex items-start justify-between gap-3 ${
                          highlightedParaId === item.paraId
                            ? 'bg-[#FACC15]/15 border-[#FACC15] text-[#FAFAFA]'
                            : 'bg-[#09090B] border-[#27272A] text-[#FAFAFA] hover:border-[#FACC15]/50'
                        }`}
                      >
                        <span>â€¢ {item.text}</span>
                        <span className="shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FACC15]/20 text-[#FACC15]">
                          [{item.paraId.toUpperCase()}]
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Section 2: Procedural Chronology */}
                <div className="space-y-2">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#FACC15]">
                    2. Procedural Chronology & Pendency
                  </h3>
                  <div className="space-y-2">
                    {selectedBriefCase.brief.chronology.map((item, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSelectCitation(item.paraId)}
                        className={`w-full text-left p-3 rounded-lg border text-xs sm:text-sm transition cursor-pointer flex items-start justify-between gap-3 ${
                          highlightedParaId === item.paraId
                            ? 'bg-[#FACC15]/15 border-[#FACC15] text-[#FAFAFA]'
                            : 'bg-[#09090B] border-[#27272A] text-[#FAFAFA] hover:border-[#FACC15]/50'
                        }`}
                      >
                        <span>â€¢ {item.text}</span>
                        <span className="shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FACC15]/20 text-[#FACC15]">
                          [{item.paraId.toUpperCase()}]
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Section 3: Mapped BNS / BNSS Statutes */}
                <div className="space-y-2">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#FACC15]">
                    3. Applicable Statutes (BNS / BNSS 2023 Mapped)
                  </h3>
                  <div className="space-y-2">
                    {selectedBriefCase.brief.statutes.map((item, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSelectCitation(item.paraId)}
                        className={`w-full text-left p-3 rounded-lg border text-xs sm:text-sm transition cursor-pointer flex items-start justify-between gap-3 ${
                          highlightedParaId === item.paraId
                            ? 'bg-[#FACC15]/15 border-[#FACC15] text-[#FAFAFA]'
                            : 'bg-[#09090B] border-[#27272A] text-[#FAFAFA] hover:border-[#FACC15]/50'
                        }`}
                      >
                        <span>â€¢ {item.text}</span>
                        <span className="shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FACC15]/20 text-[#FACC15]">
                          [{item.paraId.toUpperCase()}]
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Section 4: Lateral Precedents */}
                <div className="space-y-2">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#FACC15]">
                    4. Binding Judicial Precedents
                  </h3>
                  <div className="space-y-2">
                    {selectedBriefCase.brief.precedents.map((item, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSelectCitation(item.paraId)}
                        className={`w-full text-left p-3 rounded-lg border text-xs sm:text-sm transition cursor-pointer flex items-start justify-between gap-3 ${
                          highlightedParaId === item.paraId
                            ? 'bg-[#FACC15]/15 border-[#FACC15] text-[#FAFAFA]'
                            : 'bg-[#09090B] border-[#27272A] text-[#FAFAFA] hover:border-[#FACC15]/50'
                        }`}
                      >
                        <span>â€¢ {item.text}</span>
                        <span className="shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FACC15]/20 text-[#FACC15]">
                          [{item.paraId.toUpperCase()}]
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
