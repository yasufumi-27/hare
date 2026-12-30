// Only draw geographic context. All destination pins belong to the search layer.
const streets = (() => {
  const attribution =
    '<a href="https://openfreemap.org/">OpenFreeMap</a> · <a href="https://openmaptiles.org/">© OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a>';
  const data = new Map();
  let source;
  async function get(url) {
    const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw Error("Map data unavailable");
    return response;
  }
  async function load(key) {
    if (!source)
      source = get("https://tiles.openfreemap.org/planet")
        .then((r) => r.json())
        .then((info) => info.tiles[0])
        .catch((err) => {
          source = null;
          throw err;
        });
    const template = await source;
    const response = await get(L.Util.template(template, key));
    return HareTile.read(await response.arrayBuffer());
  }
  function sourceTile(coords) {
    const z = Math.min(coords.z - 1, 14),
      scale = 2 ** (coords.z - z - 1);
    const x = Math.floor(coords.x / scale),
      y = Math.floor(coords.y / scale);
    const key = [z, x, y].join("/");
    // At street zoom several screen tiles share the same source geometry.
    if (!data.has(key)) {
      if (data.size >= 18) data.delete(data.keys().next().value);
      data.set(
        key,
        load({ z, x, y }).catch((err) => {
          data.delete(key);
          throw err;
        }),
      );
    }
    return {
      layers: data.get(key),
      scale,
      x: coords.x % scale,
      y: coords.y % scale,
    };
  }
  function draw(tile, layers, view, coords) {
    const z = coords.z,
      ctx = tile.getContext("2d");
    const ratio = tile.width / 512;
    ctx.scale(ratio, ratio);
    ctx.fillStyle = "#e9edef";
    ctx.fillRect(0, 0, 512, 512);
    ctx.lineCap = ctx.lineJoin = "round";
    const batch = new Map();
    function style(order, fill, width = 0) {
      if (!batch.has(order))
        batch.set(order, { path: new Path2D(), fill, width });
      return batch.get(order).path;
    }
    function each(name, paint) {
      const layer = layers[name];
      if (!layer) return;
      const factor = (512 * view.scale) / layer.extent;
      for (let i = 0; i < layer.length; i++) {
        const f = layer.feature(i),
          p = f.properties;
        const paths = paint(p.class, p, f.type);
        if (!paths) continue;
        const path = new Path2D();
        for (const line of f.loadGeometry()) {
          for (let k = 0; k < line.length; k++) {
            const x = line[k].x * factor - view.x * 512,
              y = line[k].y * factor - view.y * 512;
            if (k === 0) path.moveTo(x, y);
            else path.lineTo(x, y);
          }
          if (f.type === 3) path.closePath();
        }
        for (const target of paths) target.addPath(path);
      }
    }
    each("landcover", (c) => {
      if (c === "wood") return [style(1, "#bbe0c4")];
      if (["grass", "farmland", "wetland"].includes(c))
        return [style(2, "#d6ebcd")];
    });
    each(
      "park",
      (c, p, t) =>
        t === 3 &&
        c !== "national_park" &&
        c !== "Geopark" && [style(3, "#bde6c7")],
    );
    each(
      "landuse",
      (c) =>
        [
          "park",
          "recreation_ground",
          "garden",
          "playground",
          "pitch",
          "cemetery",
          "golf_course",
        ].includes(c) && [style(4, "#bce6c5")],
    );
    if (z >= 17 && tile.closest("#picker"))
      each("building", (c, p, t) => t === 3 && [style(5, "#dfe4e6")]);
    each("water", (c) => c !== "swimming_pool" && [style(6, "#94cfee")]);
    each(
      "waterway",
      (c) =>
        (c === "river" || c === "canal" || z >= 16) && [
          style(7, "#94cfee", c === "river" ? Math.max(2, z - 12) : 1.5),
        ],
    );
    const minZoom = {
      service: 17,
      minor: 15,
      tertiary: 12,
      secondary: 11,
      primary: 10,
      trunk: 9,
      motorway: 7,
    };
    each("transportation", (c, p, t) => {
      if (t !== 2) return;
      if (p.brunnel === "tunnel" && (c === "motorway" || c === "trunk"))
        return [style(9, "#f3e5c5", Math.max(2, (z - 11) * 1.25))];
      if (p.brunnel === "tunnel" && z < 15) return;
      if (c === "rail" && z >= 13 && !p.service)
        return [style(30, "#bbc4ce", z < 16 ? 1.5 : 3), style(31, "#fff", 1)];
      if (!(z >= minZoom[c])) return;
      const major = c === "motorway" || c === "trunk",
        middle = c === "primary" || c === "secondary";
      const width =
        (major ? 1.65 : middle ? 1.15 : c === "tertiary" ? 0.94 : 0.67) *
        Math.max(1.25, (z - 11) * 0.92);
      const order = major ? 40 : middle ? 20 : 10;
      if (major)
        return [
          style(order, "#e6c080", width + 0.9),
          style(order + 1, "#ffe3a1", width),
        ];
      if (middle)
        return [
          style(order, "#d2dbdd", width + 1.4),
          style(order + 1, "#fffefb", width),
        ];
      return [style(order, "#fff", width)];
    });
    for (const [, s] of [...batch].sort((a, b) => a[0] - b[0])) {
      if (s.width) {
        ctx.lineWidth = s.width;
        ctx.strokeStyle = s.fill;
        ctx.stroke(s.path);
      } else {
        ctx.fillStyle = s.fill;
        ctx.fill(s.path);
      }
    }
    tile.places = [];
    tile.level = z;
    const place = layers.place;
    if (!place) return;
    for (let i = 0; i < place.length; i++) {
      const f = place.feature(i),
        p = f.properties;
      const name = p["name:ja"] || p.name;
      if (!name || name.length > 10 || f.type !== 1) continue;
      const min = {
        province: 6,
        city: 7,
        town: 10,
        suburb: 12,
        quarter: 14,
        neighbourhood: 16,
      }[p.class];
      if (!min || z < min || (p.class === "province" && z > 9)) continue;
      const pt = f.loadGeometry()[0][0];
      const x = (pt.x * view.scale) / place.extent - view.x,
        y = (pt.y * view.scale) / place.extent - view.y;
      if (x < 0 || x >= 1 || y < 0 || y >= 1) continue;
      tile.places.push({
        name,
        rank: min * 100 + (p.rank || 0),
        point: L.point(coords.x + x, coords.y + y).multiplyBy(512),
      });
    }
  }
  const Grid = L.GridLayer.extend({
    createTile(coords, done) {
      const tile = document.createElement("canvas");
      tile.width = tile.height =
        512 * Math.min(window.devicePixelRatio || 1, 2);
      const view = sourceTile(coords);
      view.layers
        .then((layers) => {
          if (!tile.isConnected) return;
          draw(tile, layers, view, coords);
          done(null, tile);
        })
        .catch((error) => done(error, tile));
      return tile;
    },
  });
  function install(map) {
    const layer = new Grid({
      tileSize: 512,
      attribution,
      keepBuffer: 1,
      updateWhenIdle: true,
    });
    map.attributionControl.setPrefix(false);
    const labels = L.layerGroup().addTo(map);
    const visibleTiles = new Set();
    layer
      .on("tileload", (e) => visibleTiles.add(e.tile))
      .on("tileunload", (e) => visibleTiles.delete(e.tile));
    let scheduled;
    function schedule() {
      cancelAnimationFrame(scheduled);
      scheduled = requestAnimationFrame(update);
    }
    function update() {
      labels.clearLayers();
      const z = map.getZoom(),
        bounds = map.getPixelBounds(),
        places = [];
      for (const tile of visibleTiles) {
        if (tile.level === z) places.push(...tile.places);
      }
      const occupied = [];
      const size = map.getSize();
      function reserve(x, y, w, h) {
        occupied.push({ x, y, w, h });
      }
      if (map.getContainer().id === "map") {
        reserve(size.x / 2, 34, 137, 26);
        reserve(34, size.y - 58, 27, 48);
        reserve(size.x - 32, size.y - 50, 27, 27);
        layerPins();
      }
      function layerPins() {
        // Markers are in a separate Leaflet layer and always take precedence.
        map.eachLayer((m) => {
          if (!(m instanceof L.Marker) || !m.options.interactive) return;
          const p = map.latLngToContainerPoint(m.getLatLng());
          const cls = m.options.icon.options.className || "";
          reserve(
            p.x,
            p.y - (cls.includes("spotFlag") ? 20 : 0),
            cls.includes("stationFlag") ? 38 : 23,
            23,
          );
        });
      }
      if (z >= 13)
        locs.forEach((ll, i) => {
          const point = map.project(ll, z);
          if (bounds.contains(point))
            places.push({
              name: st[i].split("〈")[0] + "駅",
              rank: placeMode() && chosen.has(i) ? 0 : z >= 14 ? 10 : 1150,
              point,
              station: true,
            });
        });
      places.sort((a, b) => a.rank - b.rank);
      const used = new Set();
      for (const place of places) {
        const { name, point, station, rank } = place;
        if (used.has(name) || !bounds.contains(point)) continue;
        const pos = point.subtract(bounds.min);
        const w = name.length * (rank < 1000 && !station ? 8 : 6.5) + 3;
        const offsets =
          rank === 0
            ? [
                [0, 20],
                [0, -20],
                [-w, 21],
                [w, 21],
                [0, 36],
                [0, -39],
              ]
            : [
                [0, 0],
                [0, 34],
                [0, -39],
              ];
        for (const [dx, offset] of offsets) {
          const x = pos.x + dx;
          const y = pos.y + offset;
          if (x < w || x > size.x - w || y < 14 || y > size.y - 25) continue;
          if (
            occupied.some(
              (b) =>
                Math.abs(b.x - x) < b.w + w + 4 && Math.abs(b.y - y) < b.h + 10,
            )
          )
            continue;
          const label = document.createElement("span");
          label.textContent = name;
          label.className = station
            ? "stopName"
            : rank < 1000
              ? "cityName"
              : "localName";
          L.marker(map.unproject(point, z), {
            interactive: false,
            keyboard: false,
            pane: "overlayPane",
            icon: L.divIcon({
              className: "mapLabel",
              html: label,
              iconSize: [w * 2, 22],
              iconAnchor: [w - dx, 11 - offset],
            }),
          }).addTo(labels);
          reserve(x, y, w + 24, 36);
          used.add(name);
          break;
        }
      }
    }
    layer.on("tileload", schedule);
    map.on("moveend resize spotschanged", schedule);
    layer.once("tileerror", () => {
      map.off("moveend resize spotschanged", schedule);
      layer.off("tileload", schedule);
      cancelAnimationFrame(scheduled);
      labels.remove();
      layer.remove();
      installFallbackMap(map);
    });
    layer.addTo(map);
  }
  return { install };
})();
