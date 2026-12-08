"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { nav } from "@/content/site";

/**
 * The phone and tablet menu. The header stays on screen while moving between pages, so the menu closes itself
 * when a link in it is tapped, or when anything outside it is tapped.
 */
export function MobileMenu() {
  const ref = useRef<HTMLDetailsElement>(null);
  const close = () => ref.current?.removeAttribute("open");

  useEffect(() => {
    const outside = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && close();
    const escape = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  return (
    <details ref={ref} className="relative lg:hidden">
      <summary className="cursor-pointer list-none rounded-md border border-border px-3 py-1.5 text-sm">Menu</summary>
      <nav className="absolute right-0 z-10 mt-2 flex w-64 flex-col rounded-lg border border-border bg-surface p-2 shadow-lg">
        {nav.map((item) =>
          "children" in item ? (
            <div key={item.label}>
              {item.href ? (
                <Link href={item.href} onClick={close} className="block rounded px-3 py-2 text-sm hover:bg-background">
                  {item.label}
                </Link>
              ) : (
                <p className="px-3 py-2 text-sm text-muted">{item.label}</p>
              )}
              {item.children.map((c) => (
                <Link key={c.href} href={c.href} onClick={close} className="block rounded py-2 pl-6 pr-3 text-sm hover:bg-background">
                  {c.label}
                </Link>
              ))}
            </div>
          ) : (
            <Link key={item.href} href={item.href} onClick={close} className="rounded px-3 py-2 text-sm hover:bg-background">
              {item.label}
            </Link>
          ),
        )}
      </nav>
    </details>
  );
}
