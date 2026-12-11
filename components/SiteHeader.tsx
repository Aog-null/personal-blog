"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/lib/site";

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label={`${site.name} 首页`}>
          <span className="brand-mark" aria-hidden>
            醉
          </span>
          <span className="brand-text">
            <span className="brand-name">{site.name}</span>
            <span className="brand-sub">{site.owner}的个人博客</span>
          </span>
        </Link>

        <nav className="site-nav" aria-label="主导航">
          {site.nav.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link${active ? " is-active" : ""}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
