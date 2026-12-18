import {
  FileCheck2,
  Gavel,
  Languages,
  RotateCcw,
  Scale,
  Search,
  X
} from 'lucide-react';
import { motion } from 'motion/react';
import { CATEGORIES } from '../data/mockCases.js';

const languages = ['All', 'Kannada', 'Hindi', 'Tamil', 'English'];

export default function Navbar({
  handleResetDataset,
  role,
  handleRoleSwitch,
  searchQuery,
  setSearchQuery,
  selectedLang,
  setSelectedLang,
  selectedCategory,
  setSelectedCategory
}) {
  return (
    <header className="sticky top-3 z-30 px-3 sm:px-6">
      <div className="obsidian-panel mx-auto max-w-[1420px] rounded-2xl">
        <div className="flex flex-col gap-4 px-4 py-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D9B45A]/25 bg-[#D9B45A]/[0.08]">
                <Scale className="h-5 w-5 text-[#D9B45A]" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <h1 className="font-display text-2xl leading-none tracking-wide text-[#F4F2EC] sm:text-3xl">
                    NYAYATRIAGE <span className="text-[#D9B45A]">AI</span>
                  </h1>
                  <span className="font-mono-tech text-[9px] uppercase tracking-[0.14em] text-[#8C8D94]">
                    e-Courts Triage · v2.4
                  </span>
                </div>
                <p className="mt-1 hidden text-[11px] text-[#8C8D94] sm:block">
                  Automated Court Case Prioritizer &amp; Delay Reduction Engine
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex items-center gap-1 rounded-xl border border-white/[0.07] bg-black/20 p-1">
                {[
                  { id: 'judge', label: 'Presiding Judge', Icon: Gavel },
                  { id: 'clerk', label: 'Registry Clerk', Icon: FileCheck2 }
                ].map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    onClick={() => handleRoleSwitch(id)}
                    className={`relative isolate flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                      role === id ? 'text-[#F0CF78]' : 'text-[#8C8D94] hover:text-[#F4F2EC]'
                    }`}
                  >
                    {role === id && (
                      <motion.span
                        layoutId="active-role-toggle"
                        className="absolute inset-0 -z-10 rounded-lg border border-[#D9B45A]/25 bg-[#D9B45A]/[0.08]"
                        transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                      />
                    )}
                    <Icon className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{label}</span>
                    <span className="sm:hidden">{id === 'judge' ? 'Judge' : 'Clerk'}</span>
                  </button>
                ))}
              </div>
              <button
                onClick={handleResetDataset}
                className="inline-flex items-center gap-2 rounded-lg border border-white/[0.07] px-3 py-2 text-xs font-medium text-[#A1A1AA] transition hover:border-[#D9B45A]/30 hover:text-[#F0CF78]"
                title="Restore initial 100 seeded cases"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Reset docket</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-white/[0.07] pt-3 lg:flex-row lg:items-center">
            <div className="relative min-w-[220px] flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C8D94]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search CNR, party, statute, or batch…"
                className="w-full rounded-lg border border-white/[0.07] bg-black/20 py-2 pl-9 pr-9 text-xs text-[#F4F2EC] placeholder:text-[#777980] focus:border-[#D9B45A]/45 focus:outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8C8D94] hover:text-[#F4F2EC]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
              <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0" aria-label="Filter by language">
                <Languages className="mr-1 h-3.5 w-3.5 shrink-0 text-[#8C8D94]" />
                {languages.map((language) => (
                  <button
                    key={language}
                    onClick={() => setSelectedLang(language)}
                    className={`relative isolate whitespace-nowrap rounded-md px-2.5 py-1.5 text-[11px] transition-colors ${
                      selectedLang === language ? 'text-[#F0CF78]' : 'text-[#8C8D94] hover:text-[#F4F2EC]'
                    }`}
                  >
                    {selectedLang === language && (
                      <motion.span
                        layoutId="active-language-filter"
                        className="absolute inset-0 -z-10 rounded-md border border-[#D9B45A]/25 bg-[#D9B45A]/[0.08]"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      />
                    )}
                    {language}
                  </button>
                ))}
              </div>

              <div className="flex min-w-0 items-center gap-1 overflow-x-auto pb-1 sm:pb-0" aria-label="Filter by category">
                {['All', ...CATEGORIES].map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`relative isolate whitespace-nowrap rounded-md px-2.5 py-1.5 text-[11px] transition-colors ${
                      selectedCategory === category ? 'text-[#F0CF78]' : 'text-[#8C8D94] hover:text-[#F4F2EC]'
                    }`}
                  >
                    {selectedCategory === category && (
                      <motion.span
                        layoutId="active-category-filter"
                        className="absolute inset-x-2 bottom-0 -z-10 h-px bg-[#D9B45A]"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      />
                    )}
                    {category}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
