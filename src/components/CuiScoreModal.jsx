import { AnimatePresence, motion } from 'motion/react';
import { Info, X } from 'lucide-react';

export default function CuiScoreModal({ caseItem, showBreakdown, onToggle, onClose }) {
  const isUrgent = caseItem.cuiScore >= 80;

  return (
    <div className="relative">
      <button
        onClick={onToggle}
        className={`rounded-lg border px-3 py-1.5 text-left transition ${
          isUrgent
            ? 'border-[#D9B45A]/35 bg-[#D9B45A]/[0.08] text-[#F0CF78]'
            : 'border-white/[0.07] text-[#F4F2EC] hover:border-[#D9B45A]/30'
        }`}
        title="Click to inspect CUI Priority Score breakdown"
        aria-expanded={showBreakdown}
      >
        <span className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#8C8D94]">
          CUI Score <Info className="h-3 w-3" />
        </span>
        <span className="font-mono-tech text-sm">{caseItem.cuiScore}<span className="text-[#696B72]"> / 100</span></span>
      </button>

      <AnimatePresence>
        {showBreakdown && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, rotateX: 7, y: 7 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, rotateX: -4, y: 4 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className="obsidian-panel absolute right-0 z-40 mt-2 w-72 rounded-xl p-4 text-xs shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between border-b border-white/[0.07] pb-2">
              <span className="font-semibold text-[#F0CF78]">CUI Explainability</span>
              <button onClick={onClose} aria-label="Close score details" className="text-[#8C8D94] hover:text-[#F4F2EC]">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="space-y-2.5">
              <ScoreLine label="Statutory / Human Urgency" value={caseItem.cuiBreakdown.statutoryUrgency} />
              <ScoreLine label="Pendency Age Weight" value={caseItem.cuiBreakdown.pendencyWeight} />
              <ScoreLine label="Docket Readiness Score" value={caseItem.cuiBreakdown.readinessScore} />
              <ScoreLine label="Batch Cluster Efficiency" value={caseItem.cuiBreakdown.clusterBonus} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ScoreLine({ label, value }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-[#8C8D94]">{label}:</span>
      <span className="font-mono-tech text-[#F4F2EC]">+{value}</span>
    </div>
  );
}
