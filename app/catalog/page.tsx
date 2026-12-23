import { pageMeta, structured, breadcrumbs, origin } from "@/lib/seo";
import { productUrl } from "@/lib/catalog";
import { cards, products } from "@/data/catalog";
import CatalogClient from "./CatalogClient";
import "./module-catalog.css";

export const metadata = pageMeta(
  "/catalog/",
  "Каталог украшений AYANA — золотые кольца и серьги",
  "Сравните кольца и серьги AYANA по металлу, камню и цене в тенге. Фотографии, характеристики и консультация в WhatsApp.",
);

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
  return (
    <>
      {structured(
        {
          "@type": "CollectionPage",
          name: "Каталог украшений AYANA",
          url: origin + "/catalog/",
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: items.length,
            itemListElement: items.map((item, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: item.name,
              url: origin + productUrl(item.slug),
            })),
          },
        },
        breadcrumbs(["Каталог", "/catalog/"]),
      )}
      <CatalogClient products={items} />
    </>
  );
}
