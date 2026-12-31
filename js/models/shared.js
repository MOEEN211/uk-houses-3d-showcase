window.UKHouses = window.UKHouses || {};

window.UKHouses.createBuilderKit = function createBuilderKit(ctx) {
  const { T, V, R, tex, courses, flat, M, pbr, soft, facadeMaterials } = ctx;

  const root = new T.Group();
  const house = new T.Group();
  const upper = new T.Group();
  root.add(house);
  house.add(upper);

  const solids = [];
  const swing = [];
  const lamps = [];
  const facadeMeshes = [];

  const brick = facadeMaterials['red-brick'] || M({}, tex(0.9, courses('#837b70', ['#83402f', '#8d4936', '#743628', '#96533d'], 64, 256 / 12, 2.6)), 0.02);
  const slate = M({ roughness: 0.88, envMapIntensity: 0.4 }, tex(1.6, courses('#15171b', ['#3a3e46', '#43474e', '#33373f', '#3d3f45'], 32, 32, 2)), 0.03);
  slate.side = T.DoubleSide;
  const wood = M({ roughness: 0.4 }, tex(1.5, courses('#6b4a2e', ['#b48a5e', '#a67c52', '#bf976a'], 256, 28, 2)), 0.003);
  const tile = M({ roughness: 0.2 }, tex(1.2, courses('#999', ['#ddd9d2', '#d4d0c8'], 128, 128, 3)), 0.004);
  const plaster = M({ roughness: 0.95 }, tex(2, flat('#e9e5dc', 0.04)));
  const white = M({ color: 0xf4f2ec, roughness: 0.35 });
  const fabric = M({ roughness: 1 }, tex(0.5, flat('#6f8093', 0.2)), 0.01);
  const linen = M({ roughness: 1 }, tex(0.5, flat('#e6e1d8', 0.1)), 0.01);
  const oak = M({ color: 0x8a623f, roughness: 0.5 });
  const black = M({ color: 0x15181b, roughness: 0.3, metalness: 0.7 });
  const steel = M({ color: 0xc8ccd0, roughness: 0.18, metalness: 1 });
  const doorMat = M({ color: new T.Color(0x829783).convertSRGBToLinear(), roughness: 0.45 });
  const lime = M({ roughness: 0.92 }, tex(1.2, flat('#c9ba98', 0.22)));
  const grass = M({}, tex(2, flat('#3d4a27', 0.35)));
  const road = M({}, tex(3, flat('#4b4d50', 0.25)), 0.01);
  const stone = M({}, tex(1, flat('#b9b2a4', 0.3)));
  const soil = M({}, tex(1, flat('#3a2a1e', 0.5)));
  const lead = M({ color: 0x4d5358, metalness: 0.5, roughness: 0.6 });
  const iron = M({ color: 0x1b1d1f, metalness: 0.85, roughness: 0.35 });
  const brass = M({ color: 0x151413, metalness: 0.85, roughness: 0.4 });
  const paint = M({ roughness: 0.85 });
  const chrome = M({ color: 0xd5d9dc, metalness: 1, roughness: 0.22 });
  const ceramic = M({ color: 0xf7f7f5, roughness: 0.07 });
  const mirror = M({ color: 0xdfe6ea, metalness: 1, roughness: 0.03 });
  const oat = M({ roughness: 1 }, tex(0.35, flat('#b9ac98', 0.28)));
  const navy = M({ roughness: 1 }, tex(0.35, flat('#33465c', 0.25)));
  const mustard = M({ roughness: 1 }, tex(0.35, flat('#b98a32', 0.2)));
  const curtain = M({ roughness: 1, side: 2 }, tex(0.4, flat('#a9a08f', 0.2)));
  const quartz = M({ roughness: 0.12 }, tex(1.4, flat('#e4e0d8', 0.14)));
  const shakerMat = M({ color: new T.Color(0x52655c).convertSRGBToLinear(), roughness: 0.45 });
  const porc = M({ roughness: 0.08 }, tex(1.2, courses('#77736c', ['#d9d5cd', '#d2cec5', '#dedad3'], 64, 64, 1.6)));
  const frost = M({ color: 0xe8f0f2, roughness: 0.55, transparent: true, opacity: 0.85, side: 2 });
  const spot = M({ color: 0xffffff, emissive: 0xfff0d8, emissiveIntensity: 2 });

  const glow = tex(1, (g) => {
    const q = g.createRadialGradient(128, 90, 10, 128, 128, 200);
    q.addColorStop(0, '#fff0c4');
    q.addColorStop(1, '#8a5a22');
    g.fillStyle = q;
    g.fillRect(0, 0, 256, 256);
  });
  const glass = M({ color: 0x8496a6, roughness: 0.02, metalness: 0.92, envMapIntensity: 2.4, transparent: true, opacity: 0.42, emissive: 0xffc978, emissiveMap: glow, emissiveIntensity: 0 });
  const shade = M({ color: 0xfff2d8, emissive: 0xffd59a, emissiveIntensity: 0.5 });
  const screen = M({ color: 0x111111, emissive: 0x5a8fd0, emissiveMap: glow, emissiveIntensity: 0.8 });

  [
    [wood, 1, 0.35],
    [tile, 2, 0.15],
    [plaster, 0.6, 0.9],
    [fabric, 2, 0.9],
    [linen, 1.5, 0.9],
    [road, 2, 0.85],
    [stone, 2, 0.7],
    [lime, 1, 0.85],
    [slate, 2.5, 0.85],
    [grass, 2, 0.9],
    [soil, 3, 0.95],
    [porc, 3, 0.1],
    [oat, 2, 0.9],
    [curtain, 1, 0.9]
  ].forEach((a) => pbr(...a));

  const ecv = document.createElement('canvas');
  ecv.width = 4;
  ecv.height = 64;
  {
    const g = ecv.getContext('2d');
    const q = g.createLinearGradient(0, 0, 0, 64);
    q.addColorStop(0, 'rgba(0,0,0,.5)');
    q.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = q;
    g.fillRect(0, 0, 4, 64);
  }
  const edge = new T.MeshBasicMaterial({ map: new T.CanvasTexture(ecv), transparent: true, depthWrite: false });
  const blob = soft((g) => {
    const q = g.createRadialGradient(128, 128, 20, 128, 128, 128);
    q.addColorStop(0, 'rgba(0,0,0,.55)');
    q.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = q;
    g.fillRect(0, 0, 256, 256);
  });
  const damp = soft((g) => {
    const q = g.createLinearGradient(0, 0, 0, 256);
    q.addColorStop(0, 'rgba(30,35,20,0)');
    q.addColorStop(1, 'rgba(30,35,20,.45)');
    g.fillStyle = q;
    g.fillRect(0, 0, 256, 256);
  });
  const eave = soft((g) => {
    const q = g.createLinearGradient(0, 0, 0, 256);
    q.addColorStop(0, 'rgba(0,0,0,.6)');
    q.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = q;
    g.fillRect(0, 0, 256, 256);
  });

  let G = house;
  const setG = (g) => {
    G = g;
  };

  function isFacadeMat(m) {
    return m === brick || Object.values(facadeMaterials).includes(m);
  }

  function box(w, h, d, m, x, y, z, p = G) {
    const g = new T.BoxGeometry(w, h, d);
    const u = g.attributes.uv;
    const s = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let i = 0; i < 24; i++) {
      const f = s[(i / 4) | 0];
      u.setXY(i, u.getX(i) * f[0], u.getY(i) * f[1]);
    }
    const o = new T.Mesh(g, m);
    o.position.set(x, y, z);
    o.castShadow = m !== glass;
    o.receiveShadow = true;
    if (isFacadeMat(m)) facadeMeshes.push(o);
    p.add(o);
    return o;
  }

  function bev(w, h, d, m, x, y, z, p = G) {
    const r = Math.min(w, h, d) * 0.3;
    const a = w / 2 - r;
    const c = h / 2 - r;
    const q = new T.Shape([[-a, -c], [a, -c], [a, c], [-a, c]].map((v) => new T.Vector2(...v)));
    const g = new T.ExtrudeGeometry(q, { depth: d - 2 * r, bevelSize: r, bevelThickness: r, bevelSegments: 3 });
    g.translate(0, 0, r - d / 2);
    const o = new T.Mesh(g, m);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true;
    if (isFacadeMat(m)) facadeMeshes.push(o);
    p.add(o);
    return o;
  }

  function cyl(r1, r2, h, m, x, y, z, p = G) {
    const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, 20), m);
    o.position.set(x, y, z);
    o.castShadow = true;
    p.add(o);
    return o;
  }

  function wall(ax, c, a, b, y, h, t, m, holes = [], solid = true) {
    const put = (s, e, y0, y1) => {
      if (e - s < 0.01 || y1 - y0 < 0.01) return;
      const l = e - s;
      const p = (s + e) / 2;
      if (m === plaster) {
        const tr = (yy, ht, x) => (ax === 'x' ? box(l, ht, t + x, white, p, yy, c) : box(t + x, ht, l, white, c, yy, p));
        if (y0 === y) {
          tr(y + 0.065, 0.13, 0.036);
          tr(y + 0.14, 0.02, 0.022);
          for (const k of [-1, 1]) {
            const q = new T.Mesh(new T.PlaneGeometry(l, 0.3), edge);
            q.rotation.set(-Math.PI / 2, 0, (ax === 'x' ? 0 : Math.PI / 2) + (k > 0 ? 0 : Math.PI));
            q.position.set(ax === 'x' ? p : c + k * (t / 2 + 0.16), y + 0.012, ax === 'x' ? c + k * (t / 2 + 0.16) : p);
            G.add(q);
          }
        }
        if (y1 === y + h) {
          tr(y + h - 0.035, 0.06, 0.07);
          tr(y + h - 0.08, 0.035, 0.03);
        }
      }
      if (ax === 'x') box(l, y1 - y0, t, m, p, (y0 + y1) / 2, c);
      else box(t, y1 - y0, l, m, c, (y0 + y1) / 2, p);
      if (solid && y0 < y + 1.2) {
        solids.push(ax === 'x' ? [s, e, c - t / 2, c + t / 2, y > 1 ? 1 : 0] : [c - t / 2, c + t / 2, s, e, y > 1 ? 1 : 0]);
      }
    };
    let at = a;
    holes
      .slice()
      .sort((p, q) => p[0] - q[0])
      .forEach(([s, e, lo, hi]) => {
        put(at, s, y, y + h);
        put(s, e, y, y + lo);
        put(s, e, y + hi, y + h);
        at = e;
      });
    put(at, b, y, y + h);
  }

  function win(ax, c, a, b, lo, hi) {
    const l = b - a;
    const h = hi - lo;
    const p = (a + b) / 2;
    const y = (lo + hi) / 2;
    const bar = (len, ht, off, dy, dp = 0.09) =>
      bev(ax === 'x' ? len : dp, ht, ax === 'x' ? dp : len, white, ax === 'x' ? p + off : c, y + dy, ax === 'x' ? c : p + off);
    if (ax === 'x') box(l, h, 0.02, glass, p, y, c);
    else box(0.02, h, l, glass, c, y, p);
    bar(l + 0.1, 0.08, 0, h / 2);
    bar(l + 0.16, 0.1, 0, -h / 2, 0.2);
    bar(l, 0.05, 0, 0, 0.07);
    bar(l, 0.022, 0, h * 0.25, 0.05);
    bar(l, 0.022, 0, -h * 0.25, 0.05);
    const n = Math.max(2, Math.round(l / 0.4));
    for (let i = 0; i <= n; i++) bar(i === 0 || i === n || i % 3 === 0 ? 0.08 : 0.035, h, -l / 2 + (l * i) / n, 0, 0.06);
  }

  const O = new T.Object3D();
  const CCol = new T.Color();
  function inst(geo, m, n, fn, p = root) {
    const o = new T.InstancedMesh(geo, m, n);
    for (let i = 0; i < n; i++) {
      O.rotation.set(0, 0, 0);
      O.scale.set(1, 1, 1);
      const c = fn(O, i);
      O.updateMatrix();
      o.setMatrixAt(i, O.matrix);
      if (Array.isArray(c)) o.setColorAt(i, CCol.setHSL(...c));
    }
    o.castShadow = o.receiveShadow = true;
    p.add(o);
    return o;
  }

  const add = (geo, m, x, y, z, p = house) => {
    const o = new T.Mesh(geo, m);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true;
    if (isFacadeMat(m)) facadeMeshes.push(o);
    p.add(o);
    return o;
  };

  const ao = (x, y, z, w, d, p = house) => {
    const o = new T.Mesh(new T.PlaneGeometry(w, d), blob);
    o.rotation.x = -Math.PI / 2;
    o.position.set(x, y, z);
    p.add(o);
  };

  const grp = (x, y, z, ry = 0) => {
    const g = new T.Group();
    g.position.set(x, y, z);
    g.rotation.y = ry;
    (y > 2 ? upper : house).add(g);
    return g;
  };

  const B = (g, w, h, d, m, x, y, z) => bev(w, h, d, m, x, y, z, g);
  const C = (g, r1, r2, h, m, x, y, z) => add(new T.CylinderGeometry(r1, r2, h, 24), m, x, y, z, g);

  const lathe = (g, pts, m, x, y, z, sx = 1, sz = 1) => {
    const o = add(new T.LatheGeometry(pts.map((p) => new T.Vector2(...p)), 36), m, x, y, z, g);
    o.scale.set(sx, 1, sz);
    o.material.side = 2;
    return o;
  };

  const pillow = (g, m, x, y, z, w, h, d) => {
    const q = new T.SphereGeometry(0.5, 24, 16);
    const p = q.attributes.position;
    const f = (v) => (Math.sign(v) * Math.pow(Math.abs(v * 2), 0.6)) / 2;
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i);
      const b = p.getY(i);
      const c = p.getZ(i);
      p.setXYZ(i, f(a) * w, b * h * (1 + Math.sin(a * 23 + c * 17) * 0.07), f(c) * d);
    }
    q.computeVertexNormals();
    return add(q, m, x, y, z, g);
  };

  const cloth = (g, m, w, d, x, y, z, drop) => {
    const q = new T.PlaneGeometry(w, d, 48, 40);
    q.rotateX(-Math.PI / 2);
    const p = q.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i);
      const c = p.getZ(i);
      const e = Math.max(0, Math.abs(c) - (d / 2 - drop));
      p.setXYZ(i, a, Math.sin(a * 11 + c * 5) * 0.012 + Math.sin(c * 17 - a * 3) * 0.009 - e * 1.1, c - Math.sign(c) * e * 0.75);
    }
    q.computeVertexNormals();
    add(q, m, x, y, z, g);
  };

  const innerDoor = (ax, c, a, b, y) => {
    const w = b - a;
    const g = grp(ax === 'x' ? a : c, y, ax === 'x' ? c : a, ax === 'x' ? 0 : -Math.PI / 2);
    const f = grp(ax === 'x' ? a : c, y, ax === 'x' ? c : a, g.rotation.y);
    for (const x of [-0.02, w + 0.02]) B(f, 0.08, 2.14, 0.14, white, x, 1.07, 0);
    B(f, w + 0.18, 0.09, 0.14, white, w / 2, 2.14, 0);
    B(g, w - 0.03, 2.07, 0.04, white, w / 2, 1.04, 0);
    for (const px of [0.28, 0.72]) {
      for (const [py, ph] of [[0.42, 0.6], [1.22, 0.76], [1.82, 0.24]]) B(g, w * 0.3, ph, 0.058, white, w * px, py, 0);
    }
    for (const z of [-0.05, 0.05]) {
      C(g, 0.03, 0.03, 0.012, chrome, w - 0.09, 1.02, z * 0.5).rotation.x = Math.PI / 2;
      B(g, 0.13, 0.022, 0.022, chrome, w - 0.14, 1.02, z * 1.2);
    }
    B(g, 0.02, 0.02, 0.1, chrome, w - 0.09, 1.02, 0);
    for (const h of [0.25, 1.1, 1.85]) C(g, 0.012, 0.012, 0.1, chrome, 0.01, h, 0.03);
    const solid = ax === 'x' ? [a, b, c - 0.05, c + 0.05, y > 1 ? 1 : 0] : [c - 0.05, c + 0.05, a, b, y > 1 ? 1 : 0];
    solids.push(solid);
    const dObj = { g, base: g.rotation.y, turn: 1.55, solid, level: solid[4], open: false };
    g.userData.door = dObj;
    swing.push(dObj);
  };

  const lampT = (g, x, y, z) => {
    lathe(g, [[0, 0], [0.09, 0], [0.05, 0.03], [0.085, 0.13], [0.02, 0.24], [0.012, 0.3], [0, 0.3]], ceramic, x, y, z);
    lathe(g, [[0.17, 0], [0.11, 0.2]], shade, x, y + 0.26, z);
    const v = V(x, y + 0.34, z);
    g.updateMatrixWorld(true);
    g.localToWorld(v);
    lamps.push(v);
  };

  const art = (x, y, z, ry, w, h) => {
    const g = grp(x, y, z, ry);
    const m = M(
      { roughness: 0.7 },
      tex(1, (k) => {
        k.fillStyle = '#e8e0d2';
        k.fillRect(0, 0, 256, 256);
        ['#2f4a5a', '#b5714a', '#8a9a7e', '#d6b36a'].forEach((c, i) => {
          k.fillStyle = c;
          k.beginPath();
          k.ellipse(50 + R() * 160, 60 + i * 45, 40 + R() * 60, 20 + R() * 40, R() * 3, 0, 7);
          k.fill();
        });
      })
    );
    m.map.repeat.set(1, 1);
    B(g, w, h, 0.04, oak, 0, 0, 0);
    add(new T.PlaneGeometry(w - 0.08, h - 0.08), m, 0, 0, 0.022, g);
  };

  const wardrobe = (x, y, z, ry, w) => {
    const g = grp(x, y, z, ry);
    B(g, w, 2.3, 0.55, white, 0, 1.15, 0);
    const n = Math.round(w / 0.45);
    const dw = w / n;
    for (let i = 0; i < n; i++) {
      const cx = -w / 2 + dw * (i + 0.5);
      B(g, dw - 0.015, 2.18, 0.03, white, cx, 1.14, 0.285);
      for (const [py, ph] of [[0.6, 0.9], [1.66, 0.9]]) B(g, dw - 0.14, ph, 0.02, white, cx, py, 0.305);
      add(new T.SphereGeometry(0.018, 12, 8), chrome, cx + (i % 2 ? -1 : 1) * (dw / 2 - 0.05), 1.1, 0.33, g);
    }
    B(g, w + 0.04, 0.07, 0.6, white, 0, 2.33, 0);
    ao(x, y + 0.015, z, w + 0.5, 1.1, y > 2 ? upper : house);
  };

  const bed = (x, y, z, ry, w, tables) => {
    const g = grp(x, y, z, ry);
    B(g, 2.06, 0.26, w + 0.08, oat, 0, 0.22, 0);
    for (const a of [-0.95, 0.95]) for (const b of [-w / 2 + 0.05, w / 2 - 0.05]) C(g, 0.03, 0.02, 0.1, oak, a, 0.05, b);
    const n = Math.max(3, Math.round(w / 0.26));
    for (let i = 0; i < n; i++) B(g, 0.13, 0.95, (w + 0.12) / n - 0.008, oat, -1.05, 0.78, -(w + 0.12) / 2 + ((i + 0.5) * (w + 0.12)) / n);
    B(g, 1.96, 0.27, w - 0.02, linen, 0.02, 0.47, 0);
    cloth(g, white, 1.45, w + 0.34, 0.3, 0.63, 0, 0.2);
    cloth(g, navy, 0.45, w + 0.42, 0.75, 0.655, 0, 0.22);
    B(g, 0.14, 0.06, w + 0.02, white, -0.45, 0.66, 0);
    for (const s of w > 1.1 ? [-1, 1] : [0]) {
      pillow(g, white, -0.78, 0.69, s * w * 0.24, 0.42, 0.19, Math.min(0.62, w * 0.46));
      pillow(g, mustard, -0.55, 0.75, s * w * 0.2, 0.16, 0.36, 0.36).rotation.z = 0.35;
    }
    for (const s of tables) {
      const tz = s * (w / 2 + 0.29);
      B(g, 0.42, 0.42, 0.42, oak, -0.83, 0.33, tz);
      for (const h of [0.24, 0.43]) {
        B(g, 0.015, 0.16, 0.37, oak, -0.615, h, tz);
        B(g, 0.02, 0.018, 0.11, chrome, -0.6, h, tz);
      }
      for (const a of [-1, 1]) for (const b of [-1, 1]) C(g, 0.018, 0.012, 0.13, black, -0.83 + a * 0.17, 0.06, tz + b * 0.17);
      lampT(g, -0.85, 0.54, tz);
    }
    ao(x, y + 0.02, z, 2.7, w + 1.1, y > 2 ? upper : house);
  };

  const wc = (x, y, z, ry) => {
    const g = grp(x, y, z, ry);
    lathe(g, [[0, 0], [0.13, 0], [0.12, 0.12], [0.15, 0.26], [0.19, 0.39], [0.165, 0.41], [0.13, 0.33], [0.06, 0.24], [0, 0.23]], ceramic, 0, 0, 0.36, 1, 1.3);
    const seat = add(new T.TorusGeometry(0.165, 0.028, 12, 40), ceramic, 0, 0.425, 0.36, g);
    seat.rotation.x = Math.PI / 2;
    seat.scale.set(1, 1.3, 0.6);
    const lid = add(new T.CylinderGeometry(0.19, 0.19, 0.025, 40), ceramic, 0, 0.65, 0.13, g);
    lid.rotation.x = 1.45;
    lid.scale.z = 1.25;
    B(g, 0.3, 0.36, 0.2, ceramic, 0, 0.2, 0.16);
    B(g, 0.4, 0.4, 0.18, ceramic, 0, 0.62, 0.02);
    B(g, 0.42, 0.05, 0.2, ceramic, 0, 0.845, 0.02);
    C(g, 0.032, 0.032, 0.015, chrome, 0, 0.877, 0.02);
  };

  const basin = (x, y, z, ry) => {
    const g = grp(x, y, z, ry);
    lathe(g, [[0.11, 0], [0.07, 0.1], [0.065, 0.65], [0.1, 0.74]], ceramic, 0, 0, 0.22);
    lathe(g, [[0, 0.74], [0.14, 0.75], [0.27, 0.86], [0.29, 0.88], [0.26, 0.885], [0.21, 0.82], [0, 0.79]], ceramic, 0, 0, 0.24, 1, 0.8);
    C(g, 0.022, 0.025, 0.13, chrome, 0, 0.94, 0.07);
    B(g, 0.028, 0.022, 0.15, chrome, 0, 0.995, 0.13);
    B(g, 0.02, 0.012, 0.09, chrome, 0, 1.02, 0.07);
    B(g, 0.62, 0.7, 0.12, white, 0, 1.55, 0.05);
    add(new T.PlaneGeometry(0.56, 0.64), mirror, 0, 1.55, 0.112, g);
    add(new T.PlaneGeometry(0.9, 0.42), porc, 0, 1.02, 0.004, g);
  };

  const towels = (x, y, z, ry) => {
    const g = grp(x, y, z, ry);
    for (const a of [-0.24, 0.24]) C(g, 0.018, 0.018, 1, chrome, a, 1.2, 0.08);
    for (const h of [0.75, 0.85, 0.95, 1.15, 1.25, 1.35, 1.55, 1.65]) C(g, 0.012, 0.012, 0.48, chrome, 0, h, 0.08).rotation.z = Math.PI / 2;
    B(g, 0.34, 0.42, 0.05, white, 0, 1.33, 0.1);
  };

  const dress = (x, y, z, ry, w, sill, head, blindOnly) => {
    const g = grp(x, y, z, ry);
    if (sill > 0.1) {
      B(g, w + 0.12, 0.045, 0.2, white, 0, sill - 0.02, 0.02);
      B(g, 0.09, 0.018, 0.025, chrome, 0.12, sill + 0.14, -0.07);
    }
    if (blindOnly) return;
    const py = Math.min(head + 0.14, 2.36);
    C(g, 0.014, 0.014, w + 0.55, black, 0, py, 0.13).rotation.z = Math.PI / 2;
    for (const s of [-1, 1]) {
      add(new T.SphereGeometry(0.035, 16, 12), black, s * (w / 2 + 0.3), py, 0.13, g);
      const q = new T.PlaneGeometry(0.42, py - 0.07, 56, 14);
      const p = q.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const a = p.getX(i);
        const t = 0.5 - p.getY(i) / (py - 0.07);
        p.setXYZ(i, a * (0.85 + t * 0.25), p.getY(i), Math.sin(a * 75) * (0.022 + t * 0.022));
      }
      q.computeVertexNormals();
      add(q, curtain, s * (w / 2 + 0.05), (py - 0.07) / 2 + 0.02, 0.13, g);
      for (let i = 0; i < 6; i++) {
        add(new T.TorusGeometry(0.024, 0.005, 6, 16), black, s * (w / 2 + 0.05) - 0.17 + i * 0.068, py, 0.13, g).rotation.y = Math.PI / 2;
      }
    }
  };

  const radiator = (x, y, z, ry, w) => {
    const g = grp(x, y, z, ry);
    for (let i = 0; i < w / 0.065; i++) B(g, 0.052, 0.48, 0.04, white, -w / 2 + i * 0.065 + 0.03, 0.37, 0.05);
    B(g, w, 0.03, 0.06, white, 0, 0.63, 0.05);
    for (const s of [-1, 1]) {
      C(g, 0.012, 0.012, 0.14, chrome, s * (w / 2 + 0.02), 0.07, 0.05);
      C(g, 0.028, 0.028, 0.07, white, s * (w / 2 + 0.02), 0.16, 0.05);
    }
  };

  const socket = (x, y, z, ry, sw) => {
    const g = grp(x, y, z, ry);
    B(g, sw ? 0.09 : 0.15, 0.09, 0.014, white, 0, 0, 0);
    for (const i of sw ? [0] : [-0.045, 0.045]) {
      B(g, 0.016, 0.028, 0.014, chrome, i, sw ? 0 : 0.022, 0.008);
      if (!sw) {
        for (const [a, b] of [[0, 0], [-0.012, -0.022], [0.012, -0.022]]) B(g, 0.006, 0.01, 0.004, black, i + a, b - 0.004, 0.009);
      }
    }
  };

  /* 3D Solar PV panel array helper */
  function createSolarArray(panels) {
    const g = new T.Group();
    const pvMat = M({ color: 0x101828, metalness: 0.7, roughness: 0.22 });
    const frameMat = M({ color: 0x22262c, metalness: 0.8, roughness: 0.35 });
    panels.forEach(([x, y, z, rx, ry, w = 1.1, d = 1.65]) => {
      const p = new T.Group();
      p.position.set(x, y, z);
      p.rotation.set(rx, ry || 0, 0);
      box(w, 0.035, d, frameMat, 0, 0, 0, p);
      box(w - 0.06, 0.04, d - 0.06, pvMat, 0, 0.005, 0, p);
      g.add(p);
    });
    g.visible = false;
    upper.add(g);
    return g;
  }

  /* 3D EV Charger Wallbox helper */
  function createEvChargers(positions) {
    const g = new T.Group();
    const boxMat = M({ color: 0x222830, roughness: 0.35, metalness: 0.4 });
    const ledMat = M({ color: 0x3bd671, emissive: 0x2ecc71, emissiveIntensity: 1.8 });
    positions.forEach(([x, y, z, ry = 0]) => {
      const c = new T.Group();
      c.position.set(x, y, z);
      c.rotation.y = ry;
      bev(0.24, 0.36, 0.12, boxMat, 0, 0, 0, c);
      box(0.03, 0.14, 0.02, ledMat, 0, 0.04, 0.062, c);
      const cable = new T.Mesh(new T.TorusGeometry(0.11, 0.013, 8, 24, Math.PI * 1.4), black);
      cable.position.set(0, -0.22, 0.04);
      cable.rotation.z = Math.PI * 0.8;
      c.add(cable);
      g.add(c);
    });
    g.visible = false;
    house.add(g);
    return g;
  }

  /* Garden trees & leaves shared generator */
  const ls = new T.Shape();
  ls.moveTo(0, 0);
  ls.quadraticCurveTo(0.5, 0.35, 0, 1);
  ls.quadraticCurveTo(-0.5, 0.35, 0, 0);
  const leafG = new T.ShapeGeometry(ls, 5);
  const lq = leafG.attributes.position;
  for (let i = 0; i < lq.count; i++) lq.setZ(i, Math.abs(lq.getX(i)) * 0.5 + lq.getY(i) ** 2 * 0.2);
  leafG.computeVertexNormals();
  const lm = M({ roughness: 0.6, side: T.DoubleSide });

  function addPerimeterTrees(positions) {
    for (const [x, z] of positions) {
      cyl(0.16, 0.24, 3, soil, x, 1.5, z, root);
      inst(
        leafG,
        lm,
        2000,
        (o) => {
          const v = V(R() - 0.5, R() - 0.5, R() - 0.5).normalize().multiplyScalar(2.1 * Math.cbrt(R()));
          o.position.set(x + v.x, 4 + v.y * 0.9, z + v.z);
          o.rotation.set(R() * 6, R() * 6, R() * 6);
          o.scale.setScalar(0.2 + R() * 0.14);
          return [0.23 + R() * 0.08, 0.35, 0.07 + R() * 0.1];
        },
        root
      );
    }
  }

  return {
    T, V, R,
    root, house, upper, solids, swing, lamps, facadeMeshes,
    setG, getG: () => G,
    mats: {
      brick, slate, wood, tile, plaster, white, fabric, linen, oak, black, steel,
      doorMat, lime, grass, road, stone, soil, lead, iron, brass, paint,
      chrome, ceramic, mirror, oat, navy, mustard, curtain, quartz, shakerMat,
      porc, frost, spot, glass, shade, screen, eave, damp
    },
    box, bev, cyl, wall, win, inst, add, ao, grp, B, C, lathe, pillow, cloth,
    innerDoor, lampT, art, wardrobe, bed, wc, basin, towels, dress, radiator, socket,
    createSolarArray, createEvChargers, addPerimeterTrees, leafG, lm
  };
};
