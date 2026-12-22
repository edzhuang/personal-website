export const TAU = Math.PI * 2;

export const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const smooth = (x: number) => {
  const k = clamp(x);
  return k * k * (3 - 2 * k);
};

const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

export const mix = (a: string, b: string, k: number) => {
  const [p, q] = [rgb(a), rgb(b)];
  return `rgb(${p.map((c, i) => Math.round(lerp(c, q[i], k))).join(" ")})`;
};

/** Repeatable noise, so a field looks the same on every visit. */
export const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
};

const TONES = 6;
const FADES = 5;

/**
 * Collects thousands of short dashes and strokes them in a few batches, one
 * per tone and opacity step, which keeps a full-width field cheap to redraw.
 */
export function dashes() {
  const bins: number[][] = Array.from({ length: TONES * FADES }, () => []);
  return {
    add(x1: number, y1: number, x2: number, y2: number, tone: number, alpha: number) {
      const fade = Math.ceil(clamp(alpha) * FADES) - 1;
      if (fade < 0) return;
      const step = Math.round(clamp(tone) * (TONES - 1));
      bins[step * FADES + fade].push(x1, y1, x2, y2);
    },
    flush(ctx: CanvasRenderingContext2D, lo: string, hi: string, width: number) {
      ctx.lineWidth = width;
      ctx.lineCap = "butt";
      bins.forEach((bin, i) => {
        if (!bin.length) return;
        ctx.strokeStyle = mix(lo, hi, Math.floor(i / FADES) / (TONES - 1));
        ctx.globalAlpha = ((i % FADES) + 1) / FADES;
        ctx.beginPath();
        for (let j = 0; j < bin.length; j += 4) {
          ctx.moveTo(bin[j], bin[j + 1]);
          ctx.lineTo(bin[j + 2], bin[j + 3]);
        }
        ctx.stroke();
        bin.length = 0;
      });
      ctx.globalAlpha = 1;
    },
  };
}
