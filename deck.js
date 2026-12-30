// Keep the order from the list as it was when the detail view opened.
const openSpot = (() => {
  const dialog = $("spot"),
    stack = $("stack");
  const back = $("beforeSpot"),
    next = $("afterSpot"),
    dismiss = $("closeSpot");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let order,
    at,
    gesture,
    moving = false,
    suppressClick = false,
    closing = false;
  let current,
    origin,
    animationId = 0;

  let tap;
  function clearTap() {
    clearTimeout(tap?.timer);
    tap = null;
  }

  function likeCard(card) {
    const bookmark = card.querySelector(".bookmark");
    if (bookmark.getAttribute("aria-pressed") !== "true") bookmark.click();
    card.querySelector(".likePulse")?.remove();
    const heart = document.createElement("span");
    heart.className = "likePulse";
    heart.setAttribute("aria-hidden", "true");
    heart.textContent = "♥";
    card.append(heart);
    setTimeout(() => heart.remove(), 650);
  }

  function makeCard(pos) {
    const index = order[pos];
    const [stationIndex, category, name, text] = data[index];
    const card = document.createElement("div");
    card.className = "postcard";
    card.dataset.pos = pos;
    card.dataset.category = category;
    card.innerHTML =
      '<div class="cardScroll">' +
      '<div class="scene"></div>' +
      '<div class="caption"><div class="place">' +
      safe(st[stationIndex] + "駅　/　" + cats[category]) +
      "</div>" +
      "<h2>" +
      safe(name) +
      "</h2><p>" +
      safe(text) +
      "</p>" +
      more(index) +
      "</div></div>" +
      detailsFor(index) +
      '<button class="bookmark"></button>';
    if (photos[index]) {
      const [src, source] = photos[index];
      const cover = card.querySelector(".scene");
      cover.className = "cover";
      const photo = new Image();
      photo.draggable = false;
      photo.alt = name + "の掲載写真";
      photo.referrerPolicy = "no-referrer";
      photo.onerror = () => {
        const fallback = document.createElement("a");
        fallback.className = "cover missing";
        fallback.href = source;
        fallback.target = "_blank";
        fallback.rel = "noopener noreferrer";
        fallback.setAttribute("aria-label", name + "の写真の掲載元");
        cover.replaceWith(fallback);
      };
      cover.append(photo);
      photo.src = src;
    }
    const bookmark = card.querySelector(".bookmark");
    const mark = () => {
      const on = likes.has(name);
      bookmark.textContent = on ? "♥" : "♡";
      bookmark.setAttribute("aria-label", on ? "保存解除" : "保存");
      bookmark.setAttribute("aria-pressed", on);
    };
    mark();
    bookmark.onclick = () => {
      save(index);
      mark();
    };
    return card;
  }

  function neighbor(direction) {
    return (at + direction + order.length) % order.length;
  }

  // Two results share one neighbor in both directions.
  function arrange(animate = false) {
    const positions = [...new Set([at, neighbor(1), neighbor(-1)])];
    for (const card of [...stack.children]) {
      if (!positions.includes(+card.dataset.pos)) card.remove();
      card.removeAttribute("id");
      card.querySelector("h2").removeAttribute("id");
    }
    positions.forEach((pos, depth) => {
      let card = stack.querySelector('[data-pos="' + pos + '"]');
      if (!card) {
        card = makeCard(pos);
        stack.append(card);
      }
      const previous = card.dataset.depth;
      card.dataset.depth = depth;
      card.inert = depth !== 0;
      card.style.removeProperty("transform");
      card.style.removeProperty("opacity");
      card.style.removeProperty("z-index");
      if (animate && depth && previous !== String(depth) && !reduced.matches) {
        card.animate(
          [
            { transform: "scale(.96)", opacity: 0 },
            { transform: getComputedStyle(card).transform, opacity: 1 },
          ],
          { duration: 230, easing: "ease-out" },
        );
      }
      if (!depth) {
        current = card;
        card.id = "spotBody";
        card.querySelector("h2").id = "spotName";
        card.scrollTop = 0;
        card.querySelector(".cardScroll").scrollTop = 0;
        card.querySelector(".caption").scrollTop = 0;
      }
    });
    back.disabled = next.disabled = order.length < 2;
    back.setAttribute(
      "aria-label",
      at === 0 ? "最後のスポットへ" : "前のスポット",
    );
    next.setAttribute(
      "aria-label",
      at === order.length - 1 ? "最初のスポットへ" : "次のスポット",
    );
    $("position").textContent = at + 1 + " / " + order.length;
    $("position").setAttribute(
      "aria-label",
      $("spotName").textContent +
        "、" +
        order.length +
        "件中" +
        (at + 1) +
        "件目",
    );
  }

  function follow(dx) {
    const direction = dx < 0 ? 1 : -1;
    const under =
      order.length > 1 &&
      stack.querySelector('[data-pos="' + neighbor(direction) + '"]');
    if (!under) dx *= 0.16;
    const progress = Math.min(1, Math.abs(dx) / stack.clientWidth);
    current.style.transform =
      "translateX(" +
      dx +
      "px) rotate(" +
      (dx / stack.clientWidth) * 8 +
      "deg)";
    for (const card of stack.children) {
      if (card === current) continue;
      card.style.zIndex = card === under ? "2" : "1";
      const tilt = card.dataset.depth === "1" ? 1 : -1;
      const amount = card === under ? 1 - progress : 1;
      card.style.transform =
        "translateY(" +
        -9 * amount +
        "px) rotate(" +
        tilt * 4 * amount +
        "deg) scale(" +
        (1 - 0.022 * amount) +
        ")";
    }
  }

  function turn(direction) {
    if (moving || closing || !dialog.open) return;
    clearTap();
    for (const card of stack.children)
      card.getAnimations().forEach((a) => a.finish());
    if (order.length < 2) direction = 0;
    const id = ++animationId;
    moving = true;
    const outgoing = current;
    const incoming = stack.querySelector(
      '[data-pos="' + neighbor(direction) + '"]',
    );
    const finish = () => {
      if (id !== animationId) return;
      moving = false;
      if (direction) at = neighbor(direction);
      if (direction && outgoing.contains(document.activeElement))
        dismiss.focus({ preventScroll: true });
      if (direction) arrange(true);
      else
        for (const card of stack.children) {
          card.style.removeProperty("transform");
          card.style.removeProperty("z-index");
        }
    };
    if (reduced.matches) {
      finish();
      return;
    }
    const duration = direction ? 340 : 210;
    const opts = { duration, easing: "cubic-bezier(.2,.78,.25,1)" };
    const animations = [];
    for (const card of stack.children) {
      const from = getComputedStyle(card).transform;
      if (card === outgoing && direction) {
        animations.push(
          card.animate(
            [
              { transform: from, opacity: 1 },
              {
                transform:
                  "translateX(" +
                  -direction * 118 +
                  "%) rotate(" +
                  -direction * 9 +
                  "deg)",
                opacity: 0,
              },
            ],
            opts,
          ),
        );
      } else {
        card.style.removeProperty("transform");
        if (direction) card.style.zIndex = card === incoming ? "2" : "1";
        const to =
          card === incoming ? "none" : getComputedStyle(card).transform;
        const light = card === incoming && direction;
        animations.push(
          card.animate(
            [
              { transform: from, filter: getComputedStyle(card).filter },
              {
                transform: to,
                filter: light ? "brightness(1)" : getComputedStyle(card).filter,
              },
            ],
            opts,
          ),
        );
      }
    }
    Promise.all(animations.map((a) => a.finished)).then(finish, () => {});
  }
  function close() {
    if (closing) return;
    clearTap();
    closing = true;
    gesture = null;
    if (reduced.matches) {
      dialog.close();
      return;
    }
    dialog.classList.add("leaving");
    const deck = dialog.querySelector(".deck");
    const style = getComputedStyle(deck);
    deck.animate(
      [
        { opacity: style.opacity, transform: style.transform },
        { opacity: 0, transform: "translateY(9px) scale(.94)" },
      ],
      { duration: 190, easing: "ease-in", fill: "forwards" },
    ).onfinish = () => dialog.close();
  }
  dismiss.onclick = close;
  back.onclick = () => turn(-1);
  next.onclick = () => turn(1);
  dialog.addEventListener("cancel", (e) => {
    e.preventDefault();
    close();
  });
  dialog.addEventListener("close", () => {
    clearTap();
    animationId++;
    moving = closing = suppressClick = false;
    gesture = null;
    dialog.classList.remove("leaving");
    dialog
      .querySelector(".deck")
      .getAnimations()
      .forEach((a) => a.cancel());
    stack.replaceChildren();
    if (origin && !origin.isConnected)
      $("launch").focus({ preventScroll: true });
  });
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) close();
  });
  dialog.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      turn(e.key === "ArrowLeft" ? -1 : 1);
    }
  });
  stack.addEventListener("dragstart", (e) => e.preventDefault());
  stack.addEventListener("pointerdown", (e) => {
    suppressClick = false;
    if (!e.isPrimary || e.button !== 0 || moving || closing) return;
    for (const card of stack.children)
      card.getAnimations().forEach((a) => a.finish());
    gesture = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      t: performance.now(),
      drag: false,
    };
  });
  stack.addEventListener("pointermove", (e) => {
    if (!gesture || gesture.id !== e.pointerId) return;
    const dx = e.clientX - gesture.x,
      dy = e.clientY - gesture.y;
    if (!gesture.drag) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 9) return;
      if (Math.abs(dx) < Math.abs(dy) * 1.2) {
        gesture = null;
        return;
      }
      clearTap();
      gesture.drag = true;
      suppressClick = true;
      stack.setPointerCapture(e.pointerId);
    }
    if (!reduced.matches) follow(dx);
  });
  function release(e) {
    if (!gesture || e.pointerId !== gesture.id) return;
    if (e.type === "lostpointercapture" && e.target !== stack) return;
    const g = gesture;
    gesture = null;
    if (!g.drag) return;
    const dx = e.clientX - g.x;
    const far = Math.abs(dx) > stack.clientWidth * 0.2;
    const flick =
      Math.abs(dx) > 30 && Math.abs(dx) / (performance.now() - g.t) > 0.45;
    turn(e.type === "pointerup" && (far || flick) ? -Math.sign(dx) : 0);
  }
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
    stack.addEventListener(type, release);
  stack.addEventListener(
    "click",
    (e) => {
      if ((suppressClick && e.detail !== 0) || moving || closing) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      // Preserve keyboard activation, modified links and synthetic clicks.
      if (
        !e.detail ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.altKey ||
        !current.contains(e.target)
      )
        return;

      const x = e.clientX,
        y = e.clientY;
      const twice =
        tap &&
        performance.now() - tap.time <= 320 &&
        Math.hypot(x - tap.x, y - tap.y) <= 36;
      clearTap();
      if (twice) {
        e.preventDefault();
        e.stopPropagation();
        likeCard(current);
        return;
      }

      tap = { x, y, time: performance.now() };
      const control = e.target.closest("a,button");
      // An empty heart can be filled immediately. Wait for the second tap
      // before following a link, removing a like or activating other controls.
      if (!control || control.matches('.bookmark[aria-pressed="false"]'))
        return;
      e.preventDefault();
      e.stopPropagation();
      tap.timer = setTimeout(() => {
        tap = null;
        if (dialog.open && current.contains(control)) control.click();
      }, 320);
    },
    true,
  );

  return function openSpot(index, results) {
    order =
      results ||
      Array.from($("cards").querySelectorAll('article[id^="row"]'), (row) =>
        Number(row.id.slice(3)),
      );
    at = order.indexOf(index);
    if (at < 0) {
      order = [index];
      at = 0;
    }
    origin = document.activeElement;
    arrange();
    dialog.showModal();
  };
})();
