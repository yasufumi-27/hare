// Injected during the Pages build. Only the no-charge Maps Embed API is allowed.
const embedKey = "";

function installBaseMap(map) {
  const loadPins = () => {
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    })
      .on("tileerror", () =>
        msg("背景地図を読み込めません。駅名検索は引き続き使えます。"),
      )
      .addTo(map);
  };
  const container = map.getContainer();
  if (!embedKey || container.id !== "map") return loadPins();

  const atlas = container.closest(".atlas");
  const toggle = document.getElementById("mapType");
  const frame = document.getElementById("googleView");
  let pinsLoaded = false;
  function refresh() {
    if (frame.hidden || getComputedStyle(atlas).visibility === "hidden") return;
    const { lat, lng } = map.getCenter();
    const url = new URL("https://www.google.com/maps/embed/v1/view");
    url.search = new URLSearchParams({
      key: embedKey,
      center: lat.toFixed(6) + "," + lng.toFixed(6),
      zoom: map.getZoom(),
      language: "ja",
      region: "JP",
    });
    if (frame.src !== url.href) frame.src = url.href;
  }
  function switchMap(google) {
    atlas.classList.toggle("embedded", google);
    container.inert = google;
    frame.hidden = !google;
    toggle.textContent = google ? "駅ピン・範囲検索" : "Google マップ";
    if (google) refresh();
    else if (!pinsLoaded) {
      loadPins();
      pinsLoaded = true;
    }
  }
  toggle.hidden = false;
  toggle.onclick = () => switchMap(frame.hidden);
  // Custom overlays and bounds are only available on the station map.
  for (const id of ["here", "area"]) {
    document.getElementById(id).addEventListener("click", () => switchMap(false), true);
  }
  map.on("moveend", refresh);
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) refresh();
  }).observe(atlas);
  new MutationObserver(refresh).observe(document.body, {
    attributes: true, attributeFilter: ["class"],
  });
  switchMap(true);
}
