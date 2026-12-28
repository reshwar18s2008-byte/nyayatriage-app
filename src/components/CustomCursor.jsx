import { useEffect } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

export default function CustomCursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 1000, damping: 75, mass: 0.18 });
  const ringY = useSpring(y, { stiffness: 1000, damping: 75, mass: 0.18 });

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return undefined;
    const move = (event) => {
      x.set(event.clientX);
      y.set(event.clientY);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, [x, y]);

  return (
    <>
      <motion.div
        className="custom-cursor-core"
        style={{ x, y, translateX: '-50%', translateY: '-50%' }}
        aria-hidden="true"
      />
      <motion.div
        className="custom-cursor-ring"
        style={{ x: ringX, y: ringY }}
        aria-hidden="true"
      />
    </>
  );
}
