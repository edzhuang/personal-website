"use client";

import { FieldCanvas, type Draw } from "./canvas";
import { TAU, clamp, dashes, lerp, seeded, smooth } from "./kit";

/* soti: 140 mutants, one dash each. A test pass sweeps through and lays them flat. */
const mutants = (): Draw => {
  const field = dashes();
  const COLS = 20;
  const ROWS = 7;
  const fallen = new Float32Array(COLS * ROWS);
  return ({ ctx, w, h, t, dt, pointer, color, still }) => {
    const gx = w / COLS;
    const gy = h / ROWS;
    const len = Math.min(gx, gy) * 0.62;
    const sweep = ((t * 0.16) % 1.7) * COLS;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const i = r * COLS + c;
        const x = (c + 0.5) * gx;
        const y = (r + 0.5) * gy;
        const near = pointer.on * Math.exp(-((x - pointer.x) ** 2 + (y - pointer.y) ** 2) / 1500);
        const passed = clamp((sweep - c - Math.sin(r * 1.7) * 1.2) / 2.5);
        const goal = still ? (c < 13 ? 1 : 0) : Math.max(passed, near);
        fallen[i] = still ? goal : fallen[i] + (goal - fallen[i]) * (1 - Math.exp(-dt * 10));
        const a = -Math.PI / 2 + (fallen[i] * Math.PI) / 2;
        const dx = (Math.cos(a) * len) / 2;
        const dy = (Math.sin(a) * len) / 2;
        field.add(x - dx, y - dy, x + dx, y + dy, 1 - fallen[i], 1 - fallen[i] * 0.45);
      }
    }
    field.flush(ctx, color.lo, color.hi, 1.75);
  };
};

/* bond: 25 streams of tokens. 15 of them, 60%, turn around at the cache. */
const cache = (): Draw => {
  const LINES = 25;
  const CACHED = 15;
  let flow = 0;
  return ({ ctx, w, h, dt, pointer, color, still }) => {
    flow += still ? 0 : dt * (16 + pointer.on * 46);
    const pad = 6;
    const gap = (h - pad * 2) / (CACHED * 2 - 1 + (LINES - CACHED));
    const wall = w * 0.6;
    const mid = pad + gap * (CACHED - 0.5);
    ctx.lineWidth = 1.25;
    ctx.setLineDash([4, 4]);
    ctx.lineDashOffset = -flow;
    ctx.strokeStyle = color.hi;
    for (let i = 0; i < CACHED; i++) {
      const r = gap * (i + 0.5);
      ctx.globalAlpha = lerp(1, 0.45, i / CACHED);
      ctx.beginPath();
      ctx.moveTo(0, mid - r);
      ctx.lineTo(wall, mid - r);
      ctx.arc(wall, mid, r, -Math.PI / 2, Math.PI / 2);
      ctx.lineTo(0, mid + r);
      ctx.stroke();
    }
    ctx.strokeStyle = color.lo;
    for (let i = 0; i < LINES - CACHED; i++) {
      const y = mid + gap * (CACHED + 0.5 + i);
      ctx.globalAlpha = lerp(0.9, 0.35, i / (LINES - CACHED));
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  };
};

/* mcmaster: a phylogeny. The lineage under the pointer lights up back to its root. */
type Node = { x: number; y: number; parent: number };

function phylogeny() {
  const rand = seeded(11);
  const nodes: Node[] = [];
  const leaves: number[] = [];
  let slot = 0;
  const grow = (parent: number, x: number, size: number): number => {
    const id = nodes.push({ x, y: 0, parent }) - 1;
    if (size === 1) {
      nodes[id].x = 1;
      nodes[id].y = slot++;
      leaves.push(id);
      return id;
    }
    const left = clamp(Math.round(size * (0.2 + rand() * 0.6)), 1, size - 1);
    const next = () => x + (1 - x) * (0.12 + rand() * 0.3);
    const a = grow(id, next(), left);
    const b = grow(id, next(), size - left);
    nodes[id].y = (nodes[a].y + nodes[b].y) / 2;
    return id;
  };
  grow(-1, 0, 32);
  return { nodes, leaves };
}

const lineage = (): Draw => {
  const { nodes, leaves } = phylogeny();
  const heat = new Float32Array(nodes.length);
  return ({ ctx, w, h, t, dt, pointer, color, still }) => {
    const pad = 4;
    const px = (n: Node) => pad + n.x * (w - pad * 2);
    const py = (n: Node) => pad + (n.y / (leaves.length - 1)) * (h - pad * 2);
    const auto = Math.floor(t / 1.6) * 7;
    const pick = pointer.over
      ? Math.round(clamp((pointer.y - pad) / (h - pad * 2)) * (leaves.length - 1))
      : auto % leaves.length;
    const lit = new Set<number>();
    for (let n = leaves[pick]; n >= 0; n = nodes[n].parent) lit.add(n);

    const branch = (n: Node) => {
      const from = nodes[n.parent];
      ctx.beginPath();
      ctx.moveTo(px(from), py(from));
      ctx.lineTo(px(from), py(n));
      ctx.lineTo(px(n), py(n));
      ctx.stroke();
    };
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1;
    ctx.strokeStyle = color.lo;
    ctx.globalAlpha = 0.6;
    nodes.forEach((n) => n.parent >= 0 && branch(n));
    ctx.setLineDash([]);
    ctx.strokeStyle = color.hi;
    ctx.lineWidth = 2;
    nodes.forEach((n, i) => {
      const goal = lit.has(i) ? 1 : 0;
      heat[i] = still ? goal : heat[i] + (goal - heat[i]) * (1 - Math.exp(-dt * 8));
      if (n.parent < 0 || heat[i] < 0.02) return;
      ctx.globalAlpha = heat[i];
      branch(n);
    });
    ctx.fillStyle = color.hi;
    leaves.forEach((id) => {
      if (heat[id] < 0.02) return;
      ctx.globalAlpha = heat[id];
      ctx.beginPath();
      ctx.arc(px(nodes[id]) - 1, py(nodes[id]), 3.5, 0, TAU);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  };
};

/* aura-1: train on one side, test on the other, until they are the same set. */
const contamination = (): Draw => {
  let gap = 1;
  return ({ ctx, w, h, t, dt, pointer, color, still }) => {
    const goal = pointer.over ? 0 : 0.62 + 0.38 * Math.sin(t * 0.35);
    gap = still ? goal : gap + (goal - gap) * (1 - Math.exp(-dt * 2.4));
    const cx = w * 0.5;
    const cy = h * 0.5;
    const spread = Math.min(w * 0.24, h * 0.62) * gap;
    const R = Math.max(w * 0.5, h * 0.95);
    const rings = Math.floor(R / 9);
    [-1, 1].forEach((side) => {
      ctx.strokeStyle = side < 0 ? color.lo : color.hi;
      ctx.lineWidth = 1.15;
      for (let i = 2; i < rings; i++) {
        const r = i * 9;
        const n = Math.max(12, Math.round((TAU * r) / 7));
        const arc = (TAU * r) / n;
        ctx.setLineDash([arc * 0.45, arc * 0.55]);
        ctx.lineDashOffset = side * t * 5;
        ctx.globalAlpha = 0.95 * smooth(1.05 - r / R);
        ctx.beginPath();
        ctx.arc(cx + side * spread, cy, r, 0, TAU);
        ctx.stroke();
      }
    });
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    ctx.fillStyle = color.ink;
    ctx.font = `500 14px ${getComputedStyle(ctx.canvas).fontFamily}`;
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    const text = clamp(spread / 34 - 0.35);
    ctx.globalAlpha = text;
    ctx.fillText("train", cx - spread, cy);
    ctx.fillText("test", cx + spread, cy);
    ctx.globalAlpha = clamp(1 - text * 2);
    ctx.fillText("same", cx, cy);
    ctx.globalAlpha = 1;
  };
};

/* typeset: an integral sign drawn with a broad nib, its handles still attached. */
const glyph = (): Draw => {
  const REST = [
    [0.93, 0.13],
    [0.8, -0.05],
    [0.62, 0.0],
    [0.56, 0.32],
    [0.44, 0.68],
    [0.38, 1.0],
    [0.2, 1.05],
    [0.07, 0.87],
  ];
  // two cubics joined at the waist
  const pts = REST.map(([x, y]) => ({ x, y, dx: 0, dy: 0 }));
  return ({ ctx, w, h, t, dt, pointer, color, still }) => {
    const size = Math.min(h * 0.78, w * 0.9);
    const ox = w * 0.5 - size * 0.34;
    const oy = (h - size) / 2;
    const at = pts.map((p, i) => {
      const x = ox + p.x * size * 0.68;
      const y = oy + p.y * size;
      const ddx = pointer.x - x;
      const ddy = pointer.y - y;
      const pull = pointer.on * 0.6 * Math.exp(-(ddx * ddx + ddy * ddy) / (size * size * 0.12));
      const idle = still ? 0 : size * 0.012;
      const gx = ddx * pull + Math.sin(t * 0.7 + i * 1.9) * idle;
      const gy = ddy * pull + Math.cos(t * 0.6 + i * 2.3) * idle;
      const ease = still ? 1 : 1 - Math.exp(-dt * 7);
      p.dx += (gx - p.dx) * ease;
      p.dy += (gy - p.dy) * ease;
      return [x + p.dx, y + p.dy];
    });
    const waist = [(at[3][0] + at[4][0]) / 2, (at[3][1] + at[4][1]) / 2];

    // guides
    ctx.strokeStyle = color.muted;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 5]);
    [oy, oy + size * 0.3, oy + size * 0.8, oy + size].forEach((y) => {
      ctx.beginPath();
      ctx.moveTo(0, Math.round(y) + 0.5);
      ctx.lineTo(w, Math.round(y) + 0.5);
      ctx.stroke();
    });

    const NIB = 19;
    ctx.lineWidth = 1.15;
    for (let i = 0; i < NIB; i++) {
      const k = i / (NIB - 1) - 0.5;
      const nx = k * size * 0.13;
      const ny = k * size * 0.028;
      ctx.strokeStyle = i % 6 === 0 ? color.hi : color.lo;
      ctx.globalAlpha = 0.95;
      ctx.setLineDash(i % 6 === 0 ? [5, 3] : [3, 3]);
      ctx.lineDashOffset = -t * 6 - i * 2;
      ctx.beginPath();
      ctx.moveTo(at[0][0] + nx, at[0][1] + ny);
      ctx.bezierCurveTo(at[1][0] + nx, at[1][1] + ny, at[2][0] + nx, at[2][1] + ny, at[3][0] + nx, at[3][1] + ny);
      ctx.lineTo(waist[0] + nx, waist[1] + ny);
      ctx.lineTo(at[4][0] + nx, at[4][1] + ny);
      ctx.bezierCurveTo(at[5][0] + nx, at[5][1] + ny, at[6][0] + nx, at[6][1] + ny, at[7][0] + nx, at[7][1] + ny);
      ctx.stroke();
    }

    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = color.mark;
    ctx.lineWidth = 1;
    [[0, 1], [3, 2], [4, 5], [7, 6]].forEach(([a, b]) => {
      ctx.beginPath();
      ctx.moveTo(at[a][0], at[a][1]);
      ctx.lineTo(at[b][0], at[b][1]);
      ctx.stroke();
      ctx.fillStyle = color.mark;
      ctx.fillRect(at[a][0] - 3, at[a][1] - 3, 6, 6);
      ctx.fillStyle = color.ground;
      ctx.beginPath();
      ctx.arc(at[b][0], at[b][1], 3.5, 0, TAU);
      ctx.fill();
      ctx.stroke();
    });
  };
};

/* resnet: every pair of layers gets a shortcut. Signal runs along both. */
const shortcuts = (): Draw => {
  const BLOCKS = 5;
  const STRANDS = 13;
  let flow = 0;
  return ({ ctx, w, h, t, dt, pointer, color, still }) => {
    flow += still ? 0 : dt * (14 + pointer.on * 30);
    const base = h * 0.7;
    const span = w / (BLOCKS - 0.5);
    const start = -span * 0.25;
    ctx.lineWidth = 1.15;
    for (let b = 0; b < BLOCKS; b++) {
      const x1 = start + b * span;
      const x2 = x1 + span;
      const mid = (x1 + x2) / 2;
      const near = pointer.on * Math.exp(-(((pointer.x - mid) / (span * 0.7)) ** 2));
      const lift = h * (0.5 + 0.04 * Math.sin(t * 0.8 + b * 1.3) + 0.22 * near);
      for (let s = 0; s < STRANDS; s++) {
        const k = s / (STRANDS - 1);
        const top = lift * lerp(0.35, 1, k) * 1.18;
        const inset = span * 0.13 * (1 - k);
        ctx.strokeStyle = s === STRANDS - 1 || s % 5 === 0 ? color.hi : color.lo;
        ctx.globalAlpha = lerp(0.45, 1, k);
        ctx.setLineDash([4, 3.5]);
        ctx.lineDashOffset = -flow - s * 2.5;
        ctx.beginPath();
        ctx.moveTo(x1 + inset, base);
        ctx.bezierCurveTo(x1 + inset + span * 0.12, base - top, x2 - inset - span * 0.12, base - top, x2 - inset, base);
        ctx.stroke();
      }
    }
    ctx.lineDashOffset = -flow;
    for (let i = 0; i < 9; i++) {
      ctx.strokeStyle = color.lo;
      ctx.globalAlpha = lerp(0.9, 0.12, i / 8);
      ctx.beginPath();
      ctx.moveTo(0, base + i * 7);
      ctx.lineTo(w, base + i * 7);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    for (let b = 0; b <= BLOCKS; b++) {
      const x = start + b * span;
      ctx.fillStyle = color.ground;
      ctx.strokeStyle = color.mark;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(x, base, 7, 0, TAU);
      ctx.fill();
      ctx.moveTo(x - 3.5, base);
      ctx.lineTo(x + 3.5, base);
      ctx.moveTo(x, base - 3.5);
      ctx.lineTo(x, base + 3.5);
      ctx.moveTo(x + 7, base);
      ctx.arc(x, base, 7, 0, TAU);
      ctx.stroke();
    }
  };
};

/* pethsapp: a phone, exploded into its screens. */
const screens = (): Draw => {
  let open = 0.35;
  return ({ ctx, w, h, t, dt, pointer, color, still }) => {
    const goal = pointer.over ? 1 : 0.42 + 0.08 * Math.sin(t * 0.7);
    open = still ? goal : open + (goal - open) * (1 - Math.exp(-dt * 5));
    const LAYERS = 7;
    const ph = Math.min(h * 0.74, w * 0.82);
    const pw = ph * 0.49;
    const step = (Math.min(w * 0.62, ph * 0.85) / LAYERS) * open;
    ctx.save();
    ctx.translate(w / 2, h / 2);
    for (let i = LAYERS - 1; i >= 0; i--) {
      const k = i - (LAYERS - 1) / 2;
      ctx.save();
      ctx.transform(0.86, 0.3, 0, 1, k * step, -k * step * 0.42);
      const front = i === 0;
      ctx.beginPath();
      ctx.roundRect(-pw / 2, -ph / 2, pw, ph, pw * 0.13);
      if (front) {
        ctx.fillStyle = color.ground;
        ctx.fill();
      }
      ctx.lineWidth = front ? 1.6 : 1.15;
      ctx.strokeStyle = front ? color.hi : color.lo;
      ctx.globalAlpha = front ? 1 : lerp(0.95, 0.3, i / LAYERS);
      ctx.setLineDash(front ? [5, 3] : [3, 3]);
      ctx.lineDashOffset = -t * 5;
      ctx.stroke();
      if (front) {
        ctx.lineWidth = 1.15;
        ctx.strokeStyle = color.lo;
        const m = pw * 0.12;
        const box = (x: number, y: number, bw: number, bh: number) => {
          ctx.beginPath();
          ctx.roundRect(-pw / 2 + x, -ph / 2 + y, bw, bh, 4);
          ctx.stroke();
        };
        const half = (pw - m * 2.6) / 2;
        box(m, ph * 0.1, pw * 0.42, ph * 0.045);
        box(m, ph * 0.2, half, ph * 0.22);
        box(m * 1.6 + half, ph * 0.2, half, ph * 0.22);
        box(m, ph * 0.47, half, ph * 0.22);
        box(m * 1.6 + half, ph * 0.47, half, ph * 0.22);
        ctx.fillStyle = color.mark;
        for (let d = 0; d < 4; d++) {
          ctx.globalAlpha = d ? 0.35 : 1;
          ctx.beginPath();
          ctx.arc(-pw / 2 + pw * (0.2 + d * 0.2), ph * 0.41, pw * 0.024, 0, TAU);
          ctx.fill();
        }
      }
      ctx.restore();
    }
    ctx.restore();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  };
};

const FIELDS = { mutants, cache, lineage, contamination, glyph, shortcuts, screens };
export type FieldName = keyof typeof FIELDS;

export function Field({ name, className }: { name: FieldName; className?: string }) {
  return <FieldCanvas create={FIELDS[name]} className={className} />;
}
