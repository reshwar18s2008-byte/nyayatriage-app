import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform
} from 'motion/react';

export default function SpotlightCard({
  children,
  className = '',
  intensity = 3.5,
  depth = 14
}) {
  const reduceMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const springX = useSpring(pointerX, { stiffness: 190, damping: 24, mass: 0.45 });
  const springY = useSpring(pointerY, { stiffness: 190, damping: 24, mass: 0.45 });
  const rotateX = useTransform(springY, [-0.5, 0.5], [intensity, -intensity]);
  const rotateY = useTransform(springX, [-0.5, 0.5], [-intensity, intensity]);
  const lightX = useTransform(springX, [-0.5, 0.5], ['0%', '100%']);
  const lightY = useTransform(springY, [-0.5, 0.5], ['0%', '100%']);
  const spotlight = useMotionTemplate`radial-gradient(380px circle at ${lightX} ${lightY}, rgba(222, 192, 107, 0.095), transparent 68%)`;
  const rim = useMotionTemplate`radial-gradient(300px circle at ${lightX} ${lightY}, rgba(243, 218, 160, 0.62), rgba(222, 192, 107, 0.11) 38%, transparent 72%)`;

  const handlePointerMove = (event) => {
    if (reduceMotion || event.pointerType !== 'mouse') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - bounds.left) / bounds.width - 0.5);
    pointerY.set((event.clientY - bounds.top) / bounds.height - 0.5);
  };

  const resetPointer = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <motion.article
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      style={
        reduceMotion
          ? undefined
          : {
              transformPerspective: 1100,
              rotateX,
              rotateY,
              transformStyle: 'preserve-3d'
            }
      }
      className={`group relative isolate overflow-hidden rounded-[26px] border border-white/[0.07] bg-[linear-gradient(155deg,rgba(17,19,24,.76),rgba(8,9,12,.87))] shadow-[0_24px_70px_-45px_rgba(0,0,0,.96),inset_0_1px_0_rgba(255,255,255,.035)] backdrop-blur-2xl ${className}`}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 rounded-[inherit] opacity-70 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: spotlight }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] border border-transparent p-px opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background: rim,
          WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude'
        }}
      />
      <div
        className="relative z-10 h-full"
        style={reduceMotion ? undefined : { transform: `translateZ(${depth}px)` }}
      >
        {children}
      </div>
    </motion.article>
  );
}
