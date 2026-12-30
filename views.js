// A display change must not rebuild results or change the selected station.
(() => {
  const group = document.querySelector(".viewSwitch");
  const target = document.querySelector("#cards, #list");
  const storageKey = "hare_display";
  const icons = {
    list: '<path d="M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    tiles:
      '<path fill="currentColor" d="M3 3h7.5v7.5H3zm10.5 0H21v7.5h-7.5zM3 13.5h7.5V21H3zm10.5 0H21V21h-7.5z"/>',
  };
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", "スポットの表示形式");
  const select = (view) => {
    target.classList.toggle("tiles", view === "tiles");
    for (const button of group.children)
      button.setAttribute("aria-pressed", String(button.dataset.view === view));
  };
  for (const [view, label] of [
    ["list", "一覧表示"],
    ["tiles", "画像タイル表示"],
  ]) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.view = view;
    button.title = label;
    button.setAttribute("aria-label", label);
    button.setAttribute("aria-controls", target.id);
    button.innerHTML =
      '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none">' +
      icons[view] +
      "</svg>";
    button.onclick = () => {
      select(view);
      try {
        localStorage.setItem(storageKey, view);
      } catch {}
    };
    group.append(button);
  }
  if (target.id === "list") {
    const art = {
      散歩: "walk",
      自然: "nature",
      街並み: "town",
      屋内: "inside",
      夜景: "night",
    };
    for (const card of target.querySelectorAll("article")) {
      const theme = card
        .querySelector("small")
        .textContent.split("/")
        .pop()
        .trim();
      const label = card.querySelector("small");
      const prefecture = label.textContent.split("　")[1];
      const tag = document.createElement("span");
      tag.className = "themeLabel";
      tag.textContent = theme;
      label.replaceChildren(prefecture + " ", tag);
      const name = card.querySelector("h2").textContent;
      const scenes = [
        [/海浜公園|植物園/, "flower"],
        [/河童橋|スカイウォーク|角島|鳴門/, "bridge"],
        [/温泉|湯畑|海地獄/, "onsen"],
        [/水族館|シーワールド/, "water"],
        [/砂丘/, "sand"],
        [/農場|成趣園/, "field"],
        [/運河|堀川|美観地区/, "canal"],
        [/白良浜|桂浜|青島/, "sea"],
      ];
      card.dataset.theme =
        scenes.find(([pattern]) => pattern.test(name))?.[1] ||
        art[theme] ||
        "nature";
    }
  }
  let initial = "list";
  try {
    if (localStorage.getItem(storageKey) === "tiles") initial = "tiles";
  } catch {}
  select(initial);
})();
