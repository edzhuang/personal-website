export const LINES = 64;

/** Every sixth line is red. */
export const isRed = (line: number) => line % 6 === 3;

/** Shifts each line along itself so the dashes never fall into columns. */
export const stagger = (line: number) => (line * 0.618) % 1;

const smooth = (x: number) => {
  const k = Math.min(1, Math.max(0, x));
  return k * k * (3 - 2 * k);
};

/**
 * A sheet of lines seen at a low angle. `u` runs along a line and `v` across
 * the lines, both 0 to 1. Returns a height, 0 at the top to 1.
 */
export function wave(u: number, v: number, t: number) {
  const spread = 0.05 + 0.62 * smooth(u * 1.15) + 0.07 * Math.sin(u * 5 + t * 0.12);
  const spine =
    0.47 +
    0.16 * Math.sin(u * 4.6 + 0.7 + t * 0.09) -
    0.04 * Math.sin(u * 9 - t * 0.07);
  const fold = 0.075 * Math.sin(v * 5 + u * 6 + t * 0.13) * smooth(u * 1.6);
  return spine + (v - 0.3) * spread + fold;
}

/** The sheet thins out towards both of its edges. */
export const opacity = (v: number) => smooth(v / 0.1) * smooth((1 - v) / 0.7);
