# OS Lab 홈페이지

대진대학교 운영체제 연구실 홈페이지입니다. 한국어(`/`)와 영어(`/en`)를 지원합니다.

Next.js 16 (App Router), React 19, TypeScript 7, Tailwind CSS 4, next-intl로 만들었습니다.

## 실행

Node.js 22 이상이 필요합니다.

```bash
npm ci
npm run dev        # 개발 서버 http://localhost:9000
npm run lint       # Biome 검사 (자동 수정: npm run format)
npm run typecheck
npm run build
```

## 배포

x86_64와 ARM64에서 같은 Dockerfile을 씁니다. 서버의 CPU에 맞춰 해당 서버에서 빌드하세요.

```bash
docker build --build-arg NEXT_PUBLIC_SITE_URL=https://os-lab.dev -t os-lab-homepage .
docker run -d --name os-lab-homepage --restart unless-stopped -p 9000:9000 os-lab-homepage
```

`NEXT_PUBLIC_SITE_URL`은 sitemap과 공유 미리보기 주소에 쓰이며 빌드할 때 정해집니다.
HTTPS는 앞단의 리버스 프록시(Nginx, Caddy 등)에서 처리합니다.

## 내용 수정

| 바꿀 내용     | 파일                                                |
| ------------- | --------------------------------------------------- |
| 구성원        | `src/content/members.json`                          |
| 지도교수 이력 | `src/content/professor.json`                        |
| 프로젝트 목록 | `src/content/research.json`                         |
| 프로젝트 글   | `src/content/research/<slug>.ko.md`, `<slug>.en.md` |
| 화면 문구     | `src/messages/ko.json`, `en.json`                   |
| 사진          | `src/assets/`                                       |
| 3D 랙 설명    | `src/messages/ko.json`, `en.json`의 `rack`          |

새 프로젝트를 올리려면 `research.json`에 항목을 추가하고, 같은 `slug`로 글 두 개를 만든 뒤,
대표 이미지를 `src/lib/research.ts`에, 목록용 이미지(8:5)를 같은 파일의 `covers`에 연결합니다. (둘 다 선택) `covers`의 `depth`는 사진이 입체로 움직이게 하는 깊이 그림이며, 위쪽 절반이 깊이(가까울수록 밝음), 아래쪽 절반이 표시등 위치입니다. `"draft": true`인 글은 개발 서버에서만 보입니다.
글 안의 `mermaid` 코드 블록은 다이어그램으로 그려집니다. 예시는 `mermaid-guide` 글에 있습니다.

## 사진을 올리기 전에

휴대폰 사진에는 GPS 위치가 들어 있을 수 있고, 서버 라벨이나 터미널에 IP가 찍힐 수 있습니다.
저장소에 넣기 전에 확인하고 위치 정보를 지우세요.

```bash
exiftool -all= -tagsfromfile @ -icc_profile -orientation photo.jpg
```

## 보안

- 보안 헤더와 CSP는 `next.config.ts`에 있습니다. 외부 출처를 새로 쓰면 CSP에도 추가해야 합니다.
- Dependabot이 매주 업데이트 PR을 올립니다. Next.js 보안 공지는 <https://nextjs.org/blog>에서 확인합니다.

## 3D 화면

- `src/three/`: 홈의 랙과 OSLabID 카드. 화면에 가까워질 때만 three.js와 모델을 불러오고, 화면 밖이거나 30초쯤 손대지 않으면 그리기를 멈춥니다.
- `src/components/depth-layer.tsx`: 사진 위에 겹쳐 마우스와 스크롤에 따라 입체로 움직이게 합니다.
- WebGL이 없으면 정지 이미지가 보이고, 움직임 줄이기 설정에서는 저절로 움직이지 않습니다.
- 랙 모델(`src/assets/models/rack.glb`)은 Blender로 만들었습니다.
