import { useEffect, useRef, useState } from "react";

type Node = {
  x: number;
  y: number;
  bx: number;
  by: number;
  vx: number;
  vy: number;
  layer: number;
  r: number;
  active: number;
};

type Edge = {
  a: number;
  b: number;
  pulse: number;
};

const JOKES_IDLE = [
  "// model.fit(reality)",
  "// stochastic gradient vibes",
  "// it compiles on the 3rd try (promise)",
  "// learning your repo's bad habits too",
];
const JOKES_HOVER = [
  "you poked it — it adapted",
  "rerouting around your cursor",
  "neurons gossiping about you",
  "super interactive • it learns as you move",
];
const JOKES_DRAG = [
  "whoa — rewiring live",
  "you're the staff engineer now",
  "dragging prod? bold.",
  "it adapts when you do",
];

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export default function HeroMachine() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const mouse = useRef({ x: 0.5, y: 0.5, down: false, active: false });
  const drag = useRef<number | null>(null);
  const [label, setLabel] = useState(JOKES_IDLE[0]);
  const [hint, setHint] = useState("super interactive • drag to rewire");
  const jokeIdx = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let w = 0;
    let h = 0;
    let dpr = 1;

    const layers = [3, 5, 5, 2];
    let nodes: Node[] = [];
    let edges: Edge[] = [];

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
    };

    const build = () => {
      nodes = [];
      edges = [];
      const layerGap = w / (layers.length + 0.6);
      layers.forEach((count, li) => {
        const x = layerGap * (li + 0.9);
        const gap = h / (count + 1);
        for (let i = 0; i < count; i++) {
          const y = gap * (i + 1) + (Math.random() - 0.5) * 12;
          nodes.push({
            x,
            y,
            bx: x,
            by: y,
            vx: 0,
            vy: 0,
            layer: li,
            r: li === 0 || li === layers.length - 1 ? 6 : 5,
            active: Math.random() * 0.5,
          });
        }
      });
      // edges
      let idx = 0;
      layers.forEach((_, li) => {
        if (li === layers.length - 1) return;
        const aNodes = nodes.filter((n) => n.layer === li);
        const bNodes = nodes.filter((n) => n.layer === li + 1);
        aNodes.forEach((a) => {
          bNodes.forEach((b) => {
            // skip some for sparsity
            if (Math.random() > 0.72) return;
            edges.push({
              a: nodes.indexOf(a),
              b: nodes.indexOf(b),
              pulse: Math.random(),
            });
            idx++;
          });
        });
      });
    };

    const getMousePos = (e: MouseEvent | PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return {
        x: e.clientX - r.left,
        y: e.clientY - r.top,
        nx: (e.clientX - r.left) / r.width,
        ny: (e.clientY - r.top) / r.height,
      };
    };

    const onMove = (e: MouseEvent) => {
      const p = getMousePos(e as any);
      mouse.current.x = p.x;
      mouse.current.y = p.y;
      mouse.current.active = true;
      if (drag.current !== null) {
        const n = nodes[drag.current];
        if (n) {
          n.x = p.x;
          n.y = p.y;
          n.vx = 0;
          n.vy = 0;
        }
      }
    };
    const onLeave = () => {
      mouse.current.active = false;
      drag.current = null;
    };
    const onDown = (e: PointerEvent) => {
      const p = getMousePos(e);
      mouse.current.x = p.x;
      mouse.current.y = p.y;
      mouse.current.down = true;
      // find closest node
      let best = -1;
      let bestD = 36;
      nodes.forEach((n, i) => {
        const dx = n.x - p.x;
        const dy = n.y - p.y;
        const d = Math.hypot(dx, dy);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      });
      if (best >= 0) {
        drag.current = best;
        setLabel(JOKES_DRAG[Math.floor(Math.random() * JOKES_DRAG.length)]);
        setHint("it adapts as you drag • release to snap back");
      }
    };
    const onUp = () => {
      mouse.current.down = false;
      drag.current = null;
      setTimeout(() => {
        setLabel(JOKES_IDLE[jokeIdx.current % JOKES_IDLE.length]);
        setHint("super interactive • drag to rewire");
      }, 900);
    };

    window.addEventListener("mousemove", onMove as any);
    window.addEventListener("pointerdown", onDown as any);
    window.addEventListener("pointerup", onUp as any);
    canvas.addEventListener("pointerleave", onLeave as any);

    let lastJoke = performance.now();
    let hoverNode = -1;

    const loop = () => {
      raf = requestAnimationFrame(loop);
      const now = performance.now();
      if (now - lastJoke > 3400 && !mouse.current.down) {
        jokeIdx.current++;
        setLabel(JOKES_IDLE[jokeIdx.current % JOKES_IDLE.length]);
        lastJoke = now;
      }

      ctx.clearRect(0, 0, w, h);

      // update nodes
      hoverNode = -1;
      let closest = 9999;
      nodes.forEach((n, i) => {
        if (drag.current === i) {
          n.active = lerp(n.active, 1, 0.2);
          return;
        }
        const dx = n.bx - n.x;
        const dy = n.by - n.y;
        n.vx += dx * 0.04;
        n.vy += dy * 0.04;

        if (mouse.current.active) {
          const mdx = n.x - mouse.current.x;
          const mdy = n.y - mouse.current.y;
          const dist = Math.hypot(mdx, mdy);
          if (dist < 120) {
            const f = (1 - dist / 120) * 0.6;
            n.vx += (mdx / (dist || 1)) * f * 1.2;
            n.vy += (mdy / (dist || 1)) * f * 1.2;
            n.active = lerp(n.active, 1, f * 0.3);
            if (dist < closest) {
              closest = dist;
              hoverNode = i;
            }
          } else {
            n.active = lerp(n.active, 0.15 + Math.sin(now * 0.001 + i) * 0.15, 0.04);
          }
        } else {
          n.active = lerp(n.active, 0.2 + Math.sin(now * 0.001 + i) * 0.15, 0.04);
        }

        n.vx *= 0.88;
        n.vy *= 0.88;
        n.x += n.vx;
        n.y += n.vy;
      });

      if (hoverNode >= 0 && !mouse.current.down) {
        if (closest < 28) {
          setLabel(JOKES_HOVER[Math.floor(Math.random() * JOKES_HOVER.length)]);
          setHint(`neuron ${hoverNode} • ${Math.round(nodes[hoverNode].active * 100)}% awake`);
        }
      }

      // edges
      edges.forEach((e) => {
        const a = nodes[e.a];
        const b = nodes[e.b];
        if (!a || !b) return;
        const act = (a.active + b.active) * 0.5;
        const base = 0.04 + act * 0.22;
        ctx.strokeStyle = `rgba(200,200,200,${base})`;
        ctx.lineWidth = 0.6 + act * 1.2;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        // slight curve
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2 + Math.sin((a.x + b.x) * 0.01 + now * 0.0006) * 6;
        ctx.quadraticCurveTo(mx, my, b.x, b.y);
        ctx.stroke();

        // pulse
        e.pulse += 0.008 + act * 0.02;
        if (e.pulse > 1) e.pulse -= 1;
        const t = e.pulse;
        const px = lerp(lerp(a.x, mx, t), lerp(mx, b.x, t), t);
        const py = lerp(lerp(a.y, my, t), lerp(my, b.y, t), t);
        ctx.fillStyle = `rgba(155,255,107,${0.2 + act * 0.8})`;
        ctx.beginPath();
        ctx.arc(px, py, 1.4 + act * 1.6, 0, Math.PI * 2);
        ctx.fill();
      });

      // nodes
      nodes.forEach((n, i) => {
        const isHover = i === hoverNode && mouse.current.active;
        const isDrag = i === drag.current;
        const glow = n.active;
        // outer glow
        if (glow > 0.3) {
          ctx.fillStyle = `rgba(155,255,107,${glow * 0.18})`;
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r + 10 + glow * 6, 0, Math.PI * 2);
          ctx.fill();
        }
        // ring
        ctx.strokeStyle =
          n.layer === 0
            ? `rgba(120,180,255,${0.5 + glow * 0.5})`
            : n.layer === layers.length - 1
              ? `rgba(155,255,107,${0.6 + glow * 0.4})`
              : `rgba(220,220,220,${0.3 + glow * 0.6})`;
        ctx.lineWidth = isDrag ? 2 : isHover ? 1.6 : 1;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + (isHover ? 2 : 0), 0, Math.PI * 2);
        ctx.stroke();
        // core
        ctx.fillStyle =
          n.layer === 0
            ? "#7fb8ff"
            : n.layer === layers.length - 1
              ? "#9bff6b"
              : `rgba(240,240,240,${0.6 + glow * 0.4})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * 0.55, 0, Math.PI * 2);
        ctx.fill();

        // weight label tiny
        if (n.layer > 0 && n.layer < layers.length - 1 && Math.random() > 0.985) {
          ctx.fillStyle = "rgba(155,255,107,0.55)";
          ctx.font = "10px monospace";
          ctx.fillText((Math.random() * 2 - 1).toFixed(2), n.x + 10, n.y - 8);
        }
      });

      // mouse halo (subtle, does not change cursor)
      if (mouse.current.active) {
        ctx.strokeStyle = "rgba(255,255,255,0.08)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(mouse.current.x, mouse.current.y, 22, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    if (!reduce) loop();
    else {
      ctx.fillStyle = "rgba(255,255,255,0.1)";
      ctx.fillRect(0, 0, w, h);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("mousemove", onMove as any);
      window.removeEventListener("pointerdown", onDown as any);
      window.removeEventListener("pointerup", onUp as any);
      canvas.removeEventListener("pointerleave", onLeave as any);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      className="relative h-full w-full select-none"
      style={{ cursor: "default" }}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
        style={{ cursor: "default" }}
        aria-label="Interactive neural network that adapts to your cursor"
      />
      <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
        <span className="rounded-full border border-white/10 bg-black/50 px-3 py-1 font-mono text-[11px] text-white/50 backdrop-blur">
          {label}
        </span>
        <span className="hidden rounded-full border border-white/10 bg-[#141414]/80 px-3 py-1 font-mono text-[11px] text-mist backdrop-blur sm:inline-block">
          {hint}
        </span>
      </div>
    </div>
  );
}
