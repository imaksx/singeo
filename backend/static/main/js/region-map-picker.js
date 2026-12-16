(() => {
  const picker = document.querySelector("[data-region-map-picker]");
  const coordinateX = document.getElementById("id_coord_x");
  const coordinateY = document.getElementById("id_coord_y");
  if (!picker || !coordinateX || !coordinateY) {
    return;
  }

  const map = picker.querySelector("[data-map]");
  const marker = picker.querySelector("[data-marker]");
  // Match the position of the marker center in projects_index.html.
  const markerOffset = 1.75;

  function updateMarker() {
    const x = coordinateX.valueAsNumber;
    const y = coordinateY.valueAsNumber;
    marker.hidden = !Number.isFinite(x) || !Number.isFinite(y);
    if (!marker.hidden) {
      marker.style.left = `${x + markerOffset}%`;
      marker.style.top = `${y + markerOffset}%`;
    }
  }

  map.addEventListener("click", (event) => {
    const bounds = map.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width) * 100;
    const y = ((event.clientY - bounds.top) / bounds.height) * 100;
    coordinateX.value = (x - markerOffset).toFixed(5);
    coordinateY.value = (y - markerOffset).toFixed(5);
    updateMarker();
  });

  coordinateX.addEventListener("input", updateMarker);
  coordinateY.addEventListener("input", updateMarker);
  updateMarker();
  picker.hidden = false;
})();
