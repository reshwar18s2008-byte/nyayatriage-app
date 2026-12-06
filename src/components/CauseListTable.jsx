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
          <section className="space-y-4">
            {/* Control Bar */}
            <div className="bg-[#141417] border border-[#27272A] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                {/* AI Priority vs Chronological FIFO Toggle */}
                <div className="flex items-center gap-2 bg-[#09090B] p-1 rounded-lg border border-[#27272A]">
                  <button
                    onClick={() => setSortMode('ai')}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold transition ${
                      sortMode === 'ai'
                        ? 'bg-[#FACC15] text-[#09090B]'
                        : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                    }`}
                  >
                    AI CUI Priority Order
                  </button>
                  <button
                    onClick={() => setSortMode('fifo')}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold transition ${
                      sortMode === 'fifo'
                        ? 'bg-[#27272A] text-[#FAFAFA]'
                        : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                    }`}
                  >
                    Traditional FIFO Order
                  </button>
                </div>

                {/* Group Batch Clusters Toggle */}
                <button
                  onClick={() => setGroupClusters((prev) => !prev)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold border transition ${
                    groupClusters
                      ? 'bg-[#FACC15]/15 text-[#FACC15] border-[#FACC15]'
                      : 'bg-[#09090B] text-[#A1A1AA] border-[#27272A] hover:text-[#FAFAFA]'
                  }`}
                >
                  <Layers className="w-4 h-4" />
                  Group Batch Clusters: {groupClusters ? 'ON' : 'OFF'}
                </button>
              </div>

              {/* Judge Approve & Publish Action */}
              <button
                onClick={() => setShowPublishModal(true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#FACC15] hover:bg-[#EAB308] text-[#09090B] font-extrabold text-xs sm:text-sm shadow-lg shadow-yellow-500/15 transition cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 stroke-[2.5]" />
                Approve & Publish Cause List
              </button>
            </div>

            {/* Banner explaining sort difference */}
            {sortMode === 'fifo' && (
              <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg px-4 py-2.5 flex items-center gap-3 text-xs text-orange-200">
                <Info className="w-4 h-4 text-orange-400 shrink-0" />
                <span>
                  <strong>Comparison Mode (Legacy FIFO):</strong> Cases are currently sorted purely by filing age. Notice how urgent Bail/Custody matters and incomplete high-risk files mix together without readiness filtering. Switch back to <strong>AI CUI Priority Order</strong> for intelligent triage.
                </span>
              </div>
            )}

            {/* CLUSTERED VIEW */}
            {groupClusters && clusteredViewData ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-[#FACC15] flex items-center gap-2">
                    <Layers className="w-4 h-4" />
                    Semantic Batch Disposal Clusters ({Object.keys(clusteredViewData.batches).length} Active Batches)
                  </h2>
                  <span className="text-xs text-[#A1A1AA]">
                    Resolving connected matters together saves ~14 mins per case
                  </span>
                </div>

                {Object.entries(clusteredViewData.batches).map(([batchName, batchCases]) => {
                  const isOpen = !!expandedClusters[batchName];
                  const batchMins = batchCases.reduce((s, c) => s + c.estimatedMinutes, 0);
                  const savedMins = Math.round(batchMins * 0.45);
                  return (
                    <div
                      key={batchName}
                      className="bg-[#141417] border border-[#FACC15]/40 rounded-xl overflow-hidden"
                    >
                      <button
                        onClick={() =>
                          setExpandedClusters((prev) => ({
                            ...prev,
                            [batchName]: !prev[batchName]
                          }))
                        }
                        className="w-full px-4 py-3.5 bg-[#FACC15]/10 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-[#FACC15]/15 transition"
                      >
                        <div className="flex items-center gap-3">
                          {isOpen ? (
                            <ChevronDown className="w-5 h-5 text-[#FACC15]" />
                          ) : (
                            <ChevronRight className="w-5 h-5 text-[#FACC15]" />
                          )}
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-sm sm:text-base text-[#FAFAFA]">
                                {batchName}
                              </span>
                              <span className="px-2 py-0.5 text-[11px] font-extrabold rounded bg-[#FACC15] text-[#09090B]">
                                {batchCases.length} Connected Cases
                              </span>
                            </div>
                            <p className="text-xs text-[#A1A1AA] mt-0.5">
                              Common Legal Question & Statutory Issue â€¢ Single-Session Batch Hearing
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-xs">
                          <span className="px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-bold">
                            Est. Time Saved: {savedMins} mins
                          </span>
                        </div>
                      </button>

                      {isOpen && (
                        <div className="divide-y divide-[#27272A]">
                          {batchCases.map((c, idx) => (
                            <CaseRow
                              key={c.id}
                              caseItem={c}
                              index={idx + 1}
                              activeTooltipId={activeTooltipId}
                              setActiveTooltipId={setActiveTooltipId}
                              onOpenBrief={openBriefModal}
                              onBump={handleBumpToTop}
                              onDefer={handleDeferSlot}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Remaining Non-Clustered Cases */}
                <div className="pt-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#A1A1AA] mb-3">
                    Individual Prioritized Cases ({clusteredViewData.standalone.length})
                  </h3>
                  <div className="bg-[#141417] border border-[#27272A] rounded-xl divide-y divide-[#27272A]">
                    {clusteredViewData.standalone.map((c, idx) => (
                      <CaseRow
                        key={c.id}
                        caseItem={c}
                        index={idx + 1}
                        activeTooltipId={activeTooltipId}
                        setActiveTooltipId={setActiveTooltipId}
                        onOpenBrief={openBriefModal}
                        onBump={handleBumpToTop}
                        onDefer={handleDeferSlot}
                      />
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* STANDARD FLAT QUEUE */
              <div className="bg-[#141417] border border-[#27272A] rounded-xl overflow-hidden">
                {filteredCases.length === 0 ? (
                  <div className="p-12 text-center">
                    <p className="text-sm font-semibold text-[#FAFAFA]">
                      No case files match your current search or filter criteria.
                    </p>
                    <button
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedLang('All');
                        setSelectedCategory('All');
                      }}
                      className="mt-3 px-4 py-2 rounded-lg bg-[#FACC15] text-[#09090B] text-xs font-bold"
                    >
                      Clear All Filters
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-[#27272A]">
                    {filteredCases.map((c, idx) => (
                      <CaseRow
                        key={c.id}
                        caseItem={c}
                        index={idx + 1}
                        activeTooltipId={activeTooltipId}
                        setActiveTooltipId={setActiveTooltipId}
                        onOpenBrief={openBriefModal}
                        onBump={handleBumpToTop}
                        onDefer={handleDeferSlot}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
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
    <div className="p-4 hover:bg-[#1c1c21] transition flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      {/* Left Metadata & Title */}
      <div className="flex items-start gap-3.5 flex-1 min-w-0">
        {/* Rank Badge */}
        <div
          className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0 mt-0.5 ${
            isUrgent
              ? 'bg-[#FACC15] text-[#09090B]'
              : 'bg-[#09090B] border border-[#27272A] text-[#A1A1AA]'
          }`}
        >
          #{index}
        </div>

        <div className="space-y-1.5 min-w-0 flex-1">
          {/* Top Tags Line */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono font-bold text-[#FACC15]">
              {caseItem.cnrNumber}
            </span>
            <span className="px-2 py-0.5 text-[11px] font-semibold rounded bg-[#09090B] border border-[#27272A] text-[#FAFAFA]">
              {caseItem.category}
            </span>
            <span className="px-2 py-0.5 text-[11px] font-semibold rounded bg-[#09090B] border border-[#27272A] text-[#A1A1AA]">
              {caseItem.originalLanguage}
            </span>

            {caseItem.clusterTag && (
              <span className="px-2 py-0.5 text-[11px] font-extrabold rounded bg-[#FACC15]/15 text-[#FACC15] border border-[#FACC15]/40">
                {caseItem.clusterTag}
              </span>
            )}

            {caseItem.manualBump !== 0 && (
              <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-blue-500/15 text-blue-300 border border-blue-500/30">
                Judge Adjusted
              </span>
            )}
          </div>

          {/* Case Title */}
          <h3 className="text-sm sm:text-base font-bold text-[#FAFAFA] truncate">
            {caseItem.title}
          </h3>

          {/* Bottom Metrics Line */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#A1A1AA]">
            <span>
              Filed: <strong className="text-[#FAFAFA]">{caseItem.filingDate}</strong> ({caseItem.pendencyDays} days pending)
            </span>
            <span>
              Est. Slot: <strong className="text-[#FAFAFA]">{caseItem.estimatedMinutes} mins</strong>
            </span>
            {isHighRisk ? (
              <span className="text-orange-400 font-bold flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                {caseItem.adjournmentRisk}% Adjournment Risk
              </span>
            ) : (
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Ready ({100 - caseItem.adjournmentRisk}% Readiness)
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right Score & Action Controls */}
      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        {/* CUI Score Pill with Interactive Breakdown Popover */}
        <CuiScoreModal
          caseItem={caseItem}
          showBreakdown={showBreakdown}
          onToggle={() => setActiveTooltipId(showBreakdown ? null : caseItem.id)}
          onClose={() => setActiveTooltipId(null)}
        />

        {/* 1-Page AI Brief Trigger */}
        <button
          onClick={() => onOpenBrief(caseItem)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FACC15] hover:bg-[#EAB308] text-[#09090B] text-xs font-extrabold transition cursor-pointer"
        >
          <FileText className="w-3.5 h-3.5 stroke-[2.5]" />
          1-Page AI Brief
        </button>

        {/* Human-in-the-Loop Override Buttons */}
        <div className="inline-flex rounded-lg bg-[#09090B] border border-[#27272A] overflow-hidden">
          <button
            onClick={() => onBump(caseItem)}
            className="p-2 text-[#A1A1AA] hover:text-[#FACC15] hover:bg-[#141417] transition cursor-pointer"
            title="Bump to Top Priority"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
          <div className="w-px bg-[#27272A]" />
          <button
            onClick={() => onDefer(caseItem)}
            className="p-2 text-[#A1A1AA] hover:text-orange-400 hover:bg-[#141417] transition cursor-pointer"
            title="Defer Hearing Slot"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
