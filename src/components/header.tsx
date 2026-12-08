import Image from "next/image";
import Link from "next/link";
import { nav, site } from "@/content/site";
import { MobileMenu } from "./mobile-menu";
import { NavDropdown } from "./nav-dropdown";

export function Header() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-6 px-4 py-3 sm:px-6">
        <Link href="/" className="shrink-0">
          <Image
            src="/images/logo.png"
            alt={site.name}
            width={1200}
            height={258}
            priority
            sizes="200px"
            className="h-9 w-auto sm:h-10"
          />
        </Link>
        <nav className="hidden items-center gap-6 text-sm lg:flex">
          {nav.map((item) =>
            "children" in item ? (
              <NavDropdown key={item.label} label={item.label} href={item.href} links={item.children} />
            ) : (
              <Link key={item.href} href={item.href} className="text-muted hover:text-foreground">
                {item.label}
              </Link>
            ),
          )}
        </nav>
        <MobileMenu />
      </div>
    </header>
  );
}
