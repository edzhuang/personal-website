// Walks that follow the slope of the landscape until it levels out, often on
// a smaller hill than the tallest one: a local maximum. A walk is never drawn
// itself. It only lights up the landscape's own dots as it passes them.

import { EXTENT_X, EXTENT_Y, height } from "@/lib/landscape";

/** 1 climbs to the nearest peak, -1 descends to the nearest valley. */
const DIRECTION: 1 | -1 = 1;

const STEP = 0.05; // seconds between points on a path
const SPEED = 0.34; // surface units per second, before slowing near the end
const MIN_LENGTH = 0.9;
const MAX_SECONDS = 14; // longer climbs have stalled on a saddle

const SPREAD = 0.2; // how far the glow reaches around the path
const EASE_IN = 1.8; // seconds for a dot to turn blue
const HOLD = 1.5;
const EASE_OUT = 5;

type Point = { x: number; y: number };
export type SurfaceDot = Point & { h: number };
export type Climb = {
  start: number;
  seconds: number;
  summit: Point;
  /** The dots near the path, when it reaches them and how strongly. */
  lit: { dot: SurfaceDot; arrival: number; strength: number }[];
};

function slope(x: number, y: number) {
  const d = 0.001;
  return {
    dx: (height(x + d, y) - height(x - d, y)) / (2 * d),
    dy: (height(x, y + d) - height(x, y - d)) / (2 * d),
  };
}

/** Level ground can also be a saddle, which is not somewhere to stop. */
function isSummit(x: number, y: number) {
  const here = DIRECTION * height(x, y);
  return Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4).every(
    (a) =>
      DIRECTION * height(x + 0.15 * Math.cos(a), y + 0.15 * Math.sin(a)) < here,
  );
}

/** The way up from a point, or null if it leaves the surface or stalls. */
function walk({ x, y }: Point): Point[] | null {
  const path = [{ x, y }];
  for (let i = 0; i < MAX_SECONDS / STEP; i++) {
    const { dx, dy } = slope(x, y);
    const steepness = Math.hypot(dx, dy);
    if (steepness < 0.012) return isSummit(x, y) ? path : null;
    const pace =
      (DIRECTION * SPEED * STEP * Math.min(1, steepness / 0.22)) / steepness;
    x += dx * pace;
    y += dy * pace;
    if (Math.abs(x) > EXTENT_X - 1 || Math.abs(y) > EXTENT_Y - 0.5) return null;
    path.push({ x, y });
  }
  return null;
}

function light(path: Point[], dots: SurfaceDot[]): Climb["lit"] {
  const reach = SPREAD * 1.6;
  const xs = path.map(({ x }) => x);
  const ys = path.map(({ y }) => y);
  const [left, right] = [Math.min(...xs) - reach, Math.max(...xs) + reach];
  const [near, far] = [Math.min(...ys) - reach, Math.max(...ys) + reach];

  const lit: Climb["lit"] = [];
  for (const dot of dots) {
    if (dot.x < left || dot.x > right || dot.y < near || dot.y > far) continue;
    let closest = Infinity;
    let arrival = 0;
    path.forEach(({ x, y }, i) => {
      const distance = Math.hypot(x - dot.x, y - dot.y);
      if (distance < closest) {
        closest = distance;
        arrival = i * STEP;
      }
    });
    if (closest > reach) continue;
    // Fully blue along the path, softening towards the sides.
    const strength = Math.exp(-((closest / SPREAD) ** 4));
    lit.push({ dot, arrival, strength });
  }
  return lit;
}

/** Starts somewhere random, avoiding the summits that others are heading for. */
export function createClimb(
  start: number,
  dots: SurfaceDot[],
  others: Climb[],
  onScreen: (point: Point) => boolean,
): Climb | null {
  let chosen: Point[] | null = null;
  for (let attempt = 0; attempt < 60; attempt++) {
    const from = {
      x: (Math.random() * 2 - 1) * EXTENT_X,
      y: (Math.random() * 2 - 1) * EXTENT_Y,
    };
    if (!onScreen(from)) continue;
    const path = walk(from);
    const end = path?.at(-1);
    if (!path || !end || !onScreen(end)) continue;
    if (Math.hypot(end.x - from.x, end.y - from.y) < MIN_LENGTH) continue;

    const taken = others.some(
      ({ summit }) => Math.hypot(summit.x - end.x, summit.y - end.y) < 0.3,
    );
    chosen = path;
    if (!taken) break;
  }
  if (!chosen) return null;
  return {
    start,
    seconds: (chosen.length - 1) * STEP,
    summit: chosen[chosen.length - 1],
    lit: light(chosen, dots),
  };
}

export const isOver = ({ start, seconds }: Climb, clock: number) =>
  clock - start > seconds + EASE_IN + HOLD + EASE_OUT;

/** The moment a climb reaches its summit, for a still picture. */
export const summitMoment = ({ start, seconds }: Climb) => start + seconds + 1;

const ease = (t: number) => {
  const clamped = Math.min(1, Math.max(0, t));
  return clamped * clamped * (3 - 2 * clamped);
};

/** How blue a dot is, from 0 to 1, `since` seconds after the climb passed it. */
export const glow = (since: number, strength: number) =>
  strength *
  ease(since / EASE_IN) *
  (1 - ease((since - EASE_IN - HOLD) / EASE_OUT));
