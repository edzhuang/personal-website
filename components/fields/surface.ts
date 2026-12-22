export type Bump = { x: number; z: number; size: number };

const YAW = -0.42;
export const COS = Math.cos(YAW);
export const SIN = Math.sin(YAW);
export const HALF = 3.4; // half-length of the surface
export const DEPTH = 4.6;
export const MID = DEPTH / 2;

const FLAT: Bump = { x: 0, z: 0, size: 0 };

/** A round hill, skipped where it is too far away to matter. */
const well = (dx: number, dz: number, r: number) => {
  const d = (dx * dx + dz * dz) / r;
  return d > 7 ? 0 : Math.exp(-d);
};

/** The loss surface. Everything on screen, dots included, reads from this. */
export function loss(x: number, z: number, t: number, bump: Bump = FLAT) {
  const edge = Math.max(0, Math.abs(x) - 2.7) ** 2 + Math.max(0, Math.abs(z - MID) - 1.9) ** 2;
  return (
    1.05 +
    0.2 * Math.sin(1.25 * x + 0.5 * z + t * 0.16) +
    0.15 * Math.sin(1.9 * z - 0.9 * x - t * 0.12) +
    0.06 * Math.sin(3.1 * x + 2.3 * z + t * 0.2) -
    0.72 * well(x - 0.75, z - 1.75, 0.55) -
    0.42 * well(x + 1.35, z - 2.7, 0.4) +
    0.3 * well(x + 0.3, z - 3.3, 0.5) +
    0.8 * edge +
    (bump.size > 0.001 ? bump.size * well(x - bump.x, z - bump.z, 0.1) : 0)
  );
}
