import { getTranslations } from "next-intl/server";

/* 서버실에 서 있는 랙 한 대. 처음 보는 사람도 알아보도록 이름표를 함께 붙입니다. */

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** 장비 앞면 바탕과 양쪽 손잡이. 왼쪽 위가 (0, 0)이고 폭은 252입니다. */
function Chassis({ height, fill = "#39454c" }: { height: number; fill?: string }) {
  return (
    <>
      <rect width="252" height={height} rx="2" fill={fill} />
      <path d="M1 .75h250" stroke="#7d8a91" strokeWidth="1.5" />
      <path
        d={`M8 8v${height - 16}M244 8v${height - 16}`}
        stroke="#aebac0"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </>
  );
}

function Fan({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="#07090a" />
      <g className="fan">
        {[0, 72, 144, 216, 288].map((a) => (
          <path
            key={a}
            transform={`rotate(${a}) scale(${r / 20})`}
            d="M0 0C-2-7 2-15 9-16 13-10 8-3 0 0"
            fill="#82919a"
          />
        ))}
      </g>
      <circle r={r * 0.24} fill="#aebac0" />
    </g>
  );
}

function Server({ y }: { y: number }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <Chassis height={42} />
      {range(5).map((i) => (
        <g key={i}>
          <rect x={18 + i * 25} y="7" width="21" height="28" rx="2" fill="#12171a" />
          <rect x={21 + i * 25} y="10" width="15" height="13" rx="1" fill="#2f3a41" />
          <circle
            cx={34 + i * 25}
            cy="30"
            r="1.8"
            fill="#6fe3a1"
            className="blink"
            style={{ animationDelay: `${((i * 7 + y) % 11) * -0.23}s` }}
          />
        </g>
      ))}
      <path
        d={range(5)
          .map((i) => `M${150 + (i % 2) * 3} ${10 + i * 5.5}H206`)
          .join("")}
        stroke="#0a0d0f"
        strokeWidth="3.4"
        strokeDasharray="0 6"
        strokeLinecap="round"
      />
      <circle cx="222" cy="21" r="7" fill="#12171a" stroke="#35c6e0" strokeWidth="2" />
      <path d="M222 17v4" stroke="#35c6e0" strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

const cables = [
  ["#35c6e0", 26, 6],
  ["#ffc32e", 58, 15],
  ["#058edc", 90, 2],
  ["#f1f5f7", 122, 12],
  ["#35c6e0", 154, 8],
  ["#ffc32e", 186, 17],
] as const;

export async function RackPicture() {
  const t = await getTranslations("rack");
  const labels = [
    [t("switch"), t("switchBody"), "top-[13.5%]"],
    [t("server"), t("serverBody"), "top-[38%]"],
    [t("disk"), t("diskBody"), "top-[60.7%]"],
  ];

  return (
    <figure className="mx-auto w-full max-w-[36rem]">
      <div className="relative">
        <svg
          viewBox="0 0 576 540"
          fill="none"
          role="img"
          aria-label={t("alt")}
          className="block w-full"
        >
          {/* 바닥 그림자, 옆판, 윗판, 앞틀 */}
          <path d="M10 518h308l52-36h34l-66 48H24Z" fill="#12171a" />
          <path d="M318 40l52-26v468l-52 34Z" fill="#161c20" />
          <path d="M18 40l58-26h294l-52 26Z" fill="#56646c" />
          <path
            d={range(11)
              .map((i) => `M330 ${94 + i * 14}l28-15`)
              .join("")}
            stroke="#3d4a52"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <rect x="18" y="40" width="300" height="476" rx="3" fill="#4a575f" />
          <rect x="42" y="56" width="252" height="444" fill="#07090a" />
          <path d="M30 64v430M306 64v430" stroke="#12171a" strokeWidth="7" strokeDasharray="7 9" />
          <path d="M34 516v10M302 516v10" stroke="#12171a" strokeWidth="16" />

          <g transform="translate(42 60)">
            {/* 네트워크 스위치 */}
            <Chassis height={50} fill="#2f5f78" />
            {range(12).map((i) => (
              <g key={i}>
                <rect x={20 + i * 16} y="20" width="13" height="14" rx="1.5" fill="#07090a" />
                <circle
                  cx={26.5 + i * 16}
                  cy="13"
                  r="2"
                  fill={i % 5 === 3 ? "#ffc32e" : "#6fe3a1"}
                  className="blink"
                  style={{ animationDelay: `${((i * 5) % 12) * -0.19}s` }}
                />
              </g>
            ))}
            <Server y={92} />
            <Server y={138} />
            <Server y={184} />

            {/* 디스크 */}
            <g transform="translate(0 232)">
              <Chassis height={96} />
              {range(16).map((i) => {
                const x = 18 + (i % 8) * 27.4;
                const y = 8 + Math.floor(i / 8) * 42;
                return (
                  <g key={i}>
                    <rect x={x} y={y} width="24" height="38" rx="2" fill="#12171a" />
                    <rect x={x + 3} y={y + 3} width="18" height="22" rx="1" fill="#55646d" />
                    <circle
                      cx={x + 12}
                      cy={y + 31}
                      r="2.2"
                      fill="#35c6e0"
                      className="blink"
                      style={{ animationDelay: `${((i * 7) % 13) * -0.21}s` }}
                    />
                  </g>
                );
              })}
            </g>

            {/* 열을 빼는 팬 */}
            <g transform="translate(0 334)">
              <Chassis height={56} />
              {[46, 99, 152, 205].map((x) => (
                <Fan key={x} x={x} y={28} r={21} />
              ))}
            </g>
            <g transform="translate(0 396)">
              <Chassis height={36} fill="#20272b" />
              {range(6).map((i) => (
                <g key={i} fill="#07090a">
                  <circle cx={34 + i * 31} cy="18" r="11" />
                  <path
                    d={`M${30 + i * 31} 18h.01M${38 + i * 31} 18h.01`}
                    stroke="#7d8a91"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </g>
              ))}
              <rect x="220" y="10" width="12" height="16" rx="2" fill="#ffc32e" />
            </g>

            {/* 스위치에서 옆으로 빠져 아래 장비로 내려가는 랜 케이블 */}
            {cables.map(([color, x, drop], i) => (
              <path
                key={x}
                d={`M${x} 28v${20 + drop}Q${x} ${62 + drop} ${x + 14} ${62 + drop}H${232 + i * 3}Q${246 + i * 3} ${62 + drop} ${246 + i * 3} ${76 + drop}V${190 + i * 34}`}
                stroke={color}
                strokeWidth="3.6"
                strokeLinecap="round"
              />
            ))}
          </g>

          {/* 이름표를 잇는 선 */}
          <g stroke="#b9c5cb" strokeWidth="1.5">
            <path d="M288 84H410M288 216H410M288 340H410" />
          </g>
          <g fill="#eef3f5">
            <circle cx="288" cy="84" r="4.5" />
            <circle cx="288" cy="216" r="4.5" />
            <circle cx="288" cy="340" r="4.5" />
          </g>
        </svg>
        <dl>
          {labels.map(([name, body, position]) => (
            <div key={name} className={`absolute left-[72.5%] w-[27.5%] ${position}`}>
              <dt className="font-bold text-[0.9375rem] leading-tight sm:text-lg">{name}</dt>
              <dd className="mt-1 max-[359px]:hidden text-[0.8125rem] text-soft leading-snug sm:text-[0.9375rem]">
                {body}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </figure>
  );
}
