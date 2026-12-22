import { useEffect, useRef, useState } from "react";
import styles from "./CatalogSort.module.css";

type Props = {
  value: string;
  options: Record<string, string>;
  onChange: (value: string) => void;
};

export default function CatalogSort({ value, options, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!open) return;
    function outside(event: Event) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);

  return (
    <div
      className={styles.root}
      ref={root}
      onKeyDown={(event) => {
        if (!open) return;
        if (event.key === "Escape") {
          event.preventDefault();
          close();
        }
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          const buttons = Array.from(
            event.currentTarget.querySelectorAll<HTMLButtonElement>("[aria-pressed]"),
          );
          const i = buttons.findIndex((button) => button === document.activeElement);
          const step = event.key === "ArrowDown" ? 1 : -1;
          const next =
            i < 0
              ? step === 1
                ? 0
                : buttons.length - 1
              : (i + step + buttons.length) % buttons.length;
          buttons[next]?.focus();
        }
      }}
    >
      <button
        className={styles.trigger}
        ref={trigger}
        type="button"
        aria-label={`Сортировка, сейчас — ${options[value]}`}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span>{value === "curated" ? "Сортировка" : options[value]}</span>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path d="m3.5 6 4.5 4.5L12.5 6" fill="none" stroke="currentColor" strokeWidth="1.35" />
        </svg>
      </button>
      {open && (
        <div role="group" aria-label="Сортировка" className={styles.panel}>
          {Object.entries(options).map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={key === value}
              onClick={() => {
                onChange(key);
                close();
              }}
            >
              {label}
              {key === value && (
                <svg width="17" height="17" viewBox="0 0 18 18" aria-hidden="true">
                  <path d="m3 9 4 4 8-8" fill="none" stroke="currentColor" strokeWidth="1.55" />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
