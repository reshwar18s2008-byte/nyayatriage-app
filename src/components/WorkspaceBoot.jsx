import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

export default function WorkspaceBoot({ onComplete }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const timers = [
      window.setTimeout(() => setStep(1), 250),
      window.setTimeout(() => setStep(2), 500),
      window.setTimeout(onComplete, 1050)
    ];
    return () => timers.forEach(window.clearTimeout);
  }, [onComplete]);

  const statuses = [
    'Verifying judicial role credentials...',
    'Synchronizing 100 docket filings...',
    'Calibrating CUI priority engine...'
  ];

  return (
    <motion.div className="workspace-boot" initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={onComplete}>
      <motion.div className="boot-panel" initial={{ scale: .94, filter: 'blur(12px)' }} animate={{ scale: 1, filter: 'blur(0px)' }} transition={{ duration: .55 }}>
        <div className="boot-mark">N</div>
        <div className="boot-status"><AnimatePresence mode="wait"><motion.span key={step} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{statuses[Math.min(step, 2)]}</motion.span></AnimatePresence></div>
        <div className="boot-progress"><motion.span initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1, ease: 'easeInOut' }} /></div>
        <small>NYAYATRIAGE / SECURE BENCH ENVIRONMENT</small>
      </motion.div>
    </motion.div>
  );
}
