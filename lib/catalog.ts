const amount = new Intl.NumberFormat("ru-RU");
export function money(price: number | null) {
  return price === null ? "Цена по запросу" : amount.format(price) + " ₸";
}

export function productUrl(slug: string) {
  return `/catalog/${slug}/`;
}

export function comparePrices(a: number | null, b: number | null, descending: boolean) {
  if (a === null) return b === null ? 0 : 1;
  if (b === null) return -1;
  return descending ? b - a : a - b;
}

function normalize(text: string) {
  return text
    .toLowerCase()
    .replaceAll("ё", "е")
    .replace(/[^а-яa-z0-9]+/g, " ")
    .trim();
}

const roots = [
  "сапфир",
  "бриллиант",
  "аквамарин",
  "топаз",
  "турмалин",
  "изумруд",
  "рубин",
  "пусет",
  "кольц",
  "серьг",
  "золот",
];

export function matches(text: string, query: string) {
  const source = normalize(text);
  return normalize(query)
    .split(" ")
    .every((word) => {
      if (["с", "из", "в", "и", "со"].includes(word)) return true;
      const root = roots.find((base) => word.startsWith(base));
      return source.includes(root ?? word);
    });
}
