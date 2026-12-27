import { getImageProps } from "next/image";
import tall from "@/assets/equipment/racks-tall.jpg";
import wide from "@/assets/equipment/racks-wide.jpg";

/** 첫 화면 서버실 이미지. 휴대폰과 태블릿에는 랙 한 대가 크게 보이는 세로 구도를 씁니다. */
export function HeroImage() {
  const common = { alt: "", sizes: "100vw", quality: 80 };
  const { props: desktop } = getImageProps({ ...common, src: wide });
  const { props: mobile } = getImageProps({ ...common, src: tall });
  return (
    <picture>
      <source media="(min-width: 1024px)" srcSet={desktop.srcSet} sizes="100vw" />
      <img
        srcSet={mobile.srcSet}
        src={mobile.src}
        sizes="100vw"
        alt=""
        width={tall.width}
        height={tall.height}
        fetchPriority="high"
        className="absolute inset-0 -z-10 size-full object-cover object-top lg:object-right"
      />
    </picture>
  );
}
