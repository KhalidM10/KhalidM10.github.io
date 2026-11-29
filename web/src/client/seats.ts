/** SafariGo's seat states, as a tiny working model. Markup: components/visuals/SeatHold.tsx */

const HOLD_SECONDS = 8;

export function initSeats() {
  document.querySelectorAll<HTMLElement>("[data-seats]").forEach((root) => {
    const note = root.querySelector<HTMLElement>("[data-seats-note]")!;
    const pay = root.querySelector<HTMLButtonElement>("[data-seats-pay]")!;
    let held: HTMLButtonElement | null = null;
    let left = 0;
    let timer = 0;

    const setState = (seat: HTMLButtonElement, state: "free" | "held" | "booked") => {
      seat.classList.remove("seat-free", "seat-held", "seat-booked");
      seat.classList.add(`seat-${state}`);
      const words = { free: "free", held: "held for you", booked: "booked" }[state];
      seat.setAttribute("aria-label", `Seat ${seat.dataset.seat}, ${words}`);
      if (state === "free") seat.removeAttribute("aria-disabled");
      else seat.setAttribute("aria-disabled", "true");
    };

    const tick = () => {
      if (!held) return;
      left -= 1;
      if (left <= 0) {
        const id = held.dataset.seat;
        setState(held, "free");
        held = null;
        pay.hidden = true;
        note.textContent = `Hold expired. Seat ${id} is free again for the next traveller.`;
        return;
      }
      note.querySelector(".seats-timer")!.textContent = `0:0${left}`;
      timer = window.setTimeout(tick, 1000);
    };

    root.addEventListener("click", (e) => {
      const seat = (e.target as Element).closest<HTMLButtonElement>("[data-seat]");
      if (!seat || !seat.classList.contains("seat-free")) return;
      window.clearTimeout(timer);
      if (held) setState(held, "free");
      held = seat;
      left = HOLD_SECONDS;
      setState(seat, "held");
      note.innerHTML = "";
      note.append(`Seat ${seat.dataset.seat} is held for you. Nobody else can take it while you pay. `);
      const t = document.createElement("span");
      t.className = "seats-timer";
      t.textContent = `0:0${left}`;
      note.append(t);
      pay.hidden = false;
      timer = window.setTimeout(tick, 1000);
    });

    pay.addEventListener("click", () => {
      if (!held) return;
      window.clearTimeout(timer);
      setState(held, "booked");
      note.textContent = `Paid. Seat ${held.dataset.seat} is yours.`;
      held = null;
      pay.hidden = true;
    });
  });
}
