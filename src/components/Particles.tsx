import { useEffect, useRef } from "react";

type Mode = "flow" | "orbit" | "burst";

type Props = {
  mode?: Mode;
  morph?: number;
  className?: string;
  density?: number;
  interactive?: boolean;
};

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}
function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function curve(t: number, morph: number, w: number, h: number) {
  const m = clamp(morph, 0, 1);
  const hx = Math.sin(t) * (0.38 + 0.5 * Math.cos(t) * Math.cos(t));
  const hy = Math.cos(t) * 0.92;
  const cx = Math.cos(t) * 0.78;
  const cy = Math.sin(t) * 0.46;
  const ox = Math.cos(t) * 0.62;
  const oy = Math.sin(t) * 0.62;
  let x: number, y: number;
  if (m < 0.5) {
    const k = m / 0.5;
    x = lerp(hx, cx, k);
    y = lerp(hy, cy, k);
  } else {
    const k = (m - 0.5) / 0.5;
    x = lerp(cx, ox, k);
    y = lerp(cy, oy, k);
  }
  return { x: w * 0.5 + x * h * 0.42, y: h * 0.5 + y * h * 0.42 };
}

function ribbon(s: number, time: number, id: number, w: number, h: number) {
  const t = s * Math.PI * 2 + time * (0.1 + id * 0.018);
  const swirl = 0.24 + 0.1 * Math.sin(time * 0.35 + id);
  const x =
    w * 0.58 +
    Math.cos(t * 0.85 + id * 0.7) * w * swirl +
    Math.sin(t * 1.7 + id) * w * 0.09;
  const y =
    h * 0.46 +
    Math.sin(t * 1.05 + id * 1.1) * h * (0.2 + 0.07 * Math.cos(t)) +
    Math.cos(t * 2.1 + id) * h * 0.05;
  return { x, y };
}

export default function Particles({
  mode = "flow",
  morph = 0,
  className = "",
  density = 1,
  interactive = true,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const morphRef = useRef(morph);
  const mouse = useRef({ x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, on: false });
  morphRef.current = morph;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let running = true;
    let w = 0;
    let h = 0;
    let dpr = 1;

    type Dust = {
      x: number;
      y: number;
      vx: number;
      vy: number;
      s: number;
      a: number;
      gold: boolean;
      t: number;
    };
    type Fil = {
      a: number;
      len: number;
      wob: number;
      gold: boolean;
      pts: number;
      thick: number;
    };

    let dust: Dust[] = [];
    let fils: Fil[] = [];
    const ribbons = 6;
    const ribbonPts = 110;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };

    const seed = () => {
      const scale = density * (w < 700 ? 0.55 : 1);
      if (mode === "burst") {
        const n = Math.floor(160 * scale);
        fils = Array.from({ length: n }, (_, i) => ({
          a: (i / n) * Math.PI * 2 + Math.random() * 0.08,
          len: 0.22 + Math.random() * 0.78,
          wob: 0.6 + Math.random() * 1.8,
          gold: Math.random() > 0.72,
          pts: 18 + Math.floor(Math.random() * 22),
          thick: Math.random() * 0.7 + 0.4,
        }));
        dust = Array.from({ length: Math.floor(280 * scale) }, () => ({
          x: w / 2,
          y: h / 2,
          vx: 0,
          vy: 0,
          s: Math.random() * 1.4 + 0.3,
          a: Math.random() * 0.5 + 0.1,
          gold: Math.random() > 0.7,
          t: Math.random() * Math.PI * 2,
        }));
        return;
      }
      const n = Math.floor((mode === "flow" ? 1500 : 1100) * scale);
      dust = Array.from({ length: n }, (_, i) => {
        const t = (i / n) * Math.PI * 2;
        const c = mode === "orbit" ? curve(t, morphRef.current, w, h) : null;
        return {
          x: c ? c.x : Math.random() * w,
          y: c ? c.y : Math.random() * h,
          vx: 0,
          vy: 0,
          s: Math.random() * 1.2 + 0.3,
          a: Math.random() * 0.45 + 0.08,
          gold: Math.random() > 0.86,
          t: Math.random() * Math.PI * 2,
        };
      });
    };

    const mapMouse = (clientX: number, clientY: number) => {
      const r = canvas.getBoundingClientRect();
      mouse.current.tx = (clientX - r.left) / Math.max(1, r.width);
      mouse.current.ty = (clientY - r.top) / Math.max(1, r.height);
      mouse.current.on = true;
    };

    const onMove = (e: PointerEvent) => {
      if (!interactive) return;
      mapMouse(e.clientX, e.clientY);
    };
    const onWinMove = (e: MouseEvent) => {
      if (!interactive) return;
      const r = canvas.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      ) {
        mouse.current.on = false;
        return;
      }
      mapMouse(e.clientX, e.clientY);
    };
    const onLeave = () => {
      mouse.current.on = false;
    };

    // window tracking so canvas can stay pointer-events: none (CTA button)
    window.addEventListener("mousemove", onWinMove, { passive: true });
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    const io = new IntersectionObserver(
      ([e]) => {
        running = e.isIntersecting;
        if (running && !reduce) loop();
      },
      { threshold: 0.02 },
    );
    io.observe(canvas);

    let t0 = performance.now();
    const loop = () => {
      if (!running || reduce) return;
      raf = requestAnimationFrame(loop);
      const now = performance.now();
      const time = (now - t0) / 1000;
      const m = mouse.current;
      m.x = lerp(m.x, m.tx, 0.05);
      m.y = lerp(m.y, m.ty, 0.05);

      ctx.clearRect(0, 0, w, h);

      if (mode === "burst") {
        const cx = w * 0.5;
        const cy = h * 0.5;
        const reach = Math.min(w, h) * 0.62;
        const mx = (m.x - 0.5) * (m.on ? 1 : 0);
        const my = (m.y - 0.5) * (m.on ? 1 : 0);

        for (const f of fils) {
          const rot = f.a + time * 0.045;
          const breathe = 0.92 + 0.08 * Math.sin(time * 0.7 + f.wob);
          const len = f.len * reach * breathe;
          ctx.beginPath();
          for (let i = 0; i <= f.pts; i++) {
            const s = i / f.pts;
            const wave =
              Math.sin(s * 9 + time * 1.4 + f.wob) * (8 + f.wob * 6) * s +
              Math.sin(s * 17 + time * 0.8) * 3 * s;
            const ang = rot + wave * 0.012;
            const pull = s * s * 28;
            const x = cx + Math.cos(ang) * len * s + mx * pull;
            const y = cy + Math.sin(ang) * len * s + my * pull;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = f.gold
            ? `rgba(215,180,138,${0.08 + f.len * 0.22})`
            : `rgba(220,220,220,${0.05 + f.len * 0.16})`;
          ctx.lineWidth = f.thick;
          ctx.stroke();

          // beads
          const beads = 5 + Math.floor(f.len * 6);
          for (let i = 1; i <= beads; i++) {
            const s = i / beads;
            const wave =
              Math.sin(s * 9 + time * 1.4 + f.wob) * (8 + f.wob * 6) * s;
            const ang = rot + wave * 0.012;
            const pull = s * s * 28;
            const x = cx + Math.cos(ang) * len * s + mx * pull;
            const y = cy + Math.sin(ang) * len * s + my * pull;
            const head = s > 0.82;
            ctx.fillStyle = f.gold
              ? `rgba(232,205,160,${0.12 + s * 0.7})`
              : `rgba(230,230,230,${0.08 + s * 0.4})`;
            ctx.beginPath();
            ctx.arc(x, y, head ? 1.35 : 0.7, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // free sparks drifting out
        for (const p of dust) {
          const ang = p.t + time * 0.12;
          const rad =
            (0.08 + (p.t % 1) * 0.7) * reach + Math.sin(time * 0.6 + p.t) * 10;
          p.x = cx + Math.cos(ang) * rad;
          p.y = cy + Math.sin(ang) * rad * 0.92;
          ctx.fillStyle = p.gold
            ? `rgba(215,180,138,${p.a})`
            : `rgba(230,230,230,${p.a * 0.55})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.s * 0.7, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (mode === "flow") {
        for (const p of dust) {
          const ang =
            Math.sin(p.x * 0.006 + time * 0.35) +
            Math.cos(p.y * 0.007 - time * 0.28) +
            Math.sin((p.x + p.y) * 0.003 + time * 0.2);
          p.vx = Math.cos(ang) * 0.32;
          p.vy = Math.sin(ang) * 0.2;
          if (m.on) {
            const dx = m.x * w - p.x;
            const dy = m.y * h - p.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < 22000) {
              p.vx += dx * 0.00007;
              p.vy += dy * 0.00007;
            }
          }
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -10) p.x = w + 10;
          if (p.x > w + 10) p.x = -10;
          if (p.y < -10) p.y = h + 10;
          if (p.y > h + 10) p.y = -10;
          ctx.fillStyle = p.gold
            ? `rgba(215,180,138,${p.a})`
            : `rgba(230,230,230,${p.a * 0.7})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2);
          ctx.fill();
        }

        for (let r = 0; r < ribbons; r++) {
          ctx.beginPath();
          for (let i = 0; i < ribbonPts; i++) {
            const s = i / (ribbonPts - 1);
            let { x, y } = ribbon(s, time, r, w, h);
            if (m.on) {
              const pull = s * s * 42;
              x = lerp(x, m.x * w, pull / 240);
              y = lerp(y, m.y * h, pull / 240);
            }
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle =
            r % 2 === 0 ? "rgba(215,180,138,0.28)" : "rgba(220,220,220,0.14)";
          ctx.lineWidth = 1;
          ctx.stroke();

          for (let i = 0; i < ribbonPts; i += 2) {
            const s = i / (ribbonPts - 1);
            let { x, y } = ribbon(s, time, r, w, h);
            if (m.on) {
              const pull = s * s * 42;
              x = lerp(x, m.x * w, pull / 240);
              y = lerp(y, m.y * h, pull / 240);
            }
            const head = s > 0.86;
            ctx.fillStyle = head
              ? `rgba(232,205,160,${0.18 + s * 0.75})`
              : `rgba(210,210,210,${0.08 + s * 0.28})`;
            ctx.beginPath();
            ctx.arc(x, y, head ? 1.7 : 0.95, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else {
        const mor = morphRef.current;
        const count = dust.length;
        for (let i = 0; i < count; i++) {
          const p = dust[i];
          const tt = (i / count) * Math.PI * 2 + time * 0.09;
          const jitter = 10 + (i % 7) * 1.8;
          const target = curve(tt, mor, w, h);
          const jx = Math.cos(time * 0.7 + p.t) * jitter;
          const jy = Math.sin(time * 0.6 + p.t * 1.3) * jitter;
          p.x = lerp(p.x, target.x + jx, 0.05);
          p.y = lerp(p.y, target.y + jy, 0.05);
          const a = p.gold ? 0.55 : 0.22 + (i % 5) * 0.04;
          ctx.fillStyle = p.gold
            ? `rgba(215,180,138,${a})`
            : `rgba(220,220,220,${a})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.s * 0.9, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "rgba(255,255,255,0.035)";
        for (let i = 0; i < 80; i++) {
          const a = time * 0.15 + i * 0.7;
          const rad = 40 + (i % 11) * 8;
          const x = w * 0.5 + Math.cos(a) * rad * (0.6 + (i % 3) * 0.3);
          const y = h * 0.5 + Math.sin(a * 0.9) * rad * 0.7;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    };

    resize();
    window.addEventListener("resize", resize);
    if (!reduce) loop();
    else {
      ctx.fillStyle = "rgba(220,220,220,0.15)";
      for (let i = 0; i < 200; i++) {
        ctx.fillRect(Math.random() * w, Math.random() * h, 1, 1);
      }
    }

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onWinMove);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      io.disconnect();
    };
  }, [mode, density, interactive]);

  return <canvas ref={canvasRef} className={className} aria-hidden />;
}
