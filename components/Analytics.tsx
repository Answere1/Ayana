"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import styles from "./Analytics.module.css";

type IDs = { origin: string; ga: string; clarity: string };
type Choice = "yes" | "no";
type Params = Record<string, unknown>;
type Command = (...args: unknown[]) => void;
type Browser = Window & {
  dataLayer?: unknown[];
  gtag?: Command;
  clarity?: Command & { q?: unknown[] };
};
let storageKey = "ayana:jewelry:analytics:v1";
const changed = "ayana:analytics-change";
const settings = "ayana:analytics-settings";
let temporary: Choice | undefined;
let current: Choice | "ask" | "off" = "off";
let running = false;

function subscribe(listener: () => void) {
  window.addEventListener(changed, listener);
  return () => window.removeEventListener(changed, listener);
}
function snapshot() {
  return current;
}
function initial() {
  return "off" as const;
}
function publish(choice: typeof current) {
  current = choice;
  window.dispatchEvent(new Event(changed));
}
function readChoice() {
  try {
    const stored = temporary ?? localStorage.getItem(storageKey);
    return stored === "yes" || stored === "no" ? stored : "ask";
  } catch {
    return temporary ?? "ask";
  }
}
function script(id: string, url: string) {
  if (document.getElementById(id)) return;
  const el = document.createElement("script");
  el.id = id;
  el.async = true;
  el.src = url;
  el.referrerPolicy = "strict-origin";
  document.head.appendChild(el);
}

const deniedAds = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };
// Для атрибуции оставляем только явно разрешённые метки. Запрос q не передаём.
function campaign() {
  const query = new URLSearchParams(location.search);
  const values: Record<string, string> = {};
  for (const key of ["source", "medium", "campaign", "content", "id"]) {
    const value = query.get("utm_" + key);
    if (value && /^[a-zA-Z0-9_.-]{1,80}$/.test(value)) {
      values[key === "campaign" ? "campaign_name" : "campaign_" + key] = value;
    }
  }
  return values;
}

function enable({ ga, clarity }: IDs) {
  if (running) return;
  const w = window as Browser;
  if (ga) {
    w.dataLayer ??= [];
    // Google tag ожидает объект arguments.
    w.gtag = function () {
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments);
    };
    w.gtag("consent", "default", { ...deniedAds, analytics_storage: "denied" });
    w.gtag("consent", "update", { ...deniedAds, analytics_storage: "granted" });
    w.gtag("js", new Date());
    w.gtag("config", ga, {
      ...campaign(),
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_prefix: "ayj",
      cookie_domain: "none",
      page_location: location.origin + location.pathname,
      page_referrer: referrer(),
    });
    script("ayana-ga", "https://www.googletagmanager.com/gtag/js?id=" + ga);
  }
  if (clarity) {
    const queue: NonNullable<Browser["clarity"]> = function (...args: unknown[]) {
      (queue.q ??= []).push(args);
    };
    w.clarity = queue;
    queue("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });
    script("ayana-clarity", "https://www.clarity.ms/tag/" + clarity);
  }
  running = true;
}
function disable({ ga, clarity }: IDs) {
  if (!running) return;
  running = false;
  const w = window as Browser;
  if (ga) {
    Reflect.set(window, "ga-disable-" + ga, true);
    w.gtag?.("consent", "update", { ...deniedAds, analytics_storage: "denied" });
  }
  if (clarity) w.clarity?.("consentv2", { ad_Storage: "denied", analytics_Storage: "denied" });
  for (const pair of document.cookie.split(";")) {
    const key = pair.split("=")[0].trim();
    if (!/^(ayj_?ga(_.*)?|_clck|_clsk)$/.test(key)) continue;
    const expire = key + "=; Max-Age=0; Path=/";
    document.cookie = expire;
    for (let parts = location.hostname.split("."); parts.length > 1; parts = parts.slice(1)) {
      document.cookie = expire + "; Domain=" + parts.join(".");
    }
  }
  // Завершаем работу уже загруженных сторонних скриптов.
  location.reload();
}
function referrer() {
  try {
    const url = new URL(document.referrer);
    return url.origin === location.origin ? url.origin + url.pathname : url.origin + "/";
  } catch {
    return "";
  }
}

function emit(name: string, params: Params = {}) {
  if (!running || current !== "yes") return;
  const w = window as Browser;
  w.gtag?.("event", name, { page_location: location.origin + location.pathname, ...params });
  if (name !== "page_view") w.clarity?.("event", name);
}

function item(node: HTMLElement) {
  const d = node.dataset;
  return {
    item_id: d.product || d.itemId,
    item_name: d.name || d.itemName,
    item_brand: "AYANA",
    ...(d.category ? { item_category: d.category } : {}),
    ...(d.price ? { price: Number(d.price) } : {}),
    quantity: 1,
  };
}
function itemParams(node: HTMLElement) {
  const product = item(node);
  return {
    items: [product],
    item_id: product.item_id,
    ...(product.price != null ? { currency: "KZT", value: product.price } : {}),
  };
}
function onClick(e: MouseEvent) {
  if (!(e.target instanceof Element)) return;
  const node = e.target.closest<HTMLElement>("a,button");
  if (!node) return;
  const product = document.querySelector<HTMLElement>("main[data-product]");
  if (node.dataset.favorite && product && node.getAttribute("aria-pressed") === "false") {
    emit("add_to_wishlist", itemParams(product));
  }
  if (node.matches("button[aria-label^='Увеличить фото']") && product) {
    emit("photo_zoom", { item_id: product.dataset.product });
  }
  if (node.dataset.list) {
    emit("select_item", { item_list_id: node.dataset.list, items: [item(node)] });
  }
  if (!(node instanceof HTMLAnchorElement)) return;
  const host = node.hostname;
  if (host === "wa.me") {
    emit(
      "whatsapp_click",
      product
        ? {
            item_id: product.dataset.product,
            item_name: product.dataset.name,
            source_page: "product",
          }
        : { source_page: "contacts" },
    );
  } else if (node.protocol === "tel:") emit("phone_click");
  else if (node.protocol === "mailto:") emit("email_click");
  else if (host === "instagram.com" || host === "www.instagram.com") emit("instagram_click");
  else if (host === "www.google.com" && node.pathname.startsWith("/maps")) emit("map_click");
}

function catalogEvents() {
  let old = new URLSearchParams(location.search);
  let timer = 0;
  function update() {
    const next = new URLSearchParams(location.search);
    const keys = ["q", "metal", "stone", "category", "min", "max", "sort"];
    const key = keys.find((k) => next.getAll(k).join("|") !== old.getAll(k).join("|"));
    old = next;
    clearTimeout(timer);
    if (!key) return;
    timer = window.setTimeout(
      () => {
        const result_count = Number(
          document.querySelector<HTMLElement>(".catalog-count")?.dataset.count || 0,
        );
        if (key === "q") {
          if (next.get("q")?.trim()) emit("catalog_search", { result_count });
        } else if (key === "sort") {
          const by = next.get("sort") || "curated";
          if (["popular", "price-low", "price-high", "curated", "name"].includes(by))
            emit("sort_catalog", { sort_by: by });
        } else
          emit("filter_catalog", {
            filter_type: ["min", "max"].includes(key) ? "price" : key,
            result_count,
          });
      },
      key === "q" ? 800 : 350,
    );
  }
  window.addEventListener("ayana:catalog-change", update);
  return () => {
    clearTimeout(timer);
    window.removeEventListener("ayana:catalog-change", update);
  };
}

export function AnalyticsSettings() {
  const choice = useSyncExternalStore(subscribe, snapshot, initial);
  if (choice === "off") return null;
  return (
    <button
      type="button"
      className={styles.settings}
      onClick={() => window.dispatchEvent(new Event(settings))}
    >
      Настройки аналитики ·{" "}
      {choice === "yes" ? "включена" : choice === "no" ? "выключена" : "выбрать"}
    </button>
  );
}

export function Analytics({ origin, ga, clarity }: IDs) {
  const path = usePathname();
  const choice = useSyncExternalStore(subscribe, snapshot, initial);
  const [editing, setEditing] = useState(false);
  const previous = useRef("");
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    if (
      !origin ||
      origin !== location.origin ||
      (!ga && !clarity) ||
      process.env.NODE_ENV !== "production"
    )
      return;
    storageKey = "ayana:jewelry:analytics:v1:" + ga + ":" + clarity;
    function sync() {
      const saved = readChoice();
      publish(saved);
      if (saved !== "yes") disable({ origin, ga, clarity });
    }
    function open() {
      setEditing(true);
      requestAnimationFrame(() => panel.current?.focus());
    }
    function storage(e: StorageEvent) {
      if (e.key === storageKey || e.key === null) {
        temporary = undefined;
        sync();
      }
    }
    sync();
    window.addEventListener("storage", storage);
    window.addEventListener("pageshow", sync);
    window.addEventListener(settings, open);
    return () => {
      window.removeEventListener("storage", storage);
      window.removeEventListener("pageshow", sync);
      window.removeEventListener(settings, open);
    };
  }, [origin, ga, clarity]);
  useEffect(() => {
    if (choice !== "yes" || origin !== location.origin) return;
    enable({ origin, ga, clarity });
    const url = origin + location.pathname;
    if (previous.current !== url) {
      const w = window as Browser;
      const context = {
        page_location: url,
        page_referrer: previous.current || referrer(),
        page_title: document.title,
      };
      w.gtag?.("set", context);
      emit("page_view", context);
      previous.current = url;
      const product = document.querySelector<HTMLElement>("main[data-product]");
      if (product) emit("view_item", itemParams(product));
      if (path.replace(/\/$/, "") === "/catalog") {
        const items = Array.from(document.querySelectorAll<HTMLElement>('[data-list="catalog"]'))
          .slice(0, 200)
          .map(item);
        if (items.length) emit("view_item_list", { item_list_id: "catalog", items });
      }
    }
    document.addEventListener("click", onClick, true);
    const stop = catalogEvents();
    return () => {
      document.removeEventListener("click", onClick, true);
      stop();
    };
  }, [path, choice, origin, ga, clarity]);

  function decide(value: Choice) {
    try {
      localStorage.setItem(storageKey, value);
      temporary = undefined;
    } catch {
      temporary = value;
    }
    setEditing(false);
    publish(value);
    if (value === "no") disable({ origin, ga, clarity });
  }
  if (choice === "off" || (!editing && choice !== "ask")) return null;
  return (
    <aside className={styles.panel} ref={panel} tabIndex={-1} aria-label="Настройки аналитики">
      <p>
        Разрешить{" "}
        {ga && clarity
          ? "Google Analytics и Microsoft Clarity"
          : ga
            ? "Google Analytics"
            : "Microsoft Clarity"}{" "}
        собирать статистику посещений{clarity ? " и записывать взаимодействия на сайте" : ""} с
        помощью cookie? <a href="/about/#privacy">Подробнее</a>
      </p>
      <div>
        <button type="button" onClick={() => decide("no")}>
          Отказаться
        </button>
        <button type="button" onClick={() => decide("yes")}>
          Разрешить
        </button>
      </div>
    </aside>
  );
}
