import { pageMeta, structured, breadcrumbs, brand, origin, brandId } from "@/lib/seo";
import contacts from "@/data/contacts.json";
import "../about/about-module.css";

export const metadata = pageMeta(
  "/contacts/",
  "Контакты AYANA в Астане — телефон и WhatsApp",
  "Свяжитесь с AYANA по телефону или в WhatsApp, уточните наличие украшения и договоритесь о встрече в Астане. Адрес и контакты бренда.",
);

export default function ContactsPage() {
  const phone = contacts.whatsappNumber.replace(/\D/g, "");
  const whatsapp =
    "https://wa.me/" +
    phone +
    "?text=" +
    encodeURIComponent("Здравствуйте! Помогите, пожалуйста, выбрать украшение AYANA.");
  const instagram = contacts.instagramUrl.trim();
  const address = contacts.meetingText.trim();
  const map = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(address);

  return (
    <main className="ayana-about-page">
      {structured(
        brand(),
        {
          "@type": "ContactPage",
          url: origin + "/contacts/",
          name: "Контакты AYANA в Астане — телефон и WhatsApp",
          about: { "@id": brandId },
        },
        breadcrumbs(["Контакты", "/contacts/"]),
      )}
      <h1>Контакты</h1>
      <address id="contacts" aria-label="Контакты AYANA">
        <div id="appointment">
          <p>Чтобы договориться о встрече в Астане, напишите нам в WhatsApp.</p>
          {address && (
            <p>
              Адрес:{" "}
              <a href={map} target="_blank" rel="noopener noreferrer">
                {address}
              </a>
            </p>
          )}
        </div>
        <div>
          {contacts.email && (
            <p>
              Электронная почта: <a href={"mailto:" + contacts.email}>{contacts.email}</a>
            </p>
          )}
          {phone && (
            <p>
              Телефон: <a href={"tel:+" + phone}>{contacts.whatsappNumber}</a>
            </p>
          )}
          {instagram && (
            <p>
              Instagram:{" "}
              <a href={instagram} target="_blank" rel="noopener noreferrer">
                @{instagram.split("/").filter(Boolean).pop()}
              </a>
            </p>
          )}
        </div>
      </address>

      {phone && (
        <div className="ayana-about-action">
          <a href={whatsapp} target="_blank" rel="noopener noreferrer">
            Написать в WhatsApp
          </a>
        </div>
      )}
    </main>
  );
}
