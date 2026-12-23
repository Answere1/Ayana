import { AnalyticsSettings } from "@/components/Analytics";
import { pageMeta, structured, breadcrumbs, brand, origin, brandId } from "@/lib/seo";
import contacts from "@/data/contacts.json";
import { PrivacyButton } from "@/components/Dialog";
import "./about-module.css";

export const metadata = pageMeta(
  "/about/",
  "О бренде AYANA — ювелирные украшения из Дубая",
  "О ювелирном бренде AYANA, коллекции золотых украшений и работе мастеров в Дубае. Реквизиты продавца, телефон и электронная почта.",
);

export default function AboutPage() {
  return (
    <main className="ayana-about-page">
      {structured(
        brand(),
        {
          "@type": "AboutPage",
          url: origin + "/about/",
          name: "О бренде AYANA — ювелирные украшения из Дубая",
          about: { "@id": brandId },
        },
        breadcrumbs(["О нас", "/about/"]),
      )}
      <h1>О нас</h1>
      <div className="ayana-about-intro" id="story">
        <p>
          AYANA — казахстанский ювелирный бренд. Украшения для
          наших коллекций создают мастера в Дубае.
        </p>
        <p>
          В каталоге представлены золотые кольца и серьги с бриллиантами, сапфирами, рубинами и
          изумрудами. В карточке каждого изделия вы найдёте фотографии и характеристики. Если вам
          нужна помощь с выбором камня или размера кольца, напишите нам в WhatsApp.
        </p>
        <p>
          Мы снимаем украшения крупным планом, чтобы вы могли рассмотреть огранку камней и детали
          оправы. Оттенки золота и камней могут немного отличаться в зависимости от освещения и
          настроек экрана.
        </p>
      </div>

      <address id="contacts">
        <div>
          <p>Продавец: ИП «ИСМАГАМБЕТОВА А.Д.»</p>
          <p>Юридический адрес: г. Астана, ул. Бейбитшилик, дом 9</p>
        </div>
        <div>
          <p>
            Электронная почта: <a href={`mailto:${contacts.email}`}>{contacts.email}</a>
          </p>
          <p>
            Телефон:{" "}
            <a href={`tel:+${contacts.whatsappNumber.replace(/\D/g, "")}`}>
              {contacts.whatsappNumber}
            </a>
          </p>
        </div>
      </address>

      <div className="ayana-about-links">
        <PrivacyButton />
      </div>

      <div className="ayana-about-settings">
        <AnalyticsSettings />
        <details>
          <summary>Настройки аналитики · выключена</summary>
          <p>
            На этой версии сайта аналитика отключена. Статистика посещений не собирается с помощью
            Google Analytics и Microsoft Clarity.
          </p>
        </details>
      </div>
    </main>
  );
}
