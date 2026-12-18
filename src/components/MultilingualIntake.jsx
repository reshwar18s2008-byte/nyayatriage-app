import { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CheckCircle2, FileUp, Languages, Sparkles } from 'lucide-react';
import SpotlightCard from './SpotlightCard.jsx';
import { CATEGORIES, INTAKE_PRESETS, LANGUAGES } from '../data/mockCases.js';

const pipeline = [
  { step: 1, title: 'Deskew & OCR', desc: 'Script extraction' },
  { step: 2, title: 'Translate', desc: 'Legal English' },
  { step: 3, title: 'Map statutes', desc: 'BNS / BNSS' },
  { step: 4, title: 'Score docket', desc: 'CUI & delay risk' }
];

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
  openBriefModal,
  notify
}) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const loadTextFile = async (file) => {
    if (!file) return;
    if (!/\.(txt|text|csv)$/i.test(file.name) && file.type !== 'text/plain') {
      notify('Use a plain-text petition file (.txt, .text, or .csv).');
      return;
    }

    try {
      const contents = await file.text();
      if (!contents.trim()) {
        notify('The selected file is empty.');
        return;
      }
      setIntakeText(contents);
      notify(`Loaded petition text from ${file.name}.`);
    } catch (error) {
      console.error('Unable to read intake text file:', error);
      notify('Unable to read that file. Paste the petition text instead.');
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const droppedText = event.dataTransfer.getData('text/plain');
    if (droppedText.trim()) {
      setIntakeText(droppedText);
      return;
    }
    loadTextFile(event.dataTransfer.files?.[0]);
  };

  return (
    <>
      {activeTab === 'intake' && (
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
          <div className="obsidian-panel space-y-6 rounded-[26px] p-5 sm:p-7 lg:col-span-7">
            <header>
              <p className="mb-1.5 text-[9px] font-semibold uppercase tracking-[0.17em] text-[#DEC06B]">Registry intake studio</p>
              <h2 className="flex items-center gap-2 font-display text-3xl text-[#F5F2EA] sm:text-4xl">
                <Languages className="h-5 w-5 text-[#DEC06B]" />
                A filing in every language
              </h2>
              <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#9A9BA3]">
                Ingest a petition, map its statutory context, and preview the docket record before it reaches the bench.
              </p>
            </header>

            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#777982]">Start from a filing pattern</span>
                <span className="font-mono-tech text-[8px] text-[#5E6068]">DEMO PRESETS</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {Object.entries(INTAKE_PRESETS).map(([key, preset]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => applyPreset(key)}
                    className="rounded-lg border border-white/[0.075] px-3 py-1.5 text-[9px] font-medium text-[#A7A7A2] transition hover:border-[#DEC06B]/25 hover:text-[#F3DAA0]"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={runIntakePipeline} className="space-y-4">
              <div>
                <label htmlFor="intake-title" className="mb-1.5 block text-[9px] font-semibold uppercase tracking-[0.11em] text-[#858791]">
                  Case title · petitioner vs. respondent
                </label>
                <input
                  id="intake-title"
                  type="text"
                  value={intakeTitle}
                  onChange={(event) => setIntakeTitle(event.target.value)}
                  placeholder="e.g., Ramesh Gowda vs. State of Karnataka"
                  className="w-full rounded-xl border border-white/[0.075] bg-black/20 px-3.5 py-3 text-xs text-[#F5F2EA] placeholder:text-[#5E6068] focus:border-[#DEC06B]/35 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-[9px] font-semibold uppercase tracking-[0.11em] text-[#858791]">Source language</span>
                  <select
                    value={intakeLang}
                    onChange={(event) => setIntakeLang(event.target.value)}
                    className="w-full rounded-xl border border-white/[0.075] bg-[#0A0B0D] px-3 py-3 text-xs text-[#F5F2EA] focus:border-[#DEC06B]/35 focus:outline-none"
                  >
                    {LANGUAGES.map((language) => <option key={language} value={language}>{language}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[9px] font-semibold uppercase tracking-[0.11em] text-[#858791]">Matter type</span>
                  <select
                    value={intakeCategory}
                    onChange={(event) => setIntakeCategory(event.target.value)}
                    className="w-full rounded-xl border border-white/[0.075] bg-[#0A0B0D] px-3 py-3 text-xs text-[#F5F2EA] focus:border-[#DEC06B]/35 focus:outline-none"
                  >
                    {CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
                  </select>
                </label>
              </div>

              <div
                onDragEnter={(event) => {
                  event.preventDefault();
                  setIsDragging(true);
                }}
                onDragOver={(event) => event.preventDefault()}
                onDragLeave={(event) => {
                  if (event.currentTarget === event.target) setIsDragging(false);
                }}
                onDrop={handleDrop}
                className={`relative rounded-2xl border border-dashed p-2 transition-colors ${
                  isDragging ? 'border-[#DEC06B]/60 bg-[#DEC06B]/[0.045]' : 'border-white/[0.11] bg-black/15'
                }`}
              >
                <label htmlFor="petition-text" className="mb-1 flex items-center justify-between gap-2 px-2 pt-1.5">
                  <span className="text-[9px] font-semibold uppercase tracking-[0.11em] text-[#858791]">Petition text · scanned or typed</span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 text-[9px] text-[#DEC06B] transition hover:text-[#F3DAA0]"
                  >
                    <FileUp className="h-3 w-3" />
                    Choose text file
                  </button>
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.text,.csv,text/plain"
                  className="sr-only"
                  onChange={(event) => loadTextFile(event.target.files?.[0])}
                />
                <textarea
                  id="petition-text"
                  rows={6}
                  value={intakeText}
                  onChange={(event) => setIntakeText(event.target.value)}
                  placeholder="Drop plain-text petition content here, or paste it into this field…"
                  className="w-full resize-y rounded-xl bg-transparent px-2.5 py-2 text-xs leading-6 text-[#E3E1DA] outline-none placeholder:text-[#5E6068]"
                />
                <p className="px-2 pb-1 text-[8px] text-[#5E6068]">Plain text only · Kannada · हिन्दी · தமிழ் · English</p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="flex cursor-pointer items-center gap-2 text-[9px] text-[#858791]">
                  <input
                    type="checkbox"
                    checked={intakeIncompleteDoc}
                    onChange={(event) => setIntakeIncompleteDoc(event.target.checked)}
                    className="rounded border-white/[0.15] bg-black/30 text-[#DEC06B] focus:ring-0"
                  />
                  Simulate a missing mandatory annexure
                </label>
                <div className="flex flex-wrap gap-1.5" aria-label="Supported scripts">
                  {['ಕನ್ನಡ', 'हिन्दी', 'தமிழ்', 'English'].map((script) => (
                    <span key={script} className="rounded-md border border-white/[0.07] px-2 py-1 text-[8px] text-[#9A9BA3]">{script}</span>
                  ))}
                </div>
              </div>

              <motion.button
                type="submit"
                whileTap={{ scale: 0.985 }}
                disabled={pipelineStep > 0 && pipelineStep < 5}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#DEC06B]/30 bg-[#DEC06B]/[0.045] px-4 py-3.5 text-xs font-semibold text-[#F3DAA0] transition hover:bg-[#DEC06B]/[0.09] disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" />
                Run OCR &amp; legal NLP pipeline
              </motion.button>
            </form>
          </div>

          <SpotlightCard className="space-y-5 rounded-[26px] p-5 sm:p-6 lg:col-span-5" intensity={2.2}>
            <div className="relative z-10">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#DEC06B]">Live telemetry</p>
                  <h3 className="mt-1 font-display text-2xl text-[#F5F2EA]">From scan to cause list</h3>
                </div>
                <span className="font-mono-tech text-[8px] text-[#777982]">PIPELINE / 04</span>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
                {pipeline.map(({ step, title, desc }) => {
                  const done = pipelineStep > step || pipelineStep === 5;
                  const active = pipelineStep === step;
                  return (
                    <div
                      key={step}
                      className={`relative overflow-hidden rounded-xl border p-3 ${
                        done
                          ? 'border-[#4CC38A]/20 bg-[#4CC38A]/[0.035]'
                          : active
                            ? 'border-[#DEC06B]/25 bg-[#DEC06B]/[0.035]'
                            : 'border-white/[0.065] bg-black/15'
                      }`}
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <span className="font-mono-tech text-[8px] text-[#777982]">0{step}</span>
                        {done ? <CheckCircle2 className="h-3 w-3 text-[#4CC38A]" /> : (
                          <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-[#DEC06B]' : 'bg-[#34363D]'}`} />
                        )}
                      </div>
                      <p className={`text-[9px] font-semibold leading-4 ${done ? 'text-[#8FD9B1]' : active ? 'text-[#F3DAA0]' : 'text-[#B3B2AC]'}`}>
                        {title}
                      </p>
                      <p className="mt-1 text-[8px] leading-4 text-[#686A73]">{desc}</p>
                      <div className="absolute inset-x-0 bottom-0 h-px bg-white/[0.035]">
                        <motion.div
                          className={`h-full origin-left ${done ? 'bg-[#4CC38A]' : 'bg-[#DEC06B]'}`}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: done ? 1 : active ? 0.62 : 0 }}
                          transition={{ duration: 0.45, ease: 'easeOut' }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 rounded-xl border border-white/[0.065] bg-black/20 p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[8px] font-semibold uppercase tracking-[0.13em] text-[#777982]">Extracted text preview</span>
                  <span className="font-mono-tech text-[8px] text-[#5E6068]">{intakeLang.toUpperCase()}</span>
                </div>
                <p className="min-h-10 text-[10px] leading-5 text-[#AAA9A3]">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={intakeText || 'empty-preview'}
                      initial={{ opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -3 }}
                      transition={{ duration: 0.18 }}
                    >
                      {intakeText ? `${intakeText.trim().slice(0, 115)}${intakeText.trim().length > 115 ? '…' : ''}` : 'Your petition text will appear here as it is captured.'}
                    </motion.span>
                  </AnimatePresence>
                  {!reduceMotion && pipelineStep > 0 && pipelineStep < 5 && (
                    <motion.span
                      aria-hidden="true"
                      animate={{ opacity: [1, 0.2, 1] }}
                      transition={{ duration: 0.9, repeat: Infinity }}
                      className="ml-1 inline-block h-3 w-px translate-y-0.5 bg-[#DEC06B]"
                    />
                  )}
                </p>
              </div>
            </div>

            {newlyCreatedCase && (
              <div className="relative z-10 rounded-xl border border-[#4CC38A]/20 bg-[#4CC38A]/[0.035] p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[9px] font-semibold uppercase tracking-[0.13em] text-[#4CC38A]">Case registered</span>
                  <span className="font-mono-tech text-[9px] text-[#DEC06B]">CUI {newlyCreatedCase.cuiScore}/100</span>
                </div>
                <p className="mt-2 font-mono-tech text-[9px] text-[#9A9BA3]">{newlyCreatedCase.cnrNumber}</p>
                <p className="mt-1 text-xs font-medium text-[#F5F2EA]">{newlyCreatedCase.title}</p>
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => openBriefModal(newlyCreatedCase)}
                    className="rounded-lg border border-[#DEC06B]/25 px-3 py-2 text-[9px] font-semibold text-[#F3DAA0] transition hover:bg-[#DEC06B]/[0.06]"
                  >
                    Inspect brief
                  </button>
                  <button
                    onClick={() => setActiveTab('triage')}
                    className="rounded-lg border border-white/[0.07] px-3 py-2 text-[9px] font-semibold text-[#B8B8B2] transition hover:text-[#F5F2EA]"
                  >
                    View in queue
                  </button>
                </div>
              </div>
            )}
          </SpotlightCard>
        </section>
      )}
    </>
  );
}
