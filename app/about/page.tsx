import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "关于我",
  description: "关于譕臣，以及「醉月集」这个小小的个人博客。",
};

export default function AboutPage() {
  return (
    <div className="container">
      <header className="page-hero">
        <p className="eyebrow">About</p>
        <h1>关于我</h1>
        <p className="page-desc">一间收着月色与旧书的小屋子。</p>
      </header>

      <section className="about-grid">
        <figure className="about-figure">
          <div className="photo-card">
            <img src="/gallery/desk-still.svg" alt="桌面上放着半杯茶与一本翻开的书" />
            <figcaption>
              <span>我的桌子</span>
              <span>2026 · 冬</span>
            </figcaption>
          </div>
          <figcaption className="about-caption">
            「大部分文字，都是在这张桌子上写完的。」
          </figcaption>
        </figure>

        <div className="about-body">
          <h2>你好，我是{site.owner}。</h2>
          <p>
            可以叫我譕臣。这个名字取自《管子·形势解》：「譕臣者可与远举，顾忧者可与致道」，
            说的是肯于谋事尽责的人，可以和他一起走得更远、把路走通。
          </p>
          <p>
            平时偶尔读一些古籍，《纳兰词》《小窗幽记》这一类，读得慢，也更愿意反复读。
            这个博客叫「{site.name}」，名字还在暂定，先用来存放读书札记、摘抄和日常。
          </p>
          <p className="muted">
            更新不规律，也不追热点。如果某一段文字让你停下来多看了两眼，那它就算完成了任务。
          </p>

          <div className="contact-list" aria-label="联系方式">
            {site.socials.map((item) =>
              item.href ? (
                <a
                  key={item.label}
                  href={item.href}
                  className="contact-item"
                  target={item.href.startsWith("http") ? "_blank" : undefined}
                  rel={item.href.startsWith("http") ? "noreferrer" : undefined}
                >
                  <span className="contact-label">{item.label}</span>
                  <span className="contact-value">{item.value} ↗</span>
                </a>
              ) : (
                <div key={item.label} className="contact-item">
                  <span className="contact-label">{item.label}</span>
                  <span className="contact-value">{item.value}</span>
                </div>
              ),
            )}
          </div>

          <div className="about-note">
            <strong>关于这个站点</strong>
            <br />
            这个站用 Next.js（App Router）搭建，数据存放在 Supabase，部署在 Netlify。
            留言需要管理员审核后才会公开。
            <div className="stack-chips" aria-label="技术栈">
              <span className="stack-chip">Next.js 15</span>
              <span className="stack-chip">React 19</span>
              <span className="stack-chip">Supabase</span>
              <span className="stack-chip">手写 CSS</span>
              <span className="stack-chip">TypeScript</span>
            </div>
          </div>

          <p style={{ marginTop: 28 }}>
            <Link href="/#message-board" className="section-link">
              去留言板打个招呼 <span aria-hidden>→</span>
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
