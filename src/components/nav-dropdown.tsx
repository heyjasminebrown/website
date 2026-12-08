"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { NavLink } from "@/content/site";

/**
 * A desktop menu item that opens a list of links on hover. With an `href`, the item's name is a link to that page
 * (Calculators → /calculator) and the arrow beside it opens the list for keyboard and touch users; without one,
 * the name itself opens the list.
 */
export function NavDropdown({ label, href, links }: { label: string; href?: string; links: NavLink[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  // What last pressed the arrow: a mouse already opened the list by hovering, so its click keeps it open;
  // a tap or the keyboard toggles it.
  const pressedWith = useRef("");

  // Close when clicking anywhere else on the page.
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  const arrow = (
    <svg viewBox="0 0 12 12" className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden>
      <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );

  return (
    <div
      ref={ref}
      className="relative flex items-center gap-1"
      // Hover opens the list for a mouse only; on a touch screen a tap would open and close it at once.
      onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setOpen(false)}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
    >
      {href ? (
        <>
          <Link href={href} onClick={() => setOpen(false)} className="text-muted hover:text-foreground">
            {label}
          </Link>
          <button
            type="button"
            aria-expanded={open}
            aria-label={`Show ${label.toLowerCase()}`}
            onPointerDown={(e) => (pressedWith.current = e.pointerType)}
            onClick={(e) => {
              const mouse = e.detail > 0 && pressedWith.current === "mouse";
              pressedWith.current = "";
              setOpen((o) => (mouse ? true : !o));
            }}
            className="-m-1 p-1 text-muted hover:text-foreground"
          >
            {arrow}
          </button>
        </>
      ) : (
        <button
          type="button"
          aria-expanded={open}
          onPointerDown={(e) => (pressedWith.current = e.pointerType)}
          onClick={(e) => {
            const mouse = e.detail > 0 && pressedWith.current === "mouse";
            pressedWith.current = "";
            setOpen((o) => (mouse ? true : !o));
          }}
          className="flex items-center gap-1 text-muted hover:text-foreground"
        >
          {label}
          {arrow}
        </button>
      )}
      {open && (
        // The top padding keeps the list open while the pointer moves down onto it.
        <div className="absolute left-1/2 top-full z-20 -translate-x-1/2 pt-3">
          <div className="flex w-64 flex-col rounded-lg border border-border bg-surface p-2 shadow-lg">
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded px-3 py-2 hover:bg-background">
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
