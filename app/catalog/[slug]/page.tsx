import { productImage } from "@/lib/product-images";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  carats,
  categoryName,
  collectionName,
  getProductBySlug,
  metalName,
  products,
  stoneName,
  stoneOrigin,
} from "@/data/catalog";
import contacts from "@/data/contacts.json";
import { money, productUrl } from "@/lib/catalog";
import { FavoriteButton } from "@/components/ProductFavorites";
import Gallery from "./Gallery";
import type { Product } from "@/types/product";
import styles from "./product.module.css";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}

async function resolveProduct({ params }: Props) {
  const product = getProductBySlug((await params).slug);
  if (!product) notFound();
  return product;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const p = await resolveProduct(props);
  const url = "https://ayana.kz" + productUrl(p.slug);
  return {
    title: p.name + " — AYANA",
    description: p.description,
    alternates: { canonical: url },
    openGraph: {
      title: p.name,
      description: p.description,
      url,
      images: ["https://ayana.kz" + productImage(p.images[0], "detail")],
    },
  };
}

function specifications(product: Product) {
  const rows: [string, string][] = [];
  const add = (label: string, value: string | null | undefined) => {
    if (value?.trim()) rows.push([label, value]);
  };
  const { metal, sizes, stones } = product;
  add("Металл", metalName(product));
  if (metal.purity != null) add("Проба", String(metal.purity));
  if (metal.weight != null) add("Вес изделия", metal.weight.toLocaleString("ru-RU") + " г");
  for (const [index, stone] of stones.entries()) {
    const origin = stoneOrigin(stone);
    const title = stoneName(stone);
    const fullName = origin ? origin + " " + title.toLocaleLowerCase("ru-RU") : title;
    const parts = [
      fullName,
      stone.quantity != null ? stone.quantity + " шт." : null,
      carats(stone),
    ];
    add(
      stones.length > 1 ? "Вставка " + (index + 1) : "Вставка",
      parts.filter(Boolean).join(" · "),
    );
    add("Огранка", stone.cut);
    add("Цвет", stone.color);
    add("Чистота", stone.clarity);
  }
  add("Размеры", sizes.map((n) => n.toLocaleString("ru-RU")).join(" · "));
  add("Коллекция", collectionName(product));
  return rows;
}

export default async function ProductPage(props: Props) {
  const p = await resolveProduct(props);
  const url = "https://ayana.kz" + productUrl(p.slug);
  const question =
    p.price === null ? "Подскажите цену и наличие." : "Подскажите, есть ли украшение в наличии?";
  const message = `Здравствуйте! Меня интересует «${p.name}». ${question}\n${url}`;
  const whatsapp =
    "https://wa.me/" +
    contacts.whatsappNumber.replace(/\D/g, "") +
    "?text=" +
    encodeURIComponent(message);
  const related = products
    .filter((item) => item.id !== p.id && item.category === p.category)
    .sort((a, b) => {
      const score = (item: typeof p) =>
        item.stones.filter((s) => p.stones.some((t) => t.type === s.type)).length;
      return score(b) - score(a);
    })
    .slice(0, 3);

  const rows = specifications(p);
  const photos = p.images.map((source) => ({
    source,
    detail: productImage(source, "detail"),
    preview: productImage(source, "preview"),
  }));

  return (
    <main className={styles.page}>
      <div className={styles.inner}>
        <nav aria-label="Категория" className={styles.trail}>
          <Link href={`/catalog/?category=${encodeURIComponent(p.category)}`}>
            <svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.35"
              aria-hidden="true"
            >
              <path d="M10 3.5 5.5 8l4.5 4.5" />
            </svg>
            {categoryName(p)}
          </Link>
        </nav>
        <article className={styles.layout}>
          <Gallery key={p.slug} name={p.name} photos={photos} />
          <div className={styles.info}>
            {p.isNew && <p className={styles.badge}>Новинка</p>}
            <div className={styles.title}>
              <h1>{p.name}</h1>
              <FavoriteButton id={p.id} />
            </div>
            <p className={styles.price}>
              {money(p.price)}
              {p.oldPrice != null && p.price != null && p.oldPrice > p.price && (
                <del>{money(p.oldPrice)}</del>
              )}
            </p>
            <a className={styles.contact} href={whatsapp} target="_blank" rel="noopener noreferrer">
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
                fill="none"
                aria-hidden="true"
              >
                <path d="M3 4h18v13H8l-5 4V4ZM7 8h10M7 11h10M7 14h6" />
              </svg>
              {p.price == null ? "Узнать цену в WhatsApp" : "Написать в WhatsApp"}
            </a>
            {p.description.trim() && (
              <section className={styles.description}>
                <h2>Описание изделия</h2>
                <p>{p.description}</p>
              </section>
            )}
            {rows.length > 0 && (
              <section className={styles.details}>
                <h2>Характеристики</h2>
                <dl>
                  {rows.map(([label, value], i) => (
                    <div key={i}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}
          </div>
        </article>
        {related.length > 0 && (
          <section className={styles.more}>
            <h2>Похожие украшения</h2>
            <div className={styles.related}>
              {related.map((item) => (
                <Link key={item.id} href={productUrl(item.slug)} prefetch={false}>
                  <div className={styles.preview} data-photo={item.images[0]}>
                    <Image
                      width={560}
                      height={560}
                      src={productImage(item.images[0], "preview")}
                      alt=""
                    />
                  </div>
                  <h3>{item.name}</h3>
                  <p>{money(item.price)}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
