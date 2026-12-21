export interface Stone {
  type: string;
  /** Суммарная масса этой группы камней в каратах. */
  carat: number | null;
  origin: string | null;
  quantity: number | null;
  cut: string | null;
  color: string | null;
  clarity: string | null;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  collection: string | null;
  price: number | null;
  oldPrice: number | null;
  metal: { type: string; purity: number | null; weight: number | null };
  stones: Stone[];
  images: string[];
  description: string;
  sizes: number[];
  featured: boolean;
  featuredOrder: number | null;
  isNew: boolean;
  published: boolean;
  rank: number;
}

export type SearchItem = Pick<Product, "id" | "name" | "slug"> & { searchText: string };

export type CatalogCard = SearchItem &
  Pick<Product, "rank" | "price" | "description"> & {
    category: string;
    metal: string;
    stone: string[];
    image: string;
  };
