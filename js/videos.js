// Renders a YouTube player for every [data-video] slot (Projects 1 to 3). Links come from js/links.js.
function youtubeId(v) {
  if (!v) return null;
  v = String(v).trim();
  if (/^[\w-]{11}$/.test(v)) return v;
  const m = v.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/);
  return m ? m[1] : null;
}
document.querySelectorAll("[data-video]").forEach(slot => {
  const id = youtubeId(LINKS.videos[slot.dataset.video]), title = slot.dataset.title || "Project video";
  slot.classList.add("video-box");
  if (!id) {
    slot.innerHTML = '<div class="video-frame video-empty"><span>&#9654;<br>Video link coming soon</span></div>';
    return;
  }
  slot.innerHTML =
    '<div class="video-frame"><iframe src="https://www.youtube-nocookie.com/embed/' + id + '" title="' + title +
    '" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>' +
    '<a class="video-link" href="https://www.youtube.com/watch?v=' + id + '" target="_blank" rel="noopener noreferrer">Watch on YouTube &rarr;</a>';
});
