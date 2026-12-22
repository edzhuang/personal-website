"use client";

import { FieldCanvas, type Frame } from "./canvas";
import { LINES, isRed, opacity, stagger, wave } from "./wave";

const TAU = Math.PI * 2;

function drawWave({ ctx, w, h, t, color }: Frame) {
  // on a phone, show the wide end of the sheet rather than squeezing it
  const span = Math.max(w, 900);
  const left = w - span;
  const cells = Math.round(span / 7);
  ctx.lineWidth = 1;

  for (let j = 0; j < LINES; j++) {
    const v = j / (LINES - 1);
    const shift = (stagger(j) + t * 0.3) % 1;
    ctx.beginPath();
    for (let i = -1; i < cells; i++) {
      const u = (i + shift) / cells;
      const x = left + u * span;
      if (x < -10) continue;
      ctx.moveTo(x, wave(u, v, t) * h);
      ctx.lineTo(x + (span / cells) * 0.5, wave(u + 0.5 / cells, v, t) * h);
    }
    ctx.strokeStyle = isRed(j) ? color.red : color.blue;
    ctx.globalAlpha = opacity(v) * 0.85;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/** Two sets of rings, train and test, sharing most of the same ground. */
function drawOverlap({ ctx, w, h, t, color }: Frame) {
  const cy = h / 2;
  const spread = Math.min(w * 0.2, h * 0.36);
  const reach = Math.max(w * 0.5, h * 0.8);
  ctx.lineWidth = 1;
  [-1, 1].forEach((side) => {
    ctx.strokeStyle = side < 0 ? color.blue : color.red;
    for (let r = 26; r < reach; r += 13) {
      const dash = (TAU * r) / Math.round((TAU * r) / 7);
      ctx.setLineDash([dash / 2, dash / 2]);
      ctx.lineDashOffset = side * t * 2;
      ctx.globalAlpha = 1 - r / reach;
      ctx.beginPath();
      ctx.arc(w / 2 + side * spread, cy, r, 0, TAU);
      ctx.stroke();
    }
  });
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;
  ctx.fillStyle = color.ink;
  ctx.font = `14px ${getComputedStyle(ctx.canvas).fontFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("train", w / 2 - spread, cy);
  ctx.fillText("test", w / 2 + spread, cy);
}

export const Wave = ({ className }: { className?: string }) => (
  <FieldCanvas draw={drawWave} className={className} />
);

export const Overlap = ({ className }: { className?: string }) => (
  <FieldCanvas draw={drawOverlap} className={className} />
);
