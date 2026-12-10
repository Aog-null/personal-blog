"use client";

import { useEffect, useState } from "react";

export function ReadingProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    function update() {
      const element = document.documentElement;
      const scrollable = element.scrollHeight - element.clientHeight;
      setProgress(scrollable > 0 ? Math.min(100, Math.max(0, (element.scrollTop / scrollable) * 100)) : 0);
    }

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div className="reading-progress" aria-hidden>
      <span style={{ width: `${progress}%` }} />
    </div>
  );
}
