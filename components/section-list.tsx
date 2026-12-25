"use client";

import { useEffect, useState } from "react";

export type Section = { id: string; title: string };

/** How far below the top of the window a heading counts as reached. */
const REACHED = 120;

/** Links to every section, with the one being read in white. */
export function SectionList({
  sections,
  className = "",
}: {
  sections: Section[];
  className?: string;
}) {
  const [current, setCurrent] = useState<string>();

  useEffect(() => {
    const update = () => {
      const { scrollY, innerHeight } = window;
      const atEnd =
        scrollY > 0 &&
        scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      const reached = sections.filter(({ id }) => {
        const heading = document.getElementById(id);
        return heading && heading.getBoundingClientRect().top <= REACHED;
      });
      setCurrent((atEnd ? sections : reached).at(-1)?.id);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [sections]);

  return (
    <nav aria-label="on this page" className={className}>
      <p>on this page</p>
      <ul className="mt-2 flex flex-col gap-1 text-muted">
        {sections.map(({ id, title }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={current === id ? "location" : undefined}
              className="transition-colors hover:text-foreground aria-[current]:text-foreground"
            >
              {title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
