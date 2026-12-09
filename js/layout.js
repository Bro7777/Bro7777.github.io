// Injects the shared navigation bar and footer (Tailwind classes) so every page stays in sync.
const REPO = "https://github.com/your-username/your-username.github.io";
const PAGES = [["index.html", "Home"], ["about.html", "About"], ["projects.html", "Projects"], ["game.html", "Play my CV"]];
const GH = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z"/></svg>';
const here = location.pathname.split("/").pop() || "index.html";
document.getElementById("site-header").innerHTML =
  '<nav class="sticky top-0 z-50 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-b-4 border-gold bg-night/90 px-6 py-3 backdrop-blur">' +
  '<a href="index.html" class="font-display text-4xl tracking-wider text-gold drop-shadow-[2px_2px_0_#c8203f]">Oghuz H.</a>' +
  '<ul class="flex flex-wrap items-center gap-x-6 gap-y-1 font-display text-2xl tracking-wider">' +
  PAGES.map(([h, t]) => '<li><a href="' + h + '" class="border-b-4 pb-0.5 transition hover:text-gold ' +
    (h === here ? 'border-gold text-gold" aria-current="page"' : 'border-transparent"') + ">" + t + "</a></li>").join("") +
  '<li><a href="' + REPO + '" aria-label="GitHub repository" class="block transition hover:text-gold">' + GH + "</a></li></ul></nav>";
document.getElementById("site-footer").innerHTML =
  '<div class="border-t-4 border-gold bg-black/50 px-6 py-8 text-center text-sm">' +
  '<p>Built for SITE 1101 with help from an AI assistant.</p>' +
  '<p class="mt-2"><a class="text-gold underline" href="' + REPO + '">Source code on GitHub</a></p></div>';
