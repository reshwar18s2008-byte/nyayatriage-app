import {
  ChevronDown,
  FileCheck2,
  Gavel,
  Languages,
  RotateCcw,
  Scale,
  Search,
  X
} from 'lucide-react';
import { CATEGORIES } from '../data/mockCases.js';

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
      <header className="sticky top-0 z-30 bg-[#09090B]/95 backdrop-blur-md border-b border-[#27272A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Brand Title */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#FACC15] flex items-center justify-center shadow-lg shadow-yellow-500/20">
                  <Scale className="w-6 h-6 text-[#09090B] stroke-[2.5]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#FAFAFA]">
                      NYAYATRIAGE <span className="text-[#FACC15]">AI</span>
                    </h1>
                    <span className="hidden sm:inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#FACC15]/15 text-[#FACC15] border border-[#FACC15]/30">
                      e-Courts Triage v2.4
                    </span>
                  </div>
                  <p className="text-xs text-[#A1A1AA]">
                    Automated Court Case Prioritizer & Delay Reduction Engine
                  </p>
                </div>
              </div>

              {/* Mobile Reset Button */}
              <button
                onClick={handleResetDataset}
                className="lg:hidden inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-md bg-[#141417] border border-[#27272A] text-[#A1A1AA] hover:text-[#FACC15] hover:border-[#FACC15]/50 transition"
                title="Reset 100 Case Files"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>

            {/* Center Role Toggle Pill */}
            <div className="flex items-center gap-3 self-start lg:self-center">
              <div className="inline-flex p-1 rounded-lg bg-[#141417] border border-[#27272A]">
                <button
                  onClick={() => handleRoleSwitch('judge')}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-bold transition-all ${
                    role === 'judge'
                      ? 'bg-[#FACC15] text-[#09090B] shadow-sm'
                      : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                  }`}
                >
                  <Gavel className="w-4 h-4" />
                  Presiding Judge View
                </button>
                <button
                  onClick={() => handleRoleSwitch('clerk')}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-bold transition-all ${
                    role === 'clerk'
                      ? 'bg-[#FACC15] text-[#09090B] shadow-sm'
                      : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                  }`}
                >
                  <FileCheck2 className="w-4 h-4" />
                  Registry Clerk View
                </button>
              </div>

              {/* Desktop Reset 100 Cases */}
              <button
                onClick={handleResetDataset}
                className="hidden lg:inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg bg-[#141417] border border-[#27272A] text-[#A1A1AA] hover:text-[#FACC15] hover:border-[#FACC15]/50 transition"
                title="Restore initial 100 seeded cases"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset 100 Cases
              </button>
            </div>
          </div>

          {/* Search & Filter Ribbon */}
          <div className="mt-3.5 pt-3 border-t border-[#27272A]/80 flex flex-col md:flex-row items-stretch md:items-center gap-3">
            {/* Search Box */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#A1A1AA] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search across 100 cases by CNR (KA-BLR-...), Party Name, BNS/IPC Statute, or Batch..."
                className="w-full pl-9 pr-8 py-2 bg-[#141417] border border-[#27272A] rounded-lg text-xs sm:text-sm text-[#FAFAFA] placeholder-[#A1A1AA] focus:outline-none focus:border-[#FACC15] transition"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#A1A1AA] hover:text-[#FAFAFA]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Language Filter Dropdown */}
            <div className="flex items-center gap-2">
              <div className="relative">
                <Languages className="w-4 h-4 text-[#FACC15] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={selectedLang}
                  onChange={(e) => setSelectedLang(e.target.value)}
                  className="pl-8 pr-7 py-2 bg-[#141417] border border-[#27272A] rounded-lg text-xs font-semibold text-[#FAFAFA] focus:outline-none focus:border-[#FACC15] appearance-none cursor-pointer"
                >
                  <option value="All">All Languages (100)</option>
                  <option value="Kannada">Kannada (à²•à²¨à³à²¨à²¡)</option>
                  <option value="Hindi">Hindi (à¤¹à¤¿à¤¨à¥à¤¦à¥€)</option>
                  <option value="Tamil">Tamil (à®¤à®®à®¿à®´à¯)</option>
                  <option value="English">English</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-[#A1A1AA] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Category Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 no-scrollbar">
              {['All', ...CATEGORIES].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition ${
                    selectedCategory === cat
                      ? 'bg-[#FACC15] text-[#09090B]'
                      : 'bg-[#141417] text-[#A1A1AA] border border-[#27272A] hover:text-[#FAFAFA]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>
  );
}
