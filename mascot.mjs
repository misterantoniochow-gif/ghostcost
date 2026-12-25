import * as T from "./vendor/three.js";
const pi = Math.PI,
  tau = pi * 2;
export function mascot(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const stage = new T.Scene(),
    camera = new T.PerspectiveCamera(33, 1, 0.1, 30);
  camera.position.z = 8.5;
  const ghost = new T.Group();
  stage.add(ghost);
  function light(color, strength, x, y, z) {
    const l = new T.DirectionalLight(color, strength);
    l.position.set(x, y, z);
    stage.add(l);
  }
  stage.add(new T.HemisphereLight(0xfffaff, 0xd3b2ff, 1.7));
  light(0xfff6e8, 2.1, -4, 6, 4);
  light(0x98cfff, 3, 4, 3, -3);
  light(0xffa9ed, 1.7, -2, -1, -3);
  const material = (color, roughness = 0.35) =>
    new T.MeshStandardMaterial({ color, roughness });
  const purple = material(0x5942ed, 0.31),
    white = material(0xfffcf7),
    ink = material(0x151029),
    pink = material(0xff82b8);
  function part(parent, geometry, mat, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(geometry, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  const ball = new T.SphereGeometry(1, 32, 20);
  function oval(mat, x, y, z, w, h, d) {
    const obj = part(ghost, ball, mat, x, y, z);
    obj.scale.set(w, h, d);
    return obj;
  }
  // Lathe a dome, a flared skirt and a rolled, six-lobed hem. Wrap indices
  // through the seam to give the specular highlights a continuous surface.
  const points = [],
    faces = [],
    steps = 96;
  function ring(r, y, wave = 0) {
    const start = points.length / 3;
    for (let i = 0; i < steps; i++) {
      const a = (i * tau) / steps,
        u = start + i,
        v = start + ((i + 1) % steps);
      points.push(
        r * Math.sin(a),
        y - wave * Math.cos(6 * a),
        r * Math.cos(a) * 0.89,
      );
      if (start) faces.push(u - steps, u, v, v, v - steps, u - steps);
    }
  }
  for (let i = 0; i <= 24; i++) {
    const a = (pi * i) / 48;
    ring(1.22 * Math.sin(a), 0.42 + 1.22 * Math.cos(a));
  }
  for (let i = 1; i <= 24; i++) {
    const u = i / 24;
    ring(1.22 + 0.11 * u * u, 0.42 - 1.72 * u, 0.16 * u * u);
  }
  for (let i = 1; i <= 14; i++) {
    const a = (pi * i) / 14;
    ring(1.17 + 0.16 * Math.cos(a), -1.3 - 0.16 * Math.sin(a), 0.16);
  }
  ring(0.6, -1.16, 0.05);
  ring(0, -1.12);
  const shape = new T.BufferGeometry();
  shape.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  shape.setIndex(faces);
  shape.computeVertexNormals();
  part(ghost, shape, purple);
  const eyes = [],
    arms = [];
  for (const side of [-1, 1]) {
    const x = 0.41 * side;
    oval(white, x, 0.4, 1.016, 0.287, 0.39, 0.17).rotation.y = side * 0.26;
    const iris = oval(ink, x, 0.4, 1.16, 0.151, 0.225, 0.079);
    eyes.push(iris);
    oval(white, x - 0.046, 0.47, 1.239, 0.045, 0.05, 0.023);
    oval(pink, 0.78 * side, -0.036, 0.844, 0.157, 0.078, 0.053).rotation.y =
      side * 0.64;
    arms.push(oval(purple, 1.29 * side, -0.46, 0.13, 0.29, 0.52, 0.3));
  }
  const smile = new T.QuadraticBezierCurve3(
    new T.Vector3(-0.22, -0.14, 1.086),
    new T.Vector3(0, -0.46, 1.135),
    new T.Vector3(0.22, -0.14, 1.086),
  );
  part(ghost, new T.TubeGeometry(smile, 24, 0.045, 10, false), ink);
  for (const p of [smile.v0, smile.v2])
    oval(ink, p.x, p.y, p.z, 0.045, 0.045, 0.045);
  const gold = material(0xffb315, 0.28),
    rim = material(0xffda48, 0.27);
  // Raised dollar glyphs follow the coin faces, including during a full flip.
  const coins = [];
  for (const [x, y, z, r] of [
    [-2.15, 0.89, 0.3, 0.43],
    [1.92, 1.36, -0.33, 0.36],
    [-1.92, -1.17, 1, 0.27],
  ]) {
    const g = new T.Group();
    stage.add(g);
    g.position.set(x, y, z);
    g.scale.setScalar(r);
    part(g, new T.CylinderGeometry(1, 1, 0.32, 48), gold).rotation.x = pi / 2;
    for (const side of [-1, 1]) {
      const face = new T.Group();
      g.add(face);
      face.rotation.y = side === 1 ? 0 : pi;
      part(face, new T.TorusGeometry(0.886, 0.086, 12, 48), rim, 0, 0, 0.17);
      const sign = new T.CatmullRomCurve3(
        [
          [0.29, 0.33],
          [0.07, 0.43],
          [-0.26, 0.34],
          [-0.27, 0.13],
          [0.23, -0.08],
          [0.29, -0.29],
          [0.03, -0.43],
          [-0.33, -0.32],
        ].map(([x, y]) => new T.Vector3(x, y, 0.22)),
      );
      part(face, new T.TubeGeometry(sign, 32, 0.093, 10, false), rim);
      part(face, new T.BoxGeometry(0.104, 1.18, 0.075), rim, 0, 0, 0.196);
    }
    coins.push({ g, x, y });
  }
  let prevW, prevH;
  return ({ width, height, time: t, x, y, scroll }, jump) => {
    if (prevW !== width || prevH !== height) {
      prevW = width;
      prevH = height;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = 8.5 * Math.max(1, 1.22 / camera.aspect);
      camera.updateProjectionMatrix();
    }
    ghost.rotation.set(
      0.04 + y * 0.22 + 0.06 * Math.sin(t * 1.6),
      -0.25 + x * 0.55 + 0.18 * Math.sin(t) + scroll * 1.22 + tau * jump,
      0.1 * Math.cos(t * 1.3) - 0.13,
    );
    ghost.position.set(
      0.1 * x,
      0.11 * Math.sin(t * 2) + scroll * 0.87 + 0.29 * Math.sin(jump * pi),
      0,
    );
    arms[0].rotation.z = -0.8 - 0.19 * Math.sin(t * 2);
    arms[1].rotation.z = 1.97 + Math.cos(t * 3) * 0.26;
    eyes.forEach((e, i) => {
      e.position.x = (i ? 1 : -1) * 0.41 + 0.042 * x;
      e.position.y = 0.4 - 0.05 * y;
    });
    coins.forEach(({ g, x: cx, y: cy }, i) => {
      g.position.x = cx + 0.09 * Math.cos(t + i) + x * 0.14;
      g.position.y = cy + 0.14 * Math.sin(t * 1.8 + i * 3) - scroll * 0.92;
      g.rotation.set(
        0.32 * Math.cos(t + i),
        0.66 * Math.sin(t * 1.1 + i * 2) + scroll * 5 + tau * jump,
        0.37 * Math.cos(t + i * 2),
      );
    });
    renderer.render(stage, camera);
  };
}
