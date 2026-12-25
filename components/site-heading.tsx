import { Children } from "react";
import { container } from "@/components/site-chrome";

/** The top of every page: small details, split by thin rules, over a title. */
export function SiteHeading({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <header className={`${container} pt-10 text-sm leading-6 sm:pt-16`}>
      <div className="flex flex-wrap items-center gap-y-1 text-muted">
        {Children.map(children, (detail, index) => (
          <>
            {index > 0 && (
              <span aria-hidden="true" className="mx-2.5 h-4 w-px bg-rule" />
            )}
            {detail}
          </>
        ))}
      </div>
      <h1 className="text-[2rem] leading-10 font-medium tracking-[-0.02em] text-balance">
        {title}
      </h1>
      <div className="mt-4 h-px bg-linear-to-r from-accent from-[8px] to-rule to-[8px]" />
    </header>
  );
}
