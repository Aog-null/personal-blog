import Link from "next/link";
import { MessageBoard } from "@/components/MessageBoard";
import { PostList } from "@/components/PostList";
import { getApprovedMessages, getGalleryGroups, getPublishedPosts } from "@/lib/data/repository";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [posts, messages, gallery] = await Promise.all([
    getPublishedPosts(),
    getApprovedMessages(),
    getGalleryGroups(),
  ]);

  const photoCount = gallery.reduce((total, group) => total + group.images.length, 0);
  const latest = posts.slice(0, 3);

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">
              {site.owner} · {site.role}
            </p>
            <h1 className="hero-title">
              把日子过成
              <br />
              <em>可以回看的段落</em>
            </h1>
            <p className="hero-desc">{site.intro}</p>

            <div className="hero-actions">
              <Link href="/posts" className="btn">
                读几篇随笔 <span aria-hidden>→</span>
              </Link>
              <Link href="/about" className="btn btn-ghost">
                关于我
              </Link>
            </div>

            <div className="hero-stats">
              <div className="hero-stat">
                <strong>{posts.length}</strong>
                <span>篇随笔</span>
              </div>
              <div className="hero-stat">
                <strong>{gallery.length}</strong>
                <span>组照片</span>
              </div>
              <div className="hero-stat">
                <strong>{photoCount}</strong>
                <span>张影像</span>
              </div>
              <div className="hero-stat">
                <strong>{messages.length}</strong>
                <span>条留言</span>
              </div>
            </div>
          </div>

          <figure className="hero-figure">
            <div className="photo-card">
              <img src="/gallery/forest-light.svg" alt="晨光穿过杉树林" />
              <figcaption>
                <span>山野之间</span>
                <span>2026 · 秋</span>
              </figcaption>
            </div>
            <p className="figure-note">「周末的相机，比闹钟更准时。」</p>
          </figure>
        </div>
      </section>

      <section className="section" id="latest-posts">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">01 / 最新随笔</p>
              <h2>最近写下的几段</h2>
            </div>
            <Link href="/posts" className="section-link">
              查看全部 {posts.length} 篇 <span aria-hidden>→</span>
            </Link>
          </div>

          <PostList posts={latest} />
        </div>
      </section>

      <section className="section messages-band" id="message-board">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">02 / 留言板</p>
              <h2>来都来了，说句话吧</h2>
            </div>
            <p className="section-desc">留言会先经过审核，再出现在这里。不着急，我会慢慢看。</p>
          </div>

          <MessageBoard initialMessages={messages} />
        </div>
      </section>
    </>
  );
}
