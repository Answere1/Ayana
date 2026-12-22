"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef, useState } from "react";
import styles from "./product.module.css";

type Photo = { detail: string; preview: string; source: string };

export default function Gallery({ photos, name }: { photos: Photo[]; name: string }) {
  const [index, setIndex] = useState(0);
  const [magnified, setMagnified] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const current = photos[index] ?? photos[0];
  return (
    <div className={styles.gallery}>
      <Link
        href="/catalog/"
        className={styles.mobileBack}
        aria-label="Назад в каталог"
        onNavigate={(event) => {
          const nav = (
            window as Window & {
              navigation?: {
                currentEntry: { index: number } | null;
                entries(): { url: string | null }[];
              };
            }
          ).navigation;
          const previous = nav?.currentEntry
            ? nav.entries()[nav.currentEntry.index - 1]?.url
            : null;
          if (previous && new URL(previous).pathname.replace(/\/$/, "") === "/catalog") {
            event.preventDefault();
            window.history.back();
          }
        }}
      >
        <svg
          width="30"
          height="30"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M20 12H4m6-6-6 6 6 6" />
        </svg>
      </Link>
      <button
        type="button"
        className={styles.frame}
        data-photo={current.source}
        aria-label={`Увеличить фото — ${name}`}
        aria-haspopup="dialog"
        onTouchStart={({ touches }) => {
          swiped.current = false;
          start.current =
            photos.length > 1 && touches.length === 1
              ? { x: touches[0].clientX, y: touches[0].clientY }
              : null;
        }}
        onTouchCancel={() => {
          start.current = null;
        }}
        onTouchEnd={({ changedTouches }) => {
          if (!start.current) return;
          const dx = changedTouches[0].clientX - start.current.x;
          const dy = changedTouches[0].clientY - start.current.y;
          start.current = null;
          if (Math.abs(dx) < 36 || Math.abs(dx) <= Math.abs(dy)) return;
          swiped.current = true;
          setIndex((i) => (i + (dx < 0 ? 1 : -1) + photos.length) % photos.length);
        }}
        onClick={(event) => {
          if (!swiped.current || event.detail === 0) dialog.current?.showModal();
          swiped.current = false;
        }}
      >
        <Image
          src={current.detail}
          alt={name}
          width={1200}
          height={1200}
          loading="eager"
          fetchPriority="high"
        />
      </button>
      {photos.length > 1 && (
        <div className={styles.thumbs}>
          {photos.map((photo, i) => (
            <button
              key={photo.source}
              type="button"
              aria-pressed={i === index}
              aria-label={`Показать фото ${i + 1}`}
              onClick={() => setIndex(i)}
            >
              <Image src={photo.preview} alt="" width={84} height={84} />
            </button>
          ))}
        </div>
      )}
      <dialog
        ref={dialog}
        onClose={() => setMagnified(false)}
        className={styles.zoom}
        aria-label={name}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <button
          type="button"
          className={styles.close}
          aria-label="Закрыть фото"
          onClick={() => dialog.current?.close()}
        >
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path d="m5 5 14 14M19 5 5 19" />
          </svg>
        </button>
        <button
          type="button"
          className={styles.lens}
          aria-label={magnified ? "Уменьшить" : "Рассмотреть ближе"}
          aria-pressed={magnified}
          onClick={() => {
            setMagnified(!magnified);
            requestAnimationFrame(() => {
              const box = dialog.current;
              if (!box) return;
              box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2;
              box.scrollTop = (box.scrollHeight - box.clientHeight) / 2;
            });
          }}
        >
          <Image src={current.detail} alt={name} width={1600} height={1600} loading="lazy" />
        </button>
      </dialog>
    </div>
  );
}
