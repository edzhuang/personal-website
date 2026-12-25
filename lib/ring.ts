// The grader-writing ring, shared by its project card and the article's
// preview image so that both show the same drawing.

type Dot = [number, number];

export const RING = { width: 240, height: 152 };

/** Dots as zero-length segments, which round caps turn into circles. */
export const toPath = (dots: Dot[]) =>
  dots.map(([x, y]) => `M${+x.toFixed(1)} ${+y.toFixed(1)}h0`).join("");

/** A ring of strands that winds back into itself, with one band picked out. */
export function ring() {
  const [radius, tube, stretch, tilt] = [62, 25, 1.45, 0.78];
  const [strands, turns, band] = [17, 3, 2];
  const [gap, size] = [4.8, 2.2];
  const [cosTilt, sinTilt] = [Math.cos(tilt), Math.sin(tilt)];
  /** The point at angle u around the ring and v around its tube. */
  const surface = (u: number, v: number) => {
    // Outward direction in the plane of the stretched ring.
    const length = Math.hypot(Math.cos(u) / stretch, Math.sin(u));
    const outX = Math.cos(u) / stretch / length;
    const outY = Math.sin(u) / length;
    const flatY = radius * Math.sin(u) + tube * Math.cos(v) * outY;
    const flatZ = tube * Math.sin(v);
    return {
      x: stretch * radius * Math.cos(u) + tube * Math.cos(v) * outX,
      y: flatY * cosTilt - flatZ * sinTilt,
      z: flatY * sinTilt + flatZ * cosTilt,
      facing: Math.cos(v) * outY * sinTilt + Math.sin(v) * cosTilt,
    };
  };

  // The nearest depth in each 3px cell, to hide what the ring itself covers.
  const nearest = new Map<string, number>();
  const cell = (x: number, y: number) =>
    `${Math.round(x / 3)},${Math.round(y / 3)}`;
  for (let u = 0; u < 2 * Math.PI; u += 0.005) {
    for (let v = 0; v < 2 * Math.PI; v += 0.03) {
      const { x, y, z } = surface(u, v);
      const key = cell(x, y);
      nearest.set(key, Math.max(z, nearest.get(key) ?? -Infinity));
    }
  }

  const tones = { dot: new Map<number, Dot[]>(), accent: new Map<number, Dot[]>() };
  for (let strand = 0; strand < strands; strand++) {
    let last = { x: Infinity, y: 0, z: 0 };
    for (let u = 0; u < 2 * Math.PI; u += 0.001) {
      const v = turns * u + (strand / strands) * 2 * Math.PI;
      const { x, y, z, facing } = surface(u, v);
      if (Math.hypot(x - last.x, y - last.y, z - last.z) < gap) continue;
      last = { x, y, z };

      const covered = (nearest.get(cell(x, y)) ?? z) > z + tube / 4;
      if (facing < 0.02 || covered) continue;
      // Dots shrink as the surface turns away.
      const accent = strand < band;
      const dotSize = size * (accent ? 1.35 : 0.55 + 0.6 * facing);
      const rounded = Math.round(dotSize * 5) / 5;
      const bySize = tones[accent ? "accent" : "dot"];
      if (!bySize.has(rounded)) bySize.set(rounded, []);
      bySize.get(rounded)!.push([RING.width / 2 + x, RING.height / 2 + y]);
    }
  }

  return (["dot", "accent"] as const).flatMap((tone) =>
    [...tones[tone]].map(([size, dots]) => ({ tone, size, dots })),
  );
}
