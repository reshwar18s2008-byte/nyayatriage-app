import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const ringScale = useRef(1);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const springX = useSpring(x, { stiffness: 420, damping: 34, mass: 0.3 });
  const springY = useSpring(y, { stiffness: 420, damping: 34, mass: 0.3 });

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    setEnabled(true);
    const move = (event) => {
      x.set(event.clientX);
      y.set(event.clientY);
    };
    const over = (event) => {
      const interactive = event.target.closest('[data-cursor="interactive"], button, a, input, [role="button"]');
      ringScale.current = interactive ? 1.65 : 1;
    };
    window.addEventListener('pointermove', move);
    document.addEventListener('pointerover', over);
    return () => {
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerover', over);
    };
  }, [x, y]);

  if (!enabled) return null;

  return (
    <>
      <motion.div
        className="custom-cursor-core"
        style={{ x, y }}
        aria-hidden="true"
      />
      <motion.div
        className="custom-cursor-ring"
        style={{ x: springX, y: springY, scale: ringScale.current }}
        animate={{ scale: ringScale.current }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        aria-hidden="true"
      />
    </>
  );
}
