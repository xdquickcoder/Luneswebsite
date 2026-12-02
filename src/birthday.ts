import "./birthday.css";

const panel = document.getElementById("lune-birthday");
let dismissed = false;

function isLuneBirthdayInStockholm(): boolean {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Stockholm",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const date = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return date.year === "2026" && date.month === "12" && date.day === "02";
}

function syncBirthdayMode() {
  if (!panel) return;
  panel.hidden = !isLuneBirthdayInStockholm() || dismissed;
}

panel?.querySelector<HTMLButtonElement>("[data-birthday-dismiss]")?.addEventListener("click", () => {
  dismissed = true;
  syncBirthdayMode();
});

syncBirthdayMode();
// Re-check while the page is open so the celebration disappears at Stockholm midnight.
window.setInterval(syncBirthdayMode, 30_000);
