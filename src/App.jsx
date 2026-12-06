import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Gavel,
  Languages,
  Layers,
  Scale,
  Sparkles
} from 'lucide-react';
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

// ============================================================================
// APP STATE AND PERSISTENCE
// ============================================================================

const STORAGE_KEY = 'nyayatriage_docket_v1';

export default function App() {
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

  // Intake Simulator State
  const [intakeTitle, setIntakeTitle] = useState('');
  const [intakeCategory, setIntakeCategory] = useState('Criminal / Bail');
  const [intakeLang, setIntakeLang] = useState('Kannada');
  const [intakeText, setIntakeText] = useState('');
  const [intakeIncompleteDoc, setIntakeIncompleteDoc] = useState(false);
  const [pipelineStep, setPipelineStep] = useState(0); // 0 = idle, 1..4 = processing, 5 = complete
  const [newlyCreatedCase, setNewlyCreatedCase] = useState(null);

  const paraRefs = useRef({});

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
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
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
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA] font-sans selection:bg-[#FACC15] selection:text-[#09090B]">
      {/* TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 bg-[#141417] border border-[#FACC15] text-[#FAFAFA] px-4 py-3 rounded-lg shadow-2xl shadow-yellow-500/10 animate-fade-in">
          <Sparkles className="w-5 h-5 text-[#FACC15] shrink-0" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TOP HEADER & ROLE SWITCHER                                            */}
      {/* ===================================================================== */}
      <Navbar
        handleResetDataset={handleResetDataset}
        role={role}
        handleRoleSwitch={handleRoleSwitch}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedLang={selectedLang}
        setSelectedLang={setSelectedLang}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
      />

      {/* ===================================================================== */}
      {/* MAIN CONTENT CONTAINER                                                */}
      {/* ===================================================================== */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* EXECUTIVE KPI RIBBON */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#141417] border border-[#27272A] hover:border-[#FACC15]/40 rounded-xl p-4 transition">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                Total Pending Docket
              </span>
              <div className="p-2 rounded-lg bg-[#FACC15]/10 text-[#FACC15]">
                <Layers className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-[#FAFAFA]">{kpis.total}</span>
              <span className="text-xs text-[#A1A1AA]">digitized files</span>
            </div>
            <p className="mt-1 text-[11px] text-[#A1A1AA]">
              Showing <span className="text-[#FACC15] font-semibold">{filteredCases.length}</span> matching active filters
            </p>
          </div>

          <div className="bg-[#141417] border border-[#27272A] hover:border-[#FACC15]/40 rounded-xl p-4 transition">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                Urgent / Bail Priority
              </span>
              <div className="p-2 rounded-lg bg-[#FACC15]/10 text-[#FACC15]">
                <Scale className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-[#FACC15]">{kpis.urgentCount}</span>
              <span className="text-xs text-[#A1A1AA]">CUI Score â‰¥ 80</span>
            </div>
            <p className="mt-1 text-[11px] text-[#A1A1AA]">
              Pinned to morning judicial slots
            </p>
          </div>

          <div className="bg-[#141417] border border-[#27272A] hover:border-orange-500/40 rounded-xl p-4 transition">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                High Adjournment Risk
              </span>
              <div className="p-2 rounded-lg bg-orange-500/10 text-orange-400">
                <AlertTriangle className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-orange-400">{kpis.highRiskCount}</span>
              <span className="text-xs text-[#A1A1AA]">Risk â‰¥ 70%</span>
            </div>
            <p className="mt-1 text-[11px] text-[#A1A1AA]">
              Held in pre-hearing compliance gate
            </p>
          </div>

          <div className="bg-[#141417] border border-[#FACC15]/30 rounded-xl p-4 shadow-lg shadow-yellow-500/5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#FACC15]">
                Court Hours Saved
              </span>
              <div className="p-2 rounded-lg bg-[#FACC15] text-[#09090B]">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-[#FAFAFA]">{kpis.hoursSaved} hrs</span>
              <span className="text-xs text-emerald-400 font-semibold">+34% throughput</span>
            </div>
            <p className="mt-1 text-[11px] text-[#A1A1AA]">
              Via semantic batch disposal clustering
            </p>
          </div>
        </section>

        {/* WORKSPACE NAVIGATION TABS */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#27272A] pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveTab('triage')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition ${
                activeTab === 'triage'
                  ? 'bg-[#FACC15] text-[#09090B] shadow-md shadow-yellow-500/10'
                  : 'bg-[#141417] text-[#A1A1AA] border border-[#27272A] hover:text-[#FAFAFA]'
              }`}
            >
              <Gavel className="w-4 h-4" />
              1. Dynamic Cause-List & Triage Board
              {role === 'judge' && (
                <span className="ml-1 text-[10px] px-1.5 py-0.2 rounded bg-[#09090B]/20 font-extrabold">
                  JUDGE PRIMARY
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('intake')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition ${
                activeTab === 'intake'
                  ? 'bg-[#FACC15] text-[#09090B] shadow-md shadow-yellow-500/10'
                  : 'bg-[#141417] text-[#A1A1AA] border border-[#27272A] hover:text-[#FAFAFA]'
              }`}
            >
              <Languages className="w-4 h-4" />
              2. Multilingual Intake & OCR Simulator
              {role === 'clerk' && (
                <span className="ml-1 text-[10px] px-1.5 py-0.2 rounded bg-[#09090B]/20 font-extrabold">
                  CLERK PRIMARY
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('radar')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition ${
                activeTab === 'radar'
                  ? 'bg-[#FACC15] text-[#09090B] shadow-md shadow-yellow-500/10'
                  : 'bg-[#141417] text-[#A1A1AA] border border-[#27272A] hover:text-[#FAFAFA]'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
              3. Delay Prediction & Readiness Radar
              <span className="ml-1 px-1.5 py-0.5 text-[10px] rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/40">
                {kpis.highRiskCount}
              </span>
            </button>
          </div>

          {publishedTimestamp && (
            <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-lg">
              <CheckCircle2 className="w-4 h-4" />
              <span>Cause List Signed & Published at {publishedTimestamp}</span>
            </div>
          )}
        </div>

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
          setSelectedLang={setSelectedLang}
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
      {showPublishModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141417] border border-[#FACC15] rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[#FACC15] text-[#09090B]">
                <Gavel className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#FAFAFA]">
                  Approve & Publish Daily Cause List
                </h3>
                <p className="text-xs text-[#A1A1AA]">
                  Human-in-the-Loop Judicial Sign-Off
                </p>
              </div>
            </div>

            <div className="bg-[#09090B] border border-[#27272A] rounded-xl p-4 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#A1A1AA]">Ready Verified Docket Pool:</span>
                <span className="font-bold text-[#FAFAFA]">{scheduledSummary.totalReady} Cases</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A1A1AA]">Allocated Today (Morning + Afternoon):</span>
                <span className="font-bold text-[#FACC15]">{scheduledSummary.dailySlotCount} Top Priority Cases</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A1A1AA]">Estimated Bench Hearing Duration:</span>
                <span className="font-bold text-emerald-400">{scheduledSummary.estimatedHours} Hours</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A1A1AA]">Incomplete High-Risk Files Held Back:</span>
                <span className="font-bold text-orange-400">{kpis.highRiskCount} Cases</span>
              </div>
            </div>

            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              Publishing dispatches automated SMS/WhatsApp hearing time-slots in regional languages to all scheduled litigants and advocates.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowPublishModal(false)}
                className="px-4 py-2 rounded-lg bg-[#09090B] border border-[#27272A] text-xs font-bold text-[#A1A1AA] hover:text-[#FAFAFA] cursor-pointer"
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
                className="px-4 py-2 rounded-lg bg-[#FACC15] hover:bg-[#EAB308] text-[#09090B] text-xs font-extrabold cursor-pointer"
              >
                Confirm & Sign Cause List
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 4. CASE ROW SUB-COMPONENT
// ============================================================================
