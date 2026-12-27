## 소개

로그인하지 않아도 브라우저는 화면 크기, 글꼴, 그래픽 처리 방식 같은 정보로 구별될 수 있습니다. Fingerprint Detector는 이런 브라우저 지문(Fingerprint)을 직접 확인해 볼 수 있는 웹 도구입니다.

## 주요 기능

- **브라우저 지문 수집**: Canvas, WebGL, Audio의 처리 차이와 하드웨어, 화면, 글꼴 정보
- **추적 가능성 점수**: 각 항목이 얼마나 드문 값인지 계산
- **위변조 탐지**: 브라우저 정보를 속이는 도구의 흔적 확인
- **IP 분석**: VPN, 프록시, Tor 여부와 위험도, 대략적인 위치
- **터미널 지원**: `curl`로 IP 정보만 조회

## 기술 스택

- **웹**: Next.js 16, TypeScript, Tailwind CSS 4
- **지문 분석**: FingerprintJS와 직접 만든 위변조 탐지기
- **IP 분석**: ProxyCheck.io, ip-api.com
- **지도**: Leaflet, OpenStreetMap
