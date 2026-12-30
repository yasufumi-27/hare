// Map data and tiles are separate from our own search and selection layers.
function installBaseMap(map) {
  if (typeof streets === "undefined" || typeof HareTile === "undefined")
    return installFallbackMap(map);
  streets.install(map);
}
function installFallbackMap(map) {
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution:
      '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 19,
  })
    .on("tileerror", () =>
      msg("背景地図を読み込めません。駅名検索は引き続き使えます。"),
    )
    .addTo(map);
}

let boundary = null;
function clearBoundary() {
  boundary?.remove();
  boundary = null;
}

function inSearchArea(point) {
  if (!boundary) return map.getBounds().contains(point);
  if (!boundary.getBounds().contains(point)) return false;
  // Even-odd test on the ring traced by the user.
  const [lat, lng] = point;
  const ring = boundary.getLatLngs()[0];
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i],
      b = ring[j];
    if (
      a.lat > lat !== b.lat > lat &&
      lng < a.lng + ((lat - a.lat) * (b.lng - a.lng)) / (b.lat - a.lat)
    )
      inside = !inside;
  }
  return inside;
}

function searchArea(shape) {
  clearBoundary();
  boundary = shape;
  if (shape) shape.addTo(map);
  const prices = [...currentBudget()];
  everywhere = fav = false;
  range = true;
  currentBudget().clear();
  prices.forEach((price) => currentBudget().add(price));
  render();
}

function hidePreview() {
  $("pinResults").hidden = true;
  $("map").querySelector(".spotFlag.selected")?.classList.remove("selected");
}

function searchOrList() {
  if (!range || boundary || fav) return searchArea(null);
  showList(false);
  $("title").scrollIntoView({ block: "center" });
}

function setupAtlas() {
  const tool = $("lasso"),
    trace = $("trace");
  let path, pointer, points;
  function drawing(on) {
    path?.remove();
    path = pointer = null;
    trace.hidden = !on;
    $("area").hidden = on;
    tool.setAttribute("aria-pressed", on);
    tool.querySelector("span").textContent = on ? "囲むのをやめる" : "囲む";
    hidePreview();
  }
  tool.onclick = () => drawing(trace.hidden);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !trace.hidden) drawing(false);
  });
  const point = (e) => map.mouseEventToContainerPoint(e);
  trace.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    pointer = e.pointerId;
    trace.setPointerCapture(pointer);
    points = [point(e)];
    path = L.polyline([map.containerPointToLatLng(points[0])], {
      color: "#bb482b",
      weight: 4,
      interactive: false,
    }).addTo(map);
  };
  trace.onpointermove = (e) => {
    if (pointer !== e.pointerId) return;
    const p = point(e);
    if (p.distanceTo(points.at(-1)) < 4) return;
    points.push(p);
    path.addLatLng(map.containerPointToLatLng(p));
  };
  trace.onpointercancel = () => drawing(false);
  trace.onpointerup = (e) => {
    if (pointer !== e.pointerId) return;
    const ring = path.getLatLngs();
    drawing(false);
    const area = points.reduce((total, p, i) => {
      const q = points[(i + 1) % points.length];
      return total + p.x * q.y - p.y * q.x;
    }, 0);
    if (Math.abs(area) < 500) {
      msg("指やマウスで、探したい場所をぐるっと囲んでください。");
      return;
    }
    msg("");
    searchArea(
      L.polygon(ring, {
        color: "#ac4127",
        weight: 3,
        dashArray: "6 5",
        fillColor: "#ffb448",
        fillOpacity: 0.17,
        interactive: false,
      }),
    );
  };
  $("dismissPin").onclick = hidePreview;
  map.on("click movestart", hidePreview);
  $("mode").addEventListener("click", () => drawing(false));
  $("here").addEventListener("click", () => drawing(false));
  for (const id of ["scope", "every"])
    $(id).addEventListener("click", () => drawing(false));
}
