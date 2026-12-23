import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = (path) => JSON.parse(readFileSync(join(root, "data", path + ".json"), "utf8"));
const categories = read("categories");
const catalogImages = read("catalog-images");
const collections = read("collections");
const labels = read("labels");
const ids = new Set();
const slugs = new Set();
let published = 0;
const positive = (n) => Number.isFinite(n) && n > 0;
const natural = (n) => Number.isInteger(n) && n > 0;
const nullable = (value, check) => value === null || check(value);
const nonempty = (value) => typeof value === "string" && value.trim().length > 0;
const key = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const imageErrors = [];
const caseWarnings = [];
let trackedFiles;

// В Windows локальный регистр имени иногда отличается от пути, сохранённого в Git.
function tracked() {
  if (trackedFiles !== undefined) return trackedFiles;
  try {
    const output = execFileSync("git", ["ls-files", "-z", "--", "public"], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      windowsHide: true,
      maxBuffer: 16 * 1024 * 1024,
    });
    trackedFiles = new Set(output.split("\0").filter(Boolean));
  } catch {
    trackedFiles = new Set();
  }
  return trackedFiles;
}

function verifyImage(path, location) {
  const fail = (message) => imageErrors.push(location + " — " + message);

  if (!nonempty(path) || !path.startsWith("/") || /[\\?#\x00]/.test(path)) {
    return fail("некорректный путь " + JSON.stringify(path));
  }

  const parts = path.slice(1).split("/");

  if (parts.some((part) => !part || part === "." || part === "..")) {
    return fail("некорректный путь " + path);
  }

  const actual = [];
  const folder = join(root, "public");

  for (const part of parts) {
    const dir = join(folder, ...actual);
    let names;

    try {
      names = readdirSync(dir);
    } catch {
      return fail("не удалось прочитать папку " + dir);
    }

    if (names.includes(part)) {
      actual.push(part);
      continue;
    }

    const candidates = names.filter((name) => name.toLowerCase() === part.toLowerCase());

    if (candidates.length > 1) {
      return fail("несколько вариантов имени " + candidates.join(", "));
    }

    if (!candidates.length) {
      const stem = part.replace(/\.[^.]+$/, "").toLowerCase();

      const similar = names.filter((n) => n.replace(/\.[^.]+$/, "").toLowerCase() === stem);

      const clue = similar.length ? " Похожее имя в этой папке — " + similar.join(", ") + "." : "";

      return fail("не найден public" + path + ". Проверь " + part + "." + clue);
    }

    actual.push(candidates[0]);
  }

  const diskPath = "/" + actual.join("/");

  if (!statSync(join(folder, ...actual), { throwIfNoEntry: false })?.isFile()) {
    return fail("ожидался файл public" + diskPath);
  }

  if (diskPath === path) return;

  const expected = "public" + path;
  const onDisk = "public" + diskPath;
  const direct = statSync(join(folder, ...parts), { throwIfNoEntry: false });
  const inGit = tracked();
  const pair = "JSON " + path + " | на диске " + diskPath;

  if (inGit.has(expected) && !inGit.has(onDisk)) {
    if (direct?.isFile()) {
      caseWarnings.push(location + " — " + pair + ". Путь из JSON доступен и совпадает с Git.");
      return;
    }

    return fail(
      pair + ". Имя в Git совпадает с JSON. Переименуй локальный файл через временное имя.",
    );
  }

  fail(pair + ". Сверь путь в images с именем файла, включая регистр букв.");
}

const files = ["rings", "earrings", "bracelets", "necklaces"];

assert.deepEqual(
  Object.keys(categories).sort(),
  [...files].sort(),
  "Сверь categories.json и список файлов каталога",
);

assert.deepEqual(
  readdirSync(join(root, "data", "products"))
    .filter((f) => f.endsWith(".json"))
    .sort(),
  files.map((f) => f + ".json").sort(),
  "Есть неподключённые или отсутствующие файлы категорий",
);

for (const category of files) {
  const file = "products/" + category;
  const rows = read(file);

  assert(Array.isArray(rows), file + " должен содержать массив");

  for (const p of rows) {
    const check = (ok, msg) => assert(ok, file + ".json / " + p.id + " — " + msg);

    check(p.category === category, "проверь category");

    check(nonempty(p.id) && !ids.has(p.id), "пустой или повторный id");

    check(
      nonempty(p.slug) && key.test(p.slug) && !slugs.has(p.slug),
      "некорректный или повторный slug",
    );

    ids.add(p.id);
    slugs.add(p.slug);

    check(nonempty(p.name) && nonempty(p.description), "добавь название и описание");

    check(
      nullable(p.collection, (c) => Object.hasOwn(collections, c)),
      "неизвестная коллекция",
    );

    check(nullable(p.price, natural), "price должен быть положительным целым числом или null");

    check(
      nullable(p.oldPrice, (n) => natural(n) && p.price !== null && n > p.price),
      "проверь oldPrice",
    );

    check(
      ["published", "featured", "isNew"].every((k) => typeof p[k] === "boolean"),
      "проверь флаги",
    );

    check(
      Number.isInteger(p.rank) && p.rank >= 0 && nullable(p.featuredOrder, natural),
      "проверь порядок",
    );

    check(Object.hasOwn(labels.metals, p.metal?.type), "неизвестный металл");

    check(
      nullable(p.metal.weight, positive) && nullable(p.metal.purity, natural),
      "проверь вес и пробу",
    );

    check(Array.isArray(p.sizes) && p.sizes.every(positive), "проверь размеры");

    check(Array.isArray(p.stones), "stones должен быть массивом");

    for (const s of p.stones) {
      check(Object.hasOwn(labels.stones, s.type), "неизвестный камень");

      check(
        nullable(s.origin, (k) => Object.hasOwn(labels.origin, k)),
        "неизвестное происхождение",
      );

      check(
        nullable(s.carat, positive) && nullable(s.quantity, natural),
        "проверь вес или количество камней",
      );

      check(
        [s.cut, s.color, s.clarity].every((v) => nullable(v, nonempty)),
        "проверь характеристики камня",
      );
    }

    check(Array.isArray(p.images), "images должен быть массивом");

    if (!p.published) continue;

    const location = "data/" + file + ".json / " + p.id;

    if (!p.images.length) {
      imageErrors.push(location + " — нет главной фотографии");
    }

    for (const source of p.images) {
      // Путь из JSON служит ключом для двух вариантов изображения.
      // Исходник нужен только для тех размеров, у которых нет замены.

      const variants = catalogImages[source];
      const preview = variants?.preview ?? source;
      const detail = variants?.detail ?? source;

      if (preview === detail) {
        verifyImage(preview, location);
      } else {
        verifyImage(preview, location + " (превью)");
        verifyImage(detail, location + " (полное фото)");
      }
    }

    published++;
  }
}

if (caseWarnings.length) {
  console.warn("Различия в регистре имён (" + caseWarnings.length + ").");

  for (const warning of caseWarnings) {
    console.warn("  " + warning);
  }

  console.warn("Перед ручной загрузкой на хостинг сверь имена в out с путями из JSON.");
}

if (imageErrors.length) {
  console.error("Ошибки изображений (" + imageErrors.length + ").");

  for (const error of imageErrors) {
    console.error("  " + error);
  }

  process.exitCode = 1;
} else {
  console.log(`Каталог AYANA — опубликовано ${published}, черновиков ${ids.size - published}.`);
}
