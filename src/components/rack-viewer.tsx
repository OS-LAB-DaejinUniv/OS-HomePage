"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import poster from "@/assets/models/rack-poster.webp";
import type { Device } from "@/three/rack-scene";
import { useScene } from "./use-scene";

const order: Device[] = ["server", "storage", "tower", "switch", "patch", "kvm", "board"];

export function RackViewer() {
  const t = useTranslations("rack");
  const host = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<Device | null>(null);
  const { ready, scene } = useScene(host, async (el, onReady) => {
    const { createRackScene } = await import("@/three/rack-scene");
    return createRackScene(el, { onSelect: setSelected, onReady });
  });

  useEffect(() => {
    if (ready) scene.current?.select(selected);
  }, [ready, scene, selected]);

  return (
    <div className="grid lg:grid-cols-[1fr_24rem] lg:items-center lg:gap-14">
      <div
        ref={host}
        role="img"
        aria-label={t("alt")}
        className="edge-fade relative -mx-5 aspect-square cursor-grab touch-pan-y select-none active:cursor-grabbing md:mx-0 md:aspect-[5/4]"
      >
        <Image
          src={poster}
          alt=""
          draggable={false}
          sizes="(min-width: 1312px) 55rem, 100vw"
          className={`absolute inset-0 size-full object-contain ${ready ? "invisible" : ""}`}
        />
      </div>
      <ul className="mt-6 border-line border-t lg:mt-0">
        {order.map((name) => {
          const open = selected === name;
          return (
            <li key={name} className="border-line border-b">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setSelected(open ? null : name)}
                className={`flex min-h-13 w-full items-center justify-between gap-4 py-3 text-left font-semibold text-lg hover:text-blue-deep ${open ? "text-blue-deep" : ""}`}
              >
                {t(`items.${name}.name`)}
                <span
                  aria-hidden
                  className={`size-2.5 rounded-[45%] transition-colors ${open ? "bg-dot" : "bg-line"}`}
                />
              </button>
              <p className={`pb-5 text-muted leading-relaxed ${open ? "" : "hidden"}`}>
                {t(`items.${name}.body`)}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
