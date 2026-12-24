function initSlider(carousel) {
  const track = carousel.querySelector(".carousel__cards");
  const slides = Array.from(track.querySelectorAll(".carousel-item"));
  const arrows = carousel.querySelector(".carousel__pagination_arrow");
  if (!slides.length) {
    if (arrows) arrows.hidden = true;
    return;
  }
  const dots = carousel.querySelector(".carousel__pagination_point");
  const previous = arrows?.querySelector(".carousel__pagination-prev");
  const next = arrows?.querySelector(".carousel__pagination-next");
  // scrollWidth and clientWidth are integral, but scrollLeft may be fractional.
  const tolerance = 0.75;
  let stops = [];

  function moveTo(index) {
    track.scrollTo({ left: stops[index], behavior: "smooth" });
  }

  function findLastIndex(items, predicate) {
    for (let index = items.length - 1; index >= 0; index -= 1) {
      if (predicate(items[index], index, items)) return index;
    }
    return -1;
  }

  function step(direction, wrap = false) {
    const position = track.scrollLeft;
    const target = direction > 0
      ? stops.findIndex(left => left > position + tolerance)
      : findLastIndex(stops, left => left < position - tolerance);
    if (target >= 0) moveTo(target);
    else if (wrap) moveTo(direction > 0 ? 0 : stops.length - 1);
  }

  function setDisabled(button, disabled) {
    button.setAttribute("aria-disabled", String(disabled));
    button.classList.toggle("disabled", disabled);
  }

  function updateControls() {
    if (arrows) {
      if (previous) setDisabled(previous, track.scrollLeft <= tolerance);
      if (next) setDisabled(next, track.scrollLeft >= stops[stops.length - 1] - tolerance);
    }
    if (dots) {
      const current = stops.reduce((nearest, left, index) =>
        Math.abs(left - track.scrollLeft) < Math.abs(stops[nearest] - track.scrollLeft) ? index : nearest, 0);
      Array.from(dots.children).forEach((dot, index) => {
        dot.style.opacity = index === current ? "1" : ".6";
        dot.style.transform = index === current ? "scale(1)" : "scale(.8)";
      });
    }
  }

  function measure() {
    const end = Math.max(0, track.scrollWidth - track.clientWidth);
    const origin = slides[0].getBoundingClientRect().left;
    stops = [0];
    for (const slide of slides.slice(1)) {
      const left = slide.getBoundingClientRect().left - origin;
      if (left < end - tolerance && left > stops[stops.length - 1] + tolerance) stops.push(left);
    }
    if (end > tolerance) stops.push(end);

    if (arrows) arrows.hidden = stops.length === 1;
    if (dots && dots.childElementCount !== (stops.length > 1 ? stops.length : 0)) {
      dots.replaceChildren();
      if (stops.length > 1) {
        stops.forEach((_, index) => {
          const dot = document.createElement("div");
          dot.className = "carousel__pagination_point__item";
          dot.textContent = index + 1;
          dot.addEventListener("click", () => moveTo(index));
          dots.append(dot);
        });
      }
    }
    updateControls();
  }

  if (arrows) {
    for (const [button, direction, label] of [[previous, -1, "Назад"], [next, 1, "Вперёд"]]) {
      if (!button) continue;
      button.setAttribute("role", "button");
      button.setAttribute("aria-label", label);
      button.tabIndex = 0;
      button.addEventListener("click", () => {
        if (button.getAttribute("aria-disabled") !== "true") step(direction);
      });
      button.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          button.click();
        }
      });
    }
  }

  if (dots) {
    let start;
    track.addEventListener("touchstart", event => { start = event.touches[0]; }, { passive: true });
    track.addEventListener("touchend", event => {
      if (!start) return;
      const dx = start.clientX - event.changedTouches[0].clientX;
      const dy = start.clientY - event.changedTouches[0].clientY;
      if (Math.abs(dx) > 24 && Math.abs(dx) > Math.abs(dy)) step(Math.sign(dx), true);
      start = null;
    });
  }

  measure();
  track.addEventListener("scroll", updateControls, { passive: true });
  const observer = new ResizeObserver(measure);
  observer.observe(track);
  slides.forEach(slide => observer.observe(slide));
  if (carousel.classList.contains("news__carousel") && slides.length > 1) {
    setInterval(() => step(1, true), 5000);
  }
}

document.querySelectorAll(".carousel").forEach(initSlider);
