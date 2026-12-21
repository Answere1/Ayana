import type { MetadataRoute } from "next";
import { products } from "@/data/catalog";
import { productUrl } from "@/lib/catalog";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/catalog/", "/about/", ...products.map((p) => productUrl(p.slug))].map((path) => ({
    url: "https://ayana.kz" + path,
  }));
}
