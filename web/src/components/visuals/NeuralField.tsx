"use client";

import { useEffect, useRef } from "react";

/**
 * Abstract neural network: layered nodes, hairline weights and signal
 * pulses travelling between layers. Nodes near the pointer brighten.
 * Renders only while on screen; draws a single static frame under
 * reduced motion.
 */
export default function NeuralField({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cvs = ref.current!;
    const ctx = cvs.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const layers = [5, 8, 10, 8, 4];
    type Node = { x: number; y: number; l: number; phase: number };
    type Edge = { a: Node; b: Node; w: number };
    type Pulse = { e: Edge; t: number; v: number };
    let nodes: Node[] = [];
    let edges: Edge[] = [];
    const pulses: Pulse[] = [];
    let W = 0;
    let H = 0;
    let dpr = 1;
    const pointer = { x: -9999, y: -9999 };
    let raf = 0;
    let running = false;

    // deterministic pseudo-random so the composition is stable
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

    const build = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cvs.clientWidth;
      H = cvs.clientHeight;
      cvs.width = W * dpr;
      cvs.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed = 7;
      nodes = [];
      edges = [];
      const padX = W * 0.12;
      const padY = H * 0.16;
      layers.forEach((count, l) => {
        const x = padX + ((W - padX * 2) * l) / (layers.length - 1);
        for (let i = 0; i < count; i++) {
          const y = padY + ((H - padY * 2) * (i + 0.5)) / count + (rand() - 0.5) * 14;
          nodes.push({ x, y, l, phase: rand() * Math.PI * 2 });
        }
      });
      for (const a of nodes)
        for (const b of nodes) if (b.l === a.l + 1 && rand() > 0.35) edges.push({ a, b, w: rand() });
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, W, H);
      // weights
      for (const e of edges) {
        ctx.strokeStyle = `rgba(0,217,139,${0.1 + e.w * 0.24})`;
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(e.a.x, e.a.y);
        ctx.lineTo(e.b.x, e.b.y);
        ctx.stroke();
      }
      // pulses
      if (!reduced) {
        if (pulses.length < 26 && Math.random() < 0.35) {
          const e = edges[(Math.random() * edges.length) | 0];
          if (e) pulses.push({ e, t: 0, v: 0.006 + Math.random() * 0.01 });
        }
        for (let i = pulses.length - 1; i >= 0; i--) {
          const p = pulses[i];
          p.t += p.v;
          if (p.t >= 1) {
            pulses.splice(i, 1);
            continue;
          }
          const x = p.e.a.x + (p.e.b.x - p.e.a.x) * p.t;
          const y = p.e.a.y + (p.e.b.y - p.e.a.y) * p.t;
          const g = ctx.createRadialGradient(x, y, 0, x, y, 10);
          g.addColorStop(0, "rgba(0,217,139,0.9)");
          g.addColorStop(1, "rgba(0,217,139,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, y, 10, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // nodes
      for (const n of nodes) {
        const d = Math.hypot(n.x - pointer.x, n.y - pointer.y);
        const near = Math.max(0, 1 - d / 180);
        const breathe = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(time * 0.0012 + n.phase);
        const r = 2 + near * 3;
        ctx.fillStyle = `rgba(241,242,237,${0.25 + breathe * 0.25 + near * 0.5})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx.fill();
        if (near > 0.05) {
          ctx.strokeStyle = `rgba(0,217,139,${near * 0.8})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(n.x, n.y, r + 6 * near + 2, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    };

    const loop = (t: number) => {
      draw(t);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || reduced) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    build();
    draw(0);

    const io = new IntersectionObserver(([en]) => (en.isIntersecting ? start() : stop()), { rootMargin: "100px" });
    io.observe(cvs);
    const ro = new ResizeObserver(() => {
      build();
      draw(performance.now());
    });
    ro.observe(cvs);

    const host = cvs.parentElement!;
    const move = (e: PointerEvent) => {
      const r = cvs.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      if (reduced) draw(0);
    };
    const leave = () => {
      pointer.x = pointer.y = -9999;
      if (reduced) draw(0);
    };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <canvas ref={ref} className={`h-full w-full ${className}`} aria-hidden />;
}
