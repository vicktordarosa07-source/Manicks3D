import * as T from "three";
export function studio(el) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true }),
    scene = new T.Scene(),
    cam = new T.PerspectiveCamera(33, 1, 0.1, 50);
  el.append(renderer.domElement);
  let geo = new T.PlaneGeometry(1, 1, 384, 140),
    p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let t = p.getY(i) + 0.5,
      a = (p.getX(i) + 0.5) * Math.PI * 2,
      r =
        0.52 +
        0.46 * Math.sin(5 * t + 0.05) * Math.sin(2.9 * t + 0.22) +
        0.32 * t ** 7 +
        0.055 * Math.cos(32 * (a - t * 1.28));
    p.setXYZ(i, r * Math.sin(a), 2.35 * (t - 0.5), r * Math.cos(a));
  }
  geo.computeVertexNormals();
  let mat = new T.MeshStandardMaterial({
      color: 0xff570e,
      side: T.DoubleSide,
      roughness: 0.58,
    }),
    vase = new T.Mesh(geo, mat);
  scene.add(vase, new T.HemisphereLight(0xffffff, 0x615451, 1.35));
  for (let [x, y, z, k] of [
    [-3, 4, 2, 3],
    [2, 2, -3, 4],
    [3, -1, 2, 0.7],
  ]) {
    let light = new T.DirectionalLight(0xffffff, k);
    light.position.set(x, y, z);
    scene.add(light);
  }
  let zoom = 1;
  function draw() {
    cam.position.set(0, 1.28, 5.65 / zoom);
    cam.lookAt(0, 0, 0);
    renderer.render(scene, cam);
  }
  new ResizeObserver(() => {
    let { clientWidth: w, clientHeight: h } = el;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
    renderer.setSize(w, h);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    draw();
  }).observe(el);
  el.onpointerdown = (e) => el.setPointerCapture(e.pointerId);
  el.onpointermove = (e) => {
    if (el.hasPointerCapture(e.pointerId))
      change(e.movementX * 0.012, e.movementY * 0.009);
  };
  function change(x = 0, y = 0, z = 0, c) {
    vase.rotation.y += x;
    vase.rotation.x = T.MathUtils.clamp(vase.rotation.x + y, -1.25, 1.25);
    zoom = T.MathUtils.clamp(zoom + z, 0.8, 1.42);
    if (c) mat.color.set(c);
    draw();
  }
  let last = -1;
  const nozzle = new T.Group();
  for (const [r1, r2, h, y, color] of [
    [0.17, 0.17, 0.22, 0.22, 0x48494d],
    [0.095, 0.018, 0.11, 0.055, 0xef9842],
    [0.19, 0.19, 0.045, 0.31, 0x222222],
  ]) {
    const part = new T.Mesh(
      new T.CylinderGeometry(r1, r2, h, 32),
      new T.MeshStandardMaterial({ color }),
    );
    part.position.y = y;
    nozzle.add(part);
  }
  nozzle.visible = false;
  scene.add(nozzle);
  const base = new T.Mesh(
    new T.CylinderGeometry(1.13, 1.16, 0.06, 64),
    new T.MeshStandardMaterial({ color: 0x434345 }),
  );
  base.position.y = -1.21;
  scene.add(base);
  change.print = (f) => {
    const l = Math.round(140 * f);
    if (last === l) return;
    last = l;
    geo.setDrawRange((140 - l) * 384 * 6, l * 384 * 6);
    nozzle.visible = l < 140;
    const i = (140 - l) * 385 + Math.round(192 + 165 * Math.sin(f * 35));
    nozzle.position.fromBufferAttribute(p, i);
    draw();
  };
  return change;
}
