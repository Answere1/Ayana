"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Children, useRef, useSyncExternalStore, type ReactNode } from "react";
import styles from "./MobileBottomNav.module.css";

const links = [
  {
    id: "home",
    label: "Главная",
    href: "/",
    icon: (
      <path d="M3 10.2 12 3l9 7.2v9.3A1.5 1.5 0 0 1 19.5 21H15v-7H9v7H4.5A1.5 1.5 0 0 1 3 19.5Z" />
    ),
  },
  {
    id: "catalog",
    label: "Каталог",
    href: "/catalog/",
    icon: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.2" />
        <rect x="14" y="3" width="7" height="7" rx="1.2" />
        <rect x="3" y="14" width="7" height="7" rx="1.2" />
        <rect x="14" y="14" width="7" height="7" rx="1.2" />
      </>
    ),
  },
  {
    id: "contacts",
    label: "Контакты",
    href: "/about/#contacts",
    icon: (
      <path d="M4.8 3h3a1.5 1.5 0 0 1 1.45 1.1l.87 3.26a1.5 1.5 0 0 1-.4 1.45l-1.6 1.6a15.1 15.1 0 0 0 5.47 5.47l1.6-1.6a1.5 1.5 0 0 1 1.45-.4l3.26.87A1.5 1.5 0 0 1 21 16.2v3a1.8 1.8 0 0 1-2 1.8C10.5 20.1 3.9 13.5 3 5a1.8 1.8 0 0 1 1.8-2Z" />
    ),
  },
  {
    id: "about",
    label: "О нас",
    href: "/about/#top",
    icon: <path d="M2 9 6.5 4h11L22 9 12 21 2 9Zm0 0h20M12 21 8 9l4-5 4 5-4 12Z" />,
  },
];

function watchSection(refresh: () => void) {
  window.addEventListener("scroll", refresh, { passive: true });
  window.addEventListener("resize", refresh);
  return () => {
    window.removeEventListener("scroll", refresh);
    window.removeEventListener("resize", refresh);
  };
}

function inContacts() {
  const contacts = document.getElementById("contacts");
  return !!contacts && contacts.getBoundingClientRect().top < window.innerHeight * 0.4;
}

const idle = () => () => {};
const initial = () => false;

export default function MobileBottomNav() {
  const path = usePathname().replace(/\/$/, "") || "/";
  const about = path === "/about";
  const contacts = useSyncExternalStore(
    about ? watchSection : idle,
    about ? inContacts : initial,
    initial,
  );
  const active = about
    ? contacts
      ? "contacts"
      : "about"
    : path === "/"
      ? "home"
      : path === "/catalog" || path.startsWith("/catalog/")
        ? "catalog"
        : null;

  return (
    <div className={styles.space}>
      <nav className={styles.bar} aria-label="Нижняя навигация">
        {links.map(({ id, label, href, icon }) => (
          <Link
            key={id}
            href={href}
            prefetch={false}
            aria-current={
              active === id
                ? about || path.startsWith("/catalog/")
                  ? "location"
                  : "page"
                : undefined
            }
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.55"
              strokeLinejoin="round"
              strokeLinecap="round"
              fill="none"
              aria-hidden="true"
            >
              {icon}
            </svg>
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

export function PopularSlider({ children }: { children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);

  function move(direction: number) {
    const row = track.current;
    if (!row || row.childElementCount < 2) return;
    const count = row.childElementCount;
    const step = (row.scrollWidth - row.clientWidth) / (count - 1);
    if (step <= 0) return;
    const current = Math.round(row.scrollLeft / step);
    const next = (current + direction + count) % count;
    row.scrollTo({ left: next * step });
  }

  return (
    <div className={styles.slider}>
      <div className="popular-grid" ref={track}>
        {children}
      </div>
      {Children.count(children) > 1 &&
        [-1, 1].map((direction) => (
          <button
            key={direction}
            type="button"
            className={styles.arrow}
            aria-label={direction < 0 ? "Предыдущее украшение" : "Следующее украшение"}
            onClick={() => move(direction)}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d={direction < 0 ? "m15 5-7 7 7 7" : "m9 5 7 7-7 7"} />
            </svg>
          </button>
        ))}
    </div>
  );
}
