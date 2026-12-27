"use client";

import { type RefObject, useEffect, useRef, useState } from "react";

type Disposable = { dispose: () => void };

/**
 * 화면에 가까워지면 3D 장면을 불러옵니다. WebGL이 없거나 불러오지 못하면 ready가 false로 남으므로
 * 정지 이미지를 계속 보여 줄 수 있습니다.
 */
export function useScene<T extends Disposable>(
  host: RefObject<HTMLElement | null>,
  load: (host: HTMLElement, onReady: () => void) => Promise<T>,
) {
  const [ready, setReady] = useState(false);
  const scene = useRef<T | null>(null);
  const loader = useRef(load);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let gone = false;
    const near = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        try {
          const made = await loader.current(el, () => !gone && setReady(true));
          if (gone) made.dispose();
          else scene.current = made;
        } catch (error) {
          console.warn("3D 화면을 열지 못해 정지 이미지를 보여 줍니다.", error);
        }
      },
      { rootMargin: "400px" },
    );
    near.observe(el);
    return () => {
      gone = true;
      near.disconnect();
      scene.current?.dispose();
      scene.current = null;
      setReady(false);
    };
  }, [host]);

  return { ready, scene };
}
