"use client";

import { useEffect, useRef } from "react";

export type Frame = {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  /** seconds since the drawing first ran; frozen under reduced motion */
  t: number;
  color: { ink: string; blue: string; red: string };
};

const STILL_TIME = 8;

/** A canvas that sizes itself, follows the theme and sleeps when offscreen. */
export function FieldCanvas({
  draw,
  className,
}: {
  draw: (frame: Frame) => void;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const readColor = () => {
      const css = getComputedStyle(canvas);
      const read = (name: string) => css.getPropertyValue(name).trim();
      return { ink: read("--ink"), blue: read("--blue"), red: read("--red") };
    };

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let color = readColor();
    let w = 0;
    let h = 0;
    let t = 0;
    let last = 0;
    let raf = 0;
    let visible = false;

    const render = () => {
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);
      draw({ ctx, w, h, t: motion.matches ? STILL_TIME : t, color });
    };

    const tick = (now: number) => {
      t += Math.min((now - last) / 1000, 0.05);
      last = now;
      render();
      raf = visible && !motion.matches ? requestAnimationFrame(tick) : 0;
    };

    const wake = () => {
      if (raf || !visible) return;
      if (motion.matches) return render();
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const resize = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      render();
    });
    const sight = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    const theme = new MutationObserver(() => {
      color = readColor();
      render();
    });

    resize.observe(canvas);
    sight.observe(canvas);
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    motion.addEventListener("change", wake);

    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      sight.disconnect();
      theme.disconnect();
      motion.removeEventListener("change", wake);
    };
  }, [draw]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
