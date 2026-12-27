"use client";

import { useState } from "react";

/** GitHub 프로필 사진. 불러오지 못하면 이름 첫 글자를 보여 줍니다. */
export function Avatar({ github, name }: { github: string; name: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <span className="grid size-full place-items-center bg-mist font-bold text-3xl text-blue-deep">
      {failed ? (
        <span aria-hidden>{name.slice(0, 1)}</span>
      ) : (
        // biome-ignore lint/performance/noImgElement: 서버가 외부 이미지를 대신 받지 않도록 브라우저가 직접 불러옵니다.
        <img
          ref={(img) => {
            // 하이드레이션 전에 이미 실패한 경우
            if (img?.complete && img.naturalWidth === 0) setFailed(true);
          }}
          src={`https://github.com/${github}.png?size=240`}
          alt=""
          width={120}
          height={120}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      )}
    </span>
  );
}
