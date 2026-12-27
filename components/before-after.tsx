/** Percentages that changed: a hollow dot before, a solid one after. */
export function BeforeAfter({
  title,
  caption,
  rows,
}: {
  title: string;
  caption?: string;
  rows: { name: string; before: number; after: number }[];
}) {
  return (
    <figure>
      <div className="flex flex-wrap justify-between gap-x-4 text-muted">
        <p>{title}</p>
        <p>before &rarr; after</p>
      </div>
      <div className="mt-5 space-y-5">
        {rows.map(({ name, before, after }) => (
          <div key={name}>
            <div className="flex justify-between gap-x-4">
              <p>{name}</p>
              <p className="tabular-nums">
                <span className="text-muted">{before}% &rarr;</span> {after}%
              </p>
            </div>
            <div aria-hidden="true" className="relative mx-1 mt-2 h-2">
              <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-foreground/15" />
              <div
                className="absolute top-1/2 h-px -translate-y-1/2 bg-foreground"
                style={{
                  left: `${Math.min(before, after)}%`,
                  width: `${Math.abs(after - before)}%`,
                }}
              />
              <div
                className="absolute size-2 -translate-x-1/2 rounded-full border border-foreground bg-background"
                style={{ left: `${before}%` }}
              />
              <div
                className="absolute size-2 -translate-x-1/2 rounded-full bg-foreground"
                style={{ left: `${after}%` }}
              />
            </div>
          </div>
        ))}
      </div>
      {caption && (
        <figcaption className="mt-5 text-muted">{caption}</figcaption>
      )}
    </figure>
  );
}
