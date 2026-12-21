import type { Product, CatalogCard, SearchItem, Stone } from "@/types/product";
import rings from "./products/rings.json";
import earrings from "./products/earrings.json";
import bracelets from "./products/bracelets.json";
import necklaces from "./products/necklaces.json";
import categories from "./categories.json";
import collections from "./collections.json";
import labels from "./labels.json";

const categoryNames: Record<string, string> = categories;
const collectionNames: Record<string, string> = collections;
const metals: Record<string, string> = labels.metals;
const stones: Record<string, string> = labels.stones;
const origins: Record<string, string> = labels.origin;

const source: Product[] = [...rings, ...earrings, ...bracelets, ...necklaces];
export const products = source.filter((p) => p.published).sort((a, b) => a.rank - b.rank);
export const featuredProducts = products
  .filter((p) => p.featured)
  .sort((a, b) => (a.featuredOrder ?? Infinity) - (b.featuredOrder ?? Infinity));

export const getProductBySlug = (slug: string) => products.find((p) => p.slug === slug);
export const getProductsByCategory = (category: string) =>
  products.filter((p) => p.category === category);
export const categoryName = (p: Product) => categoryNames[p.category];
export const collectionName = (p: Product) => (p.collection ? collectionNames[p.collection] : null);
export const metalName = (p: Product) => metals[p.metal.type];
export const stoneName = (s: Stone) => stones[s.type];
export const stoneOrigin = (s: Stone) => (s.origin ? origins[s.origin] : null);
export const carats = (s: Stone) =>
  s.carat === null ? null : s.carat.toLocaleString("ru-RU") + " кт";

export const cards: CatalogCard[] = products.map((p) => ({
  id: p.id,
  slug: p.slug,
  name: p.name,
  rank: p.rank,
  price: p.price,
  image: p.images[0],
  description: p.description,
  category: categoryName(p),
  metal: metalName(p),
  stone: p.stones.map(stoneName),
  searchText: [
    p.id,
    p.name,
    categoryName(p),
    collectionName(p),
    metalName(p),
    p.metal.purity,
    ...p.stones.flatMap((s) => [stoneName(s), stoneOrigin(s), s.cut, s.color, s.clarity]),
  ].join(" "),
}));

export const searchItems: SearchItem[] = cards.map(({ id, slug, name, searchText }) => ({
  id,
  slug,
  name,
  searchText,
}));
