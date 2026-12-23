import type { MetadataRoute } from "next";
import { products } from "@/data/catalog";
import { productUrl } from "@/lib/catalog";
import { productImage } from "@/lib/product-images";
import { origin } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!origin) return [];
  return [
    ...["/", "/catalog/", "/about/", "/contacts/"].map((path) => ({ url: origin + path })),
    ...products.map((p) => ({
      url: origin + productUrl(p.slug),
      images: p.images.map((src) => origin + productImage(src, "detail")),
    })),
  ];
}
