import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  FileText,
  Folder,
  List,
  RotateCcw,
  Search,
  ShieldCheck,
  X
} from 'lucide-react';
import { CATEGORIES, LANGUAGES } from '../data/mockCases.js';
import {
  getCaseFolder,
  getCaseStatus,
  getCaseTier,
  getFolderSummaryCounts,
  groupCasesByFolder,
  organizeCases,
  paginateCases
} from '../utils/caseOrganizer.js';
import CuiScoreModal from './CuiScoreModal.jsx';

export default function CauseListTable({
  activeTab,
  filteredCases,
  setShowPublishModal,
  activeTooltipId,
  setActiveTooltipId,
  openBriefModal,
  handleBumpToTop,
  handleDeferSlot,
  setSearchQuery,
  searchQuery,
  selectedLang,
  setSelectedLang,
  selectedCategory,
  setSelectedCategory,
  caseStatusMap = {}
}) {
  const [activeTabKey, setActiveTabKey] = useState('All');
  const [viewMode, setViewMode] = useState('List');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortMode, setSortMode] = useState('AI_CUI');
  const [expandedFolders, setExpandedFolders] = useState({});
  const [folderLimit, setFolderLimit] = useState({});

  const withStatus = useMemo(() => (Array.isArray(filteredCases) ? filteredCases.map((caseItem) => ({
    ...caseItem,
    status: caseStatusMap[caseItem.id] || caseItem.status
  })) : []), [filteredCases, caseStatusMap]);

  const counts = useMemo(() => getFolderSummaryCounts(withStatus), [withStatus]);
  const statusFilter = activeTabKey === 'Approved' ? 'APPROVED'
    : activeTabKey === 'Deferred' ? 'DEFERRED'
      : activeTabKey === 'Batch Clusters' ? 'BATCHABLE'
        : 'All';
  const tierFilter = activeTabKey === 'Critical' ? 'CRITICAL'
    : activeTabKey === 'High Priority' ? 'HIGH'
      : activeTabKey === 'Routine' ? 'ROUTINE'
        : 'All';

  const organized = useMemo(() => organizeCases(withStatus, {
    tier: tierFilter,
    language: selectedLang,
    status: statusFilter,
    query: searchQuery,
    sortMode,
    folder: 'All',
    batchKey: ''
  }).filter((caseItem) => selectedCategory === 'All' || caseItem.category === selectedCategory),
  [withStatus, tierFilter, selectedLang, statusFilter, searchQuery, sortMode, selectedCategory]);

  const pagination = paginateCases(organized, page, pageSize);

  const resetFilters = () => {
    setActiveTabKey('All');
    setPage(1);
    setSearchQuery('');
    setSelectedLang('All');
    setSelectedCategory('All');
  };
  const filterActive = activeTabKey !== 'All' || searchQuery || selectedLang !== 'All' || selectedCategory !== 'All';

  const tabs = [
    ['All', `All Files (${counts.All})`],
    ['Critical', `Critical (${counts.Critical})`],
    ['High Priority', `High Priority (${counts.High})`],
    ['Routine', `Routine (${counts.Routine})`],
    ['Batch Clusters', `Batch Clusters (${counts.Batchable})`],
    ['Approved', `Approved (${counts.Approved})`],
    ['Deferred', `Deferred (${counts.Deferred})`]
  ];

  if (activeTab !== 'triage') return null;

  return (
    <section id="cause-list-stage" className="scroll-mt-36 space-y-4">
      <div className="obsidian-panel rounded-2xl p-3 sm:p-4">
        <div data-lenis-prevent className="flex gap-1 overflow-x-auto border-b border-white/[0.07] pb-2 no-scrollbar">
          {tabs.map(([id, label]) => (
            <button
              key={id}
              onClick={() => { setActiveTabKey(id); setPage(1); }}
              aria-pressed={activeTabKey === id}
              className={`relative isolate shrink-0 rounded-lg px-3 py-2 text-[10px] font-semibold transition-colors ${
                activeTabKey === id ? 'text-[#F3DAA0]' : 'text-[#858791] hover:text-[#F5F2EA]'
              }`}
            >
              {activeTabKey === id && (
                <motion.span layoutId="organizer-tab" className="absolute inset-0 -z-10 rounded-lg border border-[#DEC06B]/20 bg-[#DEC06B]/[0.09]" transition={{ type: 'spring', stiffness: 440, damping: 34 }} />
              )}
              {label}
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-col gap-2 xl:flex-row xl:items-center">
          <div className="flex w-full items-center gap-0.5 overflow-x-auto rounded-xl border border-white/[0.07] bg-black/20 p-1 no-scrollbar xl:w-auto">
            {[
              ['AI_CUI', 'AI CUI Order'],
              ['FIFO_OLDEST', 'Traditional FIFO'],
              ['BATCHABLE', 'Batch Clusters']
            ].map(([id, label]) => {
              const active = id === 'BATCHABLE' ? activeTabKey === 'Batch Clusters' : sortMode === id;
              return (
                <button
                  key={id}
                  onClick={() => {
                    if (id === 'BATCHABLE') { setActiveTabKey('Batch Clusters'); setPage(1); }
                    else { setSortMode(id); setPage(1); }
                  }}
                  className={`relative isolate shrink-0 rounded-lg px-3 py-2 text-[10px] font-semibold ${active ? 'text-[#F3DAA0]' : 'text-[#858791] hover:text-[#F5F2EA]'}`}
                >
                  {active && <motion.span layoutId="organizer-sort" className="absolute inset-0 -z-10 rounded-lg border border-[#DEC06B]/20 bg-[#DEC06B]/[0.09]" />}
                  {label}
                </button>
              );
            })}
          </div>

          <div className="relative min-w-[180px] flex-1">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#777982]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => { setSearchQuery(event.target.value); setPage(1); }}
              placeholder="Search CNR, title, party, folder…"
              className="w-full rounded-xl border border-white/[0.07] bg-black/20 py-2.5 pl-9 pr-9 text-[10px] text-[#F5F2EA] outline-none focus:border-[#DEC06B]/35"
            />
            {searchQuery && (
              <button onClick={() => { setSearchQuery(''); setPage(1); }} aria-label="Clear search" className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[#777982] hover:text-[#F3DAA0]"><X className="h-3.5 w-3.5" /></button>
            )}
          </div>

          <select value={selectedCategory} onChange={(event) => { setSelectedCategory(event.target.value); setPage(1); }} className="rounded-xl border border-white/[0.07] bg-[#0B0C0F] px-3 py-2.5 text-[10px] text-[#C8C6BF] outline-none" aria-label="Category">
            <option value="All">Category: All</option>
            {CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
          <select value={selectedLang} onChange={(event) => { setSelectedLang(event.target.value); setPage(1); }} className="rounded-xl border border-white/[0.07] bg-[#0B0C0F] px-3 py-2.5 text-[10px] text-[#C8C6BF] outline-none" aria-label="Language">
            <option value="All">Language: All</option>
            {LANGUAGES.map((language) => <option key={language} value={language}>{language}</option>)}
          </select>

          <div className="flex items-center rounded-xl border border-white/[0.07] bg-black/20 p-1">
            {[
              ['List', List],
              ['Folders', Folder]
            ].map(([id, Icon]) => (
              <button key={id} onClick={() => setViewMode(id)} className={`relative isolate flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[9px] ${viewMode === id ? 'text-[#F3DAA0]' : 'text-[#858791]'}`}>
                {viewMode === id && <motion.span layoutId="organizer-view" className="absolute inset-0 -z-10 rounded-lg bg-[#DEC06B]/[0.09]" />}
                <Icon className="h-3 w-3" />{id}
              </button>
            ))}
          </div>
          {filterActive && (
            <button onClick={resetFilters} className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/[0.07] px-3 py-2.5 text-[9px] text-[#A1A1AA] hover:text-[#F3DAA0]"><RotateCcw className="h-3 w-3" />Reset Filters</button>
          )}
          <button onClick={() => setShowPublishModal(true)} className="shimmer-cta inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#DEC06B] px-4 py-2.5 text-[10px] font-bold text-[#18140B]"><ShieldCheck className="h-3.5 w-3.5" />Approve &amp; Publish</button>
        </div>
      </div>

      {organized.length === 0 ? (
        <div className="obsidian-panel rounded-2xl p-10 text-center">
          <p className="font-display text-xl text-[#F4F2EC]">No case files match these filters</p>
          <p className="mt-2 text-xs text-[#777982]">Try removing a tier, language, category, or search term.</p>
          <button onClick={resetFilters} className="mt-4 rounded-lg border border-[#D9B45A]/30 px-4 py-2 text-xs font-semibold text-[#F0CF78]">Reset All Filters</button>
        </div>
      ) : viewMode === 'Folders' ? (
        <FoldersView
          cases={organized}
          expandedFolders={expandedFolders}
          setExpandedFolders={setExpandedFolders}
          folderLimit={folderLimit}
          setFolderLimit={setFolderLimit}
          activeTooltipId={activeTooltipId}
          setActiveTooltipId={setActiveTooltipId}
          openBriefModal={openBriefModal}
          handleBumpToTop={handleBumpToTop}
          handleDeferSlot={handleDeferSlot}
        />
      ) : (
        <div className="obsidian-panel overflow-hidden rounded-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-3">
            <span className="text-[10px] text-[#8C8D94]">Showing <strong className="font-mono-tech text-[#C9C7BE]">{pagination.totalItems ? pagination.start + 1 : 0}–{pagination.end}</strong> of <strong className="font-mono-tech text-[#C9C7BE]">{pagination.totalItems}</strong> files</span>
            <div className="flex items-center gap-2">
              <span className="text-[9px] text-[#777982]">Rows</span>
              {[10, 20, 50].map((size) => (
                <button key={size} onClick={() => { setPageSize(size); setPage(1); }} className={`rounded-md border px-2 py-1 font-mono-tech text-[9px] ${pageSize === size ? 'border-[#DEC06B]/30 text-[#F3DAA0]' : 'border-white/[0.07] text-[#777982]'}`}>{size}</button>
              ))}
            </div>
          </div>
          <AnimatePresence mode="popLayout" initial={false}>
            {pagination.items.map((caseItem, index) => (
              <CaseRow key={caseItem.id} caseItem={caseItem} index={pagination.start + index + 1} activeTooltipId={activeTooltipId} setActiveTooltipId={setActiveTooltipId} onOpenBrief={openBriefModal} onBump={handleBumpToTop} onDefer={handleDeferSlot} />
            ))}
          </AnimatePresence>
          <Pagination page={pagination.currentPage} totalPages={pagination.totalPages} onPage={setPage} />
        </div>
      )}
    </section>
  );
}

function FoldersView({ cases, expandedFolders, setExpandedFolders, folderLimit, setFolderLimit, ...rowProps }) {
  const groups = groupCasesByFolder(cases);
  const allExpanded = groups.every((group) => expandedFolders[group.id] !== undefined ? expandedFolders[group.id] : group === groups[0]);
  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <button onClick={() => setExpandedFolders(Object.fromEntries(groups.map((group, index) => [group.id, allExpanded ? false : index === 0])))} className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.07] px-3 py-2 text-[9px] text-[#A1A1AA]">
          {allExpanded ? <ChevronRight className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}{allExpanded ? 'Collapse All' : 'Expand All'}
        </button>
      </div>
      {groups.map((group, index) => {
        const open = expandedFolders[group.id] ?? (index === 0);
        const limit = folderLimit[group.id] || 10;
        return (
          <motion.div layout key={group.id} className="obsidian-panel overflow-hidden rounded-2xl">
            <button onClick={() => setExpandedFolders((prev) => ({ ...prev, [group.id]: !open }))} className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left">
              <div className="flex min-w-0 items-center gap-3">
                {open ? <ChevronDown className="h-4 w-4 text-[#D9B45A]" /> : <ChevronRight className="h-4 w-4 text-[#D9B45A]" />}
                <Folder className="h-4 w-4 text-[#777982]" />
                <div className="min-w-0">
                  <h3 className="truncate font-display text-lg text-[#F4F2EC]">{group.label}</h3>
                  <p className="mt-1 text-[9px] text-[#777982]">{group.count} files · Critical {group.criticalCount} · Avg CUI <span className="font-mono-tech text-[#D9B45A]">{group.avgCui.toFixed(1)}</span></p>
                </div>
              </div>
              {group.criticalCount > 0 && <span className="rounded-full border border-[#F06449]/20 bg-[#F06449]/[0.07] px-2 py-1 font-mono-tech text-[9px] text-[#F06449]">{group.criticalCount} critical</span>}
            </button>
            <AnimatePresence initial={false}>
              {open && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <div className="border-t border-white/[0.07]">
                    {group.items.slice(0, limit).map((caseItem, itemIndex) => <CaseRow key={caseItem.id} caseItem={caseItem} index={itemIndex + 1} {...rowProps} />)}
                    {group.items.length > limit && (
                      <button onClick={() => setFolderLimit((prev) => ({ ...prev, [group.id]: limit + 10 }))} className="w-full border-t border-white/[0.07] py-3 text-[10px] font-semibold text-[#D9B45A]">Show more ({group.items.length - limit} remaining)</button>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}

function Pagination({ page, totalPages, onPage }) {
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1).filter((value) => value === 1 || value === totalPages || Math.abs(value - page) <= 1);
  return (
    <div className="flex items-center justify-center gap-1 border-t border-white/[0.07] px-3 py-3">
      <button disabled={page === 1} onClick={() => onPage(page - 1)} className="rounded-lg border border-white/[0.07] px-3 py-2 text-[9px] text-[#A1A1AA] disabled:opacity-35">Prev</button>
      {pages.map((value, index) => (
        <span key={value} className="flex items-center gap-1">
          {index > 0 && value - pages[index - 1] > 1 && <span className="px-1 text-[9px] text-[#555762]">…</span>}
          <button onClick={() => onPage(value)} className={`h-8 min-w-8 rounded-lg border text-[9px] ${page === value ? 'border-[#DEC06B]/30 bg-[#DEC06B]/[0.09] text-[#F3DAA0]' : 'border-white/[0.07] text-[#777982]'}`}>{value}</button>
        </span>
      ))}
      <button disabled={page === totalPages} onClick={() => onPage(page + 1)} className="rounded-lg border border-white/[0.07] px-3 py-2 text-[9px] text-[#A1A1AA] disabled:opacity-35">Next</button>
    </div>
  );
}

function CaseRow({ caseItem, index, activeTooltipId, setActiveTooltipId, onOpenBrief, onBump, onDefer }) {
  const tier = getCaseTier(caseItem);
  const status = getCaseStatus(caseItem);
  const urgencyColor = tier === 'CRITICAL' ? '#F06449' : tier === 'HIGH' ? '#E6B85C' : '#6B7A90';
  const showBreakdown = activeTooltipId === caseItem.id;
  return (
    <motion.div layout="position" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="group relative flex flex-col justify-between gap-3 border-b border-white/[0.07] py-4 pl-3 pr-3 transition-colors last:border-b-0 hover:bg-white/[0.015] sm:pl-4 lg:flex-row lg:items-center">
      <motion.span aria-hidden="true" className="absolute bottom-4 left-0 top-4 w-[3px] rounded-full" style={{ backgroundColor: urgencyColor }} />
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <span className={`font-mono-tech mt-0.5 w-8 shrink-0 text-right text-[11px] ${tier !== 'ROUTINE' ? 'text-[#F0CF78]' : 'text-[#696B72]'}`}>#{String(index).padStart(2, '0')}</span>
        <div className="min-w-0 flex-1">
          <h3 title={caseItem.title} className="line-clamp-1 truncate text-sm font-medium text-[#F4F2EC] sm:text-[15px]">{caseItem.title}</h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[9px] text-[#777982]">
            <span className="font-mono-tech text-[#C9C7BE]">{caseItem.cnrNumber}</span>
            <span>·</span><span>{getCaseFolder(caseItem)}</span>
            <span>·</span><span className="font-mono-tech">{caseItem.pendencyDays || 0}d</span>
            <span className="rounded border border-white/[0.07] px-1.5 py-0.5">{caseItem.originalLanguage}</span>
            {status === 'APPROVED' && <span className="rounded-full border border-[#4CC38A]/20 px-1.5 py-0.5 text-[#4CC38A]">Approved</span>}
            {status === 'DEFERRED' && <span className="rounded-full border border-[#F06449]/20 px-1.5 py-0.5 text-[#F06449]">Deferred</span>}
            {caseItem.clusterTag && <span className="rounded-full border border-[#DEC06B]/20 px-1.5 py-0.5 text-[#D9B45A]">Batch</span>}
          </div>
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2 pl-11 lg:pl-0">
        <CuiScoreModal caseItem={caseItem} showBreakdown={showBreakdown} onToggle={() => setActiveTooltipId(showBreakdown ? null : caseItem.id)} onClose={() => setActiveTooltipId(null)} />
        <button onClick={() => onOpenBrief(caseItem)} className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9B45A]/25 px-3 py-2 text-[10px] font-semibold text-[#F0CF78]"><FileText className="h-3.5 w-3.5" />1-Page Brief</button>
        <button onClick={() => onBump(caseItem)} title="Bump to Top" className="rounded-lg border border-white/[0.07] p-2 text-[#777982] hover:text-[#F0CF78]"><ArrowUp className="h-3.5 w-3.5" /></button>
        <button onClick={() => onDefer(caseItem)} title="Defer" className="rounded-lg border border-white/[0.07] p-2 text-[#777982] hover:text-[#F06449]"><ArrowDown className="h-3.5 w-3.5" /></button>
      </div>
    </motion.div>
  );
}
