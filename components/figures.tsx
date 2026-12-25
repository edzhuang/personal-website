// One dotted drawing per project. Each is a single static SVG path per tone:
// zero-length segments with round caps render as dots.

import { graderScores } from "@/lib/grader-scores";

type Dot = [number, number];

const toPath = (dots: Dot[]) =>
  dots.map(([x, y]) => `M${+x.toFixed(1)} ${+y.toFixed(1)}h0`).join("");

function Dots({
  dots,
  tone,
  size = 1.6,
}: {
  dots: Dot[];
  tone: "faint" | "dot" | "accent";
  size?: number;
}) {
  return (
    <path
      d={toPath(dots)}
      fill="none"
      stroke={`var(--${tone})`}
      strokeWidth={size}
      strokeLinecap="round"
    />
  );
}

function Figure({
  width,
  height,
  children,
}: {
  width: number;
  height: number;
  children: React.ReactNode;
}) {
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="block h-auto w-full"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function line([x1, y1]: Dot, [x2, y2]: Dot, gap = 4): Dot[] {
  const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / gap));
  return Array.from({ length: n + 1 }, (_, i) => [
    x1 + ((x2 - x1) * i) / n,
    y1 + ((y2 - y1) * i) / n,
  ]);
}

function arc(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  from: number,
  to: number,
  gap = 4,
): Dot[] {
  const n = Math.round((Math.abs(to - from) * Math.max(rx, ry)) / gap);
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / n;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });
}

/**
 * Every grader the model wrote for the held-out tasks, one row per task: before
 * training on the left, after on the right. A larger dot is a higher score.
 */
function GraderWriting() {
  const pitch = 12;
  const gap = 24;
  const tries = 24;
  const zeros: Dot[] = [];
  const bySize = new Map<number, Dot[]>();
  graderScores.forEach(({ before, after }, row) => {
    [before, after].forEach((scores, half) => {
      scores.forEach((score, i) => {
        const dot: Dot = [
          pitch / 2 + half * (tries * pitch + gap) + i * pitch,
          pitch / 2 + row * pitch,
        ];
        if (score === 0) {
          zeros.push(dot);
          return;
        }
        // Area, not width, follows the score.
        const size = Math.round((2 + 9 * Math.sqrt(score / 100)) * 2) / 2;
        bySize.set(size, [...(bySize.get(size) ?? []), dot]);
      });
    });
  });
  return (
    <Figure
      width={2 * tries * pitch + gap}
      height={graderScores.length * pitch}
    >
      <Dots dots={zeros} tone="dot" size={2} />
      {[...bySize].map(([size, dots]) => (
        <Dots key={size} dots={dots} tone="accent" size={size} />
      ))}
    </Figure>
  );
}

/** Every question in the exam, with the 208 it still got wrong picked out. */
function Aura() {
  return (
    <>
      <div className="sm:hidden">
        <AuraGrid columns={50} />
      </div>
      <div className="hidden sm:block">
        <AuraGrid columns={100} />
      </div>
    </>
  );
}

function AuraGrid({ columns }: { columns: number }) {
  const total = 2500;
  const order = Array.from({ length: total }, (_, i) => i);
  let seed = 7;
  for (let i = total - 1; i > 0; i--) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  const at = (i: number): Dot => [
    3 + (i % columns) * 6,
    3 + Math.floor(i / columns) * 6,
  ];
  return (
    <Figure width={columns * 6} height={(total / columns) * 6}>
      <Dots dots={order.slice(208).map(at)} tone="dot" size={1.8} />
      <Dots dots={order.slice(0, 208).map(at)} tone="accent" size={2.8} />
    </Figure>
  );
}

/** Loose strands that settle into evenly set lines. */
function Typeset() {
  const starts = [50, 14, 92, 30, 124, 66, 142, 82, 110];
  const strand = (from: number, to: number): Dot[] => {
    const dots: Dot[] = [];
    let travelled = 0;
    let previous: Dot = [4, from];
    for (let x = 4; x <= 236; x += 0.25) {
      const t = Math.min(1, (x - 4) / 150);
      const y = from + (to - from) * t * t * (3 - 2 * t);
      travelled += Math.hypot(x - previous[0], y - previous[1]);
      previous = [x, y];
      if (travelled >= dots.length * 4) dots.push([x, y]);
    }
    return dots;
  };
  const strands = starts.map((from, i) => strand(from, 12 + i * 16));
  const accent = 4;
  return (
    <Figure width={240} height={152}>
      <Dots
        dots={strands.filter((_, i) => i !== accent).flat()}
        tone="dot"
        size={2}
      />
      <Dots dots={strands[accent]} tone="accent" size={2.4} />
    </Figure>
  );
}

/** Layers in sequence, with shortcuts carrying the input past each pair. */
function ResNet() {
  const layers = Array.from({ length: 9 }, (_, i) => 16 + i * 26);
  return (
    <Figure width={240} height={152}>
      <Dots dots={line([4, 104], [236, 104])} tone="faint" />
      <Dots
        dots={layers.flatMap((x) => line([x, 72], [x, 136]))}
        tone="dot"
        size={2}
      />
      <Dots
        dots={[0, 2, 4, 6].flatMap((i) =>
          arc(layers[i + 1], 64, 26, 34, Math.PI, 2 * Math.PI, 3.6),
        )}
        tone="accent"
        size={2}
      />
    </Figure>
  );
}

/** One announcement going out to everyone. */
function Pethsapp() {
  return (
    <Figure width={240} height={152}>
      {[18, 38, 58, 78, 98, 118].map((r, i) => (
        <Dots
          key={r}
          dots={arc(120, 140, r, r, Math.PI, 2 * Math.PI, 4.4)}
          tone={i < 3 ? "dot" : "faint"}
          size={2}
        />
      ))}
      <Dots dots={[[120, 140]]} tone="accent" size={9} />
    </Figure>
  );
}

/** Every shot from one spot, banking off two walls, with one chosen. */
function AirHockey() {
  const [top, bottom] = [10, 142];
  const span = bottom - top;
  const shot = (slope: number): Dot[] => {
    const step = 4 / Math.hypot(1, slope);
    const dots: Dot[] = [];
    for (let x = 4 + step * 3; x <= 236; x += step) {
      // Unfold the bounces: reflect the straight line back between the walls.
      const y = 76 + slope * (x - 4) - top;
      const folded = ((y % (2 * span)) + 2 * span) % (2 * span);
      dots.push([x, top + (folded > span ? 2 * span - folded : folded)]);
    }
    return dots;
  };
  return (
    <Figure width={240} height={152}>
      <Dots
        dots={[...line([4, top], [236, top]), ...line([4, bottom], [236, bottom])]}
        tone="dot"
        size={2}
      />
      <Dots
        dots={[-1.25, -0.75, -0.25, 0.25, 0.75].flatMap(shot)}
        tone="faint"
        size={2}
      />
      <Dots dots={shot(1.25)} tone="accent" size={2.4} />
      <Dots dots={[[4, 76]]} tone="accent" size={8} />
    </Figure>
  );
}

export const figures = {
  "grader-writing": GraderWriting,
  aura: Aura,
  typeset: Typeset,
  resnet: ResNet,
  pethsapp: Pethsapp,
  "air-hockey": AirHockey,
};
