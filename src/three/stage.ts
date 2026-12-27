import {
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

type Options = {
  fov: number;
  /** 매 프레임 호출됩니다. 더 움직일 것이 있으면 true를 돌려줍니다. */
  update: (dt: number, time: number) => boolean;
  onResize?: (aspect: number) => void;
};

/**
 * 투명한 WebGL 화면 하나. 화면 밖에 있거나 움직임이 멈추면 그리지 않습니다.
 * WebGL을 쓸 수 없으면 예외를 던지므로, 부르는 쪽에서 정지 이미지를 남겨 두어야 합니다.
 */
export function createStage(host: HTMLElement, { fov, update, onResize }: Options) {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  renderer.toneMapping = NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.domElement.className = "absolute inset-0 size-full";
  renderer.domElement.setAttribute("aria-hidden", "true");
  host.append(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(fov, 1, 1, 1000);
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  room.dispose();
  pmrem.dispose();

  let frame = 0;
  let last = 0;
  let time = 0;
  let visible = false;
  let ratio = Math.min(devicePixelRatio, 2);
  let slowFrames = 0;

  function tick(now: number) {
    frame = 0;
    const gap = last ? now - last : 16;
    last = now;
    // 느린 기기에서는 해상도를 낮춰 움직임을 지킵니다.
    slowFrames = gap > 45 && gap < 500 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
    if (slowFrames > 12 && ratio > 1) {
      ratio = 1;
      slowFrames = 0;
      resize();
    }
    const dt = Math.min(gap / 1000, 0.05);
    time += dt;
    const moving = update(dt, time);
    renderer.render(scene, camera);
    if (moving) invalidate();
    else last = 0;
  }

  function invalidate() {
    if (visible && !frame) frame = requestAnimationFrame(tick);
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    onResize?.(camera.aspect);
    camera.updateProjectionMatrix();
    invalidate();
  }

  const sizes = new ResizeObserver(resize);
  sizes.observe(host);
  const views = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    last = 0;
    invalidate();
  });
  views.observe(host);

  return {
    renderer,
    scene,
    camera,
    invalidate,
    dispose() {
      cancelAnimationFrame(frame);
      visible = false;
      sizes.disconnect();
      views.disconnect();
      environment.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}

/** 프레임 속도와 상관없이 같은 빠르기로 목표에 다가갑니다. */
export const approach = (from: number, to: number, speed: number, dt: number) =>
  from + (to - from) * (1 - Math.exp(-speed * dt));

/** 가로로 끌어 돌리기. 세로 스크롤은 막지 않고, 짧게 누르면 onTap을 부릅니다. */
export function onDrag(
  host: HTMLElement,
  handlers: {
    drag: (dx: number, dy: number) => void;
    end: () => void;
    tap: (e: PointerEvent) => void;
  },
) {
  let start: { x: number; y: number; id: number } | null = null;
  let moved = false;
  const down = (e: PointerEvent) => {
    if (e.button !== 0) return;
    start = { x: e.clientX, y: e.clientY, id: e.pointerId };
    moved = false;
  };
  const move = (e: PointerEvent) => {
    if (e.pointerId !== start?.id) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (!moved && Math.hypot(dx, dy) < 6) return;
    if (!moved) host.setPointerCapture(e.pointerId);
    moved = true;
    start.x = e.clientX;
    start.y = e.clientY;
    handlers.drag(dx, e.pointerType === "mouse" ? dy : 0);
  };
  const up = (e: PointerEvent) => {
    if (e.pointerId !== start?.id) return;
    start = null;
    if (moved) handlers.end();
    else if (e.type === "pointerup") handlers.tap(e);
  };
  host.addEventListener("pointerdown", down);
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerup", up);
  host.addEventListener("pointercancel", up);
  return () => {
    host.removeEventListener("pointerdown", down);
    host.removeEventListener("pointermove", move);
    host.removeEventListener("pointerup", up);
    host.removeEventListener("pointercancel", up);
  };
}
