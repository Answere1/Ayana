import { pageMeta, structured, breadcrumbs, brand, origin, brandId } from "@/lib/seo";
import contacts from "@/data/contacts.json";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/Icons";
import GoogleMap from "@/components/GoogleMap";
import styles from "./contacts.module.css";

export const metadata = pageMeta(
  "/contacts/",
  "Контакты AYANA в Астане — телефон и WhatsApp",
  "Свяжитесь с AYANA по телефону или в WhatsApp, уточните наличие украшения и договоритесь о встрече в Астане. Адрес и контакты бренда.",
);

function ContactIcon({ name }: { name: "whatsapp" | "instagram" | "email" | "address" }) {
  const icons = {
    whatsapp: (
      <>
        <path d="M3.9 16.5a9.2 9.2 0 1 1 3.6 3.6L2.6 21.5Z" />
        <path
          fill="currentColor"
          stroke="none"
          d="M8.3 6.5c-.5 0-1.8 1.3-1.8 2.7 0 2.8 4.7 8.1 8.8 8.1 1.5 0 2.8-1.1 2.8-2.5 0-.4-2.7-1.7-3.1-1.7-.4 0-1.1 1.4-1.6 1.4-1 0-4-2.6-4-3.6 0-.4 1.2-1 1.2-1.6 0-.3-.9-2.8-1.4-2.8Z"
        />
      </>
    ),
    instagram: (
      <>
        <rect x="2.5" y="2.5" width="19" height="19" rx="5" strokeWidth="1.9" />
        <circle cx="12" cy="12" r="4.5" strokeWidth="1.9" />
        <circle cx="17.6" cy="6.4" r="1.25" fill="currentColor" stroke="none" />
      </>
    ),
    email: (
      <>
        <rect x="2.5" y="4.5" width="19" height="15" rx="1" />
        <path d="m3 5 9 8 9-8" />
      </>
    ),
    address: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="1" />
        <path d="M3 10h18M7 2v6M17 2v6" />
      </>
    ),
  };
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  );
}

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

  const rows = [
    { icon: "whatsapp", label: "WhatsApp", value: contacts.whatsappNumber, href: whatsapp },
    {
      icon: "instagram",
      label: "Instagram",
      value: instagram ? "@" + instagram.split("/").filter(Boolean).pop() : "",
      href: instagram,
    },
    {
      icon: "email",
      label: "Электронная почта",
      value: contacts.email,
      href: "mailto:" + contacts.email,
    },
    { icon: "address", label: "Адрес", value: address, href: map },
  ] as const;

  return (
    <main className={styles.page}>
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
      <section className={styles.intro} aria-labelledby="brand-title">
        <div className={styles.copy}>
          <p className={styles.eyebrow}>О бренде</p>
          <h1 id="brand-title">
            AYANA —<br />
            близкое становится драгоценным
          </h1>
          <p>Авторский проект основательницы Анели Исмагамбетовой.</p>
          <p>
            Искренний труд, благородные материалы и любовь к деталям — в основе каждой коллекции
            AYANA.
          </p>
          <Link href="/catalog/" className={styles.catalog}>
            Смотреть украшения <Icon name="arrow" width={21} height={21} />
          </Link>
        </div>

        <div className={styles.photo}>
          <Image
            src="/assets/about/story2.jpg"
            alt="Украшения AYANA рядом с фирменной коробкой и лентой"
            fill
            preload
          />
        </div>
      </section>
      <section id="contacts" className={styles.contacts} aria-label="Контакты AYANA">
        <div className={styles.map}>
          <GoogleMap />
        </div>
        <address id="appointment" className={styles.list}>
          {rows.map(
            ({ icon, label, value, href }) =>
              value && (
                <a
                  className={styles.row}
                  key={icon}
                  href={href}
                  target={icon === "email" ? undefined : "_blank"}
                  rel={icon === "email" ? undefined : "noopener noreferrer"}
                >
                  <span className={styles.label}>
                    <ContactIcon name={icon} />
                    {label}
                  </span>
                  <span className={styles.value}>
                    {value}
                    {icon !== "address" && <Icon name="arrow" width={20} height={20} />}
                  </span>
                </a>
              ),
          )}
        </address>
      </section>
    </main>
  );
}
