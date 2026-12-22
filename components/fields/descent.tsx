"use client";

import { useCallback, useRef } from "react";
import { FieldCanvas, type Draw } from "./canvas";
import { clamp, dashes, smooth } from "./kit";
import { COS, DEPTH, HALF, MID, SIN, loss, type Bump } from "./surface";

// camera
const EYE = 2.15;
const NEAR = 2.35;

type Point = {
  x: number;
  z: number;
  vx: number;
  vz: number;
  steps: number;
  trail: number[];
  rest: number;
};

const drop = (x: number, z: number): Point => ({
  x,
  z,
  vx: 0,
  vz: 0,
  steps: 0,
  trail: [x, z],
  rest: 0,
});

/** One step of gradient descent with momentum. */
function step(p: Point, t: number, bump: Bump) {
  const e = 0.01;
  const gx = (loss(p.x + e, p.z, t, bump) - loss(p.x - e, p.z, t, bump)) / (2 * e);
  const gz = (loss(p.x, p.z + e, t, bump) - loss(p.x, p.z - e, t, bump)) / (2 * e);
  p.vx = 0.94 * p.vx - 0.0011 * gx;
  p.vz = 0.94 * p.vz - 0.0011 * gz;
  p.x += p.vx;
  p.z += p.vz;
  p.steps++;
  if (p.steps % 3 === 0) p.trail.push(p.x, p.z);
}

export function DescentField({ className }: { className?: string }) {
  const readout = useRef<HTMLParagraphElement>(null);

  const create = useCallback((): Draw => {
    const field = dashes();
    const bump: Bump = { x: 0, z: 2, size: 0 };
    let points: Point[] = [];
    let greeted = false;
    let carry = 0;

    return ({ ctx, w, h, t, dt, pointer, clicks, color, still }) => {
      const scale = Math.max(w, 820);
      const focal = scale * 0.74;
      const cx = w * (w < 720 ? 0.42 : 0.53);
      const horizon = h * 0.5 - scale * 0.24;
      const rise = still ? 1 : smooth(t / 1.8);

      const project = (x: number, z: number, y: number): [number, number, number] => {
        const zz = z - MID;
        const depth = NEAR + MID + (x * SIN + zz * COS);
        return [
          cx + (focal * (x * COS - zz * SIN)) / depth,
          horizon + (focal * (EYE - y * rise)) / depth,
          depth,
        ];
      };
      const unproject = (px: number, py: number) => {
        let x = 0;
        let z = MID;
        for (let i = 0; i < 6; i++) {
          const y = clamp(loss(x, z, t, { x: 0, z: 0, size: 0 }), 0, 1.6);
          const depth = (focal * (EYE - y)) / Math.max(py - horizon, 40);
          const across = ((px - cx) * depth) / focal;
          const along = depth - NEAR - MID;
          x = across * COS + along * SIN;
          z = MID + along * COS - across * SIN;
        }
        return { x: clamp(x, -HALF, HALF), z: clamp(z, 0, DEPTH) };
      };

      if (pointer.over || pointer.on > 0.01) {
        const at = unproject(pointer.x, pointer.y);
        const ease = still ? 1 : 1 - Math.exp(-dt * 9);
        bump.x += (at.x - bump.x) * ease;
        bump.z += (at.z - bump.z) * ease;
      }
      bump.size = 0.26 * pointer.on;

      // the surface
      const lines = w < 720 ? 54 : 78;
      const cells = w < 720 ? 150 : 230;
      const du = (HALF * 2) / cells;
      const phase = still ? 0 : (t * 0.35) % 1;
      for (let j = 0; j < lines; j++) {
        const z = (j / (lines - 1)) * DEPTH;
        const sparse = j % 6 === 5;
        const dash = sparse ? 0.62 : 0.42;
        const near = smooth((MID - Math.abs(z - MID)) / 0.5) * (sparse ? 1 : 0.72);
        if (near <= 0) continue;
        // walk the line once; each dash covers part of the way to the next sample
        let px = NaN;
        let py = NaN;
        let fade = 0;
        let tone = 0;
        for (let i = 0; i <= cells; i++) {
          const x = -HALF + (i + phase) * du;
          const zz = z - MID;
          const depth = NEAR + MID + x * SIN + zz * COS;
          const sx = cx + (focal * (x * COS - zz * SIN)) / depth;
          if (sx < -40 || sx > w + 40) {
            px = NaN;
            continue;
          }
          const y = loss(x, z, t, bump);
          const sy = horizon + (focal * (EYE - y * rise)) / depth;
          if (px === px && fade > 0) {
            field.add(px, py, px + (sx - px) * dash, py + (sy - py) * dash, tone, fade);
          }
          px = sx;
          py = sy;
          tone = (y - 0.35) / 1.05;
          fade = near * smooth((HALF - Math.abs(x)) / 0.9) * clamp(1.55 - depth * 0.17, 0.25, 1);
        }
      }
      field.flush(ctx, color.lo, color.hi, 1);

      // the points
      for (const c of clicks) {
        const at = unproject(c.x, c.y);
        points.push(drop(at.x, at.z));
        greeted = true;
      }
      if (!points.length && !greeted && (still || t > 1.5)) {
        points.push(drop(-0.35, 3.25));
        greeted = true;
      }
      points = points.slice(-7);
      carry += still ? 0 : dt * 60;
      const steps = still ? 900 : Math.floor(carry);
      carry = still ? 0 : carry - steps;

      points.forEach((p, n) => {
        for (let i = 0; i < steps; i++) {
          const settled = Math.hypot(p.vx, p.vz) < 0.0006 && p.steps > 40;
          if (settled || p.steps > 1200) p.rest++;
          // a settled point still rides the surface as it drifts
          if (p.steps <= 1200 && !settled) step(p, t, bump);
          else if (!still) break;
        }
        const age = clamp((points.length - n) / 7);
        ctx.globalAlpha = 1 - age * 0.55;
        ctx.strokeStyle = color.mark;
        ctx.lineWidth = 1.75;
        ctx.lineJoin = "round";
        ctx.beginPath();
        for (let i = 0; i < p.trail.length; i += 2) {
          const [sx, sy] = project(p.trail[i], p.trail[i + 1], loss(p.trail[i], p.trail[i + 1], t, bump));
          if (i) ctx.lineTo(sx, sy);
          else ctx.moveTo(sx, sy);
        }
        const [px, py] = project(p.x, p.z, loss(p.x, p.z, t, bump));
        ctx.lineTo(px, py);
        ctx.stroke();

        const [ox, oy] = project(p.trail[0], p.trail[1], loss(p.trail[0], p.trail[1], t, bump));
        ctx.fillStyle = color.ground;
        ctx.beginPath();
        ctx.arc(ox, oy, 3, 0, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = color.mark;
        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, 7);
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      const latest = points.at(-1);
      if (latest && readout.current) {
        const value = loss(latest.x, latest.z, t, bump).toFixed(3);
        readout.current.textContent = `step ${latest.steps}, loss ${value}`;
      }
    };
  }, []);

  return (
    <>
      <FieldCanvas create={create} className={className} />
      <p ref={readout} className="hero-readout" aria-hidden="true" />
    </>
  );
}
