import { CheckCircle2, Languages, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import TiltCard from './TiltCard.jsx';
import { CATEGORIES, INTAKE_PRESETS, LANGUAGES } from '../data/mockCases.js';

export default function MultilingualIntake({
  activeTab,
  setActiveTab,
  intakeTitle,
  setIntakeTitle,
  intakeCategory,
  setIntakeCategory,
  intakeLang,
  setIntakeLang,
  intakeText,
  setIntakeText,
  intakeIncompleteDoc,
  setIntakeIncompleteDoc,
  pipelineStep,
  newlyCreatedCase,
  applyPreset,
  runIntakePipeline,
  openBriefModal
}) {
  return (
    <>
        {activeTab === 'intake' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Intake Form */}
            <div className="obsidian-panel lg:col-span-7 rounded-2xl p-5 sm:p-7 space-y-6">
              <div>
                <h2 className="font-display text-2xl text-[#F4F2EC] flex items-center gap-2 sm:text-3xl">
                  <Languages className="w-5 h-5 text-[#D9B45A]" />
                  Multilingual filing & legal OCR
                </h2>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  Ingest scanned vernacular petitions (Kannada, Hindi, Tamil) or English FIRs. The AI pipeline translates text, maps BNS/BNSS 2023 statutes, and computes CUI & Delay Risk scores automatically.
                </p>
              </div>

              {/* 1-Click Sample Presets */}
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.15em] text-[#D9B45A] mb-2">
                  Quick Demo Presets (1-Click Fill):
                </span>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(INTAKE_PRESETS).map(([key, preset]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => applyPreset(key)}
                      className="rounded-lg border border-white/[0.07] px-3 py-1.5 text-xs font-medium text-[#C3C2BC] transition hover:border-[#D9B45A]/30 hover:text-[#F0CF78]"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={runIntakePipeline} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#A1A1AA] mb-1">
                    Case Title (Petitioner vs. Respondent)
                  </label>
                  <input
                    type="text"
                    value={intakeTitle}
                    onChange={(e) => setIntakeTitle(e.target.value)}
                    placeholder="e.g., Ramesh Gowda vs. State of Karnataka"
                    className="w-full rounded-lg border border-white/[0.07] bg-black/20 px-3.5 py-2 text-sm text-[#F4F2EC] focus:border-[#D9B45A]/45 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#A1A1AA] mb-1">
                      Source Document Language
                    </label>
                    <select
                      value={intakeLang}
                      onChange={(e) => setIntakeLang(e.target.value)}
                      className="w-full rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-sm text-[#F4F2EC] focus:border-[#D9B45A]/45 focus:outline-none"
                    >
                      {LANGUAGES.map((l) => (
                        <option key={l} value={l}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#A1A1AA] mb-1">
                      Case Category
                    </label>
                    <select
                      value={intakeCategory}
                      onChange={(e) => setIntakeCategory(e.target.value)}
                      className="w-full rounded-lg border border-white/[0.07] bg-black/20 px-3 py-2 text-sm text-[#F4F2EC] focus:border-[#D9B45A]/45 focus:outline-none"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#A1A1AA] mb-1">
                    Scanned Petition / FIR Text (Vernacular or English)
                  </label>
                  <textarea
                    rows={5}
                    value={intakeText}
                    onChange={(e) => setIntakeText(e.target.value)}
                    placeholder="Paste regional-language petition text or click one of the 1-click preset buttons above..."
                    className="w-full rounded-lg border border-white/[0.07] bg-black/20 px-3.5 py-2.5 text-sm text-[#F4F2EC] focus:border-[#D9B45A]/45 focus:outline-none"
                  />
                </div>

                <label className="flex items-center gap-2.5 text-xs text-[#A1A1AA] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={intakeIncompleteDoc}
                    onChange={(e) => setIntakeIncompleteDoc(e.target.checked)}
                    className="rounded border-white/[0.14] bg-black/20 text-[#D9B45A] focus:ring-0"
                  />
                  <span>
                    Simulate missing mandatory annexure (triggers High Adjournment Risk flag in Radar)
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={pipelineStep > 0 && pipelineStep < 5}
                  className="w-full rounded-lg bg-[#D9B45A] px-4 py-3 text-sm font-extrabold text-[#09090B] transition hover:bg-[#F0CF78] disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 stroke-[2.5]" />
                  Run OCR & Legal NLP Pipeline
                </button>
              </form>
            </div>

            {/* Right Live Pipeline Status & Output Card */}
            <TiltCard className="lg:col-span-5 rounded-2xl p-5 sm:p-6">
              <div className="flex flex-col justify-between space-y-6">
              <div>
                <h3 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D9B45A]">
                  Automated Triage Pipeline Telemetry
                </h3>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  Real-time execution stages from raw vernacular scan to prioritized cause-list entry.
                </p>

                <div className="mt-5 space-y-3.5">
                  {[
                    {
                      step: 1,
                      title: '1. Deskewing & Multilingual OCR',
                      desc: 'Extracting bounding boxes & text from regional script'
                    },
                    {
                      step: 2,
                      title: '2. IndicTrans2 Legal Translation',
                      desc: 'Translating vernacular clauses into standardized legal English'
                    },
                    {
                      step: 3,
                      title: '3. BNS / BNSS 2023 Statute Mapping',
                      desc: 'Cross-referencing legacy IPC/CrPC sections & precedents'
                    },
                    {
                      step: 4,
                      title: '4. CUI Priority & Delay Risk Scoring',
                      desc: 'Computing urgency index & checking annexure completeness'
                    }
                  ].map((item) => {
                    const isDone = pipelineStep > item.step || pipelineStep === 5;
                    const isActive = pipelineStep === item.step;
                    return (
                      <div
                        key={item.step}
                        className={`relative overflow-hidden rounded-xl border p-3.5 transition ${
                          isDone
                            ? 'bg-emerald-500/[0.04] border-emerald-400/20'
                            : isActive
                            ? 'bg-[#D9B45A]/[0.045] border-[#D9B45A]/25'
                            : 'bg-black/15 border-white/[0.07]'
                        }`}
                      >
                        <div className="absolute inset-x-0 bottom-0 h-px bg-white/[0.05]">
                          <motion.div
                            className={`h-full origin-left ${isDone ? 'bg-emerald-300/70' : 'bg-[#D9B45A]'}`}
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: isDone ? 1 : isActive ? 0.62 : 0 }}
                            transition={{ duration: 0.45, ease: 'easeOut' }}
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-xs font-bold ${
                              isDone
                                ? 'text-emerald-400'
                                : isActive
                                ? 'text-[#F0CF78]'
                                : 'text-[#FAFAFA]'
                            }`}
                          >
                            {item.title}
                          </span>
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          ) : isActive ? (
                            <span className="font-mono-tech text-[9px] font-semibold tracking-wider text-[#F0CF78]">
                              RUNNING
                            </span>
                          ) : (
                            <span className="text-[10px] text-[#A1A1AA]">IDLE</span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#A1A1AA] mt-1">{item.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Completed Output Card */}
              {newlyCreatedCase && (
                <div className="rounded-xl border border-white/[0.07] bg-black/20 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#D9B45A]">
                      Case Registered & Scored
                    </span>
                    <span className="font-mono-tech text-xs text-[#F0CF78]">
                      CUI: {newlyCreatedCase.cuiScore}/100
                    </span>
                  </div>
                  <div>
                    <div className="font-mono-tech text-[11px] text-[#A1A1AA]">{newlyCreatedCase.cnrNumber}</div>
                    <div className="text-sm font-semibold text-[#FAFAFA]">{newlyCreatedCase.title}</div>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => openBriefModal(newlyCreatedCase)}
                      className="flex-1 rounded-lg border border-[#D9B45A]/30 px-3 py-2 text-xs font-semibold text-[#F0CF78] transition hover:bg-[#D9B45A]/[0.08]"
                    >
                      Inspect 1-Page AI Brief
                    </button>
                    <button
                      onClick={() => setActiveTab('triage')}
                      className="rounded-lg border border-white/[0.07] px-3 py-2 text-xs font-semibold text-[#C3C2BC] transition hover:text-[#F4F2EC]"
                    >
                      View in Queue
                    </button>
                  </div>
                </div>
              )}
            </div>
            </TiltCard>
          </section>
        )}
    </>
  );
}
