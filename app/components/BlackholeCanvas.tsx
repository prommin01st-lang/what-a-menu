'use client';

import { useEffect, useRef } from 'react';

interface BlackholeCanvasProps {
  isActive: boolean;
  clickCount: number;
}

/* ========== CONFIGURATION ========== */
const PARTICLE_COUNT = 250;
const SUCK_DURATION = 1200; // ms
const BURST_DURATION = 1500; // ms
const TRAIL_LENGTH = 6;

const COLORS_SUCK = ['#ffffff', '#fff176', '#ffb74d', '#ef5350'];
const COLORS_BURST = ['#ffffff', '#fff176', '#ffb74d', '#ef5350', '#ab47bc'];

/* Pre-allocated typed arrays for performance */
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  phase: 'suck' | 'burst' | 'dead';
  hasTrail: boolean;
  trailX: Float32Array;
  trailY: Float32Array;
  trailHead: number;
}

function createParticle(cx: number, cy: number, vw: number, vh: number): Particle {
  const edge = Math.floor(Math.random() * 4);
  let x = 0, y = 0;
  switch (edge) {
    case 0: x = Math.random() * vw; y = -10; break;
    case 1: x = vw + 10; y = Math.random() * vh; break;
    case 2: x = Math.random() * vw; y = vh + 10; break;
    case 3: x = -10; y = Math.random() * vh; break;
  }

  const dx = cx - x;
  const dy = cy - y;
  const dist = Math.sqrt(dx * dx + dy * dy) || 1;
  const speed = 1.5 + Math.random() * 2;

  return {
    x,
    y,
    vx: (dx / dist) * speed,
    vy: (dy / dist) * speed,
    radius: 2 + Math.random() * 2,
    color: COLORS_SUCK[Math.floor(Math.random() * COLORS_SUCK.length)],
    phase: 'suck',
    hasTrail: Math.random() < 0.25,
    trailX: new Float32Array(TRAIL_LENGTH),
    trailY: new Float32Array(TRAIL_LENGTH),
    trailHead: 0,
  };
}

export default function BlackholeCanvas({ isActive, clickCount }: BlackholeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const particlesRef = useRef<Particle[]>([]);
  const startTimeRef = useRef<number>(0);
  const hasTriggeredRef = useRef(false);

  useEffect(() => {
    if (!isActive) {
      hasTriggeredRef.current = false;
      return;
    }
    if (hasTriggeredRef.current) return;
    hasTriggeredRef.current = true;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const cx = vw / 2;
    const cy = vh / 2;

    const particles: Particle[] = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(createParticle(cx, cy, vw, vh));
    }
    particlesRef.current = particles;
    startTimeRef.current = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startTimeRef.current;
      ctx.clearRect(0, 0, vw, vh);

      let globalAlpha = 1;
      const totalDuration = SUCK_DURATION + BURST_DURATION;
      if (elapsed > totalDuration - 400) {
        globalAlpha = Math.max(0, 1 - (elapsed - (totalDuration - 400)) / 400);
      }
      ctx.globalAlpha = globalAlpha;

      let aliveCount = 0;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (p.phase === 'dead') continue;
        aliveCount++;

        if (elapsed < SUCK_DURATION) {
          const dx = cx - p.x;
          const dy = cy - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;

          const gravity = 800 / (dist + 40);
          p.vx += (dx / dist) * gravity * 0.016;
          p.vy += (dy / dist) * gravity * 0.016;

          const spiralStrength = 2.5 + (clickCount >= 40 ? 2 : 0);
          p.vx += (-dy / dist) * spiralStrength * 0.016;
          p.vy += (dx / dist) * spiralStrength * 0.016;

          p.vx *= 0.985;
          p.vy *= 0.985;

          p.x += p.vx;
          p.y += p.vy;

          if (dist < 12 || elapsed > SUCK_DURATION - 50) {
            p.phase = 'burst';
            const angle = Math.random() * Math.PI * 2;
            const speed = 6 + Math.random() * 10 + (clickCount >= 40 ? 4 : 0);
            p.vx = Math.cos(angle) * speed;
            p.vy = Math.sin(angle) * speed;
            p.color = COLORS_BURST[Math.floor(Math.random() * COLORS_BURST.length)];
          }
        } else if (elapsed < totalDuration) {
          p.x += p.vx;
          p.y += p.vy;

          p.vx *= 0.985;
          p.vy *= 0.985;

          p.radius *= 0.995;
          if (p.radius < 0.5) p.phase = 'dead';
        } else {
          p.phase = 'dead';
        }

        if (p.hasTrail && p.phase !== 'dead') {
          p.trailHead = (p.trailHead + 1) % TRAIL_LENGTH;
          p.trailX[p.trailHead] = p.x;
          p.trailY[p.trailHead] = p.y;
        }

        if (p.hasTrail) {
          for (let t = 0; t < TRAIL_LENGTH - 1; t++) {
            const idx = (p.trailHead + 1 + t) % TRAIL_LENGTH;
            const nextIdx = (idx + 1) % TRAIL_LENGTH;
            const tx = p.trailX[idx];
            const ty = p.trailY[idx];
            const nx = p.trailX[nextIdx];
            const ny = p.trailY[nextIdx];

            if (tx === 0 && ty === 0) continue;

            const alpha = (t / TRAIL_LENGTH) * globalAlpha * 0.6;
            ctx.beginPath();
            ctx.strokeStyle = p.color;
            ctx.globalAlpha = alpha;
            ctx.lineWidth = p.radius * (t / TRAIL_LENGTH);
            ctx.moveTo(tx, ty);
            ctx.lineTo(nx, ny);
            ctx.stroke();
          }
          ctx.globalAlpha = globalAlpha;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.5, p.radius), 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = globalAlpha;
        ctx.fill();
      }

      if (aliveCount > 0 && elapsed < totalDuration + 500) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, vw, vh);
      }
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [isActive, clickCount]);

  if (!isActive && clickCount < 30) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-40 pointer-events-none"
      aria-hidden="true"
    />
  );
}
