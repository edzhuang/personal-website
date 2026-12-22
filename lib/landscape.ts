// A rolling surface, plus the camera that turns it into dots.
// Shared by the animated canvas and the static social image.

export type Projected = { sx: number; sy: number; depth: number };

export const EXTENT_X = 10;
export const EXTENT_Y = 2.6;

const well = (x: number, y: number, cx: number, cy: number, r: number) =>
  Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (r * r));

export function height(x: number, y: number) {
  return (
    0.2 * Math.sin(1.15 * x + 0.5) * Math.cos(1.5 * y - 0.3) +
    0.07 * Math.sin(2.6 * x - 1.9 * y) +
    0.55 * well(x, y, -2.1, 0.9, 0.95) +
    0.7 * well(x, y, 2.5, 1.1, 1.1) -
    0.75 * well(x, y, 0.5, -0.1, 0.95) -
    0.4 * well(x, y, -3.7, -0.4, 0.9) -
    0.45 * well(x, y, 4.4, -0.3, 0.9) +
    0.035 * y * y
  );
}

/** A slow, shallow wave that keeps the surface moving. */
export function swell(x: number, y: number, seconds: number) {
  return 0.09 * Math.sin(0.9 * x + 0.7 * y - 0.32 * seconds);
}

export function createCamera(width: number, heightPx: number, yaw: number) {
  const pitch = 0.44;
  const distance = 6.4;
  const focal = heightPx * 1.75;
  const cosYaw = Math.cos(yaw);
  const sinYaw = Math.sin(yaw);
  const cosPitch = Math.cos(pitch);
  const sinPitch = Math.sin(pitch);

  return (x: number, y: number, h = height(x, y)): Projected => {
    const xr = x * cosYaw - y * sinYaw;
    const yr = x * sinYaw + y * cosYaw;
    const depth = distance + yr * cosPitch - h * sinPitch;
    const up = h * cosPitch + yr * sinPitch;
    return {
      sx: width / 2 + (focal * xr) / depth,
      sy: heightPx * 0.52 - (focal * up) / depth,
      depth,
    };
  };
}

/** Brightness of a dot: ridges catch light, valleys and far edges fall off. */
export function luminance(x: number, y: number, h: number) {
  const edge =
    Math.min(1, (EXTENT_Y - Math.abs(y)) / 0.9) *
    Math.min(1, (EXTENT_X - Math.abs(x)) / 1.5);
  const lift = Math.min(1, Math.max(0, (h + 0.75) / 1.5));
  return Math.max(0, edge) * (0.24 + 0.76 * lift ** 1.1);
}
