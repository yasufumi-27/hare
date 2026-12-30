const q = document.querySelector("#find input");
const cards = [...document.querySelectorAll("article")];
const prefs = [...document.querySelectorAll("main button")].sort(
  (a, b) => a.dataset.i - b.dataset.i,
);
const themes = [...document.querySelectorAll("nav button")];
const count = document.querySelector("#count");
const results = document.querySelector("#results");
const groups = document.querySelector("#prefList");
let start = 0;
for (const [label, end] of [
  ["北海道・東北", 7],
  ["関東", 14],
  ["中部", 23],
  ["近畿", 30],
  ["中国", 35],
  ["四国", 39],
  ["九州・沖縄", 47],
]) {
  const group = document.createElement("optgroup");
  group.label = label;
  for (const b of prefs.slice(start, end))
    group.append(new Option(b.textContent, b.dataset.i));
  groups.append(group);
  start = end;
}
groups.onchange = () => {
  if (groups.value !== "") prefs[Number(groups.value)].click();
};
const buttons = [...document.querySelectorAll("main button,nav button")];
function show(test, active) {
  groups.value = active?.dataset.i ?? "";
  for (const b of buttons) {
    const on =
      b === active ||
      (active?.dataset.i != null && b.dataset.i === active.dataset.i);
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", on);
  }
  let n = 0;
  cards.forEach((card, i) => {
    card.hidden = !test(card, i);
    if (!card.hidden) n++;
  });
  count.textContent = n
    ? n + " 件のデート候補"
    : "見つかりませんでした。別の言葉で検索してみてください。";
}
function showFinder() {
  q.value = "";
  showHints();
  document.querySelector("#finder").showModal();
  q.focus();
}
function showHints() {
  const hints = document.querySelector("#hints");
  const term = q.value.trim().normalize("NFKC").toLowerCase();
  document.querySelector("#shortcuts").hidden = !!term;
  hints.replaceChildren();
  if (!term) return;
  const found = cards.filter((card) =>
    card.textContent.normalize("NFKC").toLowerCase().includes(term),
  );
  for (const card of found.slice(0, 8)) {
    const b = document.createElement("button");
    b.textContent =
      card.querySelector("h2").textContent +
      "　" +
      prefs[cards.indexOf(card)].textContent;
    b.onclick = () => {
      show((c) => c === card);
      reveal();
    };
    hints.append(b);
  }
  if (!found.length) hints.textContent = "該当するスポットがありません";
}
function reveal() {
  results.style.removeProperty("min-height");
  document.querySelector("#finder").close();

  results.tabIndex = -1;
  results.focus({ preventScroll: true });
  results.scrollIntoView({ block: "start" });
}
const list = document.querySelector("#list");
let slide;
function switchTheme(button, test) {
  const previous = themes.findIndex((theme) => theme.classList.contains("on"));
  const selected = themes.indexOf(button);
  // A short result (especially おまかせ) must still fill the current viewport.
  const top = results.getBoundingClientRect().top;
  results.style.minHeight = Math.ceil(window.innerHeight - top) + "px";
  slide?.cancel();
  show(test, button);
  if (
    reduced.matches ||
    (previous === selected && button.textContent !== "おまかせ")
  )
    return;

  const direction = selected < previous ? -1 : 1;
  const offset = direction * Math.min(120, list.clientWidth * 0.24);
  slide = list.animate(
    [
      { transform: `translateX(${offset}px)`, opacity: 0.15 },
      { transform: "translateX(0)", opacity: 1 },
    ],
    { duration: 380, easing: "cubic-bezier(.18,.78,.22,1)" },
  );
}

buttons.forEach(
  (b) =>
    (b.onclick = () => {
      const id = b.dataset.i;
      if (id === "12") {
        location.href = "Tokyo.html";
        return;
      }
      if (+id >= 7 && +id <= 13) {
        location.href = "Kanto.html?pref=" + (+id + 1);
        return;
      }
      q.value = "";
      document.querySelector("#find button").textContent = "検索";
      const t = b.textContent;
      const j =
        t === "おまかせ" ? Math.floor(Math.random() * cards.length) : id;
      const test = (card, i) =>
        j != null
          ? i == j
          : t === "全国" || card.querySelector("small").textContent.endsWith(t);
      if (id == null) {
        switchTheme(b, test);
      } else {
        show(test, b);
        reveal();
      }
    }),
);
q.oninput = showHints;
function filterSearch() {
  const term = q.value.trim().normalize("NFKC").toLowerCase();
  show(
    (card) => card.textContent.normalize("NFKC").toLowerCase().includes(term),
    term ? null : themes[0],
  );
}
document.querySelector("#find").onsubmit = (e) => {
  e.preventDefault();
  filterSearch();
  q.blur();
  reveal();
};
show(() => true, themes[0]);
const switcher = document.querySelector("#switch");
switcher.onclick = () => {
  const mapped = switcher.closest("section").classList.toggle("mapped");
  switcher.textContent = mapped ? "都道府県一覧に戻る" : "日本地図から選ぶ　›";
  switcher.setAttribute("aria-pressed", mapped);
  if (mapped) {
    const map = document.querySelector("main");
    map.scrollLeft = map.scrollWidth - map.clientWidth;
  }
};

// The wheel and the list share the same 47 destinations.
const drum = document.querySelector("#drum");
const strip = document.querySelector("#strip");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const serial = document.querySelector("#serial");
const destination = document.querySelector("#destination");
const memo = document.querySelector("#memo");
const go = document.querySelector("#go");
let cursor = 18;

// Both names travel on the same vertical roll, curving away at its edges.
function rollName(pref, direction) {
  drum.querySelector(".curtain[aria-hidden]")?.remove();
  strip.getAnimations().forEach((animation) => animation.cancel());
  const previous = strip.textContent;
  strip.textContent = pref;
  if (!direction || reduced.matches || previous === pref) return;

  const outgoing = document.createElement("div");
  outgoing.className = "curtain";
  outgoing.setAttribute("aria-hidden", "true");
  outgoing.textContent = previous;
  drum.append(outgoing);
  const frame = (offset) => ({
    transform: `perspective(300px) translateY(${offset * 100}%) rotateX(${-offset * 54}deg)`,
    opacity: 1 - Math.abs(offset) * 0.65,
  });
  const timing = { duration: 430, easing: "cubic-bezier(.28,.08,.18,1)" };
  outgoing.animate([frame(0), frame(-direction)], timing).onfinish = () =>
    outgoing.remove();
  strip.animate([frame(direction), frame(0)], timing);
}
function selectPlace(index, animate = true) {
  const dir = Math.sign(index - cursor);
  cursor = ((index % cards.length) + cards.length) % cards.length;
  const item = cards[cursor];
  const pref = prefs[cursor].textContent;
  const spot = item.querySelector("h2").textContent;
  rollName(pref, animate ? dir : 0);
  serial.textContent = String(cursor + 1).padStart(2, "0") + " / 47";
  destination.textContent = spot;
  memo.textContent = item.querySelector("p").textContent;
  go.href = item.querySelector("a[target]").href;
  go.setAttribute("aria-label", spot + "をGoogleマップで開く");
  drum.setAttribute("aria-valuenow", cursor + 1);
  drum.setAttribute("aria-valuetext", pref);
  if (animate && !reduced.matches) {
    document.dispatchEvent(new CustomEvent("journeychange", { detail: dir }));
    document.querySelector(".stub").animate(
      [
        {
          transform: "perspective(550px) translateY(-12px) rotateX(-32deg)",
          opacity: 0.45,
        },
        { transform: "none", opacity: 1 },
      ],
      { duration: 280, easing: "ease-out" },
    );
  }
}
selectPlace(cursor, false);
document.querySelector("#prev").onclick = () => selectPlace(cursor - 1);
document.querySelector("#next").onclick = () => selectPlace(cursor + 1);
document.querySelector("#spin").onclick = () =>
  selectPlace(cursor + 1 + Math.floor(Math.random() * (cards.length - 1)));
drum.onkeydown = (e) => {
  const keys = {
    ArrowRight: cursor + 1,
    ArrowUp: cursor + 1,
    ArrowLeft: cursor - 1,
    ArrowDown: cursor - 1,
    Home: 0,
    End: cards.length - 1,
  };
  if (Object.hasOwn(keys, e.key)) {
    e.preventDefault();
    selectPlace(keys[e.key]);
  }
};
let startX = null;
drum.onpointerdown = (e) => {
  if (!e.isPrimary) return;
  startX = e.clientX;
  drum.setPointerCapture(e.pointerId);
};
drum.onpointermove = (e) => {
  if (startX === null || !drum.hasPointerCapture(e.pointerId)) return;
  const delta = startX - e.clientX;
  if (Math.abs(delta) > 38) {
    selectPlace(cursor + Math.sign(delta));
    startX = e.clientX;
  }
};
drum.onlostpointercapture = () => {
  startX = null;
};
document.querySelector("#finder").addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !event.isComposing) {
    event.preventDefault();
    event.currentTarget.close();
  }
});

// The coast is the permanent background, also shown when scripts are disabled.
function setupScenery() {
  const controls = document.querySelector(".sceneryControls");
  const pictures = [null, ...document.querySelectorAll(".window .scenery")];
  const names = ["海辺の桜", "紅葉の渓谷", "雪の温泉街"];
  const next = document.querySelector("#nextScene");
  const play = document.querySelector("#playScene");
  let index = 0;
  let paused = reduced.matches;
  let timer;
  function update() {
    clearTimeout(timer);
    pictures.forEach((picture, i) => {
      picture?.classList.toggle("current", i === index);
      next.children[i].classList.toggle("current", i === index);
    });
    document.querySelector(".carriage").dataset.season = index;
    next.setAttribute("aria-label", names[index] + "、次の風景へ");
    play.classList.toggle("paused", paused);
    play.setAttribute(
      "aria-label",
      "アニメーションを" + (paused ? "再生" : "停止"),
    );
    if (!paused && !document.hidden) timer = setTimeout(advance, 6000);
  }
  function advance() {
    do {
      index = (index + 1) % pictures.length;
    } while (index && !pictures[index].naturalWidth);
    update();
  }
  next.onclick = advance;
  play.onclick = () => {
    paused = !paused;
    update();
  };
  reduced.addEventListener("change", () => {
    paused = reduced.matches;
    update();
  });
  document.addEventListener("visibilitychange", update);
  update();
  controls.hidden = false;
}
setupScenery();
