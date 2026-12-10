import type { Metadata } from "next";
import { GalleryGrid } from "@/components/GalleryGrid";
import { getGalleryGroups } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "相册",
  description: "山野、城市与夜色的影像记录，按主题分组。",
};

export default async function GalleryPage() {
  const groups = await getGalleryGroups();
  const photoCount = groups.reduce((total, group) => total + group.images.length, 0);

  return (
    <div className="container">
      <header className="page-hero">
        <p className="eyebrow">Photography</p>
        <h1>相册</h1>
        <p className="page-desc">
          一些不太需要文字说明的时刻。共 {groups.length} 组、{photoCount} 张，点开可以看大图，
          左右方向键也能翻页。
        </p>
      </header>

      <GalleryGrid groups={groups} />
    </div>
  );
}
