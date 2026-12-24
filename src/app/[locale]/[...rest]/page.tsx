import { notFound } from "next/navigation";

// 정의되지 않은 주소도 언어별 404 화면으로 보냅니다.
export default function CatchAll() {
  notFound();
}
