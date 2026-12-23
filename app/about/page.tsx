import { AnalyticsSettings } from "@/components/Analytics";
import { pageMeta, structured, breadcrumbs, brand, origin, brandId } from "@/lib/seo";
import Link from "next/link";
import { PrivacyButton } from "@/components/Dialog";
import "./about-module.css";

export const metadata = pageMeta(
  "/about/",
  "О бренде AYANA — ювелирные украшения из Дубая",
  "Как создаются украшения AYANA, что входит в коллекцию и как выбрать и заказать кольцо или серьги.",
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
          AYANA — казахстанский ювелирный бренд, который основала Анеля Исмагамбетова. Наши
          украшения создают мастера в Дубае.
        </p>
        <p>
          В коллекции есть лаконичные кольца с одним камнем, серьги-пусеты и украшения с цветными
          вставками. Если выбираете между несколькими моделями, пришлите нам ссылки на них. Мы
          расскажем, чем отличаются камни и виды огранки, и поможем подобрать размер.
        </p>
        <p>
          На фотографиях украшения показаны крупным планом, чтобы можно было рассмотреть детали.
          Оттенки золота и камней могут немного отличаться в зависимости от освещения и настроек
          экрана.
        </p>
      </div>

      <div className="ayana-about-links">
        <details>
          <summary>Как заказать украшение</summary>
          <p>
            Откройте понравившееся изделие в <a href="/catalog/">каталоге</a> и нажмите кнопку
            WhatsApp под ценой. В сообщение уже добавлены название и ссылка на украшение. Отправьте
            его, чтобы уточнить наличие, стоимость и сроки. Если вы знаете свой размер кольца,
            укажите его в сообщении.
          </p>
        </details>
        <PrivacyButton />
        <AnalyticsSettings />
      </div>
      <div className="ayana-about-action" id="contacts">
        <Link href="/contacts/">Контакты</Link>
      </div>
    </main>
  );
}
