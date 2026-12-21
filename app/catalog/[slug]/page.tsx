import { productImage } from "@/lib/product-images";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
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

  return (
    <>
      <Header />
      <main className={styles.page} id="top">
        <nav aria-label="Хлебные крошки" className={styles.trail}>
          <Link href="/">Главная</Link> / <Link href="/catalog/">Каталог</Link> / {categoryName(p)}
        </nav>
        <article className={styles.layout}>
          <div className={styles.photos}>
            {p.images.map((src, i) => (
              <a
                key={src}
                href={productImage(src, "detail")}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Увеличить фото ${i + 1}`}
              >
                <Image
                  src={productImage(src, "detail")}
                  alt={p.name}
                  width={1100}
                  height={950}
                  loading={i ? "lazy" : "eager"}
                />
              </a>
            ))}
          </div>
          <section className={styles.info}>
            <p className={styles.kicker}>
              {collectionName(p) || categoryName(p)}
              {p.isNew && " · Новинка"}
            </p>
            <h1>{p.name}</h1>
            <p className={styles.price}>
              {money(p.price)} {p.oldPrice && <del>{money(p.oldPrice)}</del>}
            </p>
            <a className={styles.contact} target="_blank" rel="noopener noreferrer" href={whatsapp}>
              {p.price === null ? "Узнать цену в WhatsApp" : "Уточнить наличие в WhatsApp"}
            </a>
            <p className={styles.copy}>{p.description}</p>
            <dl className={styles.specs}>
              <div>
                <dt>Металл</dt>
                <dd>
                  {metalName(p)}
                  {p.metal.purity && `, ${p.metal.purity} проба`}
                </dd>
              </div>
              {p.metal.weight && (
                <div>
                  <dt>Вес изделия</dt>
                  <dd>{p.metal.weight.toLocaleString("ru-RU")} г</dd>
                </div>
              )}
              {p.stones.map((stone, i) => (
                <div key={i}>
                  <dt>Вставка {p.stones.length > 1 ? i + 1 : ""}</dt>
                  <dd>
                    {[
                      stoneName(stone),
                      stoneOrigin(stone)?.toLowerCase(),
                      carats(stone),
                      stone.quantity && stone.quantity + " шт.",
                      stone.cut,
                      stone.color,
                      stone.clarity,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </dd>
                </div>
              ))}
              {p.sizes.length > 0 && (
                <div>
                  <dt>Размеры</dt>
                  <dd>{p.sizes.map((s) => s.toLocaleString("ru-RU")).join(" · ")}</dd>
                </div>
              )}
            </dl>
            <Link href="/catalog/" className={styles.back}>
              ← Вернуться в каталог
            </Link>
          </section>
        </article>
        {related.length > 0 && (
          <section className={styles.more}>
            <h2>Похожие украшения</h2>
            <div>
              {related.map((item) => (
                <Link key={item.id} href={productUrl(item.slug)} prefetch={false}>
                  <Image
                    width={450}
                    height={360}
                    src={productImage(item.images[0], "preview")}
                    alt={item.name}
                  />
                  <h3>{item.name}</h3>
                  <p>{money(item.price)}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
