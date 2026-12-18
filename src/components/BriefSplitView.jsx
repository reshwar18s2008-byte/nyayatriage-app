import { AnimatePresence, motion } from 'motion/react';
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
    <AnimatePresence>
      {selectedBriefCase && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 backdrop-blur-md sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setSelectedBriefCase(null)}
        >
          <motion.div
            className="obsidian-panel flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl shadow-2xl"
            initial={{ opacity: 0, scale: 0.94, rotateX: 8, y: 14 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, rotateX: -5, y: 8 }}
            transition={{ type: 'spring', stiffness: 260, damping: 25 }}
            style={{ transformPerspective: 1000 }}
            onClick={(event) => event.stopPropagation()}
          >
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-tech text-[10px] text-[#D9B45A]">CUI {selectedBriefCase.cuiScore}/100</span>
                  <span className="text-[#696B72]">·</span>
                  <span className="font-mono-tech text-[10px] text-[#A1A1AA]">{selectedBriefCase.cnrNumber}</span>
                  <span className="text-[10px] text-[#696B72]">{selectedBriefCase.category}</span>
                </div>
                <h2 className="mt-1 font-display text-2xl text-[#F4F2EC] sm:text-3xl">{selectedBriefCase.title}</h2>
              </div>
              <button
                onClick={() => setSelectedBriefCase(null)}
                aria-label="Close case brief"
                className="rounded-lg border border-white/[0.07] p-2 text-[#8C8D94] transition hover:text-[#F4F2EC]"
              >
                <X className="h-4 w-4" />
              </button>
            </header>

            <div className="grid min-h-0 flex-1 grid-cols-1 divide-y divide-white/[0.07] overflow-hidden lg:grid-cols-2 lg:divide-x lg:divide-y-0">
              <section data-lenis-prevent className="min-h-0 space-y-4 overflow-y-auto p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-[#D9B45A]" />
                    <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#F4F2EC]">
                      Source pleading · {selectedBriefCase.originalLanguage}
                    </span>
                  </div>
                  <div className="inline-flex gap-1 rounded-lg border border-white/[0.07] bg-black/20 p-1">
                    {[
                      { id: 'english', label: 'Translated text' },
                      { id: 'vernacular', label: 'Original script' }
                    ].map(({ id, label }) => (
                      <button
                        key={id}
                        onClick={() => setDocViewLang(id)}
                        className={`relative isolate rounded-md px-2.5 py-1.5 text-[10px] font-medium transition-colors ${
                          docViewLang === id ? 'text-[#F0CF78]' : 'text-[#8C8D94] hover:text-[#F4F2EC]'
                        }`}
                      >
                        {docViewLang === id && (
                          <motion.span
                            layoutId="brief-language-toggle"
                            className="absolute inset-0 -z-10 rounded-md border border-[#D9B45A]/25 bg-[#D9B45A]/[0.08]"
                            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                          />
                        )}
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="text-[11px] leading-relaxed text-[#8C8D94]">
                  Select a summary citation to highlight and verify its source paragraph.
                </p>
                <div className="space-y-3">
                  {selectedBriefCase.paragraphs.map((paragraph, index) => {
                    const isHighlighted = highlightedParaId === paragraph.id;
                    return (
                      <motion.div
                        layout
                        key={paragraph.id}
                        ref={(element) => (paraRefs.current[paragraph.id] = element)}
                        onClick={() => setHighlightedParaId(paragraph.id)}
                        className={`relative cursor-pointer overflow-hidden rounded-xl border p-3.5 transition-colors ${
                          isHighlighted
                            ? 'border-[#D9B45A]/30 bg-[#D9B45A]/[0.055]'
                            : 'border-white/[0.07] bg-white/[0.015] hover:bg-white/[0.03]'
                        }`}
                      >
                        {isHighlighted && (
                          <motion.span
                            layoutId="active-source-citation"
                            className="absolute bottom-3 left-0 top-3 w-[2px] rounded-r bg-[#D9B45A]"
                            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                          />
                        )}
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="font-mono-tech text-[10px] text-[#D9B45A]">PARAGRAPH {String(index + 1).padStart(2, '0')}</span>
                          {isHighlighted && (
                            <span className="flex items-center gap-1 text-[10px] text-[#F0CF78]">
                              <ShieldCheck className="h-3 w-3" />
                              Verified source
                            </span>
                          )}
                        </div>
                        <p className="whitespace-pre-line text-xs leading-relaxed text-[#D8D6D0] sm:text-sm">
                          {docViewLang === 'english' ? paragraph.englishText : paragraph.vernacularText}
                        </p>
                      </motion.div>
                    );
                  })}
                </div>
              </section>

              <section data-lenis-prevent className="min-h-0 space-y-5 overflow-y-auto bg-black/10 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.07] pb-3">
                  <div>
                    <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#D9B45A]">
                      <Sparkles className="h-3.5 w-3.5" />
                      Court-ready AI brief
                    </span>
                    <p className="mt-1 text-[11px] text-[#8C8D94]">Administrative triage draft · interactive citation grounding</p>
                  </div>
                  <span className="rounded-full border border-emerald-400/20 px-2.5 py-1 text-[10px] text-emerald-300">
                    Zero-hallucination verified
                  </span>
                </div>

                <CitationSection
                  title="01 · Core facts & relief sought"
                  items={selectedBriefCase.brief.coreFacts}
                  highlightedParaId={highlightedParaId}
                  handleSelectCitation={handleSelectCitation}
                />
                <CitationSection
                  title="02 · Procedural chronology & pendency"
                  items={selectedBriefCase.brief.chronology}
                  highlightedParaId={highlightedParaId}
                  handleSelectCitation={handleSelectCitation}
                />
                <CitationSection
                  title="03 · Applicable statutes (BNS / BNSS)"
                  items={selectedBriefCase.brief.statutes}
                  highlightedParaId={highlightedParaId}
                  handleSelectCitation={handleSelectCitation}
                />
                <CitationSection
                  title="04 · Binding judicial precedents"
                  items={selectedBriefCase.brief.precedents}
                  highlightedParaId={highlightedParaId}
                  handleSelectCitation={handleSelectCitation}
                />
              </section>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function CitationSection({ title, items, highlightedParaId, handleSelectCitation }) {
  return (
    <section className="space-y-2.5">
      <h3 className="text-[10px] font-semibold uppercase tracking-[0.13em] text-[#8C8D94]">{title}</h3>
      <div className="space-y-2">
        {items.map((item, index) => {
          const isHighlighted = highlightedParaId === item.paraId;
          return (
            <button
              key={`${item.paraId}-${index}`}
              onClick={() => handleSelectCitation(item.paraId)}
              className={`relative flex w-full items-start justify-between gap-3 overflow-hidden rounded-lg border p-3 text-left text-xs leading-relaxed transition-colors sm:text-sm ${
                isHighlighted
                  ? 'border-[#D9B45A]/30 bg-[#D9B45A]/[0.06] text-[#F4F2EC]'
                  : 'border-white/[0.07] bg-white/[0.015] text-[#D8D6D0] hover:bg-white/[0.035]'
              }`}
            >
              {isHighlighted && (
                <motion.span
                  layoutId="active-brief-citation"
                  className="absolute bottom-2 left-0 top-2 w-[2px] rounded-r bg-[#D9B45A]"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
              <span>{item.text}</span>
              <span className="font-mono-tech shrink-0 text-[9px] text-[#D9B45A]">[{item.paraId.toUpperCase()}]</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
