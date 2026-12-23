"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CatalogCard } from "@/types/product";
import { comparePrices, matches, money, productUrl } from "@/lib/catalog";
import { productImage } from "@/lib/product-images";
import CatalogSort from "./CatalogSort";

type Item = CatalogCard & { purity: number | null; categoryCode: string };
type Key = "metal" | "category" | "stone";
const sorts = {
  popular: "По популярности",
  "price-low": "Сначала дешевле",
  "price-high": "Сначала дороже",
  name: "По названию",
};

function countLabel(n: number) {
  const last = n % 10;
  const suffix =
    n % 100 >= 11 && n % 100 <= 14
      ? "изделий"
      : last === 1
        ? "изделие"
        : last >= 2 && last <= 4
          ? "изделия"
          : "изделий";
  return n + " " + suffix;
}

// Настройки каталога остаются в ссылке при обновлении и возврате со страницы изделия.
const changeEvent = "ayana:catalog-change";
function subscribe(refresh: () => void) {
  window.addEventListener("popstate", refresh);
  window.addEventListener(changeEvent, refresh);
  return () => {
    window.removeEventListener("popstate", refresh);
    window.removeEventListener(changeEvent, refresh);
  };
}
function update(changes: Record<string, string | string[]>) {
  const url = new URL(location.href);
  for (const [name, value] of Object.entries(changes)) {
    url.searchParams.delete(name);
    for (const part of Array.isArray(value) ? value : [value]) {
      if (part) url.searchParams.append(name, part);
    }
  }
  if (url.href !== location.href) {
    history.replaceState(null, "", url);
    window.dispatchEvent(new Event(changeEvent));
  }
}
const reset = () => update({ metal: "", category: "", stone: "", min: "", max: "", q: "" });

const icons = {
  filter: (
    <path d="M3 5h7m5 0h6M3 12h2m5 0h11M3 19h10m5 0h3M10 3v4h5V3zM5 10v4h5v-4zM13 17v4h5v-4z" />
  ),
  sort: <path d="M3 6h18M3 12h13M3 18h7" />,
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="7" />
      <path d="m16 16 5 5" />
    </>
  ),
  close: <path d="m5 5 14 14M19 5 5 19" />,
};
function SymbolIcon({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  );
}

function ProductTile({ item, index }: { item: Item; index: number }) {
  const material = [item.metal, item.purity].filter(Boolean).join(" ");
  return (
    <article className="catalog-card">
      <Link
        className="catalog-product-button"
        data-list="catalog"
        data-item-id={item.id}
        data-item-name={item.name}
        data-category={item.category}
        data-price={item.price ?? undefined}
        href={productUrl(item.slug)}
        prefetch={false}
      >
        <div className="catalog-product-image" data-source={item.image}>
          <Image
            src={productImage(item.image, "preview")}
            alt={item.name}
            width={600}
            height={600}
            loading={index < 4 ? "eager" : "lazy"}
          />
        </div>
        <div className="catalog-product-info">
          <h2>{item.name}</h2>
          <p className="catalog-material">{material}</p>
          <p className="catalog-product-price">{money(item.price)}</p>
        </div>
      </Link>
    </article>
  );
}

export default function CatalogClient({ products }: { products: Item[] }) {
  const search = useSyncExternalStore(
    subscribe,
    () => location.search,
    () => "",
  );
  const params = new URLSearchParams(search);
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 761px)");
    const close = () => {
      if (wide.matches) dialog.current?.close();
    };
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  const rawSort = params.get("sort") ?? "";
  const sort = Object.hasOwn(sorts, rawSort) ? (rawSort as keyof typeof sorts) : "curated";
  const query = params.get("q") ?? "";
  const priceValue = (key: string) => {
    const value = params.get(key) || "";
    return /^\d{1,12}$/.test(value) ? value : "";
  };
  const min = priceValue("min");
  const max = priceValue("max");
  const priceActive = Boolean(min || max);
  const invalid = Boolean(min && max && Number(min) > Number(max));
  const prices = products.flatMap((p) => (p.price == null ? [] : [p.price]));
  const floor = prices.length ? Math.min(...prices) : 0;
  const ceiling = Math.max(0, ...prices);
  const groups: { key: Key; label: string; options: Map<string, string> }[] = [
    { key: "metal", label: "Металл", options: new Map(products.map((p) => [p.metal, p.metal])) },
    {
      key: "category",
      label: "Категория",
      options: new Map(products.map((p) => [p.categoryCode, p.category])),
    },
    {
      key: "stone",
      label: "Вставка",
      options: new Map(products.flatMap((p) => p.stone.map((s) => [s, s] as const))),
    },
  ];
  const selected = (key: Key) =>
    [...new Set(params.getAll(key))].filter((value) =>
      groups.find((g) => g.key === key)?.options.has(value),
    );
  const filters = {
    metal: selected("metal"),
    category: selected("category"),
    stone: selected("stone"),
  };
  const toggle = (key: Key, value: string) => {
    const values = filters[key];
    update({
      [key]: values.includes(value) ? values.filter((v) => v !== value) : [...values, value],
    });
  };
  function includes(item: Item, key: Key, value: string) {
    if (key === "stone") return item.stone.includes(value);
    return (key === "category" ? item.categoryCode : item.metal) === value;
  }
  function accepts(item: Item, skip?: Key) {
    if (query && !matches(item.searchText, query)) return false;
    if (
      priceActive &&
      (item.price === null ||
        (min && item.price < Number(min)) ||
        (max && item.price > Number(max)))
    )
      return false;
    return groups.every(
      ({ key }) =>
        key === skip ||
        !filters[key].length ||
        filters[key].some((value) => includes(item, key, value)),
    );
  }
  const results = products.filter((item) => accepts(item));
  if (sort !== "curated")
    results.sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name, "ru");
      if (sort === "popular") return a.rank - b.rank;
      return comparePrices(a.price, b.price, sort === "price-high");
    });
  const tags = groups.flatMap(({ key, options }) =>
    filters[key].map((value) => ({
      id: key + value,
      label: options.get(value)!,
      remove: () => toggle(key, value),
    })),
  );
  if (priceActive)
    tags.push({
      id: "price",
      label: [min && "от " + money(Number(min)), max && "до " + money(Number(max))]
        .filter(Boolean)
        .join(" "),
      remove: () => update({ min: "", max: "" }),
    });
  if (query) tags.push({ id: "q", label: "«" + query + "»", remove: () => update({ q: "" }) });

  function facet({ key, label, options }: (typeof groups)[number]) {
    if (!options.size) return null;
    return (
      <details key={key} className="catalog-facet">
        <summary>
          {label}
          {filters[key].length > 0 && <small>({filters[key].length})</small>}
        </summary>
        <div className="catalog-options">
          {[...options].map(([value, name]) => {
            const checked = filters[key].includes(value);
            const count = products.filter((p) => accepts(p, key) && includes(p, key, value)).length;
            return (
              <label key={value}>
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={!checked && !count}
                  onChange={() => toggle(key, value)}
                />
                <span>{name}</span>
                <small>{count}</small>
              </label>
            );
          })}
        </div>
      </details>
    );
  }

  function priceField(key: "min" | "max", value: string, label: string, placeholder: number) {
    return (
      <label>
        {label}, ₸
        <input
          type="text"
          inputMode="numeric"
          maxLength={12}
          placeholder={String(placeholder)}
          value={value}
          aria-invalid={invalid}
          onChange={(e) => update({ [key]: e.target.value.replace(/\D/g, "") })}
        />
      </label>
    );
  }
  const filterPanel = (
    <>
      {facet(groups[0])}
      {facet(groups[1])}
      {facet(groups[2])}
      {prices.length > 0 && (
        <details className="catalog-facet">
          <summary>Цена{priceActive && <small>(1)</small>}</summary>
          <div className="catalog-amounts">
            {priceField("min", min, "От", floor)}
            {priceField("max", max, "До", ceiling)}
          </div>
          {ceiling > floor && (
            <div className="catalog-range">
              <span aria-hidden="true">От</span>
              <input
                type="range"
                min={floor}
                max={ceiling}
                step={1000}
                aria-label="Минимальная цена"
                value={min || floor}
                onChange={(e) => update({ min: e.target.value })}
              />
              <span aria-hidden="true">До</span>
              <input
                type="range"
                min={floor}
                max={ceiling}
                step={1000}
                aria-label="Максимальная цена"
                value={max || ceiling}
                onChange={(e) => update({ max: e.target.value })}
              />
            </div>
          )}
          {invalid && <p role="alert">Минимальная цена выше максимальной.</p>}
        </details>
      )}
    </>
  );

  return (
    <main className="catalog-page">
      <div className="catalog-inner">
        <h1 className="catalog-sr-only">Каталог ювелирных украшений</h1>
        <div className="catalog-toolbar">
          <button
            type="button"
            className="catalog-mobile-toggle"
            aria-haspopup="dialog"
            onClick={() => dialog.current?.showModal()}
          >
            <SymbolIcon name="filter" />
            Фильтры
          </button>
          <p role="status" className="catalog-count" data-count={results.length}>
            {countLabel(results.length)}
          </p>
          <div className="catalog-actions">
            <button
              type="button"
              aria-label="Поиск по каталогу"
              aria-expanded={searchOpen}
              onClick={() => {
                setSearchOpen(!searchOpen);
                if (!searchOpen) requestAnimationFrame(() => input.current?.focus());
              }}
            >
              <SymbolIcon name={searchOpen ? "close" : "search"} />
            </button>
            <CatalogSort
              value={sort}
              options={sorts}
              onChange={(value) => update({ sort: value === "curated" ? "" : value })}
            />
          </div>
        </div>

        {searchOpen && (
          <div className="catalog-search" data-clarity-mask="true">
            <SymbolIcon name="search" />
            <input
              ref={input}
              type="search"
              aria-label="Найти украшение"
              placeholder="Найти украшение"
              value={query}
              onChange={(e) => update({ q: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.preventDefault();
                  setSearchOpen(false);
                }
                if (e.key === "Enter") {
                  e.preventDefault();
                  setSearchOpen(false);
                }
              }}
            />
          </div>
        )}
        {tags.length > 0 && (
          <div className="catalog-tags" data-clarity-mask="true">
            {tags.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-label={"Убрать фильтр " + t.label}
                onClick={t.remove}
              >
                {t.label}
                <SymbolIcon name="close" />
              </button>
            ))}
            <button type="button" className="catalog-reset" onClick={reset}>
              Сбросить всё
            </button>
          </div>
        )}
        <div className="catalog-layout">
          <aside id="catalog-sidebar" aria-label="Фильтры">
            {filterPanel}
          </aside>
          <section aria-label="Украшения">
            <div className="catalog-products">
              {results.map((item, index) => (
                <ProductTile key={item.id} item={item} index={index} />
              ))}
            </div>
            {!results.length && (
              <div className="catalog-empty">
                <h2>Ничего не найдено</h2>
                <p>
                  {invalid
                    ? "Проверьте диапазон цен."
                    : "Попробуйте изменить фильтры или поисковый запрос."}
                </p>
                {tags.length > 0 && (
                  <button type="button" onClick={reset}>
                    Сбросить фильтры
                  </button>
                )}
              </div>
            )}
          </section>
        </div>
        <dialog
          ref={dialog}
          className="catalog-drawer"
          aria-label="Фильтры"
          onClick={(e) => {
            if (e.target === e.currentTarget) dialog.current?.close();
          }}
        >
          <div>
            <header>
              <h2>Фильтры</h2>
              <button
                type="button"
                aria-label="Закрыть фильтры"
                onClick={() => dialog.current?.close()}
              >
                <SymbolIcon name="close" />
              </button>
            </header>
            <div className="catalog-drawer-body">{filterPanel}</div>
            <footer>
              <button type="button" disabled={!tags.length} onClick={reset}>
                Сбросить всё
              </button>
              <button type="button" onClick={() => dialog.current?.close()}>
                Показать {countLabel(results.length)}
              </button>
            </footer>
          </div>
        </dialog>
      </div>
    </main>
  );
}
