import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";

export default function TiltCard({ children, className = "", intensity = 6 }) {
  const prefersReduced = useReducedMotion();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springX = useSpring(mouseX, { stiffness: 220, damping: 24, mass: 0.4 });
  const springY = useSpring(mouseY, { stiffness: 220, damping: 24, mass: 0.4 });

  const rotateX = useTransform(springY, [-0.5, 0.5], [intensity, -intensity]);
  const rotateY = useTransform(springX, [-0.5, 0.5], [-intensity, intensity]);

  const glowX = useTransform(springX, [-0.5, 0.5], ["0%", "100%"]);
  const glowY = useTransform(springY, [-0.5, 0.5], ["0%", "100%"]);
  const spotlight = useMotionTemplate`radial-gradient(360px circle at ${glowX} ${glowY}, rgba(217, 180, 90, 0.13), transparent 65%)`;

  const handleMove = (e) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={
        prefersReduced
          ? undefined
          : {
              transformPerspective: 1000,
              rotateX,
              rotateY,
              transformStyle: "preserve-3d",
            }
      }
      className={`relative obsidian-panel rounded-2xl transition-colors duration-300 hover:border-[rgba(217,180,90,0.3)] ${className}`}
    >
      {/* Clipped inner spotlight layer so outer preserve-3d isn't flattened */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden"
        style={{ background: spotlight }}
      />
      <div
        className="relative"
        style={prefersReduced ? undefined : { transform: "translateZ(18px)" }}
      >
        {children}
      </div>
    </motion.div>
  );
}