"use client";

import { useCallback, useRef } from "react";
import { FieldCanvas, type Draw } from "./canvas";
import { TAU, clamp } from "./kit";

// table units: u runs goal to goal, v runs across
const L = 200;
const PUCK = 4.2;
const PADDLE = 7.5;
const MAX_SPEED = 230;

type Body = { u: number; v: number; du: number; dv: number };

export function AirHockey({ className }: { className?: string }) {
  const you = useRef<HTMLSpanElement>(null);
  const it = useRef<HTMLSpanElement>(null);

  const create = useCallback((): Draw => {
    let W = 84;
    const puck: Body = { u: L / 2, v: 30, du: -70, dv: 46 };
    const left: Body = { u: 24, v: 42, du: 0, dv: 0 };
    const right: Body = { u: L - 24, v: 42, du: 0, dv: 0 };
    const score = { you: 0, it: 0 };
    const trail: number[] = [];
    let rings: { u: number; v: number; age: number }[] = [];
    let pause = 0;
    let playing = false;
    let away = Infinity; // seconds since someone last held the paddle

    const goalHalf = () => W * 0.2;

    const serve = (towards: number) => {
      Object.assign(puck, { u: L / 2, v: W / 2, du: towards * 55, dv: (Math.random() - 0.5) * 60 });
      trail.length = 0;
      pause = 0.7;
    };

    /** Where the puck will cross `u`, bounces included. */
    const forecast = (u: number) => {
      const path = [puck.u, puck.v];
      if (Math.abs(puck.du) < 4) return { v: puck.v, path };
      let { u: x, v: y, dv } = puck;
      const { du } = puck;
      if ((u - x) * du < 0) return { v: W / 2, path };
      for (let i = 0; i < 8; i++) {
        const toWall = dv > 0 ? (W - PUCK - y) / dv : dv < 0 ? (PUCK - y) / dv : Infinity;
        const toLine = (u - x) / du;
        const dt = Math.min(toWall, toLine);
        x += du * dt;
        y += dv * dt;
        path.push(x, y);
        if (toLine <= toWall) break;
        dv = -dv;
      }
      return { v: y, path };
    };

    const chase = (p: Body, u: number, v: number, speed: number, dt: number) => {
      const du = u - p.u;
      const dv = v - p.v;
      const d = Math.hypot(du, dv);
      const k = d > 0 ? Math.min(1, (speed * dt) / d) : 0;
      p.du = (du * k) / dt;
      p.dv = (dv * k) / dt;
      p.u += du * k;
      p.v += dv * k;
    };

    const defend = (p: Body, side: 1 | -1, speed: number, dt: number) => {
      const home = side < 0 ? 24 : L - 24;
      const mine = side < 0 ? puck.u < L / 2 : puck.u > L / 2;
      const slow = Math.abs(puck.du) < 60;
      const behind = side < 0 ? puck.u < p.u : puck.u > p.u;
      if (mine && behind) {
        chase(p, side < 0 ? PADDLE : L - PADDLE, W / 2, speed, dt);
      } else if (mine && (slow || Math.abs(puck.u - home) < 26)) {
        chase(p, puck.u, puck.v + (p.v - W / 2) * 0.05, speed * 1.5, dt);
      } else {
        const v = forecast(home).v;
        chase(p, home, clamp(v, W * 0.2, W * 0.8), speed, dt);
      }
    };

    const hit = (p: Body) => {
      const du = puck.u - p.u;
      const dv = puck.v - p.v;
      const d = Math.hypot(du, dv) || 0.001;
      if (d >= PUCK + PADDLE) return;
      const nu = du / d;
      const nv = dv / d;
      puck.u = p.u + nu * (PUCK + PADDLE);
      puck.v = p.v + nv * (PUCK + PADDLE);
      const closing = (puck.du - p.du) * nu + (puck.dv - p.dv) * nv;
      if (closing >= 0) return;
      puck.du -= 1.85 * closing * nu;
      puck.dv -= 1.85 * closing * nv;
      const s = Math.hypot(puck.du, puck.dv);
      const k = clamp(s, 70, MAX_SPEED) / (s || 1);
      puck.du *= k;
      puck.dv *= k;
      rings.push({ u: puck.u, v: puck.v, age: 0 });
    };

    const advance = (dt: number, aim: { u: number; v: number } | null) => {
      if (aim) {
        chase(
          left,
          clamp(aim.u, PADDLE, L / 2 - PADDLE),
          clamp(aim.v, PADDLE, W - PADDLE),
          520,
          dt
        );
        left.du = clamp(left.du, -190, 190);
        left.dv = clamp(left.dv, -190, 190);
      } else {
        defend(left, -1, 92, dt);
      }
      defend(right, 1, playing ? 104 : 92, dt);
      right.u = clamp(right.u, L / 2 + PADDLE, L - PADDLE);
      right.v = clamp(right.v, PADDLE, W - PADDLE);
      left.u = clamp(left.u, PADDLE, L / 2 - PADDLE);
      left.v = clamp(left.v, PADDLE, W - PADDLE);
      if (pause > 0) {
        pause -= dt;
        return;
      }
      puck.u += puck.du * dt;
      puck.v += puck.dv * dt;
      const drag = Math.exp(-dt * 0.12);
      puck.du *= drag;
      puck.dv *= drag;
      hit(left);
      hit(right);
      if (puck.v < PUCK || puck.v > W - PUCK) {
        puck.v = clamp(puck.v, PUCK, W - PUCK);
        puck.dv = -puck.dv * 0.96;
      }
      const mouth = Math.abs(puck.v - W / 2) < goalHalf() - PUCK * 0.5;
      if ((puck.u < PUCK || puck.u > L - PUCK) && !mouth) {
        puck.u = clamp(puck.u, PUCK, L - PUCK);
        puck.du = -puck.du * 0.96;
      }
      if (puck.u < -PUCK * 2 || puck.u > L + PUCK * 2) {
        const mineIn = puck.u > L;
        rings.push({ u: clamp(puck.u, 0, L), v: puck.v, age: -0.2 });
        if (playing) {
          score[mineIn ? "you" : "it"]++;
          if (you.current) you.current.textContent = String(score.you);
          if (it.current) it.current.textContent = String(score.it);
        }
        serve(mineIn ? 1 : -1);
      }
      // a stalled puck gets nudged back into play
      if (Math.hypot(puck.du, puck.dv) < 14) puck.du += puck.u < L / 2 ? -20 : 20;
    };

    return ({ ctx, w, h, dt, pointer, color, still }) => {
      // on a phone the table stands upright, so you defend by sliding sideways
      const upright = h > w;
      const long = upright ? h : w;
      const k = (long - 2) / L;
      W = ((upright ? w : h) - 2) / k;
      const at = (u: number, v: number): [number, number] =>
        upright ? [1 + v * k, h - 1 - u * k] : [1 + u * k, 1 + v * k];

      const inside = pointer.over && pointer.x > 0 && pointer.y > 0 && pointer.x < w && pointer.y < h;
      if (inside && away > 3) serve(-1);
      away = inside ? 0 : away + dt;
      playing = away < 1;
      const aim = inside
        ? upright
          ? { u: (h - pointer.y) / k, v: pointer.x / k }
          : { u: pointer.x / k, v: pointer.y / k }
        : null;

      if (!still && dt > 0) {
        for (let i = 0; i < 4; i++) advance(dt / 4, aim);
        trail.push(puck.u, puck.v);
        if (trail.length > 90) trail.splice(0, trail.length - 90);
        rings.forEach((r) => (r.age += dt));
        rings = rings.filter((r) => r.age < 0.9);
      }

      const line = (...pts: number[]) => {
        ctx.beginPath();
        for (let i = 0; i < pts.length; i += 2) {
          const [x, y] = at(pts[i], pts[i + 1]);
          if (i) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        ctx.stroke();
      };
      const circle = (u: number, v: number, r: number) => {
        const [x, y] = at(u, v);
        ctx.beginPath();
        ctx.arc(x, y, r * k, 0, TAU);
      };

      // markings
      const g = goalHalf();
      ctx.lineWidth = 1.15;
      ctx.strokeStyle = color.lo;
      ctx.setLineDash([4, 4]);
      ctx.globalAlpha = 0.75;
      line(0, W / 2 - g, 0, 0, L, 0, L, W / 2 - g);
      line(0, W / 2 + g, 0, W, L, W, L, W / 2 + g);
      ctx.save();
      ctx.beginPath();
      ctx.rect(1, 1, w - 2, h - 2);
      ctx.clip();
      ctx.globalAlpha = 0.45;
      line(L / 2, 0, L / 2, W);
      for (let i = 1; i <= 4; i++) {
        circle(L / 2, W / 2, i * 4.5);
        ctx.stroke();
        circle(0, W / 2, g + i * 3);
        ctx.stroke();
        circle(L, W / 2, g + i * 3);
        ctx.stroke();
      }
      ctx.restore();

      // impacts
      rings.forEach((r) => {
        ctx.strokeStyle = color.hi;
        const age = Math.max(r.age, 0);
        for (let i = 0; i < 3; i++) {
          ctx.globalAlpha = clamp(1 - age / 0.9) * (1 - i * 0.28);
          circle(r.u, r.v, 3 + age * 26 - i * 3 > 0 ? 3 + age * 26 - i * 3 : 0);
          ctx.stroke();
        }
      });

      // what the other side is thinking
      if (puck.du > 0) {
        ctx.strokeStyle = color.mark;
        ctx.globalAlpha = 0.95;
        ctx.setLineDash([2, 5]);
        ctx.lineWidth = 1.5;
        const { path } = forecast(L - 24);
        line(...path);
        circle(path[path.length - 2], path[path.length - 1], PUCK);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      ctx.strokeStyle = color.hi;
      ctx.lineWidth = 1.5;
      for (let i = 2; i < trail.length; i += 4) {
        ctx.globalAlpha = i / trail.length;
        line(trail[i - 2], trail[i - 1], trail[i], trail[i + 1]);
      }

      ctx.globalAlpha = 1;
      const paddle = (p: Body, tone: string) => {
        circle(p.u, p.v, PADDLE);
        ctx.fillStyle = color.ground;
        ctx.fill();
        ctx.strokeStyle = tone;
        ctx.lineWidth = 1.75;
        ctx.stroke();
        circle(p.u, p.v, PADDLE * 0.45);
        ctx.stroke();
      };
      paddle(left, color.ink);
      paddle(right, color.mark);
      circle(puck.u, puck.v, PUCK);
      ctx.fillStyle = color.hi;
      ctx.fill();
    };
  }, []);

  return (
    <div className={className}>
      <FieldCanvas
        create={create}
        playable
        className="rink"
        label="a small playable air hockey table. move the pointer to control the left paddle."
      />
      <p className="score">
        <span>
          you <span ref={you}>0</span>
        </span>
        <span>
          <span ref={it}>0</span> it
        </span>
      </p>
    </div>
  );
}
