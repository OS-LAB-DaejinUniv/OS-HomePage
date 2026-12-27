import {
  Box3,
  DirectionalLight,
  type Group,
  Mesh,
  type MeshStandardMaterial,
  PlaneGeometry,
  Raycaster,
  ShaderMaterial,
  Vector2,
  Vector3,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import model from "@/assets/models/rack.glb";
import { approach, createStage, onDrag } from "./stage";

export const devices = ["kvm", "switch", "patch", "board", "server", "storage", "tower"] as const;
export type Device = (typeof devices)[number];
const isDevice = (name: string): name is Device => (devices as readonly string[]).includes(name);

type Part = {
  name: string;
  root: Group;
  materials: { material: MeshStandardMaterial; r: number; g: number; b: number; env: number }[];
  lamps: MeshStandardMaterial[];
  center: Vector3;
  size: Vector3;
  dim: number;
  out: number;
};

// 케이블이 연결되지 않은 장비만 랙에서 살짝 빼냅니다.
const SLIDE: Partial<Record<Device, number>> = { kvm: 8, server: 13, storage: 13, tower: 6 };
const REST = 30;
const HOME = { yaw: -0.52, pitch: 0.13 };

export async function createRackScene(
  host: HTMLElement,
  { onSelect, onReady }: { onSelect: (name: Device | null) => void; onReady: () => void },
) {
  const gltf = await new GLTFLoader().loadAsync(model);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let selected: Device | null = null;
  let dragging = false;
  let ready = false;
  let idle = 0;
  let spin = 0;
  let rest = 0;
  let yaw = HOME.yaw;
  let pitch = HOME.pitch;
  let distance = 0;
  let wide = 1;
  const goal = { yaw: HOME.yaw, pitch: HOME.pitch };
  const target = new Vector3();

  const stage = createStage(host, {
    fov: 26,
    update,
    onResize: (aspect) => {
      wide = aspect;
      distance = 0;
    },
  });
  const { scene, camera, renderer } = stage;
  scene.environmentIntensity = 0.38;
  const model3d = gltf.scene;
  scene.add(model3d);

  const parts: Part[] = [];
  for (const node of [...model3d.children]) {
    const part: Part = {
      name: node.name,
      root: node as Group,
      materials: [],
      lamps: [],
      center: new Vector3(),
      size: new Vector3(),
      dim: 1,
      out: 0,
    };
    node.traverse((child) => {
      if (!(child instanceof Mesh)) return;
      // 고른 장비만 밝게 하려고 장비마다 재질을 따로 둡니다.
      const material = (child.material as MeshStandardMaterial).clone();
      child.material = material;
      const lit = material.emissive.getHex() !== 0;
      const printed = Boolean(material.map);
      child.castShadow = !printed && !lit;
      child.receiveShadow = !lit;
      if (printed && material.map) {
        material.map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        material.depthWrite = false;
        material.polygonOffset = true;
        material.polygonOffsetFactor = -2;
      }
      if (lit) {
        material.emissiveIntensity = 1.6;
        part.lamps.push(material);
      }
      const { r, g, b } = material.color;
      part.materials.push({ material, r, g, b, env: material.envMapIntensity });
    });
    parts.push(part);
  }

  const all = new Box3().setFromObject(model3d);
  const middle = all.getCenter(new Vector3());
  const extent = all.getSize(new Vector3());
  model3d.position.sub(middle);
  model3d.updateMatrixWorld(true);
  const box = new Box3();
  for (const part of parts) {
    box.setFromObject(part.root);
    box.getCenter(part.center);
    box.getSize(part.size);
    // 케이블까지 포함하면 중심이 뒤로 밀리므로 앞면을 바라봅니다.
    part.center.z = box.max.z;
  }

  const shadow = new Mesh(
    new PlaneGeometry(extent.x * 2.4, extent.z * 2.6),
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `varying vec2 vUv; void main(){ vec2 p = (vUv - 0.5) * vec2(2.4, 2.6); vec2 q = max(abs(p) - vec2(0.42, 0.4), 0.0); float d = length(q); vec3 c = mix(vec3(0.0), vec3(0.16, 0.2, 0.22), smoothstep(0.0, 0.3, d)); float a = mix(0.85, 0.5, smoothstep(0.0, 0.25, d)) * (1.0 - smoothstep(0.08, 0.62, d)); gl_FragColor = vec4(c, a); }`,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -extent.y / 2 - 0.2;
  scene.add(shadow);

  const key = new DirectionalLight(0xfff4e6, 2.7);
  key.position.set(-70, 95, 130);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 4;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.12;
  Object.assign(key.shadow.camera, {
    left: -85,
    right: 85,
    top: 70,
    bottom: -70,
    near: 20,
    far: 320,
  });
  const rim = new DirectionalLight(0x8fdcff, 1.6);
  rim.position.set(110, 50, -60);
  const fill = new DirectionalLight(0xdfeeff, 0.55);
  fill.position.set(90, 10, 120);
  scene.add(key, rim, fill);

  /** 전체가 화면에 들어오는 거리 */
  function reach(w: number, h: number, margin: number) {
    const half = Math.tan((camera.fov * Math.PI) / 360);
    return Math.max((h * margin) / (2 * half), (w * margin) / (2 * half * wide));
  }

  // 장비가 움직일 때만 그림자를 다시 계산합니다.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;

  const goalTarget = new Vector3();
  function update(dt: number, time: number) {
    const part = parts.find((p) => p.name === selected);
    if (!still && !selected && !dragging) {
      idle += dt;
      // 한동안 손대지 않으면 천천히 멈춰 배터리를 아낍니다.
      if (idle > 1.5) spin += dt * Math.max(0, Math.min(1, (REST - rest) / 4));
    }
    rest = dragging ? 0 : rest + dt;
    const sway = selected || still ? 0 : Math.sin(spin * 0.35) * 0.22;
    if (part) goalTarget.copy(part.center);
    else goalTarget.set(0, 0, 0);
    const far = part
      ? reach(Math.max(part.size.x, 34), Math.max(Math.min(part.size.y, 46), 20), 1.25)
      : reach(extent.x * 1.02 + extent.z * 0.3, extent.y, 1.22);

    const jump = still || distance === 0;
    const go = (from: number, to: number, speed: number) =>
      jump ? to : approach(from, to, speed, dt);
    yaw = go(yaw, goal.yaw + sway, dragging ? 18 : 4);
    pitch = go(pitch, goal.pitch, dragging ? 18 : 4);
    target.set(
      go(target.x, goalTarget.x, 4),
      go(target.y, goalTarget.y, 4),
      go(target.z, goalTarget.z, 4),
    );
    distance = go(distance, far, 4);
    camera.position.set(
      target.x + Math.sin(yaw) * Math.cos(pitch) * distance,
      target.y + Math.sin(pitch) * distance,
      target.z + Math.cos(yaw) * Math.cos(pitch) * distance,
    );
    camera.lookAt(target);

    let settling = Math.abs(distance - far) > 0.05 || Math.abs(yaw - goal.yaw - sway) > 0.001;
    for (const p of parts) {
      const chosen = p.name === selected;
      const dim = selected && !chosen ? 0.2 : 1;
      p.dim = go(p.dim, dim, 6);
      if (Math.abs(p.dim - dim) > 0.005) settling = true;
      p.out = go(p.out, chosen && isDevice(p.name) ? (SLIDE[p.name] ?? 0) : 0, 5);
      if (Math.abs(p.root.position.z - p.out) > 0.01) renderer.shadowMap.needsUpdate = true;
      p.root.position.z = p.out;
      for (const m of p.materials) {
        m.material.color.setRGB(m.r * p.dim, m.g * p.dim, m.b * p.dim);
        m.material.envMapIntensity = m.env * p.dim;
      }
      p.lamps.forEach((lamp, i) => {
        const blink = still
          ? 1
          : 0.75 + 0.45 * Math.sign(Math.sin(time * (5 + i * 2.3) + Math.sin(time * 3.1 + i)));
        lamp.emissiveIntensity = 1.6 * blink * (0.35 + 0.65 * p.dim);
      });
    }
    if (!ready) {
      ready = true;
      onReady();
    }
    return (!still && rest < REST) || dragging || settling;
  }

  const ray = new Raycaster();
  const point = new Vector2();
  function pick(e: PointerEvent) {
    const r = host.getBoundingClientRect();
    point.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(point, camera);
    const hit = ray.intersectObject(model3d, true)[0]?.object;
    const name = hit?.parent?.name ?? "";
    return isDevice(name) ? name : null;
  }

  const stopDrag = onDrag(host, {
    drag: (dx, dy) => {
      dragging = true;
      idle = 0;
      goal.yaw = Math.max(-1.5, Math.min(1.5, goal.yaw - dx * 0.008));
      goal.pitch = Math.max(-0.1, Math.min(0.75, goal.pitch + dy * 0.006));
      stage.invalidate();
    },
    end: () => {
      dragging = false;
      stage.invalidate();
    },
    tap: (e) => onSelect(pick(e)),
  });
  stage.invalidate();

  return {
    select(name: Device | null) {
      if (name === selected) return;
      selected = name;
      idle = 0;
      rest = 0;
      goal.yaw = name === "tower" ? -0.3 : name ? -0.34 : HOME.yaw;
      goal.pitch = name === "board" ? 0.5 : name ? 0.12 : HOME.pitch;
      stage.invalidate();
    },
    dispose() {
      stopDrag();
      model3d.traverse((o) => {
        if (o instanceof Mesh) o.geometry.dispose();
      });
      stage.dispose();
    },
  };
}
