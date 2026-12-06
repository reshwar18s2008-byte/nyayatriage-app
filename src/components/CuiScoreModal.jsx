import { Info, X } from 'lucide-react';

export default function CuiScoreModal({ caseItem, showBreakdown, onToggle, onClose }) {
  const isUrgent = caseItem.cuiScore >= 80;

  return (
        <div className="relative">
          <button
            onClick={onToggle}
            className={`px-3 py-1.5 rounded-lg border text-left transition cursor-pointer ${
              isUrgent
                ? 'bg-[#FACC15]/15 border-[#FACC15] text-[#FACC15]'
                : 'bg-[#09090B] border-[#27272A] text-[#FAFAFA] hover:border-[#FACC15]/50'
            }`}
            title="Click to inspect CUI Priority Score breakdown"
          >
            <div className="text-[10px] uppercase font-bold tracking-wider opacity-80 flex items-center gap-1">
              CUI Score <Info className="w-3 h-3" />
            </div>
            <div className="text-sm font-extrabold">{caseItem.cuiScore} / 100</div>
          </button>

          {showBreakdown && (
            <div className="absolute right-0 mt-2 w-64 z-40 bg-[#09090B] border border-[#FACC15] rounded-xl p-3.5 shadow-2xl text-xs space-y-2">
              <div className="flex items-center justify-between border-b border-[#27272A] pb-1.5">
                <span className="font-extrabold text-[#FACC15]">CUI Explainability Breakdown</span>
                <button
                  onClick={onClose}
                  className="text-[#A1A1AA] hover:text-[#FAFAFA]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A1A1AA]">Statutory / Human Urgency:</span>
                <span className="font-bold text-[#FAFAFA]">+{caseItem.cuiBreakdown.statutoryUrgency}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A1A1AA]">Pendency Age Weight:</span>
                <span className="font-bold text-[#FAFAFA]">+{caseItem.cuiBreakdown.pendencyWeight}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A1A1AA]">Docket Readiness Score:</span>
                <span className="font-bold text-emerald-400">+{caseItem.cuiBreakdown.readinessScore}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A1A1AA]">Batch Cluster Efficiency:</span>
                <span className="font-bold text-[#FACC15]">+{caseItem.cuiBreakdown.clusterBonus}</span>
              </div>
            </div>
          )}
        </div>
  );
}
