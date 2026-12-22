"use client";

import { useEffect, useRef } from "react";

export type Palette = {
  ground: string;
  ink: string;
  muted: string;
  lo: string;
  hi: string;
  mark: string;
};

export type Frame = {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  /** seconds since the field first ran; frozen under reduced motion */
  t: number;
  dt: number;
  /** pointer in canvas space; `on` eases between 0 and 1 */
  pointer: { x: number; y: number; on: number; over: boolean };
  clicks: { x: number; y: number }[];
  color: Palette;
  still: boolean;
};

export type Draw = (frame: Frame) => void;

type Props = {
  /** called once on mount, so a field can keep state in its closure */
  create: () => Draw;
  className?: string;
  label?: string;
  /** when motion is reduced, still animate while the pointer is over the field */
  playable?: boolean;
};

const STILL_TIME = 8;

function readPalette(el: Element): Palette {
  const css = getComputedStyle(el);
  const read = (name: string) => css.getPropertyValue(name).trim();
  return {
    ground: read("--ground"),
    ink: read("--ink"),
    muted: read("--muted"),
    lo: read("--field-lo"),
    hi: read("--field-hi"),
    mark: read("--mark"),
  };
}

/**
 * A canvas that sizes itself, follows the theme, sleeps when offscreen, and
 * listens for the pointer on the nearest [data-field-host] so that hovering a
 * whole card can drive the drawing inside it.
 */
export function FieldCanvas({ create, className, label, playable }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const host = canvas.closest<HTMLElement>("[data-field-host]") ?? canvas;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const draw = create();
    const pointer = { x: 0, y: 0, on: 0, over: false };
    let clicks: Frame["clicks"] = [];
    let color = readPalette(canvas);
    let w = 0;
    let h = 0;
    let t = 0;
    let last = 0;
    let raf = 0;
    let visible = false;

    const isStill = () => motion.matches && !(playable && pointer.over);

    const render = (dt: number) => {
      if (!w || !h) return;
      const still = isStill();
      ctx.clearRect(0, 0, w, h);
      draw({ ctx, w, h, t: still ? STILL_TIME : t, dt, pointer, clicks, color, still });
      clicks = [];
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      t += dt;
      pointer.on += ((pointer.over ? 1 : 0) - pointer.on) * (1 - Math.exp(-dt * 6));
      render(dt);
      raf = visible && !isStill() ? requestAnimationFrame(tick) : 0;
    };

    const wake = () => {
      if (raf || !visible) return;
      if (isStill()) {
        pointer.on = pointer.over ? 1 : 0;
        render(0);
        return;
      }
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const place = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = e.clientX - box.left;
      pointer.y = e.clientY - box.top;
    };
    const move = (e: PointerEvent) => {
      place(e);
      pointer.over = true;
      wake();
    };
    const leave = () => {
      pointer.over = false;
      wake();
    };
    const click = (e: MouseEvent) => {
      if ((e.target as Element).closest("a, button")) return;
      const box = canvas.getBoundingClientRect();
      clicks.push({ x: e.clientX - box.left, y: e.clientY - box.top });
      wake();
    };

    const resize = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      render(0);
    });
    const sight = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    const theme = new MutationObserver(() => {
      color = readPalette(canvas);
      render(0);
    });

    resize.observe(canvas);
    sight.observe(canvas);
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerdown", move);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("pointercancel", leave);
    host.addEventListener("click", click);
    motion.addEventListener("change", wake);

    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      sight.disconnect();
      theme.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerdown", move);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("pointercancel", leave);
      host.removeEventListener("click", click);
      motion.removeEventListener("change", wake);
    };
  }, [create, playable]);

  return (
    <canvas
      ref={ref}
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}
