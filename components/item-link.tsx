"use client";

import Link from "next/link";
import type { PointerEvent, ReactNode } from "react";

/** Tells the stylesheet where the cursor is, so the glow can follow it. */
function trackPointer(event: PointerEvent<HTMLAnchorElement>) {
  const item = event.currentTarget;
  const { left, top } = item.getBoundingClientRect();
  item.style.setProperty("--x", `${event.clientX - left}px`);
  item.style.setProperty("--y", `${event.clientY - top}px`);
}

/** A list item that is one link, shaded on hover. */
export function ItemLink({
  href,
  className = "",
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  const external = !href.startsWith("/");
  return (
    <Link
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      onPointerEnter={trackPointer}
      onPointerMove={trackPointer}
      className={`item-link px-4 py-3 ${className}`}
    >
      {children}
    </Link>
  );
}
