import { AnimatePresence, motion } from 'motion/react';
import { Info, X } from 'lucide-react';

export default function CuiScoreModal({ caseItem, showBreakdown, onToggle, onClose }) {
  const score = caseItem.cuiScore;
  const urgent = score >= 80;
  const color = score >= 90 ? '#F06449' : urgent ? '#DEC06B' : '#6B7A90';
  const factors = [
    { key: 'statutoryUrgency', label: 'Urgency & statutory window' },
    { key: 'pendencyWeight', label: 'Delay age' },
    { key: 'readinessScore', label: 'Docket readiness' },
    { key: 'clusterBonus', label: 'Batch efficiency' }
  ];
  const factorTotal = factors.reduce((sum, factor) => sum + caseItem.cuiBreakdown[factor.key], 0);

  return (
    <div className="relative">
      <button
        onClick={onToggle}
        className={`min-w-[94px] rounded-lg border px-3 py-1.5 text-left transition ${
          urgent
            ? 'border-[#DEC06B]/25 bg-[#DEC06B]/[0.045] text-[#F3DAA0]'
            : 'border-white/[0.07] text-[#F5F2EA] hover:border-[#DEC06B]/25'
        }`}
        title="Inspect CUI score breakdown"
        aria-expanded={showBreakdown}
      >
        <span className="flex items-center justify-between gap-2 text-[8px] font-semibold uppercase tracking-[0.12em] text-[#777982]">
          CUI <Info className="h-3 w-3" />
        </span>
        <span className="font-mono-tech text-xs">{score}<span className="text-[#5E6068]"> / 100</span></span>
        <span className="mt-1 block h-[2px] overflow-hidden rounded-full bg-white/[0.06]">
          <motion.span
            className="block h-full origin-left rounded-full"
            style={{ backgroundColor: color }}
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: score / 100 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
        </span>
      </button>

      <AnimatePresence>
        {showBreakdown && (
          <motion.div
            data-lenis-prevent
            initial={{ opacity: 0, scale: 0.94, rotateX: 7, y: 7 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, rotateX: -4, y: 4 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            style={{ transformPerspective: 1000 }}
            className="obsidian-panel absolute right-0 z-40 mt-2 max-h-[min(70vh,440px)] w-[min(300px,calc(100vw-2rem))] overflow-y-auto rounded-xl p-4 text-xs shadow-2xl"
          >
            <div className="mb-4 flex items-start justify-between gap-3 border-b border-white/[0.07] pb-3">
              <div>
                <span className="font-display block text-lg leading-tight text-[#F3DAA0]">Score anatomy</span>
                <span className="mt-1 block font-mono-tech text-[9px] text-[#777982]">{caseItem.cnrNumber}</span>
              </div>
              <button onClick={onClose} aria-label="Close score details" className="rounded-md p-1 text-[#777982] transition hover:text-[#F5F2EA]">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {factors.map((factor, index) => {
                const value = caseItem.cuiBreakdown[factor.key];
                return (
                  <div key={factor.key}>
                    <div className="mb-1.5 flex items-center justify-between gap-3">
                      <span className="text-[9px] text-[#9A9BA3]">{factor.label}</span>
                      <span className="font-mono-tech text-[9px] text-[#E8D59F]">+{value}</span>
                    </div>
                    <div className="h-[3px] overflow-hidden rounded-full bg-white/[0.06]">
                      <motion.span
                        className="block h-full origin-left rounded-full bg-gradient-to-r from-[#DEC06B]/55 to-[#F3DAA0]"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: Math.min(1, value / 40) }}
                        transition={{ duration: 0.55, delay: index * 0.06, ease: 'easeOut' }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-3">
              <span className="text-[9px] text-[#777982]">Weighted components</span>
              <span className="font-mono-tech text-[9px] text-[#9A9BA3]">{factorTotal} → <strong style={{ color }} className="font-medium">{score}</strong></span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
