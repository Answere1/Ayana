"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Icon } from "./Icons";

export function Dialog({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (open && dialog && !dialog.open) dialog.showModal();
    if (!open && dialog?.open) dialog.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className="site-dialog"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <button
        type="button"
        className="dialog-close icon-button"
        aria-label="Close dialog"
        onClick={onClose}
      >
        <Icon name="close" />
      </button>
      <p className="eyebrow">AYANA</p>
      <h2 id={titleId}>{title}</h2>
      {children}
    </dialog>
  );
}

export function PrivacyButton() {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [text, setText] = useState("");
  const title = "Политика конфиденциальности";

  function show() {
    const el = dialog.current;
    if (!el || el.open) return;
    el.showModal();
    el.querySelector(".store-document-text")?.scrollTo(0, 0);
    setText("Загрузка…");
    fetch("/documents/privacy-policy.txt", { cache: "no-cache" })
      .then((res) => {
        if (!res.ok || res.headers.get("content-type")?.includes("text/html")) throw new Error();
        return res.text();
      })
      .then((body) =>
        setText(
          body.replace(/^\uFEFF?Политика конфиденциальности AYANA\s*/i, "").trim() ||
            "Документ пуст.",
        ),
      )
      .catch(() => setText("Не удалось загрузить документ. Закройте окно и попробуйте ещё раз."));
  }

  useEffect(() => {
    function onHash() {
      if (location.hash === "#privacy") show();
      else dialog.current?.close();
    }
    onHash();
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  return (
    <>
      <button
        type="button"
        className="ayana-about-privacy-link"
        aria-haspopup="dialog"
        onClick={show}
      >
        {title} <span aria-hidden="true">→</span>
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="store-document-dialog"
        onClose={() => {
          if (location.hash === "#privacy")
            history.replaceState(history.state, "", location.pathname + location.search);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className="store-document-panel">
          <div className="store-document-heading">
            <h2 id={titleId}>{title}</h2>
            <button
              type="button"
              className="store-document-close"
              aria-label="Закрыть"
              onClick={() => dialog.current?.close()}
            >
              ×
            </button>
          </div>
          <div
            className="store-document-text"
            tabIndex={0}
            aria-label="Текст политики"
            role="region"
          >
            {text
              .split(/\r?\n\s*\r?\n/)
              .map((part, i) =>
                /^\d+\.\s/.test(part) ? <h3 key={i}>{part}</h3> : <p key={i}>{part}</p>,
              )}
          </div>
        </div>
      </dialog>
    </>
  );
}
