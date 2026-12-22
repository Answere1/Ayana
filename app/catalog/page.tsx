import { cards, products } from "@/data/catalog";
import CatalogClient from "./CatalogClient";
import "./module-catalog.css";

export const metadata = {
  title: "Каталог ювелирных украшений — AYANA",
  description: "Кольца и серьги AYANA. Подберите украшение по металлу, вставкам и цене.",
  alternates: { canonical: "https://ayana.kz/catalog/" },
};

// Первые карточки в режиме «Выбор AYANA». Для порядка строго по rank оставь массив пустым.
const firstItems: string[] = [
  "cuchon-ring",
  "rubin-ring",
  "puset-studs",
  "royalsapphire-ring",
  "love",
  "emerald-ring",
];

export default function CatalogPage() {
  const byId = new Map(products.map((item) => [item.id, item]));
  const items = cards.map((card) => {
    const item = byId.get(card.id)!;
    return { ...card, purity: item.metal.purity, categoryCode: item.category };
  });
  const position = (id: string) => {
    const index = firstItems.indexOf(id);
    return index < 0 ? firstItems.length : index;
  };
  items.sort((a, b) => position(a.id) - position(b.id) || a.rank - b.rank);
  return <CatalogClient products={items} />;
}
