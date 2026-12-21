import { searchItems } from "@/data/catalog";
import { HeaderClient } from "./HeaderClient";

export function Header() {
  return <HeaderClient items={searchItems} />;
}
