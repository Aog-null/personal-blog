import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container">
      <div className="not-found">
        <p className="eyebrow">404 / Not Found</p>
        <p className="not-found-code">404</p>
        <h1>这一页好像走丢了</h1>
        <p>你要找的内容可能已经被移动，或者从来没有存在过。</p>
        <Link href="/" className="btn">
          回到首页 <span aria-hidden>→</span>
        </Link>
      </div>
    </div>
  );
}
