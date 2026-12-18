import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';

export default function MagneticButton({
  children,
  className = '',
  strength = 12,
  as = 'button',
  ...props
}) {
  const reduceMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 20 });
  const springY = useSpring(y, { stiffness: 260, damping: 20 });

  const handlePointerMove = (event) => {
    if (reduceMotion || event.pointerType !== 'mouse') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    x.set(((event.clientX - bounds.left) / bounds.width - 0.5) * strength);
    y.set(((event.clientY - bounds.top) / bounds.height - 0.5) * strength);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  const Component = motion[as] || motion.button;

  return (
    <Component
      data-cursor="interactive"
      onPointerMove={handlePointerMove}
      onPointerLeave={reset}
      whileTap={reduceMotion ? undefined : { scale: 0.96 }}
      style={reduceMotion ? undefined : { x: springX, y: springY }}
      className={`magnetic-button ${className}`}
      {...props}
    >
      <span className="magnetic-glare" aria-hidden="true" />
      <span className="relative z-10 flex items-center justify-center gap-2">{children}</span>
    </Component>
  );
}
