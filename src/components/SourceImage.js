/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A picture kept by the news source itself. Some weigh over 2 MB and come in one
 * size only, and the browser's own lazy loading fetches four or five screens
 * ahead: on a slow phone the first one then waits for the others. This one is
 * asked for when it is about to be seen, and a picture that fails leaves the
 * plain background instead of a broken image.
 */
export function SourceImage({ src }) {
  const ref = useRef(null);
  const [state, setState] = useState("waiting");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        setState("wanted");
      },
      { rootMargin: "100px" },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <img
      alt=""
      decoding="async"
      hidden={state === "failed"}
      ref={ref}
      referrerPolicy="no-referrer"
      src={state === "wanted" ? src : undefined}
      onError={() => setState("failed")}
    />
  );
}
