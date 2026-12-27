import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const isDev = process.env.NODE_ENV === "development";

// 페이지는 모두 정적으로 생성되므로 요청별 nonce 대신 출처를 제한하는 CSP를 씁니다.
// 외부 출처는 멤버 프로필 사진(GitHub)만 허용합니다.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://github.com https://avatars.githubusercontent.com",
  "font-src 'self'",
  // blob:은 3D 모델 안에 든 그림을 풀 때 씁니다.
  `connect-src 'self' blob:${isDev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  // 한국어 주소는 /ko 없이 쓰므로, 브라우저가 "/research"를 "/[locale]"로 잘못 짐작해
  // 미리 불러오기를 끝없이 반복합니다. 짐작하는 기능을 끕니다. (Next.js 16.5.3에서 확인)
  experimental: { optimisticRouting: false },
  // 3D 모델은 주소로 불러옵니다.
  turbopack: { rules: { "*.glb": { type: "asset" } } },
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 80] },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
        ],
      },
    ];
  },
};

export default createNextIntlPlugin("./src/i18n/request.ts")(nextConfig);
