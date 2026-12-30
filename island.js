import * as T from "./lib/three.js";

const canvas = document.querySelector("#island");
const stage = canvas.parentNode;
const motion = matchMedia("(prefers-reduced-motion: reduce)");
if (canvas.getContext("webgl2", { antialias: true, alpha: true })) startModel();
function startModel() {
  canvas.addEventListener("webglcontextlost", () => {
    stage.classList.remove("ready");
  });
  canvas.addEventListener("webglcontextrestored", () => wake());
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-6, 6, 5, -5, 0.1, 80);
  camera.position.set(0, 8.2, 19);
  camera.lookAt(0, 0.85, 0);
  const light = new T.DirectionalLight(0xffeed1, 2.44);
  light.position.set(-6, 12, 6);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  Object.assign(light.shadow.camera, {
    left: -7,
    right: 7,
    top: 7,
    bottom: -7,
    near: 0.1,
    far: 34,
  });
  light.shadow.normalBias = 0.016;
  light.shadow.bias = -0.0002;
  light.shadow.radius = 2;
  scene.add(light, new T.HemisphereLight(0xfffcf6, 0xf0dbd3, 1.52));

  const pi = Math.PI,
    tau = 2 * pi;
  const cream = 0xffe7b0,
    gold = 0xf4ac44,
    green = 0x085052,
    ink = 0x14363e,
    red = 0xe44623,
    white = 0xfff9ea;
  let seed = 192;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = (arr) => arr[Math.floor(random() * arr.length)];
  // Bake fixed parts into a single draw call per moving assembly.
  const matte = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.83,
    flatShading: true,
  });
  let parts = [];
  function add(geometry, color, x, y, z, rx = 0, ry = 0, rz = 0) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    g.deleteAttribute("uv");
    const c = new T.Color(color);
    const rgb = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < rgb.length; i += 3) c.toArray(rgb, i);
    g.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
    g.rotateX(rx);
    g.rotateZ(rz);
    g.rotateY(ry);
    g.translate(x, y, z);
    parts.push(g);
  }
  function finish(parent = scene) {
    const mesh = new T.Mesh(T.mergeGeometries(parts), matte);
    parts = [];
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  function box(c, x, y, z, w, h, d, ry = 0, rz = 0) {
    add(new T.BoxGeometry(w, h, d), c, x, y, z, 0, ry, rz);
  }
  function drum(c, x, y, z, r, h, top = r, n = 48) {
    add(new T.CylinderGeometry(top, r, h, n), c, x, y, z);
  }
  function puff(c, x, y, z, w, h, d, detail = 1) {
    add(
      new T.IcosahedronGeometry(1, detail).scale(w, h, d),
      c,
      x,
      y,
      z,
      0,
      random() * pi,
    );
  }
  function ring(c, r, y, thick) {
    add(new T.TorusGeometry(r, thick, 8, 128), c, 0, y, 0, pi / 2);
  }
  function radial(c, r, a, y, w, h, d) {
    box(c, r * Math.sin(a), y, r * Math.cos(a), w, h, d, a);
  }
  // Enamel plinth, brass rims and the lake.
  drum(ink, 0, -0.6, 0, 4.65, 0.32, 4.94, 128);
  drum(green, 0, -0.283, 0, 4.98, 0.41, 4.98, 128);
  ring(gold, 4.95, -0.456, 0.054);
  ring(cream, 4.97, -0.132, 0.05);
  drum(0x48bdc5, 0, -0.055, 0, 4.94, 0.11, 4.94, 128);
  for (let i = 0; i < 110; i++) {
    const r = 4.82 * Math.sqrt(random()),
      a = random() * tau;
    box(
      pick([0x73dfe3, 0xacefe8, 0x299cab]),
      Math.sin(a) * r,
      0.008,
      Math.cos(a) * r,
      0.09 + random() * 0.28,
      0.01,
      0.028,
    );
  }
  for (let i = 0; i < 84; i++)
    radial(gold, 4.982, (i * tau) / 84, -0.285, 0.026, 0.07, 0.028);
  // Slopes of Fuji with a continuous irregular snow line.
  const N = 44;
  const ridges = Array.from({ length: N }, (_, i) => [
    1 + random() * 0.13,
    random() * 0.5 + 0.12 * Math.sin(i * 3),
  ]);
  function mountainPoint(i, j) {
    const a = (tau * i) / N,
      [frost, slope] = ridges[i % N];
    const r = [2.48, 1.6, 0.88 + slope * 0.39, 0.42, 0.23][j] * frost;
    return [
      -0.75 + r * Math.sin(a),
      [0.04, 1.28, 2.65 - slope, 3.86 + 0.05 * Math.cos(a * 6), 3.78][j],
      -1.72 + r * Math.cos(a),
    ];
  }
  for (let i = 0; i < N; i++)
    for (let j = 0; j < 4; j++) {
      const [a, b, c, d] = [
        mountainPoint(i, j),
        mountainPoint(i + 1, j),
        mountainPoint(i + 1, j + 1),
        mountainPoint(i, j + 1),
      ];
      const g = new T.BufferGeometry();
      g.setAttribute(
        "position",
        new T.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3),
      );
      g.computeVertexNormals();
      add(
        g,
        j >= 2
          ? pick([white, 0xe9f7fc, 0xe1f1fc])
          : pick([0x386190, 0x4176a2, 0x5783ae, 0x385981]),
        0,
        0,
        0,
      );
    }
  drum(0x8fb7d2, -0.75, 3.77, -1.72, 0.31, 0.04);
  function mound(x, z, r, h) {
    puff(0x887c65, x, 0.04, z, r, h, r);
    puff(0x86ad53, x, 0.17, z, r * 0.98, h, r * 0.98);
  }
  for (let i = 0; i < 18; i++) {
    const a = i * 0.35;
    mound(
      -0.75 + Math.sin(a) * 2,
      -1.65 + Math.cos(a) * 2,
      0.6 + random() * 0.35,
      0.35 + random() * 0.7,
    );
  }
  mound(2.35, -0.45, 1.53, 0.65);
  mound(-2.84, 1, 1.02, 0.34);
  function pine(x, y, z, s) {
    drum(0x66442c, x, y + s * 0.24, z, 0.055 * s, 0.48 * s);
    for (let j = 0; j < 3; j++)
      drum(
        [0x115c50, 0x26805e, 0x4c995b][j],
        x,
        y + s * (0.46 + j * 0.22),
        z,
        s * (0.35 - j * 0.05),
        s * 0.56,
        0.01,
        8,
      );
  }
  for (let i = 0; i < 52; i++) {
    const a = random() * tau,
      r = 2.25 + random() * 1.34;
    const x = Math.sin(a) * r,
      z = Math.cos(a) * r;
    if (z > 0.32 || Math.hypot(x - 2.45, z + 0.6) < 0.95) continue;
    pine(x, 0.24, z, 0.6 + random() * 0.85);
  }
  // Five-storey shrine with sweeping tiled eaves.
  const tx = 2.37,
    tz = -0.55;
  box(0xb5a38a, tx, 0.74, tz, 1.47, 0.27, 1.47);
  for (let i = 0; i < 5; i++) {
    const y = 1.02 + i * 0.52,
      w = 1.46 - i * 0.125;
    box(red, tx, y, tz, w * 0.57, 0.38, w * 0.57);
    for (const s of [-1, 1]) {
      box(cream, tx, y, tz + s * w * 0.294, w * 0.44, 0.2, 0.02);
      box(cream, tx + s * w * 0.294, y, tz, 0.02, 0.2, w * 0.44);
      for (const v of [-1, 0, 1]) {
        box(red, tx + v * w * 0.19, y, tz + s * w * 0.31, 0.04, 0.31, 0.04);
        box(red, tx + s * w * 0.31, y, tz + v * w * 0.19, 0.04, 0.31, 0.04);
      }
    }
    box(gold, tx, y + 0.145, tz, w * 0.93, 0.05, w * 0.93);
    for (let k = 0; k < 4; k++) {
      const a = (k * pi) / 2,
        pts = [];
      for (let j = 0; j < 9; j++) {
        const x = (j - 4) / 4;
        for (const f of [1, 0.42])
          pts.push(
            tx + (Math.cos(a) * x + Math.sin(a)) * w * 0.5 * f,
            y + 0.17 + (0.22 * (1 - f)) / 0.58 + 0.1 * x ** 4 * f,
            tz + (Math.cos(a) - Math.sin(a) * x) * w * 0.5 * f,
          );
      }
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
      const indices = [];
      for (let j = 0; j < 16; j += 2)
        indices.push(j, j + 2, j + 1, j + 1, j + 2, j + 3);
      g.setIndex(indices);
      g.computeVertexNormals();
      add(g, ink, 0, 0, 0);
    }
    box(green, tx, y + 0.39, tz, w * 0.44, 0.06, w * 0.44);
  }
  drum(gold, tx, 3.86, tz, 0.063, 0.77, 0.008, 12);
  for (let i = 0; i < 6; i++)
    drum(gold, tx, 3.64 + i * 0.072, tz, 0.115 - i * 0.012, 0.042);
  function cherry(x, y, z, s) {
    drum(0x6f3c29, x, y + 0.47 * s, z, 0.095 * s, 0.95 * s, 0.05 * s, 8);
    for (let i = 0; i < 10; i++) {
      const a = (i * tau) / 10;
      puff(
        pick([0xff7996, 0xffa8b0, 0xffbed1, 0xffd2da]),
        x + 0.34 * s * Math.cos(a),
        y + s * (0.86 + random() * 0.39),
        z + 0.33 * s * Math.sin(a),
        0.39 * s,
        0.36 * s,
        0.37 * s,
      );
    }
    puff(0xffb5c8, x, y + 1.34 * s, z, 0.44 * s, 0.36 * s, 0.44 * s);
  }
  for (const args of [
    [-3.03, 0.31, 0.44, 1.31],
    [-2.87, 0.22, 1.79, 0.82],
    [-3.56, 0.12, -1.15, 1.2],
    [-1.83, 0.25, 0.75, 0.93],
    [3.32, 0.23, 0.8, 0.9],
    [1.59, 0.45, 0.7, 0.8],
    [3.43, 0.15, -1.4, 1.04],
    [1.15, 0.18, -2.87, 1.17],
    [0.31, 0.15, -3.42, 1.32],
  ])
    cherry(...args);
  // Torii in the shallows.
  for (const s of [-1, 1]) {
    const x = -0.36 + s * 0.59;
    drum(red, x, 0.89, 1.84, 0.085, 1.78, 0.076, 12);
    drum(ink, x, 0.15, 1.84, 0.107, 0.3);
    drum(gold, x, 1.59, 1.84, 0.1, 0.06);
    box(ink, -0.36 + s * 0.91, 1.91, 1.84, 0.53, 0.1, 0.24, 0, s * 0.17);
  }
  box(red, -0.36, 1.32, 1.84, 1.94, 0.105, 0.12);
  box(red, -0.36, 1.75, 1.84, 2.02, 0.16, 0.19);
  box(ink, -0.36, 1.87, 1.84, 1.51, 0.1, 0.24);
  box(gold, -0.36, 1.54, 1.94, 0.23, 0.32, 0.035);
  box(ink, -0.36, 1.54, 1.97, 0.18, 0.27, 0.035);
  // A railway on a trestle, with two rails and sleepers.
  const radius = 4.28;
  for (let i = 0; i < 32; i++) {
    const a = (i * tau) / 32;
    radial(0x92412c, radius, a, 0.29, 0.18, 0.59, 0.5);
    radial(red, radius, a, 0.51, 0.4, 0.09, 0.65);
    radial(0xab9175, radius, a, 0.07, 0.33, 0.14, 0.62);
  }
  for (let i = 0; i < 128; i++)
    radial(0x714e3b, radius, (i * tau) / 128, 0.64, 0.12, 0.052, 0.57);
  ring(0xaf3822, radius, 0.57, 0.12);
  for (const r of [4.1, 4.46]) ring(0x3e4240, r, 0.69, 0.034);
  for (let i = 0; i < 14; i++) {
    const a = random() * tau;
    puff(0x8e9d86, 3.67 * Math.sin(a), 0, 3.67 * Math.cos(a), 0.19, 0.18, 0.16);
  }
  const world = new T.Group();
  scene.add(world);
  const island = finish(world);
  // Carriages are tangent to the track at independent angular positions.
  const train = [];
  for (let i = 0; i < 6; i++) {
    box(ink, 0, 0.84, 0, 1.63, 0.13, 0.55);
    box(i < 3 ? green : 0xc33a1f, 0, 1.055, 0, 1.72, 0.34, 0.62);
    box(cream, 0, 1.41, 0, 1.72, 0.47, 0.62);
    box(gold, 0, 1.195, 0, 1.75, 0.048, 0.642);
    box(0x35565b, 0, 1.66, 0, 1.8, 0.1, 0.67);
    box(0x789397, 0, 1.725, 0, 1.64, 0.058, 0.55);
    for (const k of [-1, 1]) {
      box(0xa7b2ae, k * 0.46, 1.79, 0, 0.33, 0.075, 0.36);
      for (let j = 0; j < 6; j++) {
        const x = (j - 2.5) * 0.272;
        box(ink, x, 1.413, k * 0.318, 0.22, 0.285, 0.022);
        box(
          j % 3 === 0 ? 0xffc570 : 0x416979,
          x,
          1.42,
          k * 0.335,
          0.185,
          0.232,
          0.012,
        );
        box(cream, x, 1.48, k * 0.347, 0.186, 0.015, 0.01);
      }
      for (const side of [-1, 1]) {
        box(ink, k * 0.87, 1.415, side * 0.145, 0.034, 0.3, 0.244);
        box(white, k * 0.89, 1.09, side * 0.18, 0.055, 0.085, 0.1);
      }
      for (const x of [-0.66, -0.42, 0.42, 0.66])
        add(
          new T.CylinderGeometry(0.1, 0.1, 0.04, 12),
          ink,
          x,
          0.807,
          k * 0.225,
          pi / 2,
        );
    }
    train.push(finish(world));
  }
  // Wind-blown petals follow independent curved paths.
  const blossoms = [];
  const geo = new T.SphereGeometry(1, 6, 4);
  const pink = new T.MeshLambertMaterial({ color: 0xffacc4 });
  for (let i = 0; i < 35; i++) {
    const petal = new T.Mesh(geo, pink);
    petal.scale.set(0.095, 0.023, 0.055);
    scene.add(petal);
    blossoms.push({
      petal,
      x: random() * 11 - 5.5,
      z: random() * 8 - 3,
      t: random(),
      speed: random() * 0.055 + 0.07,
    });
  }
  // Blend between seasonal palettes without recreating the geometry.
  const colors = island.geometry.attributes.color;
  const base = colors.array.slice();
  // Each row follows the ticket sequence: spring, summer, autumn, winter.
  const palette = [
    [0xff7996, 0x29864a, 0xc3290e, 0xa3bed7],
    [0xffa8b0, 0x46ad48, 0xf45a14, 0xe1efff],
    [0xffbed1, 0x80ce46, 0xff922c, 0xffffff],
    [0xffd2da, 0xa8db54, 0xffc541, 0xf2f7ff],
    [0xffb5c8, 0x64bc42, 0xef6019, 0xffffff],
    [0x86ad53, 0x59af49, 0xbf8029, 0xe8f6ff],
    [0x48bdc5, 0x1bbddb, 0x3b9999, 0x418da8],
    [0x4c995b, 0x27a757, 0x947326, 0xd8f1ff],
    [white, 0x61789a, white, white],
    [0xe9f7fc, 0x50678a, 0xe9f7fc, 0xe9f7fc],
    [0xe1f1fc, 0x456386, 0xe1f1fc, 0xe1f1fc],
  ].map((row) => row.map((c) => new T.Color(c)));
  const seasons = palette[0].map(() => base.slice());
  const sample = new T.Color();
  for (let i = 0; i < base.length; i += 3) {
    sample.fromArray(base, i);
    const match = palette.find(
      ([c]) =>
        Math.abs(c.r - sample.r) +
          Math.abs(c.g - sample.g) +
          Math.abs(c.b - sample.b) <
        0.00001,
    );
    if (match) match.forEach((color, s) => color.toArray(seasons[s], i));
  }
  let season = -1,
    previous,
    blend = 0;
  const carriage = document.querySelector(".carriage");
  function setSeason() {
    const next = Number(carriage.dataset.season || 0);
    if (!seasons[next] || season === next) return;
    previous = colors.array.slice();
    season = next;
    blend =
      motion.matches || !stage.classList.contains("ready") ? 1 : 0;
    pink.color.set([0xffabc4, 0xbde83d, 0xf86c13, 0xffffff][season]);
    wake();
  }
  new MutationObserver(setSeason).observe(carriage, {
    attributes: true, attributeFilter: ["data-season"],
  });
  let yaw = 0,
    target = 0,
    phase = 0.23,
    last = 0,
    time = 0,
    visible = true,
    boost = 0,
    request;
  function animate(now) {
    request = 0;
    if (!visible || document.hidden || renderer.getContext().isContextLost())
      return;
    // Cap the idle loop on high-refresh screens, keeping drag gestures responsive.
    if (!drag && now - last < 30) {
      wake();
      return;
    }
    const delta = Math.min(0.06, Math.max(0, (now - last) / 1000));
    last = now;
    const running = !motion.matches;
    if (season >= 0 && previous) {
      blend = running ? Math.min(1, blend + delta / 0.95) : 1;
      const end = seasons[season];
      for (let i = 0; i < base.length; i++)
        colors.array[i] = previous[i] + (end[i] - previous[i]) * blend;
      colors.needsUpdate = true;
      if (blend === 1) previous = null;
    }
    if (running) {
      time += delta;
      phase += delta * (0.3 + boost);
      boost *= Math.exp(-delta * 2.7);
    }
    const step = target - yaw;
    yaw += motion.matches ? step : step * (1 - Math.exp(-delta * 7));
    world.rotation.y = yaw + Math.sin(time * 0.42) * 0.045;
    // Keep the train in the foreground on first paint.
    train.forEach((car, i) => {
      const a = phase - (i % 3) * 0.425 + (i >= 3 ? pi : 0);
      car.rotation.y = a;
      car.position.set(Math.sin(a) * radius, 0, Math.cos(a) * radius);
    });
    for (const b of blossoms) {
      const f = (b.t + time * b.speed) % 1;
      b.petal.position.set(
        b.x + 1.6 * f + 0.44 * Math.cos(f * 18 + b.x),
        5.3 - 6 * f,
        b.z + Math.sin(f * 10),
      );
      b.petal.rotation.set(f * 21, b.x + f * 16, f * 15);
      b.petal.visible = f < 0.94 && (season !== 1 || b.t < 0.3);
    }
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
    stage.classList.add("ready");
    if (running || Math.abs(step) > 0.001) wake();
  }
  function wake() {
    if (!request) request = requestAnimationFrame(animate);
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const width = Math.max(11.65, (8.3 * w) / h),
      height = (width * h) / w;
    camera.left = -width / 2;
    camera.right = width / 2;
    camera.top = height / 2;
    camera.bottom = -height / 2;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.max(1.35, Math.min(devicePixelRatio, 2)));
    renderer.setSize(w, h, false);
    wake();
  }
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible) wake();
  }).observe(stage);
  motion.addEventListener("change", wake);
  document.addEventListener("visibilitychange", wake);
  let drag;
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary) return;
    stage.classList.add("turned");
    drag = { x: e.clientX, yaw: target };
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (!drag || !canvas.hasPointerCapture(e.pointerId)) return;
    target = drag.yaw + ((e.clientX - drag.x) * 5) / canvas.clientWidth;
    wake();
  };
  canvas.onlostpointercapture = () => (drag = null);
  canvas.ondblclick = () => {
    target = Math.round(target / tau) * tau;
    wake();
  };
  document.addEventListener("journeychange", (e) => {
    if (motion.matches) return;
    target += e.detail * 0.23;
    boost = 1.75;
    wake();
  });
  setSeason();
  resize();
}
