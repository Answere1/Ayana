import { cards } from "@/data/catalog";
import CatalogClient from "./CatalogClient";
import "./module-catalog.css";

export const metadata = {
  title: "Каталог ювелирных украшений — AYANA",
  description: "Кольца и серьги AYANA. Подберите украшение по металлу, вставкам и цене.",
  alternates: { canonical: "https://ayana.kz/catalog/" },
};

export default function CatalogPage() {
  return <CatalogClient products={cards} />;
}
