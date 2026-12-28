import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowDown, ArrowUp, Command, FileText, Home, Search, X } from 'lucide-react';

export default function CommandPalette({
  isOpen,
  onClose,
  cases,
  role,
  handleRoleSwitch,
  setActiveTab,
  setSortMode,
  setGroupClusters,
  setSearchQuery,
  setSelectedLang,
  setSelectedCategory,
  setActiveTooltipId,
  openBriefModal,
  onNavigateHome
}) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const normalizedQuery = query.trim().toLowerCase();

  const actions = [
    {
      id: 'home',
      label: 'Open Public Home',
      detail: 'Leave the workspace without signing out',
      Icon: Home,
      run: () => onNavigateHome?.()
    },
    {
      id: 'ai',
      label: 'AI CUI Priority Order',
      detail: 'Return to urgency-ranked cause list',
      run: () => {
        setGroupClusters(false);
        setSortMode('ai');
        setActiveTab('triage');
      }
    },
    {
      id: 'fifo',
      label: 'Traditional FIFO Order',
      detail: 'Sort by oldest filing date',
      run: () => {
        setGroupClusters(false);
        setSortMode('fifo');
        setActiveTab('triage');
      }
    },
    {
      id: 'clusters',
      label: 'Group Batch Clusters',
      detail: 'Open linked matters together',
      run: () => {
        setGroupClusters(true);
        setActiveTab('triage');
      }
    },
    {
      id: 'intake',
      label: 'Open Multilingual Intake',
      detail: 'Start a new OCR / NLP filing',
      run: () => setActiveTab('intake')
    },
    {
      id: 'radar',
      label: 'Open Delay Radar',
      detail: 'Review at-risk files and notices',
      run: () => setActiveTab('radar')
    },
    {
      id: 'simulation',
      label: 'Jump to Simulation',
      detail: 'Replay court day or open the hardware desk-top twin',
      run: () => setActiveTab('simulation')
    },
    {
      id: 'role',
      label: `Switch to ${role === 'judge' ? 'Registry Clerk' : 'Presiding Judge'}`,
      detail: 'Change workspace and role focus',
      run: () => handleRoleSwitch(role === 'judge' ? 'clerk' : 'judge')
    }
  ];

  const caseActions = useMemo(() => {
    if (!normalizedQuery) return [];
    return cases
      .filter((caseItem) =>
        `${caseItem.cnrNumber} ${caseItem.title} ${caseItem.category}`.toLowerCase().includes(normalizedQuery)
      )
      .slice(0, 6)
      .flatMap((caseItem) => [
        {
          id: `${caseItem.id}-brief`,
          label: caseItem.title,
          detail: `${caseItem.cnrNumber} · Open 1-Page Brief`,
          Icon: FileText,
          run: () => openBriefModal(caseItem)
        },
        {
          id: `${caseItem.id}-cui`,
          label: `CUI breakdown · ${caseItem.title}`,
          detail: `${caseItem.cnrNumber} · Score ${caseItem.cuiScore}/100`,
          Icon: Search,
          run: () => {
            setGroupClusters(false);
            setActiveTab('triage');
            setSearchQuery(caseItem.cnrNumber);
            setSelectedLang('All');
            setSelectedCategory('All');
            setActiveTooltipId(caseItem.id);
          }
        }
      ]);
  }, [
    cases,
    normalizedQuery,
    openBriefModal,
    setActiveTab,
    setActiveTooltipId,
    setGroupClusters,
    setSearchQuery,
    setSelectedCategory,
    setSelectedLang
  ]);
  const items = normalizedQuery ? caseActions : actions;

  useEffect(() => {
    if (!isOpen) return;
    const frame = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [isOpen]);

  const closePalette = () => {
    setQuery('');
    setActiveIndex(0);
    onClose();
  };

  const chooseItem = (item) => {
    item.run();
    closePalette();
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closePalette();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((index) => (items.length ? (index + 1) % items.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) => (items.length ? (index - 1 + items.length) % items.length : 0));
    } else if (event.key === 'Enter' && items[activeIndex]) {
      event.preventDefault();
      chooseItem(items[activeIndex]);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-start justify-center bg-black/55 px-3 pt-[12vh] backdrop-blur-md sm:px-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closePalette();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.97, rotateX: 4, y: -8 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -4 }}
            transition={{ type: 'spring', stiffness: 330, damping: 30 }}
            style={{ transformPerspective: 1000 }}
            className="obsidian-panel w-full max-w-[620px] overflow-hidden rounded-2xl shadow-[0_35px_110px_-45px_rgba(0,0,0,.95)]"
          >
            <div className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-4 sm:px-5">
              <Search className="h-4 w-4 shrink-0 text-[#DEC06B]" />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleKeyDown}
                placeholder="Search a case or choose an action…"
                className="min-w-0 flex-1 bg-transparent text-sm text-[#F5F2EA] outline-none placeholder:text-[#686A73]"
                aria-label="Search command palette"
              />
              <button onClick={closePalette} aria-label="Close command palette" className="rounded-md p-1 text-[#777982] transition hover:text-[#F5F2EA]">
                <X className="h-4 w-4" />
              </button>
              <span className="hidden rounded-md border border-white/[0.08] px-1.5 py-1 font-mono-tech text-[8px] text-[#777982] sm:inline">ESC</span>
            </div>

            <div className="flex items-center justify-between px-5 pb-2 pt-4 text-[8px] font-semibold uppercase tracking-[0.15em] text-[#5E6068]">
              <span>{normalizedQuery ? 'Matching matters · brief or CUI' : 'Quick actions'}</span>
              <span className="flex items-center gap-2 normal-case tracking-normal">
                <span className="flex items-center gap-1"><ArrowUp className="h-3 w-3" /><ArrowDown className="h-3 w-3" /> navigate</span>
                <span className="flex items-center gap-1"><Command className="h-3 w-3" /> enter</span>
              </span>
            </div>

            <div data-lenis-prevent className="max-h-[min(60vh,460px)] space-y-1 overflow-y-auto p-2">
              {items.length ? (
                items.map((item, index) => {
                  const Icon = item.Icon || Command;
                  return (
                    <button
                      key={item.id}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => chooseItem(item)}
                      className={`relative isolate flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors ${
                        index === activeIndex ? 'text-[#F3DAA0]' : 'text-[#B9B8B2] hover:text-[#F5F2EA]'
                      }`}
                    >
                      {index === activeIndex && (
                        <motion.span
                          layoutId="palette-active-command"
                          className="absolute inset-0 -z-10 rounded-xl border border-[#DEC06B]/12 bg-[#DEC06B]/[0.055]"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        />
                      )}
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-black/20 text-[#DEC06B]">
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-semibold">{item.label}</span>
                        <span className="mt-1 block truncate text-[9px] text-[#777982]">{item.detail}</span>
                      </span>
                      <span className="font-mono-tech text-[8px] text-[#5E6068]">↵</span>
                    </button>
                  );
                })
              ) : (
                <p className="px-4 py-8 text-center text-xs text-[#777982]">No matching case. Try a CNR number or party name.</p>
              )}
            </div>

            <footer className="flex items-center justify-between border-t border-white/[0.07] px-4 py-3 text-[8px] text-[#5E6068] sm:px-5">
              <span>NyayaTriage · Bench command</span>
              <span className="font-mono-tech">ESC TO CLOSE</span>
            </footer>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
