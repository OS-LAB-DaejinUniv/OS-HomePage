"use client";

import { Menu, X } from "lucide-react";
import Image from "next/image";
import { useLocale } from "next-intl";
import { useEffect, useRef, useState } from "react";
import logo from "@/assets/brand/logo-light.png";
import { Link, usePathname } from "@/i18n/navigation";

type Props = {
  items: { href: string; label: string }[];
  labels: { home: string; nav: string; language: string; open: string; close: string };
};

const languages = [
  { locale: "ko", short: "KO", name: "한국어" },
  { locale: "en", short: "EN", name: "English" },
] as const;

export function Header({ items, labels }: Props) {
  const pathname = usePathname();
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="plate sticky top-0 z-40 shadow-[0_5px_0_var(--color-base)]">
      <div className="flex h-16 items-center gap-4 md:h-20">
        <Link href="/" aria-label={labels.home} onClick={() => setOpen(false)} className="py-2">
          <Image src={logo} alt="" sizes="124px" preload className="h-6 w-auto md:h-7" />
        </Link>

        <nav aria-label={labels.nav} className="ml-auto hidden md:block">
          <ul className="flex gap-1">
            {items.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isCurrent(href) ? "page" : undefined}
                  className="block rounded px-4 py-2.5 font-semibold text-soft hover:text-white aria-[current=page]:bg-base aria-[current=page]:text-white"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <fieldset className="ml-auto flex md:ml-2 md:border-edge md:border-l md:pl-4">
          <legend className="sr-only">{labels.language}</legend>
          {languages.map((l) => (
            <Link
              key={l.locale}
              href={pathname}
              locale={l.locale}
              lang={l.locale}
              aria-label={l.name}
              aria-current={l.locale === locale ? "true" : undefined}
              className="grid size-11 place-items-center font-medium text-soft text-sm hover:text-white aria-[current=true]:font-bold aria-[current=true]:text-cyan"
            >
              {l.short}
            </Link>
          ))}
        </fieldset>

        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? labels.close : labels.open}
          onClick={() => setOpen(!open)}
          className="-mr-2.5 grid size-11 place-items-center md:hidden"
        >
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </div>

      <nav
        id="mobile-nav"
        aria-label={labels.nav}
        hidden={!open}
        className="absolute inset-x-0 top-full h-[calc(100dvh-4rem)] overflow-y-auto border-edge border-t bg-plate md:hidden"
      >
        <ul className="px-5 py-4">
          {items.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={isCurrent(href) ? "page" : undefined}
                onClick={() => setOpen(false)}
                className="block py-4 font-bold text-3xl tracking-tight aria-[current=page]:text-cyan"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
