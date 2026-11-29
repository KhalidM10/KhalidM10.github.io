import { USSD_LIMIT, paginate, screenText, type Option, type Screen } from "@/lib/ussd-core";
import { getSignal, onSignal, restoreLevel, setSignal } from "./signal";

/**
 * The no-data level: a USSD session. The menus ship inside every page
 * (#ussd-data), so this needs no network at all. Markup: components/Ussd.tsx
 */

type Phase = "dialling" | "session" | "ended";

export function initUssd() {
  const root = document.querySelector<HTMLElement>("[data-ussd]");
  const dataEl = document.getElementById("ussd-data");
  if (!root || !dataEl) return;

  const screens = JSON.parse(dataEl.textContent || "{}") as Record<string, Screen>;
  const body = root.querySelector<HTMLElement>("[data-ussd-body]")!;
  const count = root.querySelector<HTMLElement>("[data-ussd-count]")!;
  const form = root.querySelector<HTMLFormElement>("[data-ussd-form]")!;
  const input = root.querySelector<HTMLInputElement>("[data-ussd-input]")!;
  const error = root.querySelector<HTMLElement>("[data-ussd-error]")!;

  let phase: Phase = "dialling";
  let screenId = "home";
  let page = 0;
  let dialTimer = 0;

  const current = () => {
    const pages = paginate(screens[screenId] ?? screens.home);
    return pages[Math.min(page, pages.length - 1)];
  };

  const render = () => {
    body.replaceChildren();
    count.textContent = "";
    input.disabled = phase === "dialling";
    if (phase !== "session") {
      const p = document.createElement("p");
      p.className = "lcd-wait";
      p.textContent = phase === "dialling" ? "Dialling *254#…" : "Asante! Session ended.\nPress Send to dial again.";
      body.append(p);
      return;
    }
    const s = current();
    count.textContent = `${screenText(s).length}/${USSD_LIMIT}`;
    const text = document.createElement("p");
    text.className = "lcd-text";
    text.textContent = s.body;
    const list = document.createElement("ol");
    list.className = "lcd-options";
    for (const o of s.options) {
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = `${o.key}. ${o.label}`;
      b.addEventListener("click", () => run(o));
      li.append(b);
      list.append(li);
    }
    body.append(text, list);
  };

  const dial = (delay = 900) => {
    window.clearTimeout(dialTimer);
    phase = "dialling";
    screenId = "home";
    page = 0;
    input.value = "";
    error.textContent = "";
    render();
    dialTimer = window.setTimeout(() => {
      phase = "session";
      render();
    }, delay);
  };

  const end = () => {
    window.clearTimeout(dialTimer);
    phase = "ended";
    input.value = "";
    render();
  };

  function run(o: Option) {
    error.textContent = "";
    input.value = "";
    const a = o.action;
    if ("end" in a) return end();
    if ("go" in a) {
      if (a.go === "__next") page += 1;
      else {
        screenId = a.go;
        page = 0;
      }
      return render();
    }
    if ("open" in a) {
      if (!a.restore) {
        window.location.href = a.open;
        return;
      }
      setSignal(restoreLevel());
      if (a.open.endsWith(".pdf")) window.open(a.open, "_blank", "noopener");
      else window.location.href = a.open;
    }
  }

  const send = () => {
    if (phase === "ended") return dial(700);
    if (phase !== "session") return;
    const reply = input.value.trim();
    const opt = current().options.find((o) => o.key === reply);
    if (opt) run(opt);
    else {
      error.textContent = reply ? `"${reply}" isn't on this menu.` : "Type a number first.";
      input.value = "";
    }
  };

  const press = (k: string) => {
    if (phase !== "session") return;
    error.textContent = "";
    input.value = (input.value + k).slice(0, 2);
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    send();
  });
  input.addEventListener("input", () => {
    input.value = input.value.replace(/[^0-9*#]/g, "").slice(0, 2);
  });
  root.querySelector("[data-ussd-send]")!.addEventListener("click", send);
  root.querySelector("[data-ussd-cancel]")!.addEventListener("click", end);
  root.querySelector("[data-ussd-restore]")!.addEventListener("click", () => setSignal(restoreLevel()));
  root.querySelectorAll<HTMLButtonElement>("[data-ussd-key]").forEach((b) =>
    b.addEventListener("click", () => press(b.dataset.ussdKey!)),
  );

  // physical keyboard: digits, Enter to send, Escape to cancel
  document.addEventListener("keydown", (e) => {
    if (getSignal() !== "ussd") return;
    const t = e.target as Element;
    if (t !== input && (t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement)) return;
    if (t !== input && /^[0-9*#]$/.test(e.key)) {
      e.preventDefault();
      press(e.key);
    } else if (e.key === "Enter" && t !== input && !(t instanceof HTMLButtonElement)) {
      e.preventDefault();
      send();
    } else if (e.key === "Escape") {
      end();
    }
  });

  const enter = () => {
    window.scrollTo(0, 0);
    dial();
    input.focus({ preventScroll: true });
  };
  onSignal((s) => {
    if (s === "ussd") enter();
    else window.clearTimeout(dialTimer);
  });
  if (getSignal() === "ussd") enter();
}
