"use client";

import { useEffect, useState } from "react";
import type { SearchItem } from "@/types/product";
import { matches, productUrl } from "@/lib/catalog";
import { Dialog } from "./Dialog";
import { FavoriteList, Heart, useFavorites } from "./ProductFavorites";
import { Icon } from "./Icons";
import Image from "next/image";
import Link from "next/link";

const navigation = [
  { id: "collections", href: "/", label: "Главная" },
  { id: "pieces", href: "/catalog", label: "Каталог" },
  { id: "about", href: "/contacts", label: "Контакты" },
];

export function Header({ items }: { items: SearchItem[] }) {
  const ids = useFavorites();
  const favorites = items.filter((item) => ids.includes(item.id));
  const [menuOpen, setMenuOpen] = useState(false);
  const [panel, setPanel] = useState<"search" | "bag" | null>(null);
  const [query, setQuery] = useState("");
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);
  const results = query.trim() ? items.filter((item) => matches(item.searchText, query)) : items;
  return (
    <>
      <header className="site-header">
        <button
          type="button"
          className="icon-button menu-trigger"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <Icon name={menuOpen ? "close" : "menu"} />
        </button>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navigation.map((link) => (
            <a key={link.id} href={link.href}>
              {link.label.toUpperCase()}
            </a>
          ))}
        </nav>
        <Link
          className="wordmark"
          href="/"
          aria-label="AYANA home"
          onClick={() => setMenuOpen(false)}
        >
          <Image
            src="/assets/ayanalogo.png"
            alt="ayana"
            width={100}
            height={50}
            style={{
              width: "180px",
              height: "auto",
            }}
          />
        </Link>
        <div className="header-actions">
          <button
            type="button"
            className="icon-button search-button"
            aria-label="Search"
            onClick={() => setPanel("search")}
          >
            <Icon name="search" />
          </button>
          <button
            type="button"
            className="icon-button bag-button"
            aria-label={`Избранное, изделий — ${favorites.length}`}
            onClick={() => setPanel("bag")}
          >
            <Heart filled={favorites.length > 0} />
            <span>({favorites.length})</span>
          </button>
        </div>
      </header>
      <nav
        id="mobile-navigation"
        className="mobile-menu"
        aria-label="Mobile navigation"
        hidden={!menuOpen}
      >
        {navigation.map((link) => (
          <a key={link.id} href={link.href} onClick={() => setMenuOpen(false)}>
            {link.label}
            <Icon name="arrow" />
          </a>
        ))}
      </nav>
      <Dialog
        open={panel !== null}
        title={panel === "search" ? "Поиск украшений" : "Список избранного"}
        onClose={() => setPanel(null)}
      >
        {panel === "search" ? (
          <>
            <label htmlFor="jewellery-search">Поиск</label>
            <input
              id="jewellery-search"
              data-clarity-mask="true"
              type="search"
              placeholder="Кольца, ожерелья, серьги…"
              autoComplete="off"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <div id="search-results" aria-live="polite">
              {results.length ? (
                results.map((product) => (
                  <a
                    key={product.id}
                    href={productUrl(product.slug)}
                    onClick={() => setPanel(null)}
                  >
                    {product.name}
                  </a>
                ))
              ) : (
                <p>Не найдено</p>
              )}
            </div>
          </>
        ) : (
          <FavoriteList items={favorites} onClose={() => setPanel(null)} />
        )}
      </Dialog>
    </>
  );
}
