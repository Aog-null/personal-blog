import Link from "next/link";
import { site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <span className="brand-mark" aria-hidden>
              醉
            </span>
            <h2 className="footer-title">
              {site.name}
              <br />
              把日常写成可以回看的段落
            </h2>
            <p className="footer-desc">{site.tagline}</p>
          </div>

          <div>
            <p className="footer-heading">浏览</p>
            <div className="footer-links">
              {site.nav.map((item) => (
                <Link key={item.href} href={item.href}>
                  {item.label}
                </Link>
              ))}
              <Link href="/#message-board">留言板</Link>
            </div>
          </div>

          <div>
            <p className="footer-heading">联系</p>
            <div className="footer-links">
              {site.socials.map((item) =>
                item.href ? (
                  <a
                    key={item.label}
                    href={item.href}
                    target={item.href.startsWith("http") ? "_blank" : undefined}
                    rel={item.href.startsWith("http") ? "noreferrer" : undefined}
                  >
                    {item.label} · {item.value}
                  </a>
                ) : (
                  <span key={item.label}>
                    {item.label} · {item.value}
                  </span>
                ),
              )}
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {site.owner}. 保留所有权利。
          </span>
          <span>
            <Link href="/admin">管理后台</Link>
            <span aria-hidden> · </span>
            <a href="/feed.xml">RSS 订阅</a>
            <span aria-hidden> · </span>
            由 Next.js 与 Supabase 驱动
          </span>
        </div>
      </div>
    </footer>
  );
}
