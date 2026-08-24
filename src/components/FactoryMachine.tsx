import { useEffect, useRef, useState } from "react";

type Block = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  label: string;
  color: string;
  state: "belt" | "carried" | "placed" | "falling";
  placedX?: number;
  placedY?: number;
};

const LABELS = [
  "auth.ts",
  "billing/",
  "api/edge",
  "tests",
  "webhook.ts",
  "queue.ts",
  "ui/button",
  "migrations",
];

const COLORS = ["#7fb8ff", "#9bff6b", "#d7b48a", "#c8c8c8"];

export default function FactoryMachine() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouse = useRef({ x: 200, y: 200, active: false });
  const [status, setStatus] = useState("super interactive • drag to move the arm");
  const [built, setBuilt] = useState(0);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let w = 0;
    let h = 0;
    let dpr = 1;

    let blocks: Block[] = [];
    let arm = {
      baseX: 0,
      baseY: 0,
      handX: 0,
      handY: 0,
      elbowX: 0,
      elbowY: 0,
      targetX: 0,
      targetY: 0,
      carrying: null as Block | null,
      grip: 0,
    };
    let tower: Block[] = [];
    let conveyorOffset = 0;
    let lastDrop = 0;
    let time = 0;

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
      arm.baseX = w * 0.62;
      arm.baseY = 36;
      arm.handX = w * 0.5;
      arm.handY = h * 0.5;
      arm.targetX = w * 0.5;
      arm.targetY = h * 0.55;
      if (blocks.length === 0) {
        for (let i = 0; i < 5; i++) {
          blocks.push({
            x: 20 + i * 72,
            y: h * 0.72 - 14,
            vx: 0.6 + Math.random() * 0.4,
            vy: 0,
            w: 54,
            h: 18,
            label: LABELS[i % LABELS.length],
            color: COLORS[i % COLORS.length],
            state: "belt",
          });
        }
      }
    };

    const spawnBlock = () => {
      blocks.push({
        x: -60,
        y: h * 0.72 - 14,
        vx: 0.7 + Math.random() * 0.5,
        vy: 0,
        w: 54 + Math.random() * 12,
        h: 18,
        label: LABELS[Math.floor(Math.random() * LABELS.length)],
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        state: "belt",
      });
    };

    const onMove = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.current.x = e.clientX - r.left;
      mouse.current.y = e.clientY - r.top;
      mouse.current.active = true;
      arm.targetX = mouse.current.x;
      arm.targetY = Math.max(80, Math.min(h * 0.85, mouse.current.y));
    };
    const onLeave = () => {
      mouse.current.active = false;
    };
    const onClick = () => {
      spawnBlock();
      setStatus("you added work • machine adapts queue");
      setTimeout(() => setStatus("super interactive • drag to move the arm"), 1600);
    };

    window.addEventListener("mousemove", onMove);
    canvas.addEventListener("mouseleave", onLeave);
    canvas.addEventListener("click", onClick);

    const loop = () => {
      raf = requestAnimationFrame(loop);
      time += 0.016;
      ctx.clearRect(0, 0, w, h);

      // conveyor
      const beltY = h * 0.72;
      conveyorOffset = (conveyorOffset + 1.2) % 20;
      ctx.fillStyle = "#141414";
      ctx.fillRect(0, beltY, w, 26);
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 1;
      ctx.strokeRect(0, beltY, w, 26);
      // dashes
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      for (let x = -20 + conveyorOffset; x < w + 20; x += 20) {
        ctx.fillRect(x, beltY + 12, 10, 2);
      }

      // hopper
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      ctx.fillRect(0, beltY - 56, 64, 56);
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      ctx.font = "10px monospace";
      ctx.fillText("IN", 22, beltY - 28);

      // tower base
      const towerX = w * 0.56;
      const towerBaseY = beltY;
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      ctx.fillRect(towerX - 62, towerBaseY, 124, 6);
      // built blocks
      tower.forEach((b) => {
        ctx.fillStyle = b.color;
        ctx.globalAlpha = 0.9;
        ctx.fillRect(b.placedX! - b.w / 2, b.placedY! - b.h, b.w, b.h);
        ctx.globalAlpha = 1;
        ctx.fillStyle = "rgba(0,0,0,0.6)";
        ctx.font = "10px monospace";
        ctx.fillText(b.label.slice(0, 10), b.placedX! - b.w / 2 + 4, b.placedY! - 5);
      });

      // update blocks on belt
      if (!reduce && performance.now() - lastDrop > 1400) {
        spawnBlock();
        lastDrop = performance.now();
      }
      blocks = blocks.filter((b) => b.x < w + 80);
      blocks.forEach((b) => {
        if (b.state === "belt") {
          b.x += b.vx;
          // jiggle
          b.y = beltY - b.h + Math.sin(time * 2 + b.x * 0.01) * 0.6;
          if (b.x > w * 0.85) b.vx *= 0.98;
        } else if (b.state === "carried" && arm.carrying === b) {
          b.x = arm.handX - b.w / 2;
          b.y = arm.handY;
        }
      });

      // arm logic
      arm.handX += (arm.targetX - arm.handX) * 0.12;
      arm.handY += (arm.targetY - arm.handY) * 0.12;
      arm.elbowX = arm.baseX + (arm.handX - arm.baseX) * 0.5 + Math.sin(time * 1.2) * 8;
      arm.elbowY = arm.baseY + (arm.handY - arm.baseY) * 0.45 - 18;

      // try pick
      if (!arm.carrying) {
        let closest: Block | null = null;
        let cd = 44;
        blocks.forEach((b) => {
          if (b.state !== "belt") return;
          const dx = b.x + b.w / 2 - arm.handX;
          const dy = b.y + b.h / 2 - arm.handY;
          const d = Math.hypot(dx, dy);
          if (d < cd) {
            cd = d;
            closest = b;
          }
        });
        if (closest) {
          arm.carrying = closest;
          (closest as Block).state = "carried";
          arm.grip = 1;
          setStatus(`grabbed ${(closest as Block).label} • building PR`);
        }
      } else {
        // place if near tower
        const dx = towerX - arm.handX;
        const dy = towerBaseY - tower.length * 20 - arm.handY;
        if (Math.hypot(dx, dy) < 36) {
          const b = arm.carrying!;
          b.state = "placed";
          b.placedX = towerX + (Math.random() - 0.5) * 8;
          b.placedY = towerBaseY - tower.length * 20;
          tower.push(b);
          blocks = blocks.filter((x) => x !== b);
          arm.carrying = null;
          arm.grip = 0;
          setBuilt((v) => v + 1);
          setStatus(
            tower.length % 4 === 0
              ? "PR #284 ready • you made it build faster"
              : "placed • machine learns your layout",
          );
          if (tower.length > 10) {
            tower.shift();
          }
        }
      }

      arm.grip += ((arm.carrying ? 1 : 0) - arm.grip) * 0.2;

      // draw belt blocks (not carried)
      blocks.forEach((b) => {
        if (b.state === "carried") return;
        ctx.fillStyle = b.color;
        ctx.globalAlpha = 0.92;
        ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.globalAlpha = 1;
        ctx.fillStyle = "rgba(0,0,0,0.65)";
        ctx.font = "10px monospace";
        ctx.fillText(b.label.slice(0, 10), b.x + 4, b.y + 12);
      });

      // draw arm
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(arm.baseX, arm.baseY);
      ctx.lineTo(arm.elbowX, arm.elbowY);
      ctx.lineTo(arm.handX, arm.handY);
      ctx.stroke();

      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(arm.baseX, arm.baseY);
      ctx.lineTo(arm.elbowX, arm.elbowY);
      ctx.lineTo(arm.handX, arm.handY);
      ctx.stroke();

      // joints
      [arm.baseX, arm.elbowX, arm.handX].forEach((x, i) => {
        const y = [arm.baseY, arm.elbowY, arm.handY][i];
        ctx.fillStyle = i === 2 ? "#9bff6b" : "#f3f3f3";
        ctx.beginPath();
        ctx.arc(x, y, i === 2 ? 5 : 4, 0, Math.PI * 2);
        ctx.fill();
      });

      // gripper
      if (arm.carrying) {
        const b = arm.carrying;
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.fillStyle = "rgba(0,0,0,0.65)";
        ctx.font = "10px monospace";
        ctx.fillText(b.label.slice(0, 10), b.x + 4, b.y + 12);
      }
      // gripper claws
      ctx.strokeStyle = "#f3f3f3";
      ctx.lineWidth = 1.5;
      const g = 10 + arm.grip * 6;
      ctx.beginPath();
      ctx.moveTo(arm.handX - g, arm.handY + 2);
      ctx.lineTo(arm.handX - 2, arm.handY + 12);
      ctx.moveTo(arm.handX + g, arm.handY + 2);
      ctx.lineTo(arm.handX + 2, arm.handY + 12);
      ctx.stroke();

      // scan line for fun
      ctx.fillStyle = "rgba(155,255,107,0.06)";
      ctx.fillRect(0, (time * 40) % h, w, 1);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    if (!reduce) loop();
    else {
      ctx.fillStyle = "#141414";
      ctx.fillRect(0, h * 0.72, w, 26);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("mouseleave", onLeave);
      canvas.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <div ref={wrapRef} className="relative h-full w-full select-none" style={{ cursor: "default" }}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
        style={{ cursor: "default" }}
        aria-label="Interactive machine building blocks that adapts to your cursor"
      />
      <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
        <span className="rounded-full border border-white/10 bg-black/60 px-3 py-1 font-mono text-[11px] text-white/70 backdrop-blur">
          {status}
        </span>
        <span className="hidden rounded-full border border-white/10 bg-[#141414]/80 px-3 py-1 font-mono text-[11px] text-mist backdrop-blur sm:inline-flex">
          {built} blocks placed • click to add work
        </span>
      </div>
    </div>
  );
}
