import { type NextRequest, NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

const handleI18n = createMiddleware(routing);

// 이전 홈페이지에서 쓰던 대문자 주소를 새 주소로 넘깁니다.
const legacyPaths = new Set(["/Professor", "/Research", "/Members"]);

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (legacyPaths.has(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.toLowerCase();
    return NextResponse.redirect(url, 308);
  }
  return handleI18n(request);
}

export const config = {
  matcher: "/((?!_next|opengraph-image|.*\\..*).*)",
};
