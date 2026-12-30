// Group nearby pins in projected screen pixels. Keep the original station
// and venue groups intact so zooming in restores their full popups.
function visibleGroups(map, groups) {
  const zoom = map.getZoom();
  if (zoom >= 17) return groups;
  const radius = zoom < 12 ? 56 : 40;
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
