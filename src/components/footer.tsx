import Image from "next/image";
import { getTranslations } from "next-intl/server";
import logo from "@/assets/brand/logo-light.png";
import { contact } from "@/lib/site";

// 교내망 또는 로그인이 필요한 구성원 전용 서비스
const memberLinks = [
  ["intranet", "http://devportal.oslab"],
  ["attendance", "http://wifi.oslab:3000/settings"],
  ["printing", "http://jay.oslab/papyros/"],
  ["computing", "http://vm.oslab:8006"],
  ["cloud", "https://cloud.colio.net"],
  ["aiChat", "https://chat.colio.net"],
] as const;

/** 랙 맨 아래에 다는 멀티탭 */
function Outlets() {
  return (
    <svg viewBox="0 0 332 56" aria-hidden="true" className="mt-8 hidden w-56 md:block">
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`translate(${i * 69})`}>
          <circle cx="28" cy="28" r="28" fill="#0a0d0f" />
          <circle cx="18" cy="28" r="4" fill="#47535a" />
          <circle cx="38" cy="28" r="4" fill="#47535a" />
        </g>
      ))}
    </svg>
  );
}

export async function Footer() {
  const t = await getTranslations("footer");
  const link = "inline-block py-1.5 text-soft hover:text-white hover:underline underline-offset-4";

  return (
    <footer className="plate">
      <div className="grid gap-12 py-14 md:grid-cols-[1.2fr_1fr_1.2fr] md:py-20">
        <div>
          <Image src={logo} alt="OS Lab" sizes="140px" className="h-8 w-auto" />
          <p className="mt-5 text-soft">{t("affiliation")}</p>
          <Outlets />
        </div>
        <div>
          <h2 className="font-semibold">{t("contact")}</h2>
          <address className="mt-3 not-italic">
            <a className={link} href={`mailto:${contact.email}`}>
              {contact.email}
            </a>
            <p className="py-1.5 text-soft">{t("address")}</p>
            <a className={link} href={contact.github} target="_blank" rel="noreferrer">
              GitHub
            </a>
          </address>
        </div>
        <div>
          <h2 className="font-semibold">{t("membersOnly")}</h2>
          <ul className="mt-3 grid grid-cols-2 gap-x-6">
            {memberLinks.map(([key, href]) => (
              <li key={key}>
                <a className={link} href={href} rel="noreferrer nofollow">
                  {t(key)}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="pb-10 text-sm text-soft">
        © {new Date().getFullYear()} OS Lab, Daejin University
      </p>
    </footer>
  );
}
