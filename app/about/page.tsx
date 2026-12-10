import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "关于我",
  description: "关于林深，以及这个小小的个人博客。",
};

export default function AboutPage() {
  return (
    <div className="container">
      <header className="page-hero">
        <p className="eyebrow">About</p>
        <h1>关于我</h1>
        <p className="page-desc">一个写前端的人，和一间存放日常的小屋子。</p>
      </header>

      <section className="about-grid">
        <figure className="about-figure">
          <div className="photo-card">
            <img src="/gallery/desk-still.svg" alt="桌面上放着半杯咖啡与一本书" />
            <figcaption>
              <span>我的桌子</span>
              <span>2026 · 秋</span>
            </figcaption>
          </div>
          <figcaption className="about-caption">
            「大部分文字，都是在这张桌子上写完的。」
          </figcaption>
        </figure>

        <div className="about-body">
          <h2>你好，我是{site.owner}。</h2>
          <p>
            白天，我是一名前端工程师，写界面、调样式，和浏览器兼容性打交道。晚上和周末，我喜欢背着相机出门，
            去山里、去海边，或者只是在住的小区附近走一走。
          </p>
          <p>
            这个博客叫「{site.name}」。拾是捡起，光是被照亮的那些瞬间。这里记录技术上的思考，
            也记录一些没什么用、但舍不得忘掉的小事。
          </p>
          <p className="muted">
            更新不规律，写作也不追求热点。如果某篇文章让你停下来多看了两分钟，那它就算完成了任务。
          </p>

          <div className="contact-list" aria-label="联系方式">
            {site.socials.map((item) => (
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
            ))}
          </div>

          <div className="about-note">
            <strong>关于这个站点</strong>
            <br />
            这个站用 Next.js（App Router）搭建，数据层设计基于 Supabase。当前是本地预览版本，
            未配置 Supabase 时使用内置的种子数据与本地文件存储留言。留言需要管理员审核后才会公开。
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
