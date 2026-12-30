// Group nearby pins in projected screen pixels. Keep the original station
// and venue groups intact so zooming in restores their full popups.
function visibleGroups(map, groups) {
  const zoom = map.getZoom();

  const radius = zoom < 12 ? 60 : zoom < 17 ? 52 : 40;
  const buckets = new Map(),
    clusters = [];
  for (const item of groups) {
    const point = map.project(item.p, zoom);
    const x = Math.floor(point.x / radius),
      y = Math.floor(point.y / radius);
    let closest,
      distance = radius;
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        for (const other of buckets.get([x + dx, y + dy].join()) || []) {
          const d = point.distanceTo(other.center);
          if (d < distance) {
            closest = other;
            distance = d;
          }
        }
      }
    }
    if (!closest) {
      closest = { center: point, parts: [], count: 0 };
      const key = [x, y].join();
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(closest);
      clusters.push(closest);
    }
    closest.parts.push(item);
    closest.count += item.items.length;
  }
  return clusters.map(({ parts, count }) => {
    if (parts.length === 1) return parts[0];
    const bounds = L.latLngBounds(parts.map((item) => item.p));
    if (zoom === map.getMaxZoom()) {
      return {
        p: bounds.getCenter(),
        at: false,
        items: parts.flatMap((part) => part.items),
      };
    }
    return { p: bounds.getCenter(), bounds, count };
  });
}
function addAreaPin(map, layer, group) {
  const label = group.count + "件の候補を拡大";
  const marker = L.marker(group.p, {
    title: label,
    icon: L.divIcon({
      className: "areaPin",
      html: String(group.count),
      iconSize: [44, 44],
    }),
  }).addTo(layer);
  marker.getElement().setAttribute("aria-label", label);
  marker.on("click", () => {
    const z = map.getZoom();
    const fit = map.getBoundsZoom(group.bounds, false, [90, 120]);
    map.setView(group.p, Math.max(z + 1, Math.min(fit, z + 3)), {
      animate: false,
    });
  });
}

function previewPins(indices, label) {
  $("pinLabel").textContent =
    indices.length === 1
      ? "スポット詳細"
      : label + "　" + indices.length + "件";
  const strip = $("pinStrip");
  strip.replaceChildren();
  for (const i of indices) {
    const [stationId, category, name] = data[i];
    const card = document.createElement("button");
    const photo = photos[i];
    const price = meta[i]?.[1];
    card.dataset.category = category;
    card.innerHTML =
      '<span class="pinPhoto"></span><span><small>' +
      safe(
        st[stationId] +
          (meta[i]?.[0] ? "駅" : "駅周辺") +
          " ・ " +
          cats[category],
      ) +
      "</small><strong>" +
      safe(name) +
      "</strong><small>" +
      safe(price || "詳細を見る") +
      "　›</small></span>";
    if (photo) {
      const image = new Image();
      image.alt = "";
      image.loading = "lazy";
      image.referrerPolicy = "no-referrer";
      image.onerror = () => image.remove();
      image.src = photo[0];
      card.firstChild.append(image);
    }
    card.onclick = () => openSpot(i, indices.length > 1 ? indices : undefined);
    strip.append(card);
  }
  strip.scrollLeft = 0;
  $("pinResults").hidden = false;
}

function pins(rows) {
  lastRows = rows;
  const ids = rows.map((row) => data.indexOf(row));
  $("area").textContent =
    range && !fav && !boundary
      ? ids.length + "件を一覧で見る"
      : "この範囲で探す";
  $("area").setAttribute("aria-pressed", range && !fav && !boundary);
  $("scope").setAttribute("aria-pressed", placeMode());
  $("every").setAttribute("aria-pressed", everywhere && !fav);
  const key = [
    map.getZoom(),
    ids.join(","),
    [...chosen].join(","),
    range,
    fav,
    everywhere,
  ].join(":");
  if (drawn === key) return;
  drawn = key;
  hidePreview();
  layer.clearLayers();
  if (placeMode())
    for (const j of chosen) {
      L.circleMarker(locs[j], {
        radius: 9,
        color: "white",
        weight: 2,
        fillColor: "#315cb8",
        fillOpacity: 1,
      })
        .bindTooltip(st[j] + "駅")
        .addTo(layer);
    }
  const groups = new Map();
  for (const i of ids) {
    const point = meta[i]?.[0],
      stationId = data[i][0];
    const groupKey = point ? "point" + point : "station" + stationId;
    if (!groups.has(groupKey))
      groups.set(groupKey, {
        p: point || locs[stationId],
        at: !point,
        items: [],
      });
    groups.get(groupKey).items.push(i);
  }
  for (const group of visibleGroups(map, [...groups.values()])) {
    if (group.bounds) {
      addAreaPin(map, layer, group);
      continue;
    }
    const { p, at, items } = group;
    const [stationId, category, name] = data[items[0]];
    const title = at
      ? st[stationId] + "駅周辺"
      : items.length > 1
        ? "この付近"
        : name;
    const label = title + " " + items.length + "件";
    const marker = L.marker(p, {
      title: label,
      icon: L.divIcon({
        className: "spotFlag" + (at ? " stationFlag" : ""),
        html:
          "<span>" +
          (at
            ? "駅周辺 " + items.length
            : items.length > 1
              ? items.length + "件"
              : ["食", "茶", "遊", "観"][category]) +
          "</span>",
        iconSize: [44, 44],
        iconAnchor: [22, 43],
      }),
    }).addTo(layer);
    marker.getElement().setAttribute("aria-label", label);
    marker.on("click", () => {
      hidePreview();
      marker.getElement().classList.add("selected");
      previewPins(items, title);
    });
  }
}
