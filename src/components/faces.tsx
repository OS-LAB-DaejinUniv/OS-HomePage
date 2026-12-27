import type { ReactNode } from "react";

/* 장비 앞면 그림. 모두 560 x 96 좌표를 씁니다. */

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** 통풍구. 한 줄씩 어긋나게 뚫린 둥근 구멍입니다. */
function Vents({ x, w }: { x: number; w: number }) {
  return (
    <path
      d={range(10)
        .map((row) => `M${x + (row % 2 ? 5 : 0)} ${13 + row * 8}H${x + w}`)
        .join("")}
      stroke="#07090a"
      strokeWidth="5"
      strokeDasharray="0 10"
      strokeLinecap="round"
    />
  );
}

/** 열을 빼는 팬. 천천히 돕니다. */
function Fans({ count }: { count: number }) {
  return range(count).map((i) => (
    <g key={i} transform={`translate(${42 + i * 88} 48)`}>
      <circle r="41" fill="#07090a" stroke="#47535a" strokeWidth="2" />
      <g className="fan">
        {[0, 72, 144, 216, 288].map((a) => (
          <path
            key={a}
            transform={`rotate(${a}) scale(2)`}
            d="M0 0C-2-7 2-15 9-16 13-10 8-3 0 0"
            fill="#5d6b73"
          />
        ))}
      </g>
      <circle r="9" fill="#8d9aa1" />
    </g>
  ));
}

/** SmartLab: 월패드 화면과 카드 판독기 */
function WallPad() {
  return (
    <>
      <Fans count={2} />
      <rect x="188" y="4" width="196" height="88" rx="6" fill="#07090a" />
      <rect x="194" y="10" width="184" height="76" rx="3" fill="#f4f8fa" />
      <rect x="203" y="17" width="50" height="7" rx="2" fill="#1d2226" />
      {range(10).map((i) => (
        <rect
          key={i}
          x={203 + (i % 5) * 34}
          y={31 + Math.floor(i / 5) * 22}
          width="29"
          height="17"
          rx="3"
          fill={[1, 3, 5].includes(i) ? "#35c6e0" : "#dbe6ec"}
        />
      ))}
      <rect x="203" y="76" width="166" height="5" rx="2" fill="#058edc" />
      <rect x="404" y="4" width="156" height="88" rx="6" fill="#1a2024" />
      <path
        d="M466 62a22 22 0 0 1 0-28M476 56a13 13 0 0 1 0-16M498 34a22 22 0 0 1 0 28M488 40a13 13 0 0 1 0 16"
        stroke="#35c6e0"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="482" cy="48" r="4" fill="#35c6e0" />
    </>
  );
}

/** OSLabID: 투입구에 꽂힌 카드 */
function CardSlot() {
  return (
    <>
      <Fans count={2} />
      <Vents x={186} w={40} />
      <rect x="236" y="60" width="324" height="14" rx="4" fill="#07090a" />
      <rect x="290" y="2" width="214" height="66" rx="9" fill="#f6f9fb" />
      <rect x="290" y="58" width="214" height="10" fill="#cfdbe2" />
      <rect x="308" y="16" width="36" height="28" rx="5" fill="#e8b93f" />
      <path d="M308 30h36M326 16v28" stroke="#a57c1c" strokeWidth="1.5" />
      <circle cx="420" cy="24" r="9" fill="#35c6e0" />
      <rect x="424" y="15" width="26" height="18" rx="9" fill="#058edc" />
      <rect x="454" y="15" width="34" height="18" rx="3" fill="#1d2226" />
      <rect x="420" y="42" width="60" height="5" rx="2" fill="#b9c8d1" />
    </>
  );
}

/** OneCard: 여러 서비스가 연결된 스위치 */
function SwitchPorts() {
  const lit = [0, 1, 2, 5, 6, 8, 9, 12, 15, 16, 20, 21, 22, 27, 30];
  // 두 포트를 잇는 랜 케이블: [시작 열, 끝 열, 색]
  const cables = [
    [0, 4, "#35c6e0"],
    [3, 8, "#ffc32e"],
    [7, 13, "#058edc"],
    [11, 16, "#f1f5f7"],
  ] as const;
  const portX = (column: number) => 30 + column * 28 + Math.floor(column / 6) * 10;
  const ports = range(36).map((i) => {
    const column = Math.floor(i / 2);
    const upper = i % 2 === 0;
    const x = 18 + column * 28 + Math.floor(column / 6) * 10;
    const y = upper ? 18 : 50;
    return (
      <g key={i}>
        <rect x={x} y={y} width="24" height="24" rx="2" fill="#07090a" />
        <rect x={x + 4} y={y + (upper ? 19 : 2)} width="16" height="3" fill="#c79a3a" />
        {lit.includes(i) && (
          <circle
            cx={x + 12}
            cy={y + (upper ? -4 : 28)}
            r="2.2"
            fill="#6fe3a1"
            className="blink"
            style={{ animationDelay: `${((i * 7) % 11) * -0.23}s` }}
          />
        )}
      </g>
    );
  });
  return (
    <>
      {ports}
      {cables.map(([from, to, color]) => (
        <g key={from} stroke={color}>
          <path
            d={`M${portX(from)} 62C${portX(from)} 104 ${portX(to)} 104 ${portX(to)} 62`}
            strokeWidth="5"
          />
          <path d={`M${portX(from)} 54v12M${portX(to)} 54v12`} strokeWidth="13" />
        </g>
      ))}
    </>
  );
}

/** ServerMonitoring: CPU, 메모리, 디스크 막대. 실제 측정값이 아닙니다. */
function Meters() {
  const color = (i: number, level: number) => {
    if (i >= level) return "#0d1113";
    if (i < level * 0.6) return "#35c6e0";
    return i < level * 0.85 ? "#058edc" : "#ffc32e";
  };
  return [19, 30, 24].flatMap((level, row) =>
    range(41).map((i) => (
      <rect
        key={`${level}-${i}`}
        x={20 + i * 13}
        y={14 + row * 26}
        width="9"
        height="16"
        rx="1.5"
        fill={color(i, level)}
      />
    )),
  );
}

/** OS-DiskInfo: 디스크 12개가 꽂힌 베이 */
function DiskBays() {
  return range(12).map((i) => {
    const x = i * 46.6;
    return (
      <g key={i}>
        <rect x={x} y="10" width="41.6" height="76" rx="3" fill="#0b0e10" />
        <rect x={x + 3} y="13" width="35.6" height="70" rx="2" fill="#2f383e" />
        <rect x={x + 7} y="18" width="27.6" height="42" rx="1" fill="#1a2024" />
        <circle
          cx={x + 31.6}
          cy="75"
          r="2.6"
          fill={i % 4 === 2 ? "#35c6e0" : "#6fe3a1"}
          className="blink"
          style={{ animationDelay: `${((i * 7) % 11) * -0.23}s` }}
        />
      </g>
    );
  });
}

/** OSPass: 잠금장치가 달린 서버 */
function Lock() {
  return (
    <>
      <Fans count={4} />
      <Vents x={364} w={46} />
      <rect x="424" y="10" width="136" height="76" rx="4" fill="#1a2024" />
      <circle cx="464" cy="48" r="17" fill="#0b0e10" />
      <circle cx="464" cy="48" r="12" fill="#48545b" />
      <rect x="462" y="39" width="4" height="18" rx="2" fill="#0b0e10" />
      <circle cx="520" cy="48" r="5" fill="#ffc32e" />
    </>
  );
}

/** Fingerprint Detector: 지문이 뜬 표시창 */
function Fingerprint() {
  const left = [20, 34, 12, 44, 26, 38, 16, 30, 22, 40];
  const right = [14, 30, 40, 22, 44, 18, 34, 26, 12, 28];
  return (
    <>
      <rect y="8" width="300" height="80" rx="5" fill="#07090a" />
      <g stroke="#35c6e0" strokeWidth="2.5" strokeLinecap="round">
        {[6, 13, 20, 27, 34].map((r) => (
          <path
            key={r}
            d={`M${150 - r} ${62 + r * 0.4}V54a${r} ${r} 0 0 1 ${r * 2} 0v${8 + r * 0.4}`}
          />
        ))}
      </g>
      <g fill="#2b6f86">
        {left.map((h, i) => (
          <rect key={`l${h}`} x={14 + i * 9} y={72 - h} width="5" height={h} rx="1" />
        ))}
        {right.map((h, i) => (
          <rect key={`r${h}`} x={200 + i * 9} y={72 - h} width="5" height={h} rx="1" />
        ))}
      </g>
      <Vents x={320} w={240} />
    </>
  );
}

/** TinyFS: 파일이 차지한 블록 지도 */
function Blocks() {
  return range(80).map((i) => (
    <rect
      key={i}
      x={(i % 20) * 28}
      y={8 + Math.floor(i / 20) * 21}
      width="23"
      height="16"
      rx="2"
      fill={
        i < 27 ? "#35c6e0" : i > 39 && i < 52 ? "#058edc" : i > 60 && i < 64 ? "#ffc32e" : "#0d1113"
      }
    />
  ));
}

/** SmartLab API: 가전을 켜고 끄는 스위치 */
function Toggles() {
  return (
    <>
      <Vents x={0} w={170} />
      {range(6).map((i) => {
        const on = [0, 2, 3].includes(i);
        return (
          <g key={i}>
            <rect x={196 + i * 62} y="14" width="40" height="68" rx="20" fill="#07090a" />
            <circle cx={216 + i * 62} cy={on ? 34 : 62} r="14" fill={on ? "#35c6e0" : "#48545b"} />
          </g>
        );
      })}
    </>
  );
}

const faces: Record<string, () => ReactNode> = {
  smartlab: WallPad,
  oslabid: CardSlot,
  onecard: SwitchPorts,
  "server-monitoring": Meters,
  "os-diskinfo": DiskBays,
  ospass: Lock,
  "fingerprint-detector": Fingerprint,
  tinyfs: Blocks,
  "smartlab-api": Toggles,
};

/** 프로젝트에 맞는 장비 앞면. 그림이 없는 프로젝트는 통풍구만 보여 줍니다. */
export function Face({ slug }: { slug: string }) {
  const Drawing = faces[slug];
  return (
    <svg
      viewBox="0 0 560 96"
      fill="none"
      aria-hidden="true"
      className="block w-full overflow-visible"
    >
      {Drawing ? <Drawing /> : <Vents x={0} w={560} />}
    </svg>
  );
}
