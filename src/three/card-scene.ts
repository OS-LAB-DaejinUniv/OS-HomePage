import {
  Color,
  CustomBlending,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  OneFactor,
  PlaneGeometry,
  ShaderMaterial,
  Shape,
  ShapeGeometry,
  SRGBColorSpace,
  type Texture,
  TextureLoader,
  Vector2,
  ZeroFactor,
} from "three";
import logo from "@/assets/brand/logo-light.png";
import back from "@/assets/models/card-back.webp";
import chip from "@/assets/models/card-chip.webp";
import front from "@/assets/models/card-front.webp";
import { approach, createStage, onDrag } from "./stage";

// 단위는 cm. 카드는 ISO 7810 크기(5.4 x 8.56)입니다.
const CARD = { w: 5.4, h: 8.56, r: 0.318, t: 0.076 };
const READER = { w: 9.6, h: 12.6, r: 1.3, t: 1.5 };

const REST = 30;

/** idle: 기다림, ask: 챌린지, think: 카드가 계산, reply: 응답, done: 일치 */
export type CardPhase = "idle" | "ask" | "think" | "reply" | "done";

function roundedRect(w: number, h: number, r: number) {
  const x = w / 2;
  const y = h / 2;
  const s = new Shape();
  s.moveTo(-x + r, -y);
  s.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  s.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  // 이어지는 곳에 겹친 점이 있으면 모서리를 깎을 때 뾰족하게 튀어나옵니다.
  const points = s.getPoints(16);
  return new Shape(points.filter((q, i) => q.distanceTo(points[(i + 1) % points.length]) > 1e-4));
}

/** 도형 좌표를 그대로 쓰는 UV를 0~1로 맞춥니다. */
function fit(texture: Texture, w: number, h: number) {
  texture.repeat.set(1 / w, 1 / h);
  texture.offset.set(0.5, 0.5);
  return texture;
}

const passUv = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

const roundedDistance = /* glsl */ `
  float roundedDistance(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }`;

export async function createCardScene(
  host: HTMLElement,
  { onTap, onReady }: { onTap: () => void; onReady: () => void },
) {
  const loader = new TextureLoader();
  const [frontMap, backMap, chipMap, logoMap] = await Promise.all(
    [front, back, chip, logo].map((image) => loader.loadAsync(image.src)),
  );
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let phase: CardPhase = "idle";
  let phaseTime = 0;
  let ready = false;
  let dragging = false;
  let yaw = 0;
  let pitch = 0;
  let turns = 0;
  let near = 0;
  let light = 0.45;
  let ok = 0;
  let rest = 0;
  const look = new Vector2();
  const lookNow = new Vector2();

  const stage = createStage(host, {
    fov: 24,
    update,
    onResize: (aspect) => {
      stage.camera.position.set(0, 0, Math.max(40, 32 / aspect));
    },
  });
  const { scene, camera, renderer } = stage;
  scene.environmentIntensity = 0.62;
  for (const map of [frontMap, backMap, chipMap, logoMap]) {
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  }

  const world = new Group();
  scene.add(world);

  // 판독기 몸체
  const body = new Mesh(
    new ExtrudeGeometry(roundedRect(READER.w - 0.4, READER.h - 0.4, READER.r - 0.2), {
      depth: READER.t - 0.4,
      bevelThickness: 0.2,
      bevelSize: 0.2,
      bevelSegments: 6,
      curveSegments: 24,
    }),
    new MeshStandardMaterial({ color: 0x14181b, roughness: 0.42, envMapIntensity: 0.55 }),
  );
  body.position.z = -READER.t + 0.2;
  body.receiveShadow = true;
  world.add(body);

  const mark = new Mesh(
    new PlaneGeometry(1.9, 1.9 * (201 / 890)),
    new MeshStandardMaterial({ map: logoMap, transparent: true, opacity: 0.75, roughness: 0.6 }),
  );
  mark.position.set(0, -READER.h / 2 + 0.72, 0.006);
  world.add(mark);

  // 판독기 테두리 불빛과 신호 물결
  const ring = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    // 빛만 더하고 투명도는 건드리지 않아야 판독기 밖에 검은 모서리가 생기지 않습니다.
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneFactor,
    blendSrcAlpha: ZeroFactor,
    blendDstAlpha: OneFactor,
    uniforms: {
      uSize: { value: new Vector2(READER.w - 0.5, READER.h - 0.5) },
      uTime: { value: 0 },
      uLight: { value: light },
      uSweep: { value: 0 },
      uWave: { value: 0 },
      uOk: { value: 0 },
      uCyan: { value: new Color(0x35c6e0) },
      uDot: { value: new Color(0xffc32e) },
    },
    vertexShader: passUv,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform vec2 uSize;
      uniform float uTime, uLight, uSweep, uWave, uOk;
      uniform vec3 uCyan, uDot;
      ${roundedDistance}
      void main() {
        vec2 p = (vUv - 0.5) * uSize;
        float d = roundedDistance(p, uSize * 0.5 - vec2(0.75, 1.15), 0.85);
        float line = smoothstep(0.075, 0.035, abs(d));
        float glow = exp(-abs(d) * 2.4) * 0.3;
        float turn = fract(atan(p.y, p.x) / 6.28318 - uTime * 0.8);
        float level = uLight * mix(1.0, 0.25 + 1.2 * pow(turn, 3.0) * smoothstep(1.0, 0.86, turn), uSweep);
        vec3 color = mix(uCyan, uDot, uOk);
        // 카드 쪽으로 나가거나(+) 돌아오는(-) 물결
        float wave = sin(d * 4.2 - uTime * 9.0 * sign(uWave)) * 0.5 + 0.5;
        float inside = smoothstep(0.0, -0.4, d) * exp(d * 0.55);
        vec3 sum = (color * (line * 1.5 + glow) + vec3(0.6) * line * uOk * 0.3) * level;
        sum += color * pow(wave, 5.0) * inside * abs(uWave) * 0.55;
        sum *= smoothstep(0.0, -0.12, roundedDistance(p, uSize * 0.5, 1.15));
        gl_FragColor = vec4(sum, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const ringMesh = new Mesh(new PlaneGeometry(READER.w - 0.5, READER.h - 0.5), ring);
  ringMesh.position.z = 0.012;
  world.add(ringMesh);

  // 종이 바탕에 떨어지는 판독기 그림자
  const floor = new Mesh(
    new PlaneGeometry(26, 30),
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uHalf: { value: new Vector2(READER.w / 2, READER.h / 2) } },
      vertexShader: passUv,
      fragmentShader: /* glsl */ `
        varying vec2 vUv;
        uniform vec2 uHalf;
        ${roundedDistance}
        void main() {
          vec2 p = (vUv - 0.5) * vec2(26.0, 30.0);
          float wide = roundedDistance(p + vec2(-0.7, 1.7), uHalf, 1.6);
          float tight = roundedDistance(p + vec2(-0.1, 0.25), uHalf, 1.4);
          float a = 0.3 * exp(-pow(max(wide + 1.6, 0.0) * 0.6, 1.5));
          a += 0.32 * exp(-max(tight, 0.0) * 2.6);
          // 화면 가장자리에서 그림자가 잘려 보이지 않게
          a *= smoothstep(6.7, 5.0, abs(p.x)) * smoothstep(8.6, 6.6, abs(p.y));
          gl_FragColor = vec4(0.03, 0.13, 0.2, min(a, 0.6));
          #include <colorspace_fragment>
        }`,
    }),
  );
  floor.position.z = -READER.t;
  world.add(floor);

  // 카드
  const card = new Group();
  const plastic = { roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.3 };
  const core = new Mesh(
    new ExtrudeGeometry(roundedRect(CARD.w - 0.02, CARD.h - 0.02, CARD.r), {
      depth: CARD.t - 0.02,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2,
      curveSegments: 16,
    }),
    new MeshPhysicalMaterial({ color: 0xf1f2f2, ...plastic }),
  );
  core.position.z = -CARD.t / 2 + 0.01;
  core.castShadow = true;
  card.add(core);
  const face = new ShapeGeometry(roundedRect(CARD.w - 0.02, CARD.h - 0.02, CARD.r), 16);
  const frontFace = new Mesh(
    face,
    new MeshPhysicalMaterial({ map: fit(frontMap, CARD.w, CARD.h), ...plastic }),
  );
  frontFace.position.z = CARD.t / 2 + 0.002;
  frontFace.receiveShadow = true;
  const backFace = new Mesh(
    face,
    new MeshPhysicalMaterial({ map: fit(backMap, CARD.w, CARD.h), ...plastic }),
  );
  backFace.position.z = -CARD.t / 2 - 0.002;
  backFace.rotation.y = Math.PI;
  card.add(frontFace, backFace);

  // 금색 접점 칩. 실물처럼 세로로 길고 오른쪽 위에 있습니다.
  const gold = new MeshStandardMaterial({
    color: 0xe0ae58,
    metalness: 1,
    roughness: 0.26,
    map: fit(chipMap, 1.2, 1.4),
    bumpMap: chipMap,
    bumpScale: 1.4,
    emissive: 0x35c6e0,
    emissiveIntensity: 0,
  });
  const contact = new Mesh(new ShapeGeometry(roundedRect(1.2, 1.4, 0.17), 8), gold);
  const seat = new Mesh(
    new ShapeGeometry(roundedRect(1.25, 1.45, 0.19), 8),
    new MeshStandardMaterial({ color: 0x6d5a3c, roughness: 0.7 }),
  );
  contact.position.set(0.36, 2.72, CARD.t / 2 + 0.008);
  seat.position.set(0.36, 2.72, CARD.t / 2 + 0.005);
  card.add(seat, contact);
  world.add(card);

  const key = new DirectionalLight(0xffffff, 1.9);
  key.position.set(-7, 12, 17);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 5;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 10, bottom: -10, near: 5, far: 40 });
  scene.add(key);

  function update(dt: number, time: number) {
    const busy = phase === "ask" || phase === "think" || phase === "reply";
    phaseTime += dt;
    near = still ? Number(busy) : approach(near, busy ? 1 : 0, busy ? 7 : 3.2, dt);

    // 끌지 않을 때는 가장 가까운 면이 앞을 보게 돌아옵니다.
    if (!dragging) {
      const home = busy ? turns * Math.PI * 2 : Math.round(yaw / Math.PI) * Math.PI;
      if (busy) turns = Math.round(yaw / (Math.PI * 2));
      yaw = approach(yaw, home, 5, dt);
      pitch = approach(pitch, 0, 5, dt);
    }
    lookNow.x = approach(lookNow.x, look.x, 5, dt);
    lookNow.y = approach(lookNow.y, look.y, 5, dt);

    // 한동안 손대지 않으면 떠다니기를 멈춰 배터리를 아낍니다.
    rest = busy || dragging ? 0 : rest + dt;
    const calm = still ? 0 : Math.max(0, Math.min(1, (REST - rest) / 4));
    const drift = calm * (1 - near);
    world.rotation.set(-0.1 + lookNow.y * 0.12, -0.3 + lookNow.x * 0.16, 0.015);
    card.position.set(
      0.55 * (1 - near),
      0.25 + 0.75 * (1 - near) + Math.sin(time * 1.1) * 0.12 * drift,
      0.12 + 3.3 * (1 - near),
    );
    card.rotation.set(
      pitch +
        (0.05 + Math.sin(time * 0.8) * 0.025 * calm) * (1 - near) +
        lookNow.y * 0.12 * (1 - near),
      yaw + (0.16 + Math.sin(time * 0.6) * 0.05 * calm) * (1 - near) + lookNow.x * 0.2 * (1 - near),
      -0.06 * (1 - near),
    );

    const done = phase === "done";
    light = approach(light, busy ? 1.25 : done ? 1.35 : 0.5, 6, dt);
    ok = approach(ok, done ? 1 : 0, 6, dt);
    ring.uniforms.uTime.value = time;
    ring.uniforms.uLight.value = light;
    ring.uniforms.uSweep.value = approach(ring.uniforms.uSweep.value, busy ? 1 : 0, 7, dt);
    ring.uniforms.uWave.value = approach(
      ring.uniforms.uWave.value,
      phase === "ask" ? 1 : phase === "reply" ? -1 : 0,
      8,
      dt,
    );
    ring.uniforms.uOk.value = ok;
    gold.emissiveIntensity = approach(
      gold.emissiveIntensity,
      phase === "think" ? 0.55 + 0.45 * Math.sin(phaseTime * 14) : 0,
      12,
      dt,
    );
    if (!ready) {
      ready = true;
      onReady();
    }
    return (
      !still ||
      busy ||
      dragging ||
      Math.abs(yaw % Math.PI) > 0.002 ||
      Math.abs(light - (done ? 1.35 : 0.5)) > 0.01
    );
  }

  const stopDrag = onDrag(host, {
    drag: (dx, dy) => {
      dragging = true;
      yaw += dx * 0.011;
      pitch = Math.max(-0.7, Math.min(0.7, pitch + dy * 0.008));
      stage.invalidate();
    },
    end: () => {
      dragging = false;
      stage.invalidate();
    },
    tap: onTap,
  });
  const onLook = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || still) return;
    const r = host.getBoundingClientRect();
    rest = Math.min(rest, REST - 8);
    stage.invalidate();
    look.set(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const onLeave = () => look.set(0, 0);
  host.addEventListener("pointermove", onLook);
  host.addEventListener("pointerleave", onLeave);
  stage.invalidate();
  camera.updateProjectionMatrix();

  return {
    setPhase(next: CardPhase) {
      if (next === phase) return;
      if (next === "ask") turns = Math.round(yaw / (Math.PI * 2));
      phase = next;
      phaseTime = 0;
      stage.invalidate();
    },
    dispose() {
      stopDrag();
      host.removeEventListener("pointermove", onLook);
      host.removeEventListener("pointerleave", onLeave);
      stage.dispose();
    },
  };
}
