// Supply only a browser key restricted to this website and Map Tiles API.
// Never put a server credential here. An empty key keeps the existing map online.
const mapTilesBrowserKey = "";

const installBaseMap = (() => {
  const api = "https://tile.googleapis.com";
  let pendingSession;
  async function request(path, params, options) {
    const url = new URL(path, api);
    url.search = new URLSearchParams({ ...params, key: mapTilesBrowserKey });
    const response = await fetch(url, {
      ...options,
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error("Map Tiles API: " + response.status);
    return response.json();
  }
  async function session() {
    if (!pendingSession) {
      pendingSession = request(
        "/v1/createSession",
        {},
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mapType: "roadmap",
            language: "ja",
            region: "JP",
          }),
        },
      ).catch((error) => {
        pendingSession = null;
        throw error;
      });
    }
    const info = await pendingSession;
    if (!info.session || !info.expiry) throw new Error("Missing map session");
    if (Number(info.expiry) * 1000 <= Date.now() + 60000) {
      pendingSession = null;
      throw new Error("Expired map session");
    }
    return info.session;
  }
  function originalMap(map) {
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
  return function install(map) {
    if (!mapTilesBrowserKey) return originalMap(map);
    const container = map.getContainer();
    let layer,
      token,
      credit,
      sequence = 0,
      loading = false,
      failed = false;
    const logo = L.control({ position: "bottomleft" });
    logo.onAdd = () => {
      const img = L.DomUtil.create("img", "mapBrand");
      img.src = "art/google-maps.svg";
      img.alt = "Google Maps";
      return img;
    };
    function fallback() {
      if (failed) return;
      failed = true;
      observer.disconnect();
      map.off("moveend", update);
      layer?.remove();
      logo.remove();
      if (credit) map.attributionControl.removeAttribution(credit);
      container.classList.remove("googleRoads");
      originalMap(map);
      msg("Google マップを読み込めないため、代替地図を表示しています。");
    }
    async function update() {
      if (
        failed ||
        !token ||
        !container.clientWidth ||
        getComputedStyle(container).visibility === "hidden"
      )
        return;
      const version = ++sequence;
      const bounds = map.getBounds();
      try {
        const info = await request("/tile/v1/viewport", {
          session: token,
          zoom: map.getZoom(),
          north: bounds.getNorth(),
          south: bounds.getSouth(),
          east: bounds.getNorthEast().wrap().lng,
          west: bounds.getSouthWest().wrap().lng,
        });
        if (version !== sequence || failed) return;
        if (!info.copyright) throw new Error("Missing map attribution");
        if (credit) map.attributionControl.removeAttribution(credit);
        credit = safe(info.copyright);
        map.attributionControl.addAttribution(credit);
        if (layer) return;
        observer.disconnect();
        container.classList.add("googleRoads");
        logo.addTo(map);
        const query = new URLSearchParams({
          session: token,
          key: mapTilesBrowserKey,
        });
        layer = L.tileLayer(api + "/v1/2dtiles/{z}/{x}/{y}?" + query, {
          maxZoom: 19,
          keepBuffer: 0,
          updateWhenIdle: true,
        })
          .on("tileerror", fallback)
          .addTo(map);
      } catch {
        if (version === sequence) fallback();
      }
    }
    async function activate() {
      if (
        failed ||
        loading ||
        token ||
        getComputedStyle(container).visibility === "hidden" ||
        !container.clientWidth
      )
        return;
      loading = true;
      try {
        token = await session();
        map.on("moveend", update);
        update();
      } catch {
        fallback();
      }
    }
    const observer = new MutationObserver(() => (token ? update() : activate()));
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["class"],
    });
    observer.observe(container, {
      attributes: true,
      attributeFilter: ["hidden"],
    });
    map.on("resize", () => (token ? update() : activate()));
    queueMicrotask(activate);
  };
})();
