// Points that follow the slope of the landscape until it levels out, often on
// a smaller hill than the tallest one: a local maximum.

import { EXTENT_X, EXTENT_Y, height } from "@/lib/landscape";

/** 1 climbs to the nearest peak, -1 descends to the nearest valley. */
const DIRECTION: 1 | -1 = 1;

const STEP = 0.05; // seconds between points on a path
const SPEED = 0.34; // surface units per second, before slowing near the end
const MIN_LENGTH = 0.9;
const MAX_SECONDS = 14; // longer climbs have stalled on a saddle
const REST_SECONDS = 2.5;
const FADE_SECONDS = 1.2;
const TRAIL_DOTS = 16;
const TRAIL_SPACING = 0.17; // seconds

type Point = { x: number; y: number };
export type Climber = { path: Point[]; start: number };
type OnScreen = (point: Point) => boolean;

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

/** The way up from a point, or null if it runs off the edge of the surface. */
function climb({ x, y }: Point): Point[] | null {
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

/** Starts somewhere random, avoiding the summits that others are heading for. */
export function createClimber(
  start: number,
  others: Climber[],
  onScreen: OnScreen,
): Climber | null {
  let fallback: Climber | null = null;
  for (let attempt = 0; attempt < 60; attempt++) {
    const from = {
      x: (Math.random() * 2 - 1) * EXTENT_X,
      y: (Math.random() * 2 - 1) * EXTENT_Y,
    };
    if (!onScreen(from)) continue;
    const path = climb(from);
    const end = path?.at(-1);
    if (!path || !end || !onScreen(end)) continue;
    if (Math.hypot(end.x - from.x, end.y - from.y) < MIN_LENGTH) continue;

    const climber = { path, start };
    const taken = others.some((other) => {
      const summit = other.path[other.path.length - 1];
      return Math.hypot(summit.x - end.x, summit.y - end.y) < 0.3;
    });
    if (!taken) return climber;
    fallback ??= climber;
  }
  return fallback;
}

const climbSeconds = ({ path }: Climber) => (path.length - 1) * STEP;

export const isDone = (climber: Climber, clock: number) =>
  clock - climber.start > climbSeconds(climber) + REST_SECONDS + FADE_SECONDS;

/** A moment late in the climb, for a still picture. */
export const stillMoment = (climber: Climber) =>
  climber.start + climbSeconds(climber) * 0.6;

/** The dot and the trail behind it, faintest first. */
export function climberDots(climber: Climber, clock: number) {
  const age = clock - climber.start;
  const { path } = climber;
  const fade =
    Math.min(1, age / 0.8) *
    Math.min(
      1,
      (climbSeconds(climber) + REST_SECONDS + FADE_SECONDS - age) /
        FADE_SECONDS,
    );
  const dots: (Point & { alpha: number; scale: number })[] = [];
  if (fade <= 0) return dots;
  for (let i = TRAIL_DOTS; i >= 0; i--) {
    const at = (age - i * TRAIL_SPACING) / STEP;
    if (at < 0) continue;
    const index = Math.min(path.length - 1, Math.floor(at));
    const a = path[index];
    const b = path[Math.min(path.length - 1, index + 1)];
    const t = Math.min(1, at - index);
    const strength = 1 - i / (TRAIL_DOTS + 1);
    dots.push({
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      alpha: fade * (i === 0 ? 1 : 0.75 * strength),
      scale: i === 0 ? 1 : 0.35 + 0.3 * strength,
    });
  }
  return dots;
}
