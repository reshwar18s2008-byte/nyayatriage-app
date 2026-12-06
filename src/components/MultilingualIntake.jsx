import { CheckCircle2, Languages, Sparkles } from 'lucide-react';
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
            <div className="lg:col-span-7 bg-[#141417] border border-[#27272A] rounded-xl p-5 sm:p-6 space-y-5">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-[#FAFAFA] flex items-center gap-2">
                  <Languages className="w-5 h-5 text-[#FACC15]" />
                  Multilingual Case Filing & Legal OCR Intake
                </h2>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  Ingest scanned vernacular petitions (Kannada, Hindi, Tamil) or English FIRs. The AI pipeline translates text, maps BNS/BNSS 2023 statutes, and computes CUI & Delay Risk scores automatically.
                </p>
              </div>

              {/* 1-Click Sample Presets */}
              <div>
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[#FACC15] mb-2">
                  Quick Demo Presets (1-Click Fill):
                </span>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(INTAKE_PRESETS).map(([key, preset]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => applyPreset(key)}
                      className="px-3 py-1.5 rounded-lg bg-[#09090B] border border-[#27272A] hover:border-[#FACC15] text-xs font-semibold text-[#FAFAFA] transition cursor-pointer"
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
                    className="w-full px-3.5 py-2 bg-[#09090B] border border-[#27272A] rounded-lg text-sm text-[#FAFAFA] focus:outline-none focus:border-[#FACC15]"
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
                      className="w-full px-3 py-2 bg-[#09090B] border border-[#27272A] rounded-lg text-sm text-[#FAFAFA] focus:outline-none focus:border-[#FACC15]"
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
                      className="w-full px-3 py-2 bg-[#09090B] border border-[#27272A] rounded-lg text-sm text-[#FAFAFA] focus:outline-none focus:border-[#FACC15]"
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
                    className="w-full px-3.5 py-2.5 bg-[#09090B] border border-[#27272A] rounded-lg text-sm text-[#FAFAFA] focus:outline-none focus:border-[#FACC15]"
                  />
                </div>

                <label className="flex items-center gap-2.5 text-xs text-[#A1A1AA] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={intakeIncompleteDoc}
                    onChange={(e) => setIntakeIncompleteDoc(e.target.checked)}
                    className="rounded border-[#27272A] bg-[#09090B] text-[#FACC15] focus:ring-0"
                  />
                  <span>
                    Simulate missing mandatory annexure (triggers High Adjournment Risk flag in Radar)
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={pipelineStep > 0 && pipelineStep < 5}
                  className="w-full py-3 px-4 rounded-lg bg-[#FACC15] hover:bg-[#EAB308] disabled:opacity-50 text-[#09090B] font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-yellow-500/15 transition cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 stroke-[2.5]" />
                  Run OCR & Legal NLP Pipeline
                </button>
              </form>
            </div>

            {/* Right Live Pipeline Status & Output Card */}
            <div className="lg:col-span-5 bg-[#141417] border border-[#27272A] rounded-xl p-5 sm:p-6 flex flex-col justify-between space-y-6">
              <div>
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#FACC15]">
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
                        className={`p-3.5 rounded-lg border transition ${
                          isDone
                            ? 'bg-emerald-500/10 border-emerald-500/40'
                            : isActive
                            ? 'bg-[#FACC15]/15 border-[#FACC15]'
                            : 'bg-[#09090B] border-[#27272A]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-xs font-bold ${
                              isDone
                                ? 'text-emerald-400'
                                : isActive
                                ? 'text-[#FACC15]'
                                : 'text-[#FAFAFA]'
                            }`}
                          >
                            {item.title}
                          </span>
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          ) : isActive ? (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#FACC15] text-[#09090B] animate-pulse">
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
                <div className="p-4 rounded-xl bg-[#09090B] border border-[#FACC15] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#FACC15] uppercase">
                      Case Registered & Scored
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#FACC15] text-[#09090B] text-xs font-extrabold">
                      CUI: {newlyCreatedCase.cuiScore}/100
                    </span>
                  </div>
                  <div>
                    <div className="text-xs text-[#A1A1AA]">{newlyCreatedCase.cnrNumber}</div>
                    <div className="text-sm font-bold text-[#FAFAFA]">{newlyCreatedCase.title}</div>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => openBriefModal(newlyCreatedCase)}
                      className="flex-1 py-2 px-3 rounded-lg bg-[#FACC15] text-[#09090B] text-xs font-extrabold hover:bg-[#EAB308] transition cursor-pointer"
                    >
                      Inspect 1-Page AI Brief
                    </button>
                    <button
                      onClick={() => setActiveTab('triage')}
                      className="py-2 px-3 rounded-lg bg-[#141417] border border-[#27272A] text-xs font-semibold text-[#FAFAFA] hover:border-[#FACC15] transition cursor-pointer"
                    >
                      View in Queue
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}
    </>
  );
}
