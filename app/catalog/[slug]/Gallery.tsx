"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import styles from "./product.module.css";

type Photo = { detail: string; preview: string; source: string };

export default function Gallery({ photos, name }: { photos: Photo[]; name: string }) {
  const [index, setIndex] = useState(0);
  const [magnified, setMagnified] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const current = photos[index] ?? photos[0];
  return (
    <div className={styles.gallery}>
      <button
        type="button"
        className={styles.frame}
        data-photo={current.source}
        aria-label={`Увеличить фото — ${name}`}
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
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
