import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

const NODE_COUNT = 65;
const LINK_DISTANCE = 154;

export default function AmbientField() {
  const canvasRef = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return undefined;

    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let frame = 0;
    let pointer = { x: -1000, y: -1000 };
    let nodes = [];

    const resize = () => {
      const previousWidth = width;
      const previousHeight = height;
      width = window.innerWidth;
      height = window.innerHeight;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.7);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      if (!nodes.length) {
        nodes = Array.from({ length: NODE_COUNT }, (_, index) => ({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.11,
          vy: (Math.random() - 0.5) * 0.11,
          radius: index % 8 === 0 ? 1.7 : 0.75 + Math.random() * 0.65,
          phase: Math.random() * Math.PI * 2,
          brass: index % 4 !== 0
        }));
      } else if (previousWidth && previousHeight) {
        nodes.forEach((node) => {
          node.x = (node.x / previousWidth) * width;
          node.y = (node.y / previousHeight) * height;
        });
      }
    };

    const draw = (timestamp = 0) => {
      frame = 0;
      if (document.hidden) return;
      context.clearRect(0, 0, width, height);

      const orbit = context.createLinearGradient(width * 0.08, 0, width * 0.92, 0);
      orbit.addColorStop(0, 'rgba(222,192,107,0)');
      orbit.addColorStop(0.5, 'rgba(222,192,107,0.07)');
      orbit.addColorStop(1, 'rgba(222,192,107,0)');
      context.beginPath();
      context.ellipse(
        width * 0.5,
        height * 0.39,
        Math.min(width * 0.43, 620),
        Math.min(height * 0.24, 230),
        -0.035,
        Math.PI * 1.06,
        Math.PI * 1.93
      );
      context.strokeStyle = orbit;
      context.lineWidth = 0.8;
      context.stroke();

      const time = timestamp * 0.00016;
      nodes.forEach((node) => {
        if (!reduceMotion) {
          node.vx += (Math.sin(time + node.phase) * 0.018 - node.vx) * 0.006;
          node.vy += (Math.cos(time * 0.83 + node.phase) * 0.018 - node.vy) * 0.006;
          const dx = pointer.x - node.x;
          const dy = pointer.y - node.y;
          const distance = Math.hypot(dx, dy);
          if (distance < 210 && distance > 0) {
            const pull = (1 - distance / 210) * 0.0008;
            node.vx += dx * pull;
            node.vy += dy * pull;
          }
          node.x += node.vx;
          node.y += node.vy;
          if (node.x < -12) node.x = width + 12;
          if (node.x > width + 12) node.x = -12;
          if (node.y < -12) node.y = height + 12;
          if (node.y > height + 12) node.y = -12;
        }
      });

      for (let first = 0; first < nodes.length; first += 1) {
        const node = nodes[first];
        for (let second = first + 1; second < nodes.length; second += 1) {
          const neighbor = nodes[second];
          const distance = Math.hypot(node.x - neighbor.x, node.y - neighbor.y);
          if (distance >= LINK_DISTANCE) continue;
          const alpha = 0.04 + (1 - distance / LINK_DISTANCE) * 0.065;
          context.beginPath();
          context.moveTo(node.x, node.y);
          context.lineTo(neighbor.x, neighbor.y);
          context.strokeStyle = `rgba(222,192,107,${alpha})`;
          context.lineWidth = 0.55;
          context.stroke();
        }

        context.beginPath();
        context.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        context.fillStyle = node.brass
          ? 'rgba(222,192,107,0.5)'
          : 'rgba(245,242,234,0.38)';
        context.fill();
      }

      if (!reduceMotion) frame = window.requestAnimationFrame(draw);
    };

    const start = () => {
      if (!document.hidden && !frame) frame = window.requestAnimationFrame(draw);
    };

    const handleVisibility = () => {
      if (document.hidden && frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      } else {
        start();
      }
    };
    const handlePointer = (event) => {
      pointer = { x: event.clientX, y: event.clientY };
    };

    resize();
    draw();
    if (!reduceMotion) start();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', handlePointer, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [reduceMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-80"
    />
  );
}
