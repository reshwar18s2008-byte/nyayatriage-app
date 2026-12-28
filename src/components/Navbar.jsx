import { useState } from 'react';
import { Command, FileCheck2, Gavel, Home, LogOut, PlayCircle, Radar, RotateCcw } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

const views = [
  { id: 'triage', label: 'Cause List', Icon: Gavel },
  { id: 'intake', label: 'Intake', Icon: FileCheck2 },
  { id: 'radar', label: 'Delay Radar', Icon: Radar },
  { id: 'simulation', label: 'Simulation', Icon: PlayCircle }
];

export default function Navbar({
  handleResetDataset,
  role,
  handleRoleSwitch,
  activeTab,
  setActiveTab,
  onOpenCommandPalette,
  onNavigateHome,
  onSignOut
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  let session = null;
  try { session = JSON.parse(localStorage.getItem('nyayatriage_session_v1') || 'null'); } catch {}
  const name = session?.name || (role === 'judge' ? 'Presiding Judge' : 'Registry Clerk');
  const initials = name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();

  return (
    <header className="sticky top-2 z-30 px-3 sm:top-4 sm:px-5">
      <nav className="obsidian-panel mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 rounded-[22px] px-3 py-2.5 sm:px-4">
        <a href="#home" onClick={(event) => { event.preventDefault(); onNavigateHome?.(); }} className="flex min-w-0 items-center gap-2.5" aria-label="NyayaTriage home" data-cursor="interactive">
          <svg viewBox="0 0 42 42" role="img" aria-label="NyayaTriage monogram" className="h-9 w-9 shrink-0">
            <path d="M8 21c0-7.2 5.8-13 13-13s13 5.8 13 13" fill="none" stroke="rgba(245,242,234,.72)" strokeWidth="1.25" />
            <path d="M8 21c0 7.2 5.8 13 13 13s13-5.8 13-13" fill="none" stroke="rgba(245,242,234,.42)" strokeWidth="1.25" />
            <path d="M21 8v26M8 21h26" fill="none" stroke="rgba(222,192,107,.35)" strokeWidth=".8" />
            <circle cx="21" cy="21" r="2.7" fill="#DEC06B" />
          </svg>
          <span className="min-w-0">
            <span className="block whitespace-nowrap font-display text-[22px] leading-none text-[#F5F2EA] sm:text-[25px]">
              NyayaTriage<span className="text-[#DEC06B]">.</span>
            </span>
            <span className="mt-1 flex items-center gap-1.5 text-[8px] uppercase tracking-[0.12em] text-[#777982]">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full motion-safe:animate-ping rounded-full bg-[#4CC38A] opacity-40" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#4CC38A]" />
              </span>
              e-Courts Sim
            </span>
          </span>
        </a>

        <div className="order-3 flex w-full items-center justify-center border-t border-white/[0.065] pt-2 md:order-none md:w-auto md:border-0 md:pt-0">
          <div className="flex items-center gap-0.5 rounded-xl border border-white/[0.07] bg-black/20 p-1">
            {views.map(({ id, label, Icon }) => (
              <button
                type="button"
                key={id}
                onClick={() => setActiveTab(id)}
                aria-current={activeTab === id ? 'page' : undefined}
                className={`relative z-10 isolate flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-2 text-[10px] font-semibold transition-colors sm:px-2.5 lg:px-3 ${
                  activeTab === id ? 'text-[#F3DAA0]' : 'text-[#858791] hover:text-[#F5F2EA]'
                }`}
              >
                {activeTab === id && (
                  <motion.span
                    layoutId="active-dock-view"
                    className="pointer-events-none absolute inset-0 -z-10 rounded-lg border border-[#DEC06B]/20 bg-[#DEC06B]/[0.095] shadow-[inset_0_1px_0_rgba(243,218,160,.06)]"
                    transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                  />
                )}
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <div className="flex items-center rounded-xl border border-white/[0.07] bg-black/20 p-1">
            {[
              { id: 'judge', label: 'Judge', Icon: Gavel },
              { id: 'clerk', label: 'Registry', Icon: FileCheck2 }
            ].map(({ id, label, Icon }) => (
              <button
                type="button"
                key={id}
                onClick={() => handleRoleSwitch(id)}
                aria-label={`Switch role to ${label}`}
                aria-pressed={role === id}
                className={`relative z-10 isolate flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-1.5 text-[9px] font-semibold transition-colors sm:px-2.5 ${
                  role === id ? 'text-[#F3DAA0]' : 'text-[#777982] hover:text-[#F5F2EA]'
                }`}
              >
                {role === id && (
                  <motion.span
                    layoutId="active-dock-role"
                    className="pointer-events-none absolute inset-0 -z-10 rounded-lg border border-[#DEC06B]/16 bg-[#DEC06B]/[0.07]"
                    transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                  />
                )}
                <Icon className="h-3 w-3 shrink-0" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenCommandPalette}
            aria-label="Open command palette"
            className="relative z-10 inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/[0.07] text-[#9A9BA3] transition hover:border-[#DEC06B]/25 hover:text-[#F3DAA0] sm:h-9 sm:w-auto sm:gap-1.5 sm:rounded-xl sm:px-2.5"
          >
            <Command className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden font-mono-tech text-[9px] sm:inline">⌘K</span>
          </button>
          <button
            type="button"
            onClick={handleResetDataset}
            title="Reset demo state"
            aria-label="Reset docket"
            className="relative z-10 inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/[0.07] text-[#777982] transition hover:border-[#DEC06B]/25 hover:text-[#F3DAA0]"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" />
          </button>
          <div className="profile-wrap">
            <button type="button" onClick={() => setProfileOpen((value) => !value)} className="profile-pill" aria-expanded={profileOpen} data-cursor="interactive">
              <span>{initials}</span>
              <span className="profile-copy"><strong>{name}</strong><small>{role === 'judge' ? 'Presiding Judge' : 'Registry Clerk'}</small></span>
            </button>
            <AnimatePresence>
              {profileOpen && (
                <motion.div className="profile-menu" data-lenis-prevent initial={{ opacity: 0, y: -6, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4, scale: .98 }}>
                  <button type="button" onClick={() => { setProfileOpen(false); onNavigateHome?.(); }}><Home size={14} /> Home Page</button>
                  <button type="button" onClick={() => { setProfileOpen(false); handleResetDataset(); }}><RotateCcw size={14} /> Reset Demo Data</button>
                  <button type="button" onClick={() => { setProfileOpen(false); onSignOut?.(); }}><LogOut size={14} /> Sign Out</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </nav>
    </header>
  );
}
