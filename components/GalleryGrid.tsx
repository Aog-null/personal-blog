"use client";

import { useEffect, useMemo, useState } from "react";
import type { GalleryGroup } from "@/lib/types";

interface FlatImage {
  id: string;
  url: string;
  caption: string;
  alt: string;
  groupTitle: string;
}

export function GalleryGrid({ groups }: { groups: GalleryGroup[] }) {
  const [active, setActive] = useState<number | null>(null);

  const images = useMemo<FlatImage[]>(
    () =>
      groups.flatMap((group) =>
        group.images.map((image) => ({
          ...image,
          groupTitle: group.title,
        })),
      ),
    [groups],
  );

  const offsets = useMemo(() => {
    const result: number[] = [];
    let cursor = 0;
    for (const group of groups) {
      result.push(cursor);
      cursor += group.images.length;
    }
    return result;
  }, [groups]);

  useEffect(() => {
    if (active === null) return;

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setActive(null);
      if (event.key === "ArrowRight") {
        setActive((current) =>
          current === null ? current : (current + 1) % images.length,
        );
      }
      if (event.key === "ArrowLeft") {
        setActive((current) =>
          current === null ? current : (current - 1 + images.length) % images.length,
        );
      }
    }

    window.addEventListener("keydown", handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [active, images.length]);

  const current = active === null ? null : images[active];

  return (
    <>
      {groups.map((group, groupIndex) => (
        <section className="gallery-group" key={group.id} id={group.slug}>
          <div className="gallery-head">
            <div>
              <span className="gallery-count">
                {String(groupIndex + 1).padStart(2, "0")} / {group.images.length} 张
              </span>
              <h2>{group.title}</h2>
              <p>{group.description}</p>
            </div>
          </div>

          <div className="gallery-grid">
            {group.images.map((image, imageIndex) => (
              <button
                key={image.id}
                type="button"
                className="gallery-item"
                onClick={() => setActive(offsets[groupIndex] + imageIndex)}
                aria-label={`查看大图：${image.caption}`}
              >
                <img src={image.url} alt={image.alt} loading="lazy" />
                <span className="gallery-caption">{image.caption}</span>
              </button>
            ))}
          </div>
        </section>
      ))}

      {current && active !== null && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={current.caption}
          onClick={(event) => {
            if (event.target === event.currentTarget) setActive(null);
          }}
        >
          <figure className="lightbox-figure">
            <img src={current.url} alt={current.alt} />
            <figcaption className="lightbox-caption">
              <span>{current.caption}</span>
              <span>
                {current.groupTitle} · {String(active + 1).padStart(2, "0")} /{" "}
                {String(images.length).padStart(2, "0")}
              </span>
            </figcaption>
          </figure>

          <button
            type="button"
            className="lightbox-btn lightbox-close"
            onClick={() => setActive(null)}
            aria-label="关闭大图"
          >
            ✕
          </button>

          <div className="lightbox-bar">
            <button
              type="button"
              className="lightbox-btn"
              onClick={() =>
                setActive((state) =>
                  state === null ? state : (state - 1 + images.length) % images.length,
                )
              }
              aria-label="上一张"
            >
              ←
            </button>
            <span className="lightbox-counter">
              {active + 1} / {images.length}
            </span>
            <button
              type="button"
              className="lightbox-btn"
              onClick={() =>
                setActive((state) => (state === null ? state : (state + 1) % images.length))
              }
              aria-label="下一张"
            >
              →
            </button>
          </div>
        </div>
      )}
    </>
  );
}
