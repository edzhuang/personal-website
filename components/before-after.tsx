const rows = [
  { name: "Correct solutions passed", before: 4, after: 79 },
  { name: "Wrong solutions failed", before: 30, after: 68 },
  { name: "Trick solutions failed", before: 23, after: 47 },
];

const ticks = [0, 25, 50, 75, 100];

/** Share of solutions judged correctly, as a dot before and a dot after. */
export function BeforeAfter() {
  return (
    <figure className="text-sm leading-6">
      <div className="bg-surface p-5 sm:p-6">
        <p className="text-base font-medium text-pretty">
          The model improved most on correct solutions and least on tricks
        </p>
        <div className="mt-1 flex flex-wrap justify-between gap-x-6 gap-y-1 text-muted">
          <p>Share judged correctly on the 15 held-out tasks</p>
          <div className="flex gap-4">
            <span className="flex items-center gap-2">
              <span className="size-2.5 rounded-full bg-muted" />
              Before
            </span>
            <span className="flex items-center gap-2">
              <span className="size-2.5 rounded-full bg-accent" />
              After
            </span>
          </div>
        </div>

        <div className="mt-6 grid gap-y-5 sm:grid-cols-[11rem_1fr] sm:gap-x-6">
          {rows.map(({ name, before, after }) => (
            <div key={name} className="contents">
              <p className="self-end sm:-mb-1.5">{name}</p>
              <div className="relative mx-3 -mt-3 h-11 sm:mt-0">
                <div className="absolute inset-x-0 bottom-[5px] h-px bg-rule" />
                <div
                  className="absolute bottom-1 border-t-3 border-dotted border-muted"
                  style={{ left: `${before}%`, width: `${after - before}%` }}
                />
                <Point value={before} label="before" className="bg-muted" />
                <Point value={after} label="after" className="bg-accent" />
              </div>
            </div>
          ))}
          <div
            aria-hidden="true"
            className="relative mx-3 -mt-2 h-5 text-xs text-muted sm:col-start-2"
          >
            {ticks.map((tick) => (
              <span
                key={tick}
                className="absolute -translate-x-1/2"
                style={{ left: `${tick}%` }}
              >
                {tick}%
              </span>
            ))}
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-muted">
        24 graders per task before training and 24 after
      </figcaption>
    </figure>
  );
}

function Point({
  value,
  label,
  className,
}: {
  value: number;
  label: string;
  className: string;
}) {
  return (
    <div
      className="absolute bottom-0 flex -translate-x-1/2 flex-col items-center"
      style={{ left: `${value}%` }}
    >
      <span>
        <span className="sr-only">{label}: </span>
        {value}%
      </span>
      <span className={`mt-1 size-3 rounded-full ${className}`} />
    </div>
  );
}
