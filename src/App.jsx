import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Gavel,
  Sparkles
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import {
  generateMockDocket,
  INTAKE_PRESETS,
  PRECEDENTS_POOL,
  STATUTE_MAPPINGS
} from './data/mockCases.js';
import { calculateCuiScore, groupCasesByCluster } from './utils/triageEngine.js';
import Navbar from './components/Navbar.jsx';
import CauseListTable from './components/CauseListTable.jsx';
import BriefSplitView from './components/BriefSplitView.jsx';
import MultilingualIntake from './components/MultilingualIntake.jsx';
import DelayRadar from './components/DelayRadar.jsx';
import CommandPalette from './components/CommandPalette.jsx';
import HeroStage from './components/HeroStage.jsx';
import SpotlightCard from './components/SpotlightCard.jsx';
import TelemetryGrid from './components/TelemetryGrid.jsx';
import LandingPage from './components/LandingPage.jsx';
import AuthPortal from './components/AuthPortal.jsx';
import WorkspaceBoot from './components/WorkspaceBoot.jsx';
import Scene3DCanvas from './components/Scene3DCanvas.jsx';
import CustomCursor from './components/CustomCursor.jsx';
import { MotionConfig } from 'motion/react';
import SmoothScroll from './components/SmoothScroll.jsx';

// ============================================================================
// APP STATE AND PERSISTENCE
// ============================================================================

const STORAGE_KEY = 'nyayatriage_docket_v1';

export function WorkspaceApp({ onNavigateHome, onSignOut }) {
  // Persistent 100-Case State
  const [cases, setCases] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Failed to read localStorage:', e);
    }
    return generateMockDocket(100);
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cases));
    } catch (e) {
      console.error('Failed to persist localStorage:', e);
    }
  }, [cases]);

  // Role & Navigation State
  const [role, setRole] = useState('judge'); // 'judge' | 'clerk'
  const [activeTab, setActiveTab] = useState('triage'); // 'triage' | 'intake' | 'radar'

  useEffect(() => {
    try {
      const session = JSON.parse(localStorage.getItem('nyayatriage_session_v1') || 'null');
      if (session?.role === 'clerk') setRole('clerk');
      if (session?.role === 'judge') setRole('judge');
    } catch {
      // Demo data remains available if session storage is malformed.
    }
  }, []);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLang, setSelectedLang] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Triage Board Controls
  const [sortMode, setSortMode] = useState('ai'); // 'ai' | 'fifo'
  const [groupClusters, setGroupClusters] = useState(false);
  const [expandedClusters, setExpandedClusters] = useState({
    "NH-44 Land Compensation Batch": true,
    "Sec 138 Cheque Bounce Batch-A": true,
    "BMRCL Phase-3 Acquisition Batch": false,
    "KIADB Industrial Plot Allotment Batch": false
  });
  const [activeTooltipId, setActiveTooltipId] = useState(null);

  // Modals & Drawers
  const [selectedBriefCase, setSelectedBriefCase] = useState(null);
  const [docViewLang, setDocViewLang] = useState('english'); // 'english' | 'vernacular'
  const [highlightedParaId, setHighlightedParaId] = useState(null);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [publishedTimestamp, setPublishedTimestamp] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  const [showCommandPalette, setShowCommandPalette] = useState(false);

  // Intake Simulator State
  const [intakeTitle, setIntakeTitle] = useState('');
  const [intakeCategory, setIntakeCategory] = useState('Criminal / Bail');
  const [intakeLang, setIntakeLang] = useState('Kannada');
  const [intakeText, setIntakeText] = useState('');
  const [intakeIncompleteDoc, setIntakeIncompleteDoc] = useState(false);
  const [pipelineStep, setPipelineStep] = useState(0); // 0 = idle, 1..4 = processing, 5 = complete
  const [newlyCreatedCase, setNewlyCreatedCase] = useState(null);

  const paraRefs = useRef({});
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const handleGlobalKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setShowCommandPalette(true);
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Trigger transient notification toast
  const notify = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  // Switch Role handler
  const handleRoleSwitch = (newRole) => {
    setRole(newRole);
    if (newRole === 'judge') {
      setActiveTab('triage');
    } else {
      setActiveTab('intake');
    }
  };

  // Reset 100 Cases
  const handleResetDataset = () => {
    const fresh = generateMockDocket(100);
    setCases(fresh);
    setPublishedTimestamp(null);
    setNewlyCreatedCase(null);
    notify('Reset complete: 100 fresh judicial case files loaded.');
  };

  // Dynamic KPI Calculations
  const kpis = useMemo(() => {
    const total = cases.length;
    const urgentCount = cases.filter((c) => c.cuiScore >= 80).length;
    const highRiskCount = cases.filter((c) => c.adjournmentRisk >= 70).length;
    const clusteredCount = cases.filter((c) => c.clusterTag !== null).length;
    // Batch clustering saves ~14 mins per clustered matter
    const hoursSaved = ((clusteredCount * 14) / 60).toFixed(1);

    return { total, urgentCount, highRiskCount, hoursSaved };
  }, [cases]);

  // Filtered & Sorted Cases
  const filteredCases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cases
      .filter((c) => {
        if (selectedLang !== 'All' && c.originalLanguage !== selectedLang) return false;
        if (selectedCategory !== 'All' && c.category !== selectedCategory) return false;
        if (!q) return true;
        return (
          c.cnrNumber.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q) ||
          c.originalLanguage.toLowerCase().includes(q) ||
          (c.clusterTag && c.clusterTag.toLowerCase().includes(q)) ||
          c.brief.statutes.some((s) => s.text.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (sortMode === 'fifo') {
          // Oldest filing date first (traditional chronological FIFO)
          return b.pendencyDays - a.pendencyDays;
        }
        // AI CUI Priority Score descending
        return b.cuiScore - a.cuiScore;
      });
  }, [cases, searchQuery, selectedLang, selectedCategory, sortMode]);

  // Human-in-the-loop Priority Overrides
  const handleBumpToTop = (caseItem) => {
    const maxScore = Math.max(...cases.map((c) => c.cuiScore));
    const newScore = Math.min(100, Math.max(caseItem.cuiScore + 12, maxScore + 1));
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseItem.id
          ? { ...c, cuiScore: newScore, manualBump: c.manualBump + 1, status: 'Scheduled' }
          : c
      )
    );
    notify(`Judicial Override: ${caseItem.cnrNumber} bumped to top priority (CUI ${newScore}).`);
  };

  const handleDeferSlot = (caseItem) => {
    const newScore = Math.max(25, caseItem.cuiScore - 18);
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseItem.id
          ? { ...c, cuiScore: newScore, manualBump: c.manualBump - 1 }
          : c
      )
    );
    notify(`Slot Deferred: ${caseItem.cnrNumber} moved down queue (CUI ${newScore}).`);
  };

  // Send Pre-Hearing Compliance Notice in Radar Tab
  const handleSendComplianceNotice = (caseId, cnr) => {
    setCases((prev) =>
      prev.map((c) => (c.id === caseId ? { ...c, noticeSent: true } : c))
    );
    notify(`Pre-Hearing Compliance Notice dispatched to counsel for ${cnr}.`);
  };

  // Open 1-Page Brief Split Modal
  const openBriefModal = (caseItem) => {
    setSelectedBriefCase(caseItem);
    setDocViewLang('english');
    setHighlightedParaId('p1');
  };

  // Scroll & Highlight Source Paragraph
  const handleSelectCitation = (paraId) => {
    setHighlightedParaId(paraId);
    const el = paraRefs.current[paraId];
    if (el) {
      el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    }
  };

  // Intake Simulator Handlers
  const applyPreset = (key) => {
    const p = INTAKE_PRESETS[key];
    setIntakeTitle(p.title);
    setIntakeCategory(p.category);
    setIntakeLang(p.language);
    setIntakeText(p.rawText);
    setNewlyCreatedCase(null);
    setPipelineStep(0);
  };

  const runIntakePipeline = (e) => {
    e.preventDefault();
    if (!intakeTitle.trim() || !intakeText.trim()) {
      notify('Please enter a case title and petition text (or load a sample).');
      return;
    }

    setPipelineStep(1);
    setNewlyCreatedCase(null);

    setTimeout(() => setPipelineStep(2), 450);
    setTimeout(() => setPipelineStep(3), 900);
    setTimeout(() => setPipelineStep(4), 1350);
    setTimeout(() => {
      const randomSeq = Math.floor(80000 + Math.random() * 19000);
      const newCnr = `KA-BLR-2026-${randomSeq}`;
      const risk = intakeIncompleteDoc ? 78 : 18;
      const cuiBreakdown = {
        statutoryUrgency: 38,
        pendencyWeight: 12,
        readinessScore: intakeIncompleteDoc ? 8 : 34,
        clusterBonus: 10
      };
      const cui = calculateCuiScore(cuiBreakdown);

      const lines = intakeText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);

      const newCaseObj = {
        id: `CASE-${Date.now()}`,
        cnrNumber: newCnr,
        title: intakeTitle.trim(),
        category: intakeCategory,
        originalLanguage: intakeLang,
        paragraphs: [
          {
            id: 'p1',
            vernacularText: lines[0] || intakeText,
            englishText: `Translated Petition Intake: ${intakeTitle.trim()} seeking urgent adjudication under ${intakeCategory}.`
          },
          {
            id: 'p2',
            vernacularText: lines[1] || intakeText,
            englishText: `Urgent interim relief requested; petitioner vulnerability and statutory timeline flags verified by Legal-NER.`
          },
          {
            id: 'p3',
            vernacularText: lines[2] || `Invoked Sections: ${STATUTE_MAPPINGS[intakeCategory].modern}`,
            englishText: `Automatically mapped to ${STATUTE_MAPPINGS[intakeCategory].modern} (Legacy: ${STATUTE_MAPPINGS[intakeCategory].legacy}).`
          },
          {
            id: 'p4',
            vernacularText: `[SYSTEM VERIFICATION STAMP â€” OCR & TRANSLATION COMPLETE]`,
            englishText: `Ready for Judicial Triage. Priority score computed via multi-attribute CUI matrix.`
          }
        ],
        brief: {
          coreFacts: [
            {
              text: `Newly digitized ${intakeLang} filing (${intakeTitle.trim()}) ingested via e-Courts OCR pipeline.`,
              paraId: 'p1'
            },
            {
              text: `High-priority human/statutory urgency markers detected in pleading body.`,
              paraId: 'p2'
            }
          ],
          chronology: [
            {
              text: `Ingested on ${new Date().toISOString().split('T')[0]} via Registry Multilingual Intake Hub.`,
              paraId: 'p1'
            }
          ],
          statutes: [
            {
              text: `Mapped Statute: ${STATUTE_MAPPINGS[intakeCategory].modern}.`,
              paraId: 'p3'
            }
          ],
          precedents: PRECEDENTS_POOL[intakeCategory].map((prec) => ({
            text: prec,
            paraId: 'p4'
          }))
        },
        filingDate: new Date().toISOString().split('T')[0],
        pendencyDays: 1,
        adjournmentRisk: risk,
        missingDocs: intakeIncompleteDoc
          ? ['Certified Forensic / Valuation Annexure', 'Respondent Vakalatnama']
          : [],
        cuiScore: cui,
        cuiBreakdown,
        clusterTag: null,
        estimatedMinutes: 15,
        status: intakeIncompleteDoc ? 'Compliance Hold' : 'Scheduled',
        noticeSent: false,
        manualBump: 0
      };

      setCases((prev) => [newCaseObj, ...prev]);
      setNewlyCreatedCase(newCaseObj);
      setPipelineStep(5);
      notify(`Success! ${newCnr} processed and added to live docket (CUI: ${cui}).`);
    }, 1800);
  };

  const clusteredViewData = useMemo(
    () => (groupClusters ? groupCasesByCluster(filteredCases) : null),
    [filteredCases, groupClusters]
  );

  // Scheduled cases summary for Publish Modal
  const scheduledSummary = useMemo(() => {
    const scheduled = cases.filter((c) => c.status === 'Scheduled');
    const topBenchSlot = scheduled
      .slice()
      .sort((a, b) => b.cuiScore - a.cuiScore)
      .slice(0, 28);
    const totalMins = topBenchSlot.reduce((acc, c) => acc + c.estimatedMinutes, 0);
    return {
      totalReady: scheduled.length,
      dailySlotCount: topBenchSlot.length,
      estimatedHours: (totalMins / 60).toFixed(1)
    };
  }, [cases]);

  return (
    <div className="relative isolate min-h-screen overflow-x-clip bg-[#050506] text-[#F5F2EA]">
      <Scene3DCanvas intensity="subtle" />
      <ScrollProgress />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[1] h-[760px]"
        style={{
          background:
            'radial-gradient(ellipse 66% 52% at 50% 0%, rgba(217,180,90,0.06), rgba(217,180,90,0.018) 48%, transparent 76%)'
        }}
      />
      {toastMessage && (
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="obsidian-panel fixed bottom-5 right-5 z-[60] flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-xl px-4 py-3 text-[#F5F2EA]"
        >
          <Sparkles className="h-4 w-4 shrink-0 text-[#DEC06B]" />
          <span className="text-xs font-medium">{toastMessage}</span>
        </motion.div>
      )}

      <Navbar
        handleResetDataset={handleResetDataset}
        role={role}
        handleRoleSwitch={handleRoleSwitch}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenCommandPalette={() => setShowCommandPalette(true)}
        onNavigateHome={onNavigateHome}
        onSignOut={onSignOut}
      />

      <main className="relative z-10 mx-auto max-w-[1440px] space-y-9 px-4 pb-20 pt-1 sm:px-6 lg:space-y-12 lg:px-8">
        <HeroStage
          caseCount={kpis.total}
          urgentCount={kpis.urgentCount}
          setActiveTab={setActiveTab}
          onOpenCommandPalette={() => setShowCommandPalette(true)}
        />
        <TelemetryGrid cases={cases} filteredCount={filteredCases.length} kpis={kpis} />
        {publishedTimestamp && (
          <SpotlightCard className="flex items-center gap-3 rounded-xl px-4 py-3">
            <CheckCircle2 className="h-4 w-4 text-[#4CC38A]" />
            <span className="text-xs text-[#C7C6C0]">Cause list signed and published at</span>
            <span className="font-mono-tech text-[10px] text-[#4CC38A]">{publishedTimestamp}</span>
          </SpotlightCard>
        )}

        {/* =================================================================== */}
        {/* TAB 1: DYNAMIC CAUSE-LIST & TRIAGE BOARD                            */}
        {/* =================================================================== */}
        <CauseListTable
          activeTab={activeTab}
          filteredCases={filteredCases}
          groupClusters={groupClusters}
          setGroupClusters={setGroupClusters}
          clusteredViewData={clusteredViewData}
          expandedClusters={expandedClusters}
          setExpandedClusters={setExpandedClusters}
          sortMode={sortMode}
          setSortMode={setSortMode}
          setShowPublishModal={setShowPublishModal}
          activeTooltipId={activeTooltipId}
          setActiveTooltipId={setActiveTooltipId}
          openBriefModal={openBriefModal}
          handleBumpToTop={handleBumpToTop}
          handleDeferSlot={handleDeferSlot}
          setSearchQuery={setSearchQuery}
          searchQuery={searchQuery}
          selectedLang={selectedLang}
          setSelectedLang={setSelectedLang}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
        />

        {/* =================================================================== */}
        {/* TAB 2: MULTILINGUAL INTAKE & OCR SIMULATOR                          */}
        {/* =================================================================== */}
        <MultilingualIntake
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          intakeTitle={intakeTitle}
          setIntakeTitle={setIntakeTitle}
          intakeCategory={intakeCategory}
          setIntakeCategory={setIntakeCategory}
          intakeLang={intakeLang}
          setIntakeLang={setIntakeLang}
          intakeText={intakeText}
          setIntakeText={setIntakeText}
          intakeIncompleteDoc={intakeIncompleteDoc}
          setIntakeIncompleteDoc={setIntakeIncompleteDoc}
          pipelineStep={pipelineStep}
          newlyCreatedCase={newlyCreatedCase}
          applyPreset={applyPreset}
          runIntakePipeline={runIntakePipeline}
          openBriefModal={openBriefModal}
          notify={notify}
        />

        {/* =================================================================== */}
        {/* TAB 3: DELAY PREDICTION & READINESS RADAR                           */}
        {/* =================================================================== */}
        <DelayRadar
          activeTab={activeTab}
          filteredCases={filteredCases}
          openBriefModal={openBriefModal}
          handleSendComplianceNotice={handleSendComplianceNotice}
        />
      </main>

      {/* ===================================================================== */}
      {/* SPLIT-SCREEN MODAL: 1-PAGE AI CASE BRIEF & CITATION GROUNDING         */}
      {/* ===================================================================== */}
      <BriefSplitView
        selectedBriefCase={selectedBriefCase}
        setSelectedBriefCase={setSelectedBriefCase}
        docViewLang={docViewLang}
        setDocViewLang={setDocViewLang}
        highlightedParaId={highlightedParaId}
        setHighlightedParaId={setHighlightedParaId}
        handleSelectCitation={handleSelectCitation}
        paraRefs={paraRefs}
      />

      {/* ===================================================================== */}
      {/* JUDGE SIGN-OFF MODAL: APPROVE & PUBLISH CAUSE LIST                    */}
      {/* ===================================================================== */}
      <AnimatePresence>
      {showPublishModal && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/65 p-4 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setShowPublishModal(false)}
        >
          <motion.div
            data-lenis-prevent
            className="obsidian-panel max-h-[88vh] w-full max-w-md space-y-5 overflow-y-auto rounded-2xl p-6 shadow-2xl"
            initial={{ opacity: 0, scale: 0.94, rotateX: 8, y: 12 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, rotateX: -5, y: 8 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            style={{ transformPerspective: 1000 }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="rounded-xl border border-[#D9B45A]/25 bg-[#D9B45A]/[0.08] p-2.5 text-[#D9B45A]">
                <Gavel className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-display text-2xl text-[#F4F2EC]">
                  Approve & Publish Daily Cause List
                </h3>
                <p className="text-xs text-[#A1A1AA]">
                  Human-in-the-Loop Judicial Sign-Off
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-white/[0.07] bg-black/20 p-4 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#A1A1AA]">Ready Verified Docket Pool:</span>
                <span className="font-mono-tech text-[#FAFAFA]">{scheduledSummary.totalReady} Cases</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A1A1AA]">Allocated Today (Morning + Afternoon):</span>
                <span className="font-mono-tech text-[#D9B45A]">{scheduledSummary.dailySlotCount} Top Priority Cases</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A1A1AA]">Estimated Bench Hearing Duration:</span>
                <span className="font-mono-tech text-emerald-400">{scheduledSummary.estimatedHours} Hours</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A1A1AA]">Incomplete High-Risk Files Held Back:</span>
                <span className="font-mono-tech text-orange-400">{kpis.highRiskCount} Cases</span>
              </div>
            </div>

            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              Publishing dispatches automated SMS/WhatsApp hearing time-slots in regional languages to all scheduled litigants and advocates.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowPublishModal(false)}
                className="px-4 py-2 rounded-lg border border-white/[0.07] text-xs font-bold text-[#A1A1AA] hover:text-[#FAFAFA] cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const now = new Date().toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit'
                  });
                  setPublishedTimestamp(now);
                  setShowPublishModal(false);
                  notify('Daily Cause List officially signed and published to e-Courts!');
                }}
                className="px-4 py-2 rounded-lg bg-[#D9B45A] hover:bg-[#F0CF78] text-[#09090B] text-xs font-extrabold cursor-pointer"
              >
                Confirm & Sign Cause List
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>
      <CommandPalette
        isOpen={showCommandPalette}
        onClose={() => setShowCommandPalette(false)}
        cases={cases}
        role={role}
        handleRoleSwitch={handleRoleSwitch}
        setActiveTab={setActiveTab}
        setSortMode={setSortMode}
        setGroupClusters={setGroupClusters}
        setSearchQuery={setSearchQuery}
        setSelectedLang={setSelectedLang}
        setSelectedCategory={setSelectedCategory}
        setActiveTooltipId={setActiveTooltipId}
        openBriefModal={openBriefModal}
        onNavigateHome={onNavigateHome}
      />
      <div className="grain-overlay" aria-hidden="true" />
    </div>
  );
}

export default function App() {
  const [route, setRoute] = useState(() => {
    const hash = window.location.hash.slice(1);
    return ['home', 'auth', 'workspace'].includes(hash) ? hash : 'home';
  });
  const [booting, setBooting] = useState(false);
  const [signedIn, setSignedIn] = useState(() => {
    try {
      return Boolean(JSON.parse(localStorage.getItem('nyayatriage_session_v1') || 'null'));
    } catch {
      return false;
    }
  });

  const navigate = (nextRoute) => {
    if (nextRoute === 'workspace' && !localStorage.getItem('nyayatriage_session_v1')) {
      nextRoute = 'auth';
    }
    window.location.hash = nextRoute;
  };

  useEffect(() => {
    const syncRoute = () => {
      const nextRoute = window.location.hash.slice(1);
      if (nextRoute === 'workspace' && !localStorage.getItem('nyayatriage_session_v1')) {
        window.location.replace(`${window.location.pathname}${window.location.search}#auth`);
        return;
      }
      setRoute(['home', 'auth', 'workspace'].includes(nextRoute) ? nextRoute : 'home');
    };
    syncRoute();
    window.addEventListener('hashchange', syncRoute);
    return () => window.removeEventListener('hashchange', syncRoute);
  }, []);

  const enterWorkspace = () => {
    setSignedIn(true);
    setBooting(true);
  };

  const completeBoot = () => {
    setBooting(false);
    window.location.hash = 'workspace';
  };

  const signOut = () => {
    localStorage.removeItem('nyayatriage_session_v1');
    setSignedIn(false);
    window.location.hash = 'home';
  };

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll>
        <CustomCursor />
        <Scene3DCanvas intensity={route === 'workspace' ? 'subtle' : route === 'auth' ? 'auth' : 'hero'} />
        {route !== 'workspace' && (
          <motion.div className="grain-overlay" aria-hidden="true" />
        )}
        {booting ? (
          <WorkspaceBoot onComplete={completeBoot} />
        ) : route === 'home' ? (
          <LandingPage navigate={navigate} signedIn={signedIn} />
        ) : route === 'auth' ? (
          <AuthPortal navigate={navigate} onSuccess={enterWorkspace} />
        ) : (
          <WorkspaceApp onNavigateHome={() => navigate('home')} onSignOut={signOut} />
        )}
      </SmoothScroll>
    </MotionConfig>
  );
}

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const easedProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 32,
    restDelta: 0.001
  });
  const reduceMotion = useReducedMotion();

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[90] h-[2px] bg-white/[0.025]">
      <motion.div
        className="h-full origin-left bg-[#DEC06B]/45 shadow-[0_0_8px_rgba(222,192,107,.22)]"
        style={{ scaleX: reduceMotion ? scrollYProgress : easedProgress }}
      />
    </div>
  );
}
