"use client";

import { useEffect, useRef } from "react";
import { createDepthPainter } from "@/lib/depth-gl";

type Props = {
  /** 깊이 그림 주소. wide가 있으면 1024px부터 wide를 씁니다. */
  depth: string;
  wide?: string;
  /** 첫 화면처럼 창 전체의 마우스를 따라가고 표시등을 계속 깜빡입니다. */
  ambient?: boolean;
  className?: string;
};

const decode = async (src: string) => {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
};

/**
 * 바로 앞에 있는 사진 위에 겹쳐, 마우스와 스크롤에 따라 사진이 입체로 움직이게 합니다.
 * 사진과 같은 상자 안에 두어야 합니다. 움직임 줄이기 설정이나 WebGL이 없는 환경에서는 아무것도 하지 않습니다.
 */
export function DepthLayer({ depth, wide, ambient = false, className = "" }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const box = canvas?.parentElement;
    const photo = box?.querySelector("img");
    if (!canvas || !box || !photo) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let painter: ReturnType<typeof createDepthPainter> = null;
    let painted = "";
    let visible = false;
    let gone = false;
    let loading = false;
    let frame = 0;
    let last = 0;
    let lamps = 0;
    const goal = { x: 0, y: 0 };
    const now = { x: 0, y: 0, scroll: 0 };
    const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const area = box.closest("a") ?? box;

    async function prepare() {
      if (!photo?.complete || !photo.naturalWidth || loading || !canvas) return;
      const source = photo.currentSrc;
      if (source === painted) return;
      loading = true;
      try {
        const url = wide && matchMedia("(min-width: 1024px)").matches ? wide : depth;
        const map = await decode(url);
        if (gone || photo.currentSrc !== source) return;
        painter?.dispose();
        painter = createDepthPainter(canvas, photo, map);
        painted = source;
        wake();
      } catch {
        // 깊이 그림을 못 읽으면 사진만 보여 줍니다.
      } finally {
        loading = false;
        if (!gone && photo.currentSrc !== source) prepare();
      }
    }

    function resize() {
      if (!canvas || !box) return;
      const ratio = Math.min(devicePixelRatio, ambient ? 1.5 : 2);
      canvas.width = Math.round(box.clientWidth * ratio);
      canvas.height = Math.round(box.clientHeight * ratio);
      wake();
    }

    const scrolled = () => {
      const r = area.getBoundingClientRect();
      const middle = (r.top + r.height / 2) / innerHeight - 0.5;
      return Math.max(-1, Math.min(1, (ambient ? -scrollY / r.height : middle) * 1.5));
    };

    function tick(time: number) {
      frame = 0;
      if (!painter || !visible || !canvas || !photo) return;
      const dt = Math.min((time - last) / 1000, 0.05);
      last = time;
      const ease = 1 - Math.exp(-6 * dt);
      const scroll = scrolled();
      now.x += (goal.x - now.x) * ease;
      now.y += (goal.y - now.y) * ease;
      now.scroll += (scroll - now.scroll) * (1 - Math.exp(-14 * dt));
      const [alignX = 0.5, alignY = 0.5] = getComputedStyle(photo)
        .objectPosition.split(" ")
        .map((v) => Number.parseFloat(v) / 100);
      const done = painter.paint({
        x: now.x,
        y: Math.max(-1, Math.min(1, now.y * 0.6 + now.scroll)),
        alignX,
        alignY,
        time: ambient ? time / 1000 : 0,
      });
      canvas.style.opacity = done ? "1" : "0";
      if (!done) return;
      const settled =
        Math.abs(goal.x - now.x) + Math.abs(goal.y - now.y) + Math.abs(scroll - now.scroll) < 0.003;
      if (!settled) wake();
    }
    function wake() {
      if (!frame && visible && painter) frame = requestAnimationFrame(tick);
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = ambient
        ? { left: 0, top: 0, width: innerWidth, height: innerHeight }
        : area.getBoundingClientRect();
      goal.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      goal.y = ((e.clientY - r.top) / r.height) * 2 - 1;
      wake();
    };
    const onLeave = () => {
      goal.x = 0;
      goal.y = 0;
      wake();
    };
    const source: Window | Element = ambient ? window : area;
    if (mouse) {
      source.addEventListener("pointermove", onMove as EventListener);
      area.addEventListener("pointerleave", onLeave);
    }
    addEventListener("scroll", wake, { passive: true });
    photo.addEventListener("load", prepare);

    const views = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        clearInterval(lamps);
        if (!visible) return;
        prepare();
        wake();
        // 표시등은 부드럽게 움직일 필요가 없어 1초에 7번만 그립니다.
        if (ambient) lamps = window.setInterval(wake, 140);
      },
      { rootMargin: "100px" },
    );
    views.observe(box);
    const sizes = new ResizeObserver(resize);
    sizes.observe(box);

    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      clearInterval(lamps);
      views.disconnect();
      sizes.disconnect();
      source.removeEventListener("pointermove", onMove as EventListener);
      area.removeEventListener("pointerleave", onLeave);
      removeEventListener("scroll", wake);
      photo.removeEventListener("load", prepare);
      painter?.dispose();
    };
  }, [depth, wide, ambient]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={`pointer-events-none absolute inset-0 size-full opacity-0 transition-opacity duration-500 ${className}`}
    />
  );
}
