// Injects the shared navigation bar and footer (Tailwind classes) so every page stays in sync.
const REPO = LINKS.github, LINKEDIN = LINKS.linkedin;
const PAGES = [["index.html", "Home"], ["about.html", "About"], ["projects.html", "Projects"], ["game.html", "Play my CV"]];
const GH = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z"/></svg>';
const LI = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg>';
const here = location.pathname.split("/").pop() || "index.html";
const NAV_LINK = "block border-b-4 pb-0.5 transition hover:text-gold ";
const BURGER = '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path class="nav-l1" d="M4 6h16"/><path class="nav-l2" d="M4 12h16"/><path class="nav-l3" d="M4 18h16"/></svg>';
document.getElementById("site-header").innerHTML =
  '<nav class="sticky top-0 z-50 flex flex-wrap items-center justify-between border-b-4 border-gold bg-night/95 px-4 py-2 backdrop-blur sm:px-6 md:gap-x-8">' +
  '<a href="index.html" aria-label="Oghuz Hasanli, home"><img src="assets/logo.png" alt="Oghuz Hasanli logo" class="h-11 w-auto transition hover:scale-105 md:h-12"></a>' +
  '<button id="nav-toggle" type="button" class="rounded p-1 text-gold md:hidden" aria-label="Open menu" aria-expanded="false" aria-controls="nav-menu">' + BURGER + "</button>" +
  '<ul id="nav-menu" class="hidden w-full flex-col gap-1 pb-3 pt-2 font-display text-2xl tracking-wider md:flex md:w-auto md:flex-row md:items-center md:gap-x-6 md:p-0">' +
  PAGES.map(([h, t]) => '<li><a href="' + h + '" class="' + NAV_LINK +
    (h === here ? 'border-gold text-gold" aria-current="page"' : 'border-transparent"') + ">" + t + "</a></li>").join("") +
  '<li class="flex items-center gap-5 pt-2 md:pt-0">' +
  '<a href="' + LINKEDIN + '" aria-label="LinkedIn profile" target="_blank" rel="noopener noreferrer" class="block transition hover:text-gold">' + LI + "</a>" +
  '<a href="' + REPO + '" aria-label="GitHub repository" class="block transition hover:text-gold">' + GH + "</a></li></ul></nav>";
// hamburger menu (phones): toggle, close on link click, Escape, or when the window grows to desktop width
(() => {
  const btn = document.getElementById("nav-toggle"), menu = document.getElementById("nav-menu");
  const set = open => {
    menu.classList.toggle("hidden", !open); menu.classList.toggle("flex", open);
    btn.setAttribute("aria-expanded", open); btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    btn.querySelector(".nav-l1").setAttribute("d", open ? "M6 6l12 12" : "M4 6h16");
    btn.querySelector(".nav-l2").setAttribute("d", open ? "M12 12h0" : "M4 12h16");
    btn.querySelector(".nav-l3").setAttribute("d", open ? "M18 6L6 18" : "M4 18h16");
  };
  btn.onclick = () => set(btn.getAttribute("aria-expanded") !== "true");
  menu.addEventListener("click", e => { if (e.target.closest("a")) set(false); });
  addEventListener("keydown", e => { if (e.key === "Escape") set(false); });
  matchMedia("(min-width: 768px)").addEventListener("change", e => { if (e.matches) set(false); });
})();
document.getElementById("site-footer").innerHTML =
  '<div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t-4 border-gold bg-black/50 px-6 py-3 text-sm">' +
  '<p>&copy; 2026 Oghuz Hasanli</p><p>Built for SITE 1101 with help from an AI assistant.</p></div>';
document.querySelectorAll("[data-linkedin]").forEach(a => { a.href = LINKEDIN; });
document.querySelectorAll("[data-github]").forEach(a => { a.href = REPO; });
