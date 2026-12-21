import catalogImages from "@/data/catalog-images.json";

type Variants = { preview: string; detail: string };
const images: Record<string, Variants> = catalogImages;

// Если у новой фотографии ещё нет WebP, временно показываем исходный файл.
export function productImage(src: string, size: keyof Variants) {
  return images[src]?.[size] ?? src;
}
