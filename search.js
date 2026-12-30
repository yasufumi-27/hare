const narrow = matchMedia("(max-width:920px)");
function showList(scroll = true) {
  document.body.classList.remove("showMap");
  $("mode").textContent = "地図";
  if (scroll) window.scrollTo(0, 0);
}
function showMap() {
  if (narrow.matches) {
    document.body.classList.add("showMap");
    $("mode").textContent = "一覧";
  }
  window.scrollTo(0, 0);
  map.invalidateSize({ pan: false });
}
function toggleMap() {
  if (document.body.classList.contains("showMap")) showList();
  else showMap();
}
narrow.onchange = () => {
  showList(false);
  map.invalidateSize();
};
function jumpPhoto() {
  $("sheet").close();
  showList(false);
  const card =
    document.querySelector("article:has(.cover:not(.missing))") || $("title");
  card.scrollIntoView({ block: "start" });
}
// Keep the map link aligned with the current selection, pan and zoom.
function linkGoogleMap(map, link) {
  const update = () => {
    const { lat, lng } = map.getCenter();
    const url = new URL("https://www.google.com/maps/@");
    url.search = new URLSearchParams({
      api: "1",
      map_action: "map",
      center: [lat.toFixed(6), lng.toFixed(6)].join(","),
      zoom: map.getZoom(),
    });
    link.href = url.href;
  };
  map.on("moveend", update);
  update();
}

// The result photo opens the spot. Photo enlargement stays inside the detail card.
function thumbnail(index) {
  const photo = photos[index];
  const image = photo
    ? '<img loading="' +
      (firstPhotos.has(index) ? "eager" : "lazy") +
      '" referrerpolicy="no-referrer" alt="" src="' +
      safe(photo[0]) +
      '" onerror="this.parentNode.classList.add(&quot;missing&quot;);this.remove()">'
    : "";
  return (
    '<button type="button" class="' +
    (photo ? "cover" : "artwork") +
    '" aria-haspopup="dialog" aria-label="' +
    safe(data[index][2]) +
    'の詳細" onclick="openSpot(' +
    index +
    ')">' +
    image +
    "</button>"
  );
}
function spotRow(index) {
  const [i, c, n] = data[index];
  const [, price, level] = meta[index] || [];
  const cost = price || (level ? $("cost").options[level].text : "");
  const liked = likes.has(n);
  const place =
    placeMode() && chosen.size === 1 && i === station ? "" : st[i] + "駅　";
  return (
    '<article id="row' +
    index +
    '" data-category="' +
    c +
    '">' +
    thumbnail(index) +
    '<button class="readSpot" aria-haspopup="dialog" onclick="openSpot(' +
    index +
    ')"><span>' +
    safe(place ? place.trim() : cats[c]) +
    "</span><strong>" +
    safe(n) +
    "</strong>" +
    (cost
      ? "<span>" + (updates[index]?.[2] ? "推定 " : "") + safe(cost) + "</span>"
      : "") +
    "</button>" +
    '<button class="like" aria-label="' +
    safe(n) +
    (liked ? "の保存を解除" : "を保存") +
    '" aria-pressed="' +
    liked +
    '" onclick="save(' +
    index +
    ')">' +
    (liked ? "♥" : "♡") +
    "</button></article>"
  );
}
function showFinder() {
  q.value = "";
  suggest.replaceChildren();
  $("clearQuery").hidden = !$("key").value;
  $("clearQuery").onclick = () => {
    $("key").value = "";
    $("finder").close();
    render();
    showList();
  };
  $("shortcuts").hidden = false;
  $("finder").showModal();
  q.focus();
}
function finishSearch(i) {
  $("finder").close();
  $("key").value = "";
  choose(i);
  showList();
}
function keyword() {
  const term = q.value.trim();
  if (!term) return;
  $("finder").close();
  $("every").click();
  $("reset").click();
  $("key").value = term;
  q.value = "";
  render();
  showList();
}
function searchOptions() {
  const term = q.value.trim();
  $("shortcuts").hidden = !!term;
  suggest.replaceChildren();
  if (!term) return;
  const matches = findStations();
  const add = (name, sub, click) => {
    const button = document.createElement("button");
    button.textContent = name;
    if (sub) {
      const small = document.createElement("small");
      small.textContent = sub;
      button.append(small);
    }
    button.onclick = click;
    suggest.append(button);
  };
  const addStation = (i) =>
    add(
      st[i] + "駅",
      (typeof province === "function" ? province(i) + "　" : "") +
        (memberships[i].length ? names[memberships[i][0]] : ""),
      () => finishSearch(i),
    );
  matches.slice(0, 2).forEach(addStation);
  add("「" + term + "」で全駅を検索", "", keyword);
  const key = norm(term.toLowerCase()),
    seen = new Set(),
    suggestions = [];
  for (let i = 0; i < data.length && seen.size < 3; i++) {
    const [stationIndex, , name] = data[i];
    if (seen.has(name) || !norm(name.toLowerCase()).includes(key)) continue;
    seen.add(name);
    suggestions.push(i);
    add(name, st[stationIndex] + "駅", () => {
      $("finder").close();
      openSpot(i, suggestions);
    });
  }
  if (matches.length > 2) {
    add("ほかの駅を表示", "", (e) => {
      e.currentTarget.remove();
      matches.slice(2, 40).forEach(addStation);
    });
  }
}
q.oninput = searchOptions;
q.onkeydown = (e) => {
  if (e.isComposing) return;
  if (e.key === "Enter" && q.value.trim()) {
    e.preventDefault();
    const matches = findStations();
    if (matches.length) finishSearch(matches[0]);
    else keyword();
  }
  if (e.key === "ArrowDown") {
    e.preventDefault();
    suggest.querySelector("button")?.focus();
  }
};
$("finder").addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !event.isComposing) {
    event.preventDefault();
    $("finder").close();
  }
});
