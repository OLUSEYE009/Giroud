import { useEffect, useRef } from "react";

type Block = {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  color: string;
  slot: number;
  phase: "belt" | "hooked" | "stacked";
  t: number;
  fromX: number;
  fromY: number;
};

const LABELS = [
  "auth.ts",
  "billing/",
  "queue.ts",
  "webhook",
  "router.ts",
  "schema",
  "tests",
  "cache.ts",
];

const COLORS = ["#7fb8ff", "#9bff6b", "#d7b48a", "#dcdcdc", "#b98bff"];

/**
 * Conveyor → gantry claw → stack.
 * Renders in a virtual 320x200 space and scales to the container,
 * so it looks identical at any size.
 */
export default function Assembly() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const VW = 320;
    const VH = 200;

    const BELT_Y = 150;
    const BELT_H = 12;
    const HOOK_X = 168;
    const STACK_X = 246;
    const BLOCK_H = 13;
    const GAP = 2;
    const MAX_STACK = 6;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let raf = 0;
    let visible = true;
    let scale = 1;
    let offX = 0;
    let offY = 0;

    let blocks: Block[] = [];
    let stack: Block[] = [];
    let beltShift = 0;
    let sinceSpawn = 700;
    let clock = 0;
    let claw = { x: HOOK_X, y: BELT_Y - 40, open: 1, holding: false };

    const fit = () => {
      const r = wrap.getBoundingClientRect();
      const w = Math.max(1, r.width);
      const h = Math.max(1, r.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      scale = Math.min(w / VW, h / VH);
      offX = (w - VW * scale) / 2;
      offY = (h - VH * scale) / 2;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawn = () => {
      if (blocks.length > 6) return;
      const label = LABELS[Math.floor(Math.random() * LABELS.length)];
      const w = 34 + label.length * 3.1;
      blocks.push({
        x: -w - 4,
        y: BELT_Y - BLOCK_H,
        w,
        h: BLOCK_H,
        label,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        slot: -1,
        phase: "belt",
        t: 0,
        fromX: 0,
        fromY: 0,
      });
    };

    const roundRect = (
      x: number,
      y: number,
      w: number,
      h: number,
      r: number,
    ) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    };

    const paintBlock = (b: Block) => {
      ctx.save();
      ctx.globalAlpha = 0.96;
      ctx.fillStyle = b.color;
      roundRect(b.x, b.y, b.w, b.h, 2.5);
      ctx.fill();
      // top highlight
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = "#ffffff";
      roundRect(b.x, b.y, b.w, b.h * 0.42, 2.5);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = "rgba(0,0,0,0.78)";
      ctx.font = "7.5px ui-monospace, monospace";
      ctx.textBaseline = "middle";
      ctx.fillText(b.label, b.x + 4, b.y + b.h / 2 + 0.5);
    };

    const stackTargetY = (slot: number) =>
      BELT_Y - (slot + 1) * (BLOCK_H + GAP);

    const frame = (dt: number) => {
      clock += dt;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.translate(offX, offY);
      ctx.scale(scale, scale);

      // ---------- backdrop ----------
      ctx.fillStyle = "#08090b";
      ctx.fillRect(0, 0, VW, VH);

      // faint grid
      ctx.strokeStyle = "rgba(255,255,255,0.028)";
      ctx.lineWidth = 1 / scale;
      for (let x = 0; x <= VW; x += 20) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, VH);
        ctx.stroke();
      }
      for (let y = 0; y <= VH; y += 20) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(VW, y);
        ctx.stroke();
      }

      // ---------- gantry rail ----------
      ctx.fillStyle = "#16181c";
      ctx.fillRect(20, 30, VW - 40, 6);
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      ctx.fillRect(20, 30, VW - 40, 1);

      // ---------- source hopper ----------
      ctx.fillStyle = "#111317";
      ctx.fillRect(0, BELT_Y - 42, 34, 42);
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 1 / scale;
      ctx.strokeRect(0.5, BELT_Y - 41.5, 33, 41);
      ctx.fillStyle = "rgba(255,255,255,0.32)";
      ctx.font = "7px ui-monospace, monospace";
      ctx.textBaseline = "alphabetic";
      ctx.fillText("SRC", 8, BELT_Y - 16);
      // feed indicator
      const feed = (Math.sin(clock * 0.004) + 1) / 2;
      ctx.fillStyle = `rgba(155,255,107,${0.25 + feed * 0.5})`;
      ctx.fillRect(8, BELT_Y - 34, 18, 2);

      // ---------- belt ----------
      ctx.fillStyle = "#101216";
      ctx.fillRect(0, BELT_Y, VW, BELT_H);
      ctx.strokeStyle = "rgba(255,255,255,0.09)";
      ctx.beginPath();
      ctx.moveTo(0, BELT_Y + 0.5);
      ctx.lineTo(VW, BELT_Y + 0.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, BELT_Y + BELT_H - 0.5);
      ctx.lineTo(VW, BELT_Y + BELT_H - 0.5);
      ctx.stroke();

      beltShift = (beltShift + dt * 0.028) % 12;
      ctx.fillStyle = "rgba(255,255,255,0.13)";
      for (let x = -12 + beltShift; x < VW; x += 12) {
        ctx.fillRect(x, BELT_Y + BELT_H / 2 - 0.75, 6, 1.5);
      }

      // rollers
      ctx.fillStyle = "#1a1d22";
      for (let x = 6; x < VW; x += 24) {
        ctx.beginPath();
        ctx.arc(x, BELT_Y + BELT_H + 3, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // ---------- stack base ----------
      ctx.fillStyle = "#14171b";
      ctx.fillRect(STACK_X - 40, BELT_Y, 80, BELT_H);
      ctx.fillStyle = "rgba(155,255,107,0.22)";
      ctx.fillRect(STACK_X - 40, BELT_Y - 1, 80, 1.2);

      // ---------- spawn ----------
      sinceSpawn += dt;
      if (sinceSpawn > 1250) {
        spawn();
        sinceSpawn = 0;
      }

      // ---------- update ----------
      const hooked = blocks.find((b) => b.phase === "hooked");

      blocks.forEach((b) => {
        if (b.phase === "belt") {
          b.x += dt * 0.042;
          if (!hooked && b.x + b.w / 2 >= HOOK_X) {
            b.phase = "hooked";
            b.t = 0;
            b.fromX = b.x;
            b.fromY = b.y;
            b.slot = stack.length;
          }
        } else if (b.phase === "hooked") {
          b.t = Math.min(1, b.t + dt * 0.0016);
          const e = b.t < 0.5 ? 2 * b.t * b.t : 1 - Math.pow(-2 * b.t + 2, 2) / 2;
          const tx = STACK_X - b.w / 2;
          const ty = stackTargetY(b.slot);
          const lift = Math.min(b.fromY, ty) - 34;
          b.x = b.fromX + (tx - b.fromX) * e;
          b.y =
            (1 - e) * (1 - e) * b.fromY + 2 * (1 - e) * e * lift + e * e * ty;
          if (b.t >= 1) {
            b.phase = "stacked";
            b.x = tx;
            b.y = ty;
            stack.push(b);
            if (stack.length > MAX_STACK) {
              const gone = stack.shift();
              blocks = blocks.filter((x) => x !== gone);
              stack.forEach((s, i) => (s.slot = i));
            }
          }
        } else {
          const ty = stackTargetY(b.slot);
          b.y += (ty - b.y) * Math.min(1, dt * 0.012);
          b.x += (STACK_X - b.w / 2 - b.x) * Math.min(1, dt * 0.012);
        }
      });

      blocks = blocks.filter((b) => b.phase !== "belt" || b.x < VW + 40);

      // ---------- claw ----------
      const target = hooked;
      const clawTX = target ? target.x + target.w / 2 : HOOK_X;
      const clawTY = target ? target.y - 7 : BELT_Y - 40;
      claw.x += (clawTX - claw.x) * Math.min(1, dt * 0.011);
      claw.y += (clawTY - claw.y) * Math.min(1, dt * 0.011);
      claw.open += ((target ? 0 : 1) - claw.open) * Math.min(1, dt * 0.01);

      // carriage on rail
      ctx.fillStyle = "#20242a";
      roundRect(claw.x - 9, 28, 18, 11, 2);
      ctx.fill();
      ctx.fillStyle = "rgba(155,255,107,0.5)";
      ctx.fillRect(claw.x - 3, 31, 6, 1.5);

      // cable
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 1 / scale;
      ctx.beginPath();
      ctx.moveTo(claw.x, 39);
      ctx.lineTo(claw.x, claw.y);
      ctx.stroke();

      // claw head
      ctx.fillStyle = "#2b3038";
      roundRect(claw.x - 6, claw.y - 4, 12, 7, 1.8);
      ctx.fill();
      const spread = 3 + claw.open * 4;
      ctx.strokeStyle = "#9bff6b";
      ctx.lineWidth = 1.4 / scale;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(claw.x - spread, claw.y + 3);
      ctx.lineTo(claw.x - spread * 0.55, claw.y + 8);
      ctx.moveTo(claw.x + spread, claw.y + 3);
      ctx.lineTo(claw.x + spread * 0.55, claw.y + 8);
      ctx.stroke();

      // ---------- blocks ----------
      blocks.forEach(paintBlock);

      // ---------- HUD ----------
      ctx.fillStyle = "rgba(155,255,107,0.9)";
      ctx.font = "7.5px ui-monospace, monospace";
      ctx.textBaseline = "alphabetic";
      ctx.fillText(`building PR · ${stack.length}/${MAX_STACK}`, 10, 18);

      ctx.fillStyle = "rgba(255,255,255,0.28)";
      ctx.fillText("giroud://assembly", VW - 84, 18);

      // progress bar
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      ctx.fillRect(10, 22, 90, 2);
      ctx.fillStyle = "#9bff6b";
      ctx.fillRect(10, 22, 90 * (stack.length / MAX_STACK), 2);

      // scan sweep
      const sweep = (clock * 0.02) % (VH + 60);
      const grd = ctx.createLinearGradient(0, sweep - 30, 0, sweep + 30);
      grd.addColorStop(0, "rgba(155,255,107,0)");
      grd.addColorStop(0.5, "rgba(155,255,107,0.05)");
      grd.addColorStop(1, "rgba(155,255,107,0)");
      ctx.fillStyle = grd;
      ctx.fillRect(0, sweep - 30, VW, 60);

      ctx.restore();
    };

    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
      },
      { threshold: 0.05 },
    );
    io.observe(wrap);

    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(50, now - last);
      last = now;
      if (visible) frame(dt);
    };

    if (reduce) {
      // draw a single representative frame
      for (let i = 0; i < 4; i++) {
        spawn();
        blocks[i].x = 40 + i * 46;
      }
      frame(16);
    } else {
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <div ref={wrapRef} className="relative h-full w-full">
      <canvas ref={canvasRef} className="block h-full w-full" aria-hidden />
    </div>
  );
}
