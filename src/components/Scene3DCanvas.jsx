import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

export default function Scene3DCanvas({ intensity = 'hero' }) {
  const canvasRef = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let frame = 0;
    let scrollProgress = 0;
    let hidden = false;
    let mouseX = 0;
    let mouseY = 0;
    let camYaw = 0;
    let camPitch = 0;
    const rings = [];
    const ripples = [];
    const motes = Array.from({ length: 110 }, (_, i) => ({
      x: (Math.random() - 0.5) * 1800,
      y: (Math.random() - 0.5) * 1100,
      z: 180 + ((i * 97) % 1500),
      r: 0.35 + Math.random() * 1.2,
      speed: 0.15 + Math.random() * 0.28
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduceMotion && !hidden) render(0);
    };

    const onMouse = (event) => {
      mouseX = event.clientX / width - 0.5;
      mouseY = event.clientY / height - 0.5;
    };
    const onScroll = () => {
      const max = Math.max(document.documentElement.scrollHeight - height, 1);
      scrollProgress = Math.max(0, Math.min(1, window.scrollY / max));
    };
    const onClick = (event) => ripples.push({ x: event.clientX, y: event.clientY, age: 0 });
    const onVisibility = () => {
      hidden = document.hidden;
      if (hidden) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      } else if (reduceMotion) {
        render(0);
      } else if (!frame) {
        frame = window.requestAnimationFrame(render);
      }
    };

    const rotatePoint = (point, yaw, pitch) => {
      let x = point[0];
      let y = point[1];
      let z = point[2];
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      [x, z] = [x * cy - z * sy, x * sy + z * cy];
      const cx = Math.cos(pitch);
      const sx = Math.sin(pitch);
      [y, z] = [y * cx - z * sx, y * sx + z * cx];
      return [x, y, z];
    };

    const project = (point, scale = 1) => {
      const fov = 720;
      const z = point[2] + 950;
      const cameraZ = 80 + scrollProgress * 240;
      const projectedScale = fov / Math.max(220, z + cameraZ);
      return [
        width * 0.5 + point[0] * projectedScale * scale,
        height * (intensity === 'auth' ? 0.48 : 0.45) + point[1] * projectedScale * scale,
        projectedScale
      ];
    };

    const drawAstrolabe = (time) => {
      if (intensity === 'subtle') return;
      const scale = intensity === 'auth' ? 0.72 : 0.9;
      const centerY = intensity === 'auth' ? 0 : -30;
      const nodes = [];
      const phi = (1 + Math.sqrt(5)) / 2;
      [
        [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
        [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
        [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
      ].forEach((point) => {
        const norm = Math.sqrt(point[0] ** 2 + point[1] ** 2 + point[2] ** 2);
        nodes.push(point.map((v) => (v / norm) * 190));
      });
      const yaw = time * 0.00018 + camYaw;
      const pitch = time * 0.00008 + camPitch;
      const projected = nodes.map((node) => {
        const rotated = rotatePoint([node[0], node[1] + centerY, node[2]], yaw, pitch);
        return [...project(rotated, scale), rotated[2]];
      });
      ctx.lineWidth = 0.55;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const distance = Math.sqrt(nodes[i].reduce((sum, v, k) => sum + (v - nodes[j][k]) ** 2, 0));
          if (distance < 220) {
            const avgDepth = (projected[i][3] + projected[j][3]) / 2;
            ctx.strokeStyle = `rgba(243,218,160,${avgDepth > 0 ? 0.18 : 0.055})`;
            ctx.beginPath();
            ctx.moveTo(projected[i][0], projected[i][1]);
            ctx.lineTo(projected[j][0], projected[j][1]);
            ctx.stroke();
          }
        }
      }
      projected.forEach((point) => {
        const bloom = point[3] > 20;
        ctx.fillStyle = bloom ? '#F3DAA0' : 'rgba(222,192,107,.32)';
        ctx.beginPath();
        ctx.arc(point[0], point[1], bloom ? 2.2 : 1, 0, Math.PI * 2);
        ctx.fill();
        if (bloom) {
          ctx.fillStyle = 'rgba(243,218,160,.08)';
          ctx.beginPath();
          ctx.arc(point[0], point[1], 7, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      rings.length = 0;
      [0.92, 1.12, 1.28].forEach((ringScale, index) => {
        ctx.save();
        ctx.translate(width * 0.5, height * (intensity === 'auth' ? 0.48 : 0.45));
        ctx.rotate(yaw * (index + 1) * 0.45 + index * 0.7);
        ctx.scale(ringScale, ringScale * (0.42 + index * 0.05));
        ctx.strokeStyle = `rgba(222,192,107,${0.12 - index * 0.022})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.ellipse(0, 0, 145, 145, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });
    };

    const drawFloor = (time) => {
      const horizon = height * (intensity === 'auth' ? 0.62 : 0.72);
      ctx.save();
      ctx.beginPath();
      const gradient = ctx.createLinearGradient(0, horizon, 0, height);
      gradient.addColorStop(0, 'rgba(222,192,107,.09)');
      gradient.addColorStop(0.35, 'rgba(222,192,107,.025)');
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.strokeStyle = gradient;
      for (let i = -10; i <= 10; i++) {
        ctx.beginPath();
        ctx.moveTo(width * 0.5 + i * 18, horizon);
        ctx.lineTo(width * 0.5 + i * 140, height);
        ctx.stroke();
      }
      for (let row = 0; row < 18; row++) {
        const p = row / 17;
        const y = horizon + p * p * (height - horizon);
        ctx.beginPath();
        for (let x = -40; x <= width + 40; x += 20) {
          const ripple = Math.sin(x * 0.012 + time * 0.0007 + row * 0.28) * (1.5 + p * 4);
          if (x === -40) ctx.moveTo(x, y + ripple);
          else ctx.lineTo(x, y + ripple);
        }
        ctx.strokeStyle = `rgba(222,192,107,${0.025 + p * 0.055})`;
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawMotes = () => {
      motes.forEach((mote) => {
        mote.z -= mote.speed * (1 + scrollProgress * 2.5);
        if (mote.z < 180) {
          mote.z = 1680;
          mote.x = (Math.random() - 0.5) * 1800;
          mote.y = (Math.random() - 0.5) * 1100;
        }
        const projected = project([mote.x, mote.y, mote.z], 1);
        const alpha = Math.max(0.08, Math.min(0.75, 1 - mote.z / 1900));
        ctx.fillStyle = `rgba(243,218,160,${alpha})`;
        ctx.beginPath();
        ctx.arc(projected[0], projected[1], mote.r * projected[2] * 1.6, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    const drawRipples = () => {
      for (let i = ripples.length - 1; i >= 0; i--) {
        const ripple = ripples[i];
        ripple.age += 0.018;
        if (ripple.age > 1) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.translate(ripple.x, ripple.y);
        ctx.scale(1, 0.42);
        ctx.strokeStyle = `rgba(243,218,160,${(1 - ripple.age) * 0.35})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, 0, 12 + ripple.age * 110, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    };

    const render = (time) => {
      frame = 0;
      if (hidden) return;
      camYaw += (mouseX * 0.24 - camYaw) * (reduceMotion ? 1 : 0.035);
      camPitch += (mouseY * 0.16 - camPitch) * (reduceMotion ? 1 : 0.035);
      ctx.clearRect(0, 0, width, height);
      drawFloor(reduceMotion ? 0 : time);
      drawAstrolabe(reduceMotion ? 1000 : time);
      drawMotes();
      drawRipples();
      if (!reduceMotion) frame = window.requestAnimationFrame(render);
    };

    resize();
    onScroll();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMouse);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('click', onClick);
    document.addEventListener('visibilitychange', onVisibility);
    if (reduceMotion) render(0);
    else frame = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouse);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('click', onClick);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [intensity, reduceMotion]);

  return <canvas ref={canvasRef} className="scene-3d-canvas pointer-events-none" aria-hidden="true" />;
}
