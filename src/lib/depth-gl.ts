/**
 * 사진과 깊이 그림으로 입체감을 만듭니다. 가까운 물체일수록 많이 움직입니다.
 * 화면마다 WebGL을 따로 열면 브라우저 한도에 걸리므로 하나를 함께 쓰고 결과만 복사합니다.
 * 깊이 그림의 위쪽 절반은 깊이, 아래쪽 절반은 표시등의 위치입니다.
 */
export type DepthFrame = {
  /** 사진이 움직이는 정도(-1~1) */
  x: number;
  y: number;
  /** object-position. 0이면 왼쪽/위, 1이면 오른쪽/아래 */
  alignX: number;
  alignY: number;
  time: number;
};

const STRENGTH = 0.024;

const vertex = `
attribute vec2 a;
varying vec2 v;
void main() { v = vec2(a.x, 1.0 - a.y); gl_Position = vec4(a * 2.0 - 1.0, 0.0, 1.0); }`;

const fragment = `
precision highp float;
varying vec2 v;
uniform sampler2D uPhoto, uDepth;
uniform vec2 uScale, uOffset, uShift;
uniform float uTime;
float depth(vec2 p) { return texture2D(uDepth, vec2(p.x, clamp(p.y, 0.003, 0.997) * 0.5)).r; }
void main() {
  vec2 base = v * uScale + uOffset;
  // 가까운 층부터 훑어 내려가며 처음 닿는 곳을 찾습니다.
  float level = 1.0;
  vec2 p = base - uShift * (level - 0.45);
  float gap = level - depth(p);
  for (int i = 0; i < 20; i++) {
    if (gap <= 0.0) break;
    level -= 0.05;
    p = base - uShift * (level - 0.45);
    gap = level - depth(p);
  }
  // 한 단계 안에서 다시 좁힙니다.
  for (int i = 0; i < 4; i++) {
    level += (gap <= 0.0 ? 1.0 : -1.0) * 0.025 / pow(2.0, float(i));
    p = base - uShift * (level - 0.45);
    gap = level - depth(p);
  }
  vec3 color = texture2D(uPhoto, p).rgb;
  float lamp = texture2D(uDepth, vec2(p.x, 0.5 + clamp(p.y, 0.003, 0.997) * 0.5)).r;
  vec2 cell = floor(p * vec2(90.0, 48.0));
  float seed = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
  float blink = step(0.55, fract(sin(floor(uTime * (3.0 + 6.0 * seed)) + seed * 91.0) * 4375.5));
  if (uTime > 0.0) color *= mix(1.0, mix(0.45, 1.35, blink), lamp * step(0.35, seed));
  gl_FragColor = vec4(color, 1.0);
}`;

type Shared = {
  gl: WebGLRenderingContext;
  canvas: HTMLCanvasElement;
  uniform: Record<string, WebGLUniformLocation | null>;
};
let shared: Shared | null | undefined;

function open(): Shared | null {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false });
  const program = gl?.createProgram();
  if (!gl || !program) return null;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  // biome-ignore lint/correctness/useHookAtTopLevel: React 훅이 아니라 WebGL 함수입니다.
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]),
    gl.STATIC_DRAW,
  );
  const at = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const uniform = Object.fromEntries(
    ["uPhoto", "uDepth", "uScale", "uOffset", "uShift", "uTime"].map((name) => [
      name,
      gl.getUniformLocation(program, name),
    ]),
  );
  gl.uniform1i(uniform.uPhoto, 0);
  gl.uniform1i(uniform.uDepth, 1);
  // 연결이 끊기면(메모리 부족 등) 다음에 새로 엽니다. 그동안은 원래 사진이 보입니다.
  canvas.addEventListener("webglcontextlost", () => {
    shared = undefined;
  });
  return { gl, canvas, uniform };
}

function upload(gl: WebGLRenderingContext, image: HTMLImageElement) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  return texture;
}

/** 사진 한 장을 그리는 함수를 만듭니다. WebGL이 없으면 null입니다. */
export function createDepthPainter(
  target: HTMLCanvasElement,
  photo: HTMLImageElement,
  depth: HTMLImageElement,
) {
  if (shared === undefined) shared = open();
  const own = shared;
  const out = target.getContext("2d", { alpha: false });
  if (!own || !out) return null;
  const { gl, canvas, uniform } = own;
  const photoTexture = upload(gl, photo);
  const depthTexture = upload(gl, depth);
  const imageRatio = photo.naturalWidth / photo.naturalHeight;

  return {
    /** 그렸으면 true */
    paint({ x, y, alignX, alignY, time }: DepthFrame) {
      const { width: w, height: h } = target;
      if (gl.isContextLost() || !w || !h) return false;
      if (canvas.width < w) canvas.width = w;
      if (canvas.height < h) canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, photoTexture);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, depthTexture);
      // object-fit: cover와 같은 자리에 놓고, 움직일 여유만큼 살짝 확대합니다.
      const ratio = w / h;
      const cover = ratio > imageRatio ? [1, imageRatio / ratio] : [ratio / imageRatio, 1];
      const room = 1 - STRENGTH * 1.3;
      gl.uniform2f(uniform.uScale, cover[0] * room, cover[1] * room);
      gl.uniform2f(
        uniform.uOffset,
        (1 - cover[0]) * alignX + (cover[0] * (1 - room)) / 2,
        (1 - cover[1]) * alignY + (cover[1] * (1 - room)) / 2,
      );
      gl.uniform2f(uniform.uShift, x * STRENGTH, y * STRENGTH * imageRatio * 0.8);
      gl.uniform1f(uniform.uTime, time);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      out.drawImage(canvas, 0, canvas.height - h, w, h, 0, 0, w, h);
      return true;
    },
    dispose() {
      gl.deleteTexture(photoTexture);
      gl.deleteTexture(depthTexture);
    },
  };
}
