"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { type PointerEvent, type ReactNode, useEffect, useRef, useState } from "react";
import logo from "@/assets/brand/logo.png";

// FIPS-197 부록 C.1의 공개 테스트 벡터. 첫 화면과 Web Crypto가 없는 환경(HTTP)에서 씁니다.
const EXAMPLE = {
  challenge: "00112233445566778899aabbccddeeff",
  response: "69c4e0d86a7b0430d8cdb78070b4c55a",
};
const DONE = 4;
const STEP_MS = 850;

const toHex = (bytes: Uint8Array) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");

/** 임의의 챌린지 한 블록을 AES-128로 암호화합니다. (IV가 0인 CBC의 첫 블록 = ECB 한 블록) */
async function exchange() {
  if (!globalThis.crypto?.subtle) return EXAMPLE;
  try {
    const challenge = crypto.getRandomValues(new Uint8Array(16));
    const key = await crypto.subtle.generateKey({ name: "AES-CBC", length: 128 }, false, [
      "encrypt",
    ]);
    const encrypted = await crypto.subtle.encrypt(
      { name: "AES-CBC", iv: new Uint8Array(16) },
      key,
      challenge,
    );
    return {
      challenge: toHex(challenge),
      response: toHex(new Uint8Array(encrypted).slice(0, 16)),
    };
  } catch {
    return EXAMPLE;
  }
}

function Hex({ value }: { value: string }) {
  return (
    <code className="mt-2 block font-mono text-[0.8125rem] text-blue-deep leading-relaxed sm:text-sm">
      {value.match(/.{8}/g)?.join(" ")}
    </code>
  );
}

export function AuthDemo({ children }: { children: ReactNode }) {
  const t = useTranslations("demo");
  const [data, setData] = useState(EXAMPLE);
  // 처음에는 완료된 상태를 보여 주어 JS 없이도 내용을 읽을 수 있습니다.
  const [step, setStep] = useState(DONE);
  const [touched, setTouched] = useState(false);
  const card = useRef<HTMLButtonElement>(null);
  const running = step < DONE;

  useEffect(() => {
    if (step >= DONE) return;
    const timer = setTimeout(() => setStep(step + 1), STEP_MS);
    return () => clearTimeout(timer);
  }, [step]);

  async function tap() {
    if (running) return;
    const next = await exchange();
    setData(next);
    setTouched(true);
    setStep(matchMedia("(prefers-reduced-motion: reduce)").matches ? DONE : 0);
  }

  function tilt(e: PointerEvent<HTMLButtonElement>) {
    if (e.pointerType !== "mouse" || !card.current) return;
    const r = card.current.getBoundingClientRect();
    card.current.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - 0.5) * -10}deg`);
    card.current.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 12}deg`);
  }

  function resetTilt() {
    card.current?.style.setProperty("--rx", "0deg");
    card.current?.style.setProperty("--ry", "0deg");
  }

  const steps = [
    { who: t("reader"), text: t("step1"), hex: data.challenge },
    { who: t("card"), text: t("step2"), extra: t("keyStays") },
    { who: t("card"), text: t("step3"), hex: data.response },
    { who: t("reader"), text: t("step4") },
  ];

  return (
    <div className="grid gap-12 md:grid-cols-[1fr_auto] md:gap-x-12 md:gap-y-14 lg:gap-x-24">
      <div>{children}</div>
      <div className="mx-auto flex flex-col items-center gap-6 self-center md:col-start-2 md:row-span-2 md:row-start-1 lg:pr-12">
        <button
          ref={card}
          type="button"
          onClick={tap}
          onPointerMove={tilt}
          onPointerLeave={resetTilt}
          aria-label={t("tap")}
          aria-disabled={running}
          className={`relative flex aspect-[54/86] w-60 flex-col rounded-2xl bg-white p-6 text-left shadow-[0_24px_48px_-20px_rgb(0_101_163/0.45)] transition-transform duration-200 lg:w-80 lg:p-7 ${running ? "scale-[0.97]" : "cursor-pointer"}`}
          style={{
            transform: "perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))",
          }}
        >
          <svg
            viewBox="0 0 44 34"
            aria-hidden="true"
            className="mx-auto mt-4 w-12 lg:w-14"
            fill="none"
            stroke="#8a6414"
            strokeWidth="1"
          >
            <rect x="0.5" y="0.5" width="43" height="33" rx="5" fill="#ecc45e" />
            <path d="M0 11h14M0 23h14M30 11h14M30 23h14M14 0v34M30 0v34M14 17h16" />
          </svg>
          <span className="mt-auto block text-muted text-xs">{t("cardName")}</span>
          <span className="block font-semibold text-lg">{t("cardGuest")}</span>
          <span className="mt-3 block text-muted text-xs">{t("cardPlace")}</span>
          <span className="block font-semibold">{t("cardPlaceValue")}</span>
          <Image src={logo} alt="" sizes="110px" className="mt-8 h-6 w-auto self-start" />
        </button>
        <button
          type="button"
          onClick={tap}
          aria-disabled={running}
          className="btn min-w-44 bg-ink text-white hover:bg-blue-deep aria-disabled:cursor-default aria-disabled:bg-muted"
        >
          {running ? t("running") : touched ? t("again") : t("tap")}
        </button>
      </div>

      <div>
        <ol>
          {steps.map((s, i) => {
            const shown = i <= step;
            return (
              <li
                key={s.text}
                className={`relative grid grid-cols-[4.5rem_1fr] gap-4 pb-7 transition-opacity duration-300 last:pb-0 sm:grid-cols-[5.5rem_1fr] ${shown ? "" : "opacity-20"}`}
              >
                {i < steps.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute top-9 bottom-0 left-9 w-0.5 bg-cyan/50 sm:left-11"
                  />
                )}
                <span
                  className={`relative h-9 self-start rounded-full text-center font-semibold text-sm leading-9 ${s.who === t("card") ? "bg-white text-blue-deep" : "bg-blue-deep text-white"}`}
                >
                  {s.who}
                </span>
                <div className="min-h-9 pt-1.5">
                  <p className="font-medium">{s.text}</p>
                  {s.hex && <Hex value={s.hex} />}
                  {s.extra && <p className="mt-1 text-muted text-sm">{s.extra}</p>}
                </div>
              </li>
            );
          })}
        </ol>
        <p
          role="status"
          className={`mt-4 ml-[5.5rem] flex items-center gap-2 font-bold text-lg sm:ml-[6.5rem] ${running ? "invisible" : ""}`}
        >
          <span aria-hidden className="size-3 rounded-[45%] bg-dot" />
          {running ? "" : t("match")}
        </p>
      </div>
    </div>
  );
}
