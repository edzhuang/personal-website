"use client";

import { useEffect, useRef } from "react";
import {
  EXTENT_X,
  EXTENT_Y,
  createCamera,
  height,
  luminance,
  swell,
} from "@/lib/landscape";
import {
  type Climber,
  climberDots,
  createClimber,
  isDone,
  stillMoment,
} from "@/lib/climbers";

const COLUMNS = 340;
const ROWS = 72;
const LEVELS = 14;
const RISE_SECONDS = 3;
const FIELD_OPACITY = 0.6;

// Resting heights are computed once and dots are grouped by brightness, which
// keeps each frame down to a handful of fill styles.
function buildLevels() {
  const levels: { x: number; y: number; h: number }[][] = Array.from(
    { length: LEVELS },
    () => [],
  );
  for (let row = 0; row < ROWS; row++) {
    const y = -EXTENT_Y + (2 * EXTENT_Y * row) / (ROWS - 1);
    for (let col = 0; col < COLUMNS; col++) {
      const x = -EXTENT_X + (2 * EXTENT_X * col) / (COLUMNS - 1);
      const h = height(x, y);
      const level = Math.round(luminance(x, y, h) * LEVELS) - 1;
      if (level >= 0) levels[Math.min(level, LEVELS - 1)].push({ x, y, h });
    }
  }
  return levels;
}

/** A decorative field of dots that drifts slowly behind the page. */
export function Landscape({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const levels = buildLevels();
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let width = 0;
    let heightPx = 0;
    let dotColor = "";
    let accentColor = "";
    let climbers: Climber[] = [];
    let frame = 0;
    let visible = true;
    let last = 0;
    let clock = 0;

    const draw = () => {
      const yaw = 0.1 + 0.08 * Math.sin(clock / 14);
      const project = createCamera(width, heightPx, yaw);
      // On load the surface swells up from flat while CSS fades it in.
      const t = motion.matches ? 1 : Math.min(1, clock / RISE_SECONDS);
      const rise = t * t * (3 - 2 * t);
      ctx.clearRect(0, 0, width, heightPx);
      ctx.fillStyle = dotColor;
      levels.forEach((points, level) => {
        ctx.globalAlpha = (FIELD_OPACITY * (level + 1)) / LEVELS;
        for (const { x, y, h } of points) {
          const { sx, sy, depth } = project(
            x,
            y,
            rise * (h + swell(x, y, clock)),
          );
          if (sx < 0 || sx > width || sy < 0 || sy > heightPx) continue;
          const size = 7.6 / depth;
          ctx.fillRect(sx - size / 2, sy - size / 2, size, size);
        }
      });

      ctx.fillStyle = accentColor;
      for (const climber of climbers) {
        const moment = motion.matches ? stillMoment(climber) : clock;
        for (const { x, y, alpha, scale } of climberDots(climber, moment)) {
          const h = rise * (height(x, y) + swell(x, y, clock));
          const { sx, sy, depth } = project(x, y, h);
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(sx, sy, (scale * 17) / depth, 0, 2 * Math.PI);
          ctx.fill();
        }
      }
    };

    // Keep a few climbers going, each starting at its own time.
    const updateClimbers = () => {
      const project = createCamera(width, heightPx, 0.1);
      const onScreen = ({ x, y }: { x: number; y: number }) => {
        const { sx, sy } = project(x, y);
        return (
          sx > width * 0.08 &&
          sx < width * 0.92 &&
          sy > 0 &&
          sy < heightPx * 0.8
        );
      };
      const count = width < 640 ? 2 : 5;
      const first = climbers.length === 0;
      climbers = climbers.filter((climber) => !isDone(climber, clock));
      for (let i = climbers.length; i < count; i++) {
        const delay = first ? 2 + i * 2.5 : 1 + Math.random() * 3;
        const climber = createClimber(clock + delay, climbers, onScreen);
        if (climber) climbers.push(climber);
      }
    };

    const tick = (now: number) => {
      // A frame can be stamped slightly before `last` was read, so clamp at zero.
      clock += Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      updateClimbers();
      draw();
      frame = requestAnimationFrame(tick);
    };

    const update = () => {
      cancelAnimationFrame(frame);
      if (motion.matches) {
        draw();
      } else if (visible) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    const readColor = () => {
      const style = getComputedStyle(document.documentElement);
      dotColor = style.getPropertyValue("--dot").trim();
      accentColor = style.getPropertyValue("--accent").trim();
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      width = rect.width;
      heightPx = rect.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(heightPx * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      updateClimbers();
      draw();
    };

    readColor();
    resize();
    update();
    canvas.dataset.ready = "";

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    visibility.observe(canvas);
    const theme = new MutationObserver(() => {
      readColor();
      draw();
    });
    theme.observe(document.documentElement, { attributeFilter: ["class"] });
    motion.addEventListener("change", update);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibility.disconnect();
      theme.disconnect();
      motion.removeEventListener("change", update);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}
