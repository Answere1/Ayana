// Проекция для существующей главной страницы. Источник данных — data/products/*.json.
import { productImage } from "@/lib/product-images";
import { featuredProducts, carats, stoneName } from "./catalog";
import { money, productUrl } from "@/lib/catalog";

export const products = featuredProducts.map((p) => ({
  id: p.id,
  href: productUrl(p.slug),
  // Сохраняем позиционирование фотографии по старому CSS-классу.
  imageClass: p.id === "turmaline" ? "laurence" : p.id,
  name: p.name,
  image: productImage(p.images[0], "preview"),
  price: money(p.price),
  detail: p.stones.map((s) => [stoneName(s), carats(s)].filter(Boolean).join(" ")).join(" · "),
}));

export type Product = (typeof products)[number];
