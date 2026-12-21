"use client";

import { productImage } from "@/lib/product-images";
import Image from "next/image";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import categories from "@/data/categories.json";
import type { CatalogCard } from "@/types/product";
import { comparePrices, matches, money, productUrl } from "@/lib/catalog";

type FilterKey = "category" | "metal" | "stone";
type Filters = Record<FilterKey, string[]>;
const emptyFilters: Filters = { category: [], metal: [], stone: [] };

function resultLabel(count: number) {
  const remainder = count % 100;
  const last = count % 10;
  return remainder >= 11 && remainder <= 14
    ? "изделий"
    : last === 1
      ? "изделие"
      : last >= 2 && last <= 4
        ? "изделия"
        : "изделий";
}

type CatalogProps = { products: CatalogCard[] };

export default function CatalogClient({ products }: CatalogProps) {
  return (
    <Suspense fallback={<CatalogGrid products={products} initialCategories={[]} />}>
      <CatalogFromUrl products={products} />
    </Suspense>
  );
}

function CatalogFromUrl({ products }: CatalogProps) {
  const params = useSearchParams();
  const codes = params.getAll("category");
  const selectedNames = Object.entries(categories)
    .filter(
      ([code, label]) => codes.includes(code) && products.some((item) => item.category === label),
    )
    .map(([, label]) => label);
  return <CatalogGrid products={products} initialCategories={selectedNames} />;
}

function writeCategories(names: string[]) {
  const url = new URL(window.location.href);
  url.searchParams.delete("category");
  for (const [code, name] of Object.entries(categories)) {
    if (names.includes(name)) url.searchParams.append("category", code);
  }
  window.history.replaceState(null, "", url);
}

function CatalogGrid({
  products,
  initialCategories,
}: CatalogProps & { initialCategories: string[] }) {
  const ceiling = Math.max(0, ...products.map((p) => p.price ?? 0));
  const groups = [
    { key: "category", title: "Категория", values: [...new Set(products.map((p) => p.category))] },
    { key: "metal", title: "Металл", values: [...new Set(products.map((p) => p.metal))] },
    { key: "stone", title: "Вставка", values: [...new Set(products.flatMap((p) => p.stone))] },
  ] as const;
  const [otherFilters, setFilters] = useState<Filters>(emptyFilters);
  const filters: Filters = { ...otherFilters, category: initialCategories };
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("popular");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [query, setQuery] = useState("");
  const [mobileFilters, setMobileFilters] = useState(false);
  const minimum = minPrice === "" ? 0 : Number(minPrice);
  const maximum = maxPrice === "" ? ceiling : Number(maxPrice);
  const priceFilter = minPrice !== "" || maxPrice !== "";
  function accepts(product: CatalogCard, skip?: FilterKey) {
    if (!matches(product.searchText, query)) return false;
    if (
      priceFilter &&
      (product.price === null || product.price < minimum || product.price > maximum)
    )
      return false;
    return groups.every(({ key }) => {
      const chosen = filters[key];
      if (key === skip || !chosen.length) return true;
      return key === "stone"
        ? chosen.some((stone) => product.stone.includes(stone))
        : chosen.includes(product[key]);
    });
  }
  const results = products
    .filter((p) => accepts(p))
    .sort((a, b) => {
      if (sort === "price-low" || sort === "price-high") {
        return comparePrices(a.price, b.price, sort === "price-high");
      }
      if (sort === "name") return a.name.localeCompare(b.name, "ru");
      return a.rank - b.rank;
    });
  const activeCount =
    Object.values(filters).flat().length + Number(minPrice !== "") + Number(maxPrice !== "");
  function toggle(key: FilterKey, value: string) {
    if (key === "category") {
      writeCategories(
        initialCategories.includes(value)
          ? initialCategories.filter((name) => name !== value)
          : [...initialCategories, value],
      );
      return;
    }
    setFilters((previous) => ({
      ...previous,
      [key]: previous[key].includes(value)
        ? previous[key].filter((item) => item !== value)
        : [...previous[key], value],
    }));
  }
  function reset() {
    writeCategories([]);
    setFilters(emptyFilters);
    setMinPrice("");
    setMaxPrice("");
    setQuery("");
  }

  return (
    <>
      <main className="catalog-page">
        <div className="catalog-layout">
          <aside
            className={`catalog-sidebar${mobileFilters ? " catalog-sidebar-open" : ""}`}
            id="catalog-filters"
            aria-label="Фильтры каталога"
          >
            <div className="catalog-filter-heading">
              <h2>Фильтры</h2>
              <button type="button" onClick={reset}>
                Сбросить
              </button>
            </div>
            {groups.map((group) => (
              <details className="catalog-filter-group" key={group.key} open>
                <summary>
                  {group.title}
                  <span aria-hidden="true">⌄</span>
                </summary>
                <div className="catalog-options">
                  {group.values.map((value) => {
                    const count = products.filter(
                      (product) =>
                        accepts(product, group.key) &&
                        (group.key === "stone"
                          ? product.stone.includes(value)
                          : product[group.key] === value),
                    ).length;
                    const disabled = !count && !filters[group.key].includes(value);
                    return (
                      <label key={value} className={disabled ? "catalog-option-disabled" : ""}>
                        <input
                          type="checkbox"
                          checked={filters[group.key].includes(value)}
                          disabled={disabled}
                          onChange={() => toggle(group.key, value)}
                        />
                        <span>
                          {value} <span className="catalog-option-count">({count})</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </details>
            ))}
            <details className="catalog-filter-group" open>
              <summary>
                Цена<span aria-hidden="true">⌄</span>
              </summary>
              <div className="catalog-price-inputs">
                <label>
                  <span className="catalog-sr-only">Цена от, тенге</span>
                  <input
                    type="number"
                    min="0"
                    max={ceiling}
                    placeholder="От"
                    value={minPrice}
                    onChange={(event) => setMinPrice(event.target.value)}
                  />
                </label>
                <label>
                  <span className="catalog-sr-only">Цена до, тенге</span>
                  <input
                    type="number"
                    min="0"
                    placeholder="До"
                    value={maxPrice}
                    onChange={(event) => setMaxPrice(event.target.value)}
                  />
                </label>
              </div>
              <div className="catalog-price-ranges">
                <label>
                  От: {money(minimum)}
                  <input
                    type="range"
                    min="0"
                    max={ceiling}
                    step="10000"
                    value={Math.min(Math.max(minimum, 0), ceiling)}
                    onChange={(event) => setMinPrice(event.target.value)}
                  />
                </label>
                <label>
                  До: {money(maximum)}
                  <input
                    type="range"
                    min="0"
                    max={ceiling}
                    step="10000"
                    value={Math.min(Math.max(maximum, 0), ceiling)}
                    onChange={(event) => setMaxPrice(event.target.value)}
                  />
                </label>
              </div>
              {minimum > maximum && (
                <p className="catalog-price-error" role="status">
                  Цена «от» превышает цену «до».
                </p>
              )}
            </details>
            <button
              className="catalog-apply-mobile"
              type="button"
              onClick={() => setMobileFilters(false)}
            >
              Показать {results.length} {resultLabel(results.length)}
            </button>
          </aside>

          <section className="catalog-content" aria-labelledby="catalog-title">
            <nav className="catalog-breadcrumbs" aria-label="Хлебные крошки">
              <Link href="/">Главная</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Каталог</span>
            </nav>
            <h1 id="catalog-title">Каталог</h1>
            <div className="catalog-toolbar">
              <p className="catalog-result-count" role="status">
                Найдено: {results.length} {resultLabel(results.length)}
              </p>
              <button
                type="button"
                className="catalog-filter-toggle"
                aria-expanded={mobileFilters}
                aria-controls="catalog-filters"
                onClick={() => setMobileFilters(!mobileFilters)}
              >
                Фильтры{activeCount > 0 ? ` (${activeCount})` : ""}
              </button>
              <div className="catalog-sort">
                <label htmlFor="catalog-sort">Сортировка:</label>
                <select
                  id="catalog-sort"
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                >
                  <option value="popular">По популярности</option>
                  <option value="price-low">Сначала дешевле</option>
                  <option value="price-high">Сначала дороже</option>
                  <option value="name">По названию</option>
                </select>
              </div>
              <div className="catalog-view" role="group" aria-label="Вид каталога">
                <button
                  type="button"
                  aria-label="Сетка"
                  aria-pressed={view === "grid"}
                  onClick={() => setView("grid")}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"
                      fill="currentColor"
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  aria-label="Список"
                  aria-pressed={view === "list"}
                  onClick={() => setView("list")}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M2 5h20M2 12h20M2 19h20" stroke="currentColor" fill="none" />
                  </svg>
                </button>
              </div>
            </div>
            <label className="catalog-search">
              <span className="catalog-sr-only">Поиск по каталогу</span>
              <input
                type="search"
                placeholder="Найти украшение"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            {activeCount > 0 && (
              <div className="catalog-active-filters">
                {groups.flatMap((group) =>
                  filters[group.key].map((value) => (
                    <button
                      type="button"
                      key={`${group.key}-${value}`}
                      onClick={() => toggle(group.key, value)}
                      aria-label={`Убрать фильтр ${value}`}
                    >
                      {value} <span aria-hidden="true">×</span>
                    </button>
                  )),
                )}
                <button type="button" onClick={reset}>
                  Сбросить всё
                </button>
              </div>
            )}
            <div className={`catalog-products${view === "list" ? " catalog-products-list" : ""}`}>
              {results.map((product, index) => (
                <article className={`catalog-card catalog-card--${product.id}`} key={product.id}>
                  <Link
                    href={productUrl(product.slug)}
                    className="catalog-product-button"
                    aria-label={`Подробнее: ${product.name}`}
                  >
                    <div className="catalog-product-image">
                      <Image
                        src={productImage(product.image, "preview")}
                        alt={product.name}
                        width={600}
                        height={480}
                        loading={index < 3 ? "eager" : "lazy"}
                      />
                    </div>
                    <div className="catalog-product-info">
                      <h2>{product.name}</h2>
                      <p className="catalog-product-price">{money(product.price)}</p>
                      <p className="catalog-product-detail">
                        {product.metal}, {product.stone.join(", ").toLocaleLowerCase("ru-RU")}
                      </p>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
            {!results.length && (
              <div className="catalog-empty">
                <h2>Ничего не найдено</h2>
                <p>Измените фильтры или поисковый запрос.</p>
                <button type="button" onClick={reset}>
                  Сбросить фильтры
                </button>
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
