"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { productUrl } from "@/lib/catalog";
import type { SearchItem } from "@/types/product";
import styles from "./ProductFavorites.module.css";

const key = "ayana:jewelry:favorites:v1";
const event = "ayana:favorites-changed";
let temporary: string | null = null;

function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener(event, refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener(event, refresh);
  };
}

function snapshot() {
  if (temporary !== null) return temporary;
  try {
    return localStorage.getItem(key) ?? "[]";
  } catch {
    return "[]";
  }
}

function parse(value: string): string[] {
  try {
    const data: unknown = JSON.parse(value);
    if (Array.isArray(data)) return data.filter((id) => typeof id === "string");
  } catch {
    // Ignore invalid data saved in this browser.
  }
  return [];
}

function toggle(id: string) {
  const ids = new Set(parse(snapshot()));
  if (ids.has(id)) ids.delete(id);
  else ids.add(id);
  const value = JSON.stringify([...ids]);
  try {
    localStorage.setItem(key, value);
    temporary = null;
  } catch {
    temporary = value;
  }
  window.dispatchEvent(new Event(event));
}

export function useFavorites() {
  const value = useSyncExternalStore(subscribe, snapshot, () => "[]");
  return parse(value);
}

export function Heart({ filled = false }: { filled?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="21"
      height="21"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 20.4 3.98 12.6C-1.56 6.9 6.38-.55 12 5.7 17.62-.55 25.56 6.9 20.02 12.6Z" />
    </svg>
  );
}

export function FavoriteButton({ id }: { id: string }) {
  const saved = useFavorites().includes(id);
  return (
    <button
      type="button"
      className={styles.favorite}
      data-favorite={id}
      aria-pressed={saved}
      aria-label="В избранном"
      title={saved ? "Убрать из избранного" : "Добавить в избранное"}
      onClick={() => toggle(id)}
    >
      <Heart filled={saved} />
    </button>
  );
}

export function FavoriteList({ items, onClose }: { items: SearchItem[]; onClose: () => void }) {
  if (!items.length)
    return (
      <>
        <p>Ваш список избранного пуст.</p>
        <Link className={styles.catalog} href="/catalog/" onClick={onClose}>
          Перейти в каталог →
        </Link>
      </>
    );
  return (
    <ul className={styles.list}>
      {items.map((item) => (
        <li key={item.id}>
          <Link href={productUrl(item.slug)} onClick={onClose}>
            {item.name}
          </Link>
          <button
            type="button"
            aria-label={`Убрать из избранного — ${item.name}`}
            onClick={() => toggle(item.id)}
          >
            <Heart filled />
          </button>
        </li>
      ))}
    </ul>
  );
}
