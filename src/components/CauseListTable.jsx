import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FileText,
  Info,
  Layers,
  ShieldCheck
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import CuiScoreModal from './CuiScoreModal.jsx';

export default function CauseListTable({
  activeTab,
  filteredCases,
  groupClusters,
  setGroupClusters,
  clusteredViewData,
  expandedClusters,
  setExpandedClusters,
  sortMode,
  setSortMode,
  setShowPublishModal,
  activeTooltipId,
  setActiveTooltipId,
  openBriefModal,
  handleBumpToTop,
  handleDeferSlot,
  setSearchQuery,
  setSelectedLang,
  setSelectedCategory
}) {
  return (
    <>
      {activeTab === 'triage' && (
        <section className="space-y-5">
          <div className="obsidian-panel flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1 rounded-xl border border-white/[0.07] bg-black/20 p-1">
                {[
                  { id: 'ai', label: 'AI CUI Priority Order' },
                  { id: 'fifo', label: 'Traditional FIFO Order' }
                ].map(({ id, label }) => (
                  <button
                    key={id}
                    onClick={() => setSortMode(id)}
                    className={`relative isolate rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                      sortMode === id ? 'text-[#09090B]' : 'text-[#8C8D94] hover:text-[#F4F2EC]'
                    }`}
                  >
                    {sortMode === id && (
                      <motion.span
                        layoutId="active-sort-mode"
                        className="absolute inset-0 -z-10 rounded-lg bg-[#D9B45A]"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      />
                    )}
                    {label}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setGroupClusters((previous) => !previous)}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                  groupClusters
                    ? 'border-[#D9B45A]/35 bg-[#D9B45A]/[0.08] text-[#F0CF78]'
                    : 'border-white/[0.07] text-[#8C8D94] hover:text-[#F4F2EC]'
                }`}
              >
                <Layers className="h-4 w-4" />
                Group Batch Clusters {groupClusters ? '· ON' : '· OFF'}
              </button>
            </div>
            <button
              onClick={() => setShowPublishModal(true)}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#D9B45A] px-4 py-2.5 text-xs font-extrabold text-[#09090B] transition hover:bg-[#F0CF78] sm:text-sm"
            >
              <ShieldCheck className="h-4 w-4" />
              Approve &amp; Publish Cause List
            </button>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {sortMode === 'fifo' && (
              <motion.div
                key="fifo-banner"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="flex items-start gap-3 rounded-xl border border-orange-400/20 bg-orange-400/[0.05] px-4 py-3 text-xs text-orange-100/80"
              >
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-orange-300" />
                <span>
                  <strong className="text-orange-200">Comparison Mode · Legacy FIFO:</strong> Cases are ordered by filing age. Switch back to AI CUI Priority Order for urgency and readiness triage.
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait" initial={false}>
            {groupClusters && clusteredViewData ? (
              <motion.div
                key="clustered-case-list"
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="space-y-6"
              >
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D9B45A]">Batch intelligence</p>
                    <h2 className="mt-1 font-display text-2xl text-[#F4F2EC]">
                      Semantic disposal clusters <span className="font-mono-tech text-sm text-[#8C8D94]">/{Object.keys(clusteredViewData.batches).length}</span>
                    </h2>
                  </div>
                  <span className="text-xs text-[#8C8D94]">Connected matters · fewer repetitive hearings</span>
                </div>

                {Object.entries(clusteredViewData.batches).map(([batchName, batchCases]) => {
                  const isOpen = !!expandedClusters[batchName];
                  const batchMins = batchCases.reduce((sum, item) => sum + item.estimatedMinutes, 0);
                  const savedMins = Math.round(batchMins * 0.45);
                  return (
                    <motion.div layout key={batchName} className="obsidian-panel overflow-hidden rounded-2xl">
                      <button
                        onClick={() =>
                          setExpandedClusters((previous) => ({
                            ...previous,
                            [batchName]: !previous[batchName]
                          }))
                        }
                        className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-4 text-left transition hover:bg-white/[0.02] sm:px-5"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {isOpen ? (
                            <ChevronDown className="h-4 w-4 shrink-0 text-[#D9B45A]" />
                          ) : (
                            <ChevronRight className="h-4 w-4 shrink-0 text-[#D9B45A]" />
                          )}
                          <div>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                              <span className="font-display text-xl text-[#F4F2EC]">{batchName}</span>
                              <span className="font-mono-tech text-[10px] text-[#8C8D94]">{batchCases.length} connected files</span>
                            </div>
                            <p className="mt-1 text-[11px] text-[#8C8D94]">Common legal question · single-session batch hearing</p>
                          </div>
                        </div>
                        <span className="font-mono-tech text-[11px] text-emerald-300">~{savedMins} min bench time saved</span>
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            key="batch-rows"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="border-t border-white/[0.07]">
                              {batchCases.map((caseItem, index) => (
                                <CaseRow
                                  key={caseItem.id}
                                  caseItem={caseItem}
                                  index={index + 1}
                                  activeTooltipId={activeTooltipId}
                                  setActiveTooltipId={setActiveTooltipId}
                                  onOpenBrief={openBriefModal}
                                  onBump={handleBumpToTop}
                                  onDefer={handleDeferSlot}
                                />
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}

                <div>
                  <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8C8D94]">
                    Individual prioritized cases <span className="font-mono-tech">· {clusteredViewData.standalone.length}</span>
                  </h3>
                  <div className="divide-y divide-white/[0.07]">
                    {clusteredViewData.standalone.map((caseItem, index) => (
                      <CaseRow
                        key={caseItem.id}
                        caseItem={caseItem}
                        index={index + 1}
                        activeTooltipId={activeTooltipId}
                        setActiveTooltipId={setActiveTooltipId}
                        onOpenBrief={openBriefModal}
                        onBump={handleBumpToTop}
                        onDefer={handleDeferSlot}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="flat-case-list"
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="divide-y divide-white/[0.07]"
              >
                {filteredCases.length === 0 ? (
                  <div className="obsidian-panel rounded-2xl p-12 text-center">
                    <p className="text-sm font-semibold text-[#F4F2EC]">
                      No case files match your current search or filter criteria.
                    </p>
                    <button
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedLang('All');
                        setSelectedCategory('All');
                      }}
                      className="mt-4 rounded-lg border border-[#D9B45A]/30 px-4 py-2 text-xs font-semibold text-[#F0CF78] transition hover:bg-[#D9B45A]/[0.08]"
                    >
                      Clear all filters
                    </button>
                  </div>
                ) : (
                  filteredCases.map((caseItem, index) => (
                    <CaseRow
                      key={caseItem.id}
                      caseItem={caseItem}
                      index={index + 1}
                      activeTooltipId={activeTooltipId}
                      setActiveTooltipId={setActiveTooltipId}
                      onOpenBrief={openBriefModal}
                      onBump={handleBumpToTop}
                      onDefer={handleDeferSlot}
                    />
                  ))
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      )}
    </>
  );
}

function CaseRow({
  caseItem,
  index,
  activeTooltipId,
  setActiveTooltipId,
  onOpenBrief,
  onBump,
  onDefer
}) {
  const isUrgent = caseItem.cuiScore >= 80;
  const isHighRisk = caseItem.adjournmentRisk >= 70;
  const showBreakdown = activeTooltipId === caseItem.id;

  return (
    <motion.div
      layout="position"
      initial={false}
      whileHover={{ x: 4 }}
      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
      className="group flex flex-col justify-between gap-4 border-b border-white/[0.07] py-5 transition-colors last:border-b-0 hover:bg-white/[0.015] lg:flex-row lg:items-center"
    >
      <div className="flex min-w-0 flex-1 items-start gap-4">
        <span className={`font-mono-tech mt-1 w-7 shrink-0 text-right text-xs ${isUrgent ? 'text-[#F0CF78]' : 'text-[#696B72]'}`}>
          {String(index).padStart(2, '0')}
        </span>
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="font-mono-tech text-[11px] text-[#D9B45A]">{caseItem.cnrNumber}</span>
            <span className="text-[10px] text-[#A1A1AA]">{caseItem.category}</span>
            <span className="text-[10px] text-[#696B72]">{caseItem.originalLanguage}</span>
            {caseItem.clusterTag && <span className="text-[10px] text-[#D9B45A]">{caseItem.clusterTag}</span>}
            {caseItem.manualBump !== 0 && <span className="text-[10px] text-sky-300">Judge adjusted</span>}
          </div>
          <h3 className="truncate text-sm font-medium text-[#F4F2EC] sm:text-base">{caseItem.title}</h3>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#8C8D94]">
            <span>Filed: <strong className="font-mono-tech font-normal text-[#C3C2BC]">{caseItem.filingDate}</strong></span>
            <span><strong className="font-mono-tech font-normal text-[#C3C2BC]">{caseItem.pendencyDays}</strong> days pending</span>
            <span>Slot: <strong className="font-mono-tech font-normal text-[#C3C2BC]">{caseItem.estimatedMinutes} min</strong></span>
            {isHighRisk ? (
              <span className="flex items-center gap-1 text-orange-300">
                <AlertTriangle className="h-3 w-3" />
                <span className="font-mono-tech">{caseItem.adjournmentRisk}%</span> adjournment risk
              </span>
            ) : (
              <span className="flex items-center gap-1 text-emerald-300">
                <CheckCircle2 className="h-3 w-3" />
                <span className="font-mono-tech">{100 - caseItem.adjournmentRisk}%</span> readiness
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pl-11 lg:pl-0">
        <CuiScoreModal
          caseItem={caseItem}
          showBreakdown={showBreakdown}
          onToggle={() => setActiveTooltipId(showBreakdown ? null : caseItem.id)}
          onClose={() => setActiveTooltipId(null)}
        />
        <button
          onClick={() => onOpenBrief(caseItem)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9B45A]/25 px-3 py-2 text-xs font-semibold text-[#F0CF78] transition hover:bg-[#D9B45A]/[0.08]"
        >
          <FileText className="h-3.5 w-3.5" />
          1-Page AI Brief
        </button>
        <div className="inline-flex overflow-hidden rounded-lg border border-white/[0.07]">
          <button
            onClick={() => onBump(caseItem)}
            className="p-2 text-[#8C8D94] transition hover:bg-white/[0.04] hover:text-[#F0CF78]"
            title="Bump to Top Priority"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
          <span className="w-px bg-white/[0.07]" />
          <button
            onClick={() => onDefer(caseItem)}
            className="p-2 text-[#8C8D94] transition hover:bg-white/[0.04] hover:text-orange-300"
            title="Defer Hearing Slot"
          >
            <ArrowDown className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
