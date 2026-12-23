import type { Metadata } from "next";
import contacts from "@/data/contacts.json";

function readOrigin() {
  const value = process.env.SITE_URL?.trim();
  if (!value) return "";
  const url = new URL(value);
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.port ||
    url.pathname !== "/" ||
    url.search ||
    url.hash ||
    !url.hostname.includes(".") ||
    /\.(example|invalid|test|localhost)$/.test(url.hostname)
  ) {
    throw new Error("В SITE_URL укажи действующий HTTPS-домен без пути и параметров.");
  }
  return url.origin;
}
export const origin = readOrigin();
export const absolute = (path: string) => (origin ? origin + path : undefined);

export function pageMeta(
  path: string,
  title: string,
  description: string,
  image = "/assets/about/story2.jpg",
  alt = "Украшения AYANA",
): Metadata {
  if (!origin) return { title, description, robots: { index: false, follow: false } };
  const url = origin + path;
  const images = [{ url: origin + image, alt }];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: "AYANA",
      locale: "ru_KZ",
      type: "website",
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export function structured(...nodes: object[]) {
  if (!origin) return null;
  const data = { "@context": "https://schema.org", "@graph": nodes };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export const brandId = origin + "/#organization";
export function brand() {
  return {
    "@type": "Organization",
    "@id": brandId,
    name: "AYANA",
    url: origin + "/",
    logo: origin + "/assets/ayanalogo.png",
    sameAs: contacts.instagramUrl ? [contacts.instagramUrl] : undefined,
    email: contacts.email || undefined,
    telephone: contacts.whatsappNumber || undefined,
  };
}

export function breadcrumbs(...links: [string, string][]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [["Главная", "/"], ...links].map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: origin + path,
    })),
  };
}
