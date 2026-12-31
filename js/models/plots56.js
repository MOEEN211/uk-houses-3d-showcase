window.UKHouses = window.UKHouses || {};
window.UKHouses.builders = window.UKHouses.builders || {};

window.UKHouses.builders['plots-5-6'] = function buildPlots56(ctx) {
  const k = window.UKHouses.createBuilderKit(ctx);
  const {
    T, V, R, root, house, upper, solids, swing, lamps, facadeMeshes,
    setG, mats, box, bev, cyl, wall, win, inst, add, ao, grp, B, C, lathe,
    innerDoor, lampT, art, wardrobe, bed, wc, basin, towels, dress, radiator, socket,
    createSolarArray, createEvChargers, addPerimeterTrees, leafG, lm
  } = k;
  const {
    brick, slate, wood, plaster, white, fabric, linen, oak, black, steel,
    doorMat, lime, grass, road, stone, soil, lead, iron, brass, paint,
    chrome, ceramic, mirror, oat, navy, mustard, quartz, shakerMat,
    porc, frost, spot, glass, shade, screen, eave, damp
  } = mats;

  const unit = new T.BoxGeometry(1, 1, 1);
  const put = (o, x, y, z, w = 1, h = 1, d = 1) => {
    o.position.set(x, y, z);
    o.scale.set(w, h, d);
  };

  /* ground, floors, stairs */
  const groundMesh = box(60, 0.2, 40, grass, 0, -0.16, 0);
  box(60, 0.05, 5, road, 0, -0.04, 11);
  box(2.6, 0.04, 2.4, road, 0, -0.04, 6.2);
  box(12, 0.08, 10, wood, 0, -0.03, 0);

  setG(upper);
  [[12, 4.8, 0, -2.6], [12, 2.4, 0, 3.8], [0.3, 2.8, 0, 1.2], [4.75, 2.8, -3.625, 1.2], [4.75, 2.8, 3.625, 1.2]].forEach(([w, d, x, z]) => {
    box(w, 0.12, d, plaster, x, 2.57, z);
    box(w, 0.07, d, wood, x, 2.665, z);
  });
  box(12, 0.1, 10, plaster, 0, 5.2, 0);

  /* outer shell and party wall */
  const doors = [];
  for (const f of [0, 1]) {
    setG(f ? upper : house);
    const y = f * 2.7;
    const H = f ? 2.5 : 2.7;
    const front = [];
    const back = [];
    for (const s of [-1, 1]) {
      const X = (u) => s * (0.15 + u);
      const span = (a, b, lo, hi) => [Math.min(X(a), X(b)), Math.max(X(a), X(b)), lo, hi];
      const fr = f ? [[0.7, 1.7, 0.9, 2.1], [2.9, 5.2, 0.9, 2.1]] : [[0.35, 1.35, 0, 2.3], [2.65, 5.35, 0.7, 2.25]];
      const bk = f ? [[1, 2.7, 0.9, 2.1], [4.3, 5.1, 1.1, 2.1]] : [[0.8, 4.8, 0, 2.3]];
      fr.forEach((o) => front.push(span(...o)));
      bk.forEach((o) => back.push(span(...o)));
      (f ? fr : []).forEach(([a, b, lo, hi]) => {
        const q = span(a, b);
        win('x', 4.96, q[0], q[1], y + lo, y + hi);
        box(b - a + 0.3, 0.14, 0.16, lime, (q[0] + q[1]) / 2, y + lo - 0.1, 5.08);
      });
      bk.forEach(([a, b, lo, hi]) => {
        const q = span(a, b);
        if (f) win('x', -4.96, q[0], q[1], y + lo, y + hi);
        else {
          for (let i = 0; i < 4; i++) {
            const w = (q[1] - q[0]) / 4;
            if (i < 1 || i > 2) {
              win('x', -4.96, q[0] + i * w, q[0] + (i + 1) * w, 0.05, 2.3);
              solids.push([q[0] + i * w, q[0] + (i + 1) * w, -5.05, -4.85, 0]);
            }
          }
        }
      });
      const side = f ? [[-1.7, -0.8, 1.2, 2]] : [[1.3, 2, 1.3, 2]];
      wall('z', s * 6, -5.05, 5.05, y, H, 0.14, brick, side);
      wall('z', s * 5.87, -4.9, 4.9, y, H, 0.1, plaster, side);
      win('z', s * 5.95, side[0][0], side[0][1], y + side[0][2], y + side[0][3]);
    }
    wall('x', 5.02, -6, 6, y, H, 0.14, brick, front);
    wall('x', 4.9, -5.9, 5.9, y, H, 0.1, plaster, front);
    wall('x', -5.02, -6, 6, y, H, 0.14, brick, back);
    wall('x', -4.9, -5.9, 5.9, y, H, 0.1, plaster, back);
    wall('z', 0, -4.9, 4.9, y, H, 0.3, plaster);
  }

  /* per-house rooms and bays */
  for (const s of [-1, 1]) {
    const X = (u) => s * (0.15 + u);
    const wx = (z, a, c, y, holes) =>
      wall('x', z, Math.min(X(a), X(c)), Math.max(X(a), X(c)), y, 2.5, 0.1, plaster, holes.map(([p, q]) => [Math.min(X(p), X(q)), Math.max(X(p), X(q)), 0, 2.1]));
    const wz = (u, a, c, y, holes) => wall('z', X(u), a, c, y, 2.5, 0.1, plaster, holes.map(([p, q]) => [p, q, 0, 2.1]));
    const lamp = (u, y, z) => {
      const h = y > 2 ? 2.3 : 2.35;
      cyl(0.008, 0.008, 0.25, black, X(u), (y > 2 ? 2.7 : 0) + h + 0.1, z);
      cyl(0.1, 0.22, 0.18, shade, X(u), (y > 2 ? 2.7 : 0) + h - 0.08, z);
      lamps.push(V(X(u), (y > 2 ? 2.7 : 0) + h - 0.3, z));
    };

    setG(house);
    wx(0.9, 1.15, 5.65, 0, [[1.5, 2.4]]);
    wz(1.15, -0.25, 0.9, 0, []);
    wx(-0.25, 0, 1.15, 0, []);
    wz(3, 0.9, 2.4, 0, [[1.25, 2.15]]);
    wx(2.4, 3, 5.65, 0, []);
    wz(2.4, 2.4, 4.85, 0, [[2.8, 3.7]]);

    /* front door, arch, bay window */
    const h = new T.Group();
    h.position.set(X(0.35), 0, 4.98);
    house.add(h);
    box(1, 2.3, 0.06, doorMat, s * 0.5, 1.15, 0, h);
    box(0.25, 0.7, 0.08, glass, s * 0.3, 1.65, 0, h);
    box(0.25, 0.7, 0.08, glass, s * 0.7, 1.65, 0, h);
    box(0.08, 0.03, 0.12, steel, s * 0.85, 1.05, 0, h);
    doors.push([h, s]);

    lamp(0.7, 0, 4.4);
    const L = Math.min(X(2.45), X(5.55));
    const Q = L + 3.1;
    const cx = L + 1.55;
    bev(3.1, 0.7, 1, brick, cx, 0.35, 5.55);
    bev(3.22, 0.09, 1.1, lime, cx, 0.74, 5.57);
    solids.push([L, Q, 4.85, 5, 0]);
    win('x', 6, L + 0.08, Q - 0.08, 0.8, 2.2);
    for (const x of [L + 0.05, Q - 0.05]) {
      win('z', x, 5.14, 5.96, 0.8, 2.2);
      bev(0.14, 1.5, 0.14, white, x, 1.5, 6);
    }
    bev(3.2, 0.16, 1.08, white, cx, 2.3, 5.56);
    bev(3.46, 0.1, 1.24, black, cx, 2.43, 5.62);

    const E = [[L - 0.18, 2.48, 5.09], [L - 0.18, 2.48, 6.26], [Q + 0.18, 2.48, 6.26], [Q + 0.18, 2.48, 5.09]];
    const K = [[L + 0.6, 3.12, 5.09], [Q - 0.6, 3.12, 5.09]];
    const pv = [];
    const uv = [];
    const P = (a) => V(...a);
    for (const f of [[E[0], E[1], K[0]], [E[1], E[2], K[1]], [E[1], K[1], K[0]], [E[2], E[3], K[1]]]) {
      const o = P(f[0]);
      const e = P(f[1]).sub(o).normalize();
      const n = e.clone().cross(P(f[2]).sub(o)).normalize();
      const up = n.clone().cross(e);
      f.forEach((q) => {
        const d = P(q).sub(o);
        pv.push(...q);
        uv.push(d.dot(e), d.dot(up));
      });
    }
    const hg = new T.BufferGeometry();
    hg.setAttribute('position', new T.Float32BufferAttribute(pv, 3));
    hg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    hg.computeVertexNormals();
    const roof = new T.Mesh(hg, slate);
    roof.castShadow = roof.receiveShadow = true;
    house.add(roof);
    for (const [m, n] of [[E[1], K[0]], [E[2], K[1]], [K[0], K[1]]]) {
      const d = P(n).sub(P(m));
      const o = cyl(0.045, 0.045, d.length(), lead, 0, 0, 0);
      o.position.copy(P(m).addScaledVector(d, 0.5));
      o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
    }
    bev(2.02, 0.1, 0.05, lead, cx, 3.14, 5.11);

    /* first floor walls */
    setG(upper);
    const y = 2.7;
    wx(-1.2, 0, 3.5, y, [[2.2, 3.1]]);
    wz(3.5, -4.85, 0.9, y, [[-3.8, -2.9], [-1.15, -0.25]]);
    wx(-2.4, 3.5, 5.65, y, []);
    wx(0.9, 1.15, 5.65, y, [[1.35, 2.3]]);
    wz(2.45, 0.9, 4.85, y, [[1.3, 2.2]]);
    wx(2.7, 0, 2.45, y, [[1.35, 2.3]]);
    wz(1.15, -0.15, 2.7, y, []);
  }

  /* roof, gables, chimneys */
  setG(upper);
  const slope = Math.hypot(5.4, 2.7);
  const tri = new T.Shape([new T.Vector2(-5.1, 0), new T.Vector2(5.1, 0), new T.Vector2(0, 2.55)]);
  for (const s of [-1, 1]) {
    const r = box(12.5, 0.14, slope, slate, 0, 6.5, s * 2.7);
    r.rotation.x = s * Math.atan(0.5);
    const g = new T.Mesh(new T.ExtrudeGeometry(tri, { depth: 0.14, bevelEnabled: false }), brick);
    g.rotation.y = Math.PI / 2;
    g.position.set(s * 6 - 0.07, 5.2, 0);
    g.castShadow = g.receiveShadow = true;
    facadeMeshes.push(g);
    upper.add(g);
    box(0.7, 2.2, 0.9, brick, s * 5.6, 7.9, 0);
    box(0.85, 0.15, 1.05, lime, s * 5.6, 9, 0);
    for (const d of [-0.22, 0.22]) cyl(0.11, 0.14, 0.4, ctx.M({ color: 0xb5603f }), s * 5.6, 9.27, d);
    box(12.4, 0.1, 0.14, black, 0, 5.18, s * 5.3);
    box(0.09, 5.2, 0.09, black, s * 5.85, 2.6, 5.15);
    cyl(0.07, 0.07, 0.9, black, s * 0.5, 7.4, 1.2);
  }
  box(12.5, 0.14, 0.24, black, 0, 7.92, 0);
  setG(house);

  /* brick detailing: soldier courses, arches, eaves dentils */
  const bricks = [];
  for (const s of [-1, 1]) {
    const X = (u) => s * (0.15 + u);
    for (const [a, b, y] of [[0.7, 1.7, 4.8], [2.9, 5.2, 4.8]]) {
      for (let u = a - 0.06; u < b + 0.1; u += 0.082) bricks.push([X(u), y + 0.12, 5.1, 0]);
    }
    for (let i = 0; i <= 22; i++) {
      const a = (i / 22) * Math.PI;
      bricks.push([X(0.85) + Math.cos(a) * 0.63, 2.3 + Math.sin(a) * 0.63, 5.11, a - Math.PI / 2]);
    }
  }
  for (let x = -5.95; x < 6; x += 0.19) bricks.push([x, 5.04, 5.12, Math.PI / 2]);
  inst(
    unit,
    paint,
    bricks.length,
    (o, i) => {
      const [x, y, z, r] = bricks[i];
      put(o, x, y, z, 0.07, 0.22, 0.07);
      o.rotation.z = r;
      return [0.025, 0.6, 0.1 + R() * 0.09];
    },
    house
  );

  /* individual slates, ridge tiles, gutters, downpipe brackets */
  const A = Math.atan(0.5);
  inst(
    unit,
    ctx.M({ roughness: 0.9, envMapIntensity: 0.4 }),
    2240,
    (o, i) => {
      const s = i < 1120 ? 1 : -1;
      const j = i % 1120;
      const row = (j / 40) | 0;
      const d = 0.2 + row * 0.212;
      put(o, -6.1 + (j % 40) * 0.31 + (row % 2) * 0.15, 7.86 - d * Math.sin(A) + 0.1, s * (d * Math.cos(A) + 0.03), 0.3, 0.016, 0.27);
      o.rotation.x = s * (A - 0.05);
      return [0.61, 0.08, 0.035 + R() * 0.04];
    },
    upper
  );
  const ridge = new T.CylinderGeometry(0.16, 0.16, 0.39, 12, 1, false, 0, Math.PI);
  ridge.rotateZ(Math.PI / 2);
  inst(
    ridge,
    paint,
    31,
    (o, i) => {
      o.position.set(-6 + i * 0.4, 7.93, 0);
      return [0.6, 0.06, 0.05 + R() * 0.03];
    },
    upper
  );
  const gut = new T.CylinderGeometry(0.09, 0.09, 12.5, 12, 1, true, Math.PI, Math.PI);
  gut.rotateZ(Math.PI / 2);
  const gm = iron.clone();
  gm.side = T.DoubleSide;
  for (const s of [-1, 1]) {
    add(gut, gm, 0, 5.14, s * 5.43, upper);
    for (let y = 0.4; y < 5; y += 1.1) {
      add(new T.TorusGeometry(0.065, 0.015, 6, 16), iron, s * 5.85, y, 5.15, upper).rotation.x = Math.PI / 2;
    }
  }

  /* entrances: door hardware, steps, lanterns */
  for (const [h, s] of doors) {
    const hw = (m, x, y, w, ht, d = 0.02) => bev(w, ht, d, m, s * x, y, 0.04, h);
    hw(doorMat, 0.28, 0.55, 0.3, 0.7, 0.04);
    hw(doorMat, 0.72, 0.55, 0.3, 0.7, 0.04);
    hw(brass, 0.5, 0.98, 0.3, 0.07);
    hw(brass, 0.87, 1.05, 0.05, 0.22);
    hw(brass, 0.82, 1.09, 0.14, 0.025, 0.1);
    hw(brass, 0.87, 1.3, 0.06, 0.06, 0.03);
    for (const y of [0.3, 1.15, 2]) hw(iron, 0.02, y, 0.03, 0.12, 0.05);
    add(new T.TorusGeometry(0.055, 0.012, 8, 24), brass, s * 0.5, 1.32, 0.06, h);
    const x = s * 1.85;
    bev(1.3, 0.07, 0.5, lime, s * 1, 0.03, 5.34, house);
    bev(0.04, 0.04, 0.14, iron, x, 2.08, 5.16, house);
    bev(0.13, 0.2, 0.13, shade, x, 1.9, 5.22, house);
    for (const i of [-1, 1]) {
      for (const q of [-1, 1]) bev(0.015, 0.23, 0.015, iron, x + i * 0.075, 1.9, 5.22 + q * 0.075, house);
    }
    add(new T.ConeGeometry(0.14, 0.1, 4), iron, x, 2.07, 5.22).rotation.y = Math.PI / 4;
    lamps.push(V(x, 1.9, 5.4));
    for (const [u, w] of [[2.2, 1.4], [5.5, 0.3]]) {
      const q = new T.Mesh(new T.PlaneGeometry(w, 0.4), damp);
      q.position.set(s * (0.15 + u), 0.2, 5.096);
      house.add(q);
    }
    const solid = [Math.min(s * 0.5, s * 1.5), Math.max(s * 0.5, s * 1.5), 4.9, 5.05, 0];
    solids.push(solid);
    const dObj = { g: h, base: 0, turn: s * 1.6, solid, level: 0, open: false };
    h.userData.door = dObj;
    swing.push(dObj);
  }

  for (const s of [-1, 1]) {
    const x = s * 1.0;
    add(new T.CircleGeometry(0.5, 32, 0, Math.PI), glass, x, 2.32, 5.1);
    add(new T.TorusGeometry(0.5, 0.03, 8, 32, Math.PI), white, x, 2.32, 5.11);
    bev(1.06, 0.07, 0.08, white, x, 2.32, 5.11, house);
    for (const a of [0.8, 1.57, 2.34]) bev(0.025, 0.48, 0.03, white, x + Math.cos(a) * 0.24, 2.32 + Math.sin(a) * 0.24, 5.11, house).rotation.z = a - 1.57;
  }

  add(new T.PlaneGeometry(12.1, 0.45), eave, 0, 4.93, 5.097, upper).castShadow = false;
  ao(0, -0.055, 5.3, 13.5, 1.3);

  /* soil beds, bark mulch, lavender, kerb, side fence */
  for (const s of [-1, 1]) box(5.2, 0.05, 3, soil, s * 3.95, -0.045, 6.65, root);
  inst(unit, paint, 2400, (o, i) => {
    put(o, (i % 2 ? -1 : 1) * (1.4 + R() * 5.1), -0.01, 5.2 + R() * 2.9, 0.05 + R() * 0.05, 0.012, 0.025);
    o.rotation.y = R() * 6;
    return [0.06, 0.45, 0.03 + R() * 0.08];
  });
  inst(new T.ConeGeometry(0.018, 0.13, 6), paint, 1400, (o, i) => {
    const c = (i / 70) | 0;
    const x = (c % 2 ? -1 : 1) * (1.7 + (c >> 1) * 0.47);
    const a = R() * 6;
    const r = R() * 0.17;
    put(o, x + Math.cos(a) * r, 0.3 + R() * 0.14 - r * 0.4, 7.05 + (c % 3) * 0.2 + Math.sin(a) * r);
    o.rotation.z = (R() - 0.5) * 0.6;
    return [0.73, 0.3 + R() * 0.2, 0.12 + R() * 0.16];
  });
  box(30, 0.14, 0.18, lime, 0, 0.0, 8.6, root);
  for (let z = -9; z < 5; z += 0.16) bev(0.04, 1.8, 0.145, oak, 6.9, 0.85, z, house);

  for (const s of [-1, 1]) {
    const X = (u) => s * (0.15 + u);
    for (let i = 0; i < 9; i++) add(new T.BoxGeometry(0.98, 0.045, 0.008), white, X(1.2), 4.75 - i * 0.07, 4.87, upper).rotation.x = 0.6;
    for (const [u, y, z, w, d, g] of [
      [1, 0.02, -3.1, 2, 3.2, house],
      [3.3, 0.02, -1.2, 2.2, 2.6, house],
      [2, 2.71, -3.2, 2.8, 2.2, upper],
      [4.4, 2.71, 3, 2.8, 2.1, upper],
      [1.1, 2.71, 4.1, 2.6, 1.5, upper]
    ]) {
      ao(X(u), y, z, w, d, g);
    }
  }

  /* planting: leaves, pots, flowers, stone borders */
  const bushes = [];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 14; i++) bushes.push([s * (1.6 + i * 0.34), 0.18, 7.5 + R() * 0.5, 0.26]);
    for (let i = 0; i < 6; i++) bushes.push([s * (2.4 + i * 0.66), 0.2, 6.45, 0.3]);
    for (const [x, z] of [[s * 0.05 + s * 2, 5.35], [s * 5.6, -5.6]]) {
      const pot = new T.LatheGeometry(
        [[0, 0], [0.14, 0], [0.2, 0.32], [0.23, 0.34], [0.23, 0.38], [0.18, 0.38], [0.17, 0.33], [0, 0.33]].map((a) => new T.Vector2(...a)),
        28
      );
      add(pot, ctx.M({ color: 0xa35a3c, roughness: 0.9, side: 2 }), x, 0, z);
      bushes.push([x, 0.58, z, 0.24]);
      ao(x, 0.045, z, 0.8, 0.8);
    }
  }
  inst(leafG, lm, bushes.length * 220, (o, i) => {
    const [x, y, z, r] = bushes[(i / 220) | 0];
    const v = V(R() - 0.5, R() - 0.5, R() - 0.5).normalize().multiplyScalar(r * Math.cbrt(R()));
    o.position.set(x + v.x, y + v.y, z + v.z);
    o.rotation.set(R() * 6, R() * 6, R() * 6);
    o.scale.setScalar(0.06 + R() * 0.05);
    return [0.24 + R() * 0.1, 0.45, 0.14 + R() * 0.18];
  });
  inst(leafG, paint, 1500, (o, i) => {
    const [x, y, z, r] = bushes[((i / 30) | 0) % 40];
    const k2 = i % 5;
    const c = (i / 5) | 0;
    o.position.set(x + Math.sin(c * 7.1) * r * 0.7, y + r * 0.75 + Math.sin(c) * 0.05, z + Math.cos(c * 3.3) * r * 0.7);
    o.rotation.set(-1.4, 0, 0);
    o.rotateZ(k2 * 1.256);
    o.scale.setScalar(0.045);
    return [c % 3 ? 0.77 : 0.11, 0.5, 0.65];
  });
  inst(new T.IcosahedronGeometry(1, 1), stone, 150, (o, i) => {
    const s = i < 75 ? -1 : 1;
    const j = i % 75;
    put(o, s * (1.4 + j * 0.068), 0.02, 5.98, 0.045, 0.05, 0.08);
    o.rotation.y = R();
  });

  /* paving: front path and rear patio */
  const slabs = [];
  for (let z = 5.75; z < 8.2; z += 0.5) for (let x = -1; x <= 1; x += 0.66) slabs.push([x, z, 0.63, 0.47]);
  for (let z = -5.5; z > -8.6; z -= 0.62) for (let x = -5.45; x < 5.6; x += 0.92) slabs.push([x, z, 0.89, 0.59]);
  inst(unit, stone, slabs.length, (o, i) => {
    const [x, z, w, d] = slabs[i];
    put(o, x, 0, z, w, 0.07, d);
    return [0.1, 0.1, 0.22 + R() * 0.22];
  });

  /* patio furniture */
  for (const x of [-3, 3]) {
    const prof = (a) => new T.LatheGeometry(a.map((p) => new T.Vector2(...p)), 32);
    add(prof([[0, 0], [0.28, 0], [0.26, 0.04], [0.05, 0.08], [0.04, 0.68], [0.12, 0.72], [0.55, 0.73], [0.56, 0.76], [0, 0.76]]), iron, x, 0.035, -6.9);
    ao(x, 0.045, -6.9, 1.8, 1.8);
    for (const q of [-1, 1]) {
      const g = new T.Group();
      g.position.set(x + q * 0.85, 0.035, -6.9);
      g.rotation.y = q * Math.PI / 2;
      house.add(g);
      for (let i = 0; i < 5; i++) {
        bev(0.46, 0.025, 0.075, oak, 0, 0.45, -0.18 + i * 0.09, g);
        bev(0.055, 0.36, 0.022, oak, -0.18 + i * 0.09, 0.72, 0.23, g);
      }
      bev(0.48, 0.07, 0.035, oak, 0, 0.93, 0.23, g);
      for (const a of [-0.21, 0.21]) {
        bev(0.035, 0.45, 0.035, iron, a, 0.22, -0.19, g);
        bev(0.035, 0.95, 0.035, iron, a, 0.47, 0.22, g);
        bev(0.04, 0.03, 0.42, oak, a, 0.66, 0.02, g);
      }
    }
  }

  /* grass tufts */
  const verts = [];
  for (let b = 0; b < 5; b++) {
    const g = new T.PlaneGeometry(0.016, 1, 1, 3).toNonIndexed();
    const q = g.attributes.position;
    const bend = 0.25 + R() * 0.4;
    const a = b * 1.3 + R();
    const h = 0.6 + R() * 0.5;
    for (let i = 0; i < q.count; i++) {
      const t = q.getY(i) + 0.5;
      const px = q.getX(i) * (1 - t * 0.9);
      const pz = bend * t * t * 0.14;
      verts.push(px * Math.cos(a) + pz * Math.sin(a) + Math.sin(b * 2.5) * 0.035, t * h * 0.14, pz * Math.cos(a) - px * Math.sin(a) + Math.cos(b * 2.5) * 0.035);
    }
  }
  const tuft = new T.BufferGeometry();
  tuft.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
  tuft.setAttribute('normal', new T.Float32BufferAttribute(verts.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  inst(tuft, ctx.M({ side: T.DoubleSide }), 11000, (o) => {
    let x, z;
    do {
      x = R() * 24 - 12;
      z = R() * 22 - 13.5;
    } while ((Math.abs(x) < 6.2 && z > -8.9 && z < 5.9) || (Math.abs(x) < 1.4 && z > 0 && z < 8.3) || (Math.abs(x) < 6.6 && z > 5 && z < 8.2) || z > 8);
    o.position.set(x, -0.06, z);
    o.rotation.y = R() * 6;
    o.scale.set(1, 0.5 + R() * 0.8 + Math.sin(x * 1.7) * Math.cos(z * 1.3) * 0.25, 1);
    return [0.22 + R() * 0.08, 0.3 + R() * 0.2, 0.05 + R() * 0.1];
  }).castShadow = false;

  /* hoop-topped iron railings */
  const xs = [];
  for (let x = -12; x <= 12; x += 0.15) if (Math.abs(x) > 1.3) xs.push(x);
  inst(new T.CylinderGeometry(0.011, 0.011, 0.9, 8), iron, xs.length, (o, i) => o.position.set(xs[i], 0.45, 8.3));
  inst(new T.TorusGeometry(0.075, 0.01, 6, 16, Math.PI), iron, xs.length >> 1, (o, i) => o.position.set(xs[i * 2] + 0.075, 0.9, 8.3));
  inst(new T.SphereGeometry(0.045, 12, 8), iron, 24, (o, i) => o.position.set((i < 12 ? -1 : 1) * (1.35 + (i % 12) * 0.95), 1.08, 8.3));
  inst(new T.CylinderGeometry(0.025, 0.03, 1.05, 10), iron, 24, (o, i) => o.position.set((i < 12 ? -1 : 1) * (1.35 + (i % 12) * 0.95), 0.52, 8.3));
  for (const s of [-1, 1]) for (const y of [0.18, 0.74]) bev(10.7, 0.035, 0.025, iron, s * 6.65, y, 8.3, house);

  /* showhome interior */
  for (const s of [-1, 1]) {
    const X = (u) => s * (0.15 + u);
    const in_ = s > 0 ? -Math.PI / 2 : Math.PI / 2;
    const out = -in_;
    const span = (f, a, b, c, y) => f('x', c, Math.min(X(a), X(b)), Math.max(X(a), X(b)), y);
    setG(house);
    span(innerDoor, 1.5, 2.4, 0.9, 0);
    innerDoor('z', X(3), 1.25, 2.15, 0);
    innerDoor('z', X(2.4), 2.8, 3.7, 0);
    span(innerDoor, 2.2, 3.1, -1.2, 2.7);
    innerDoor('z', X(3.5), -3.8, -2.9, 2.7);
    innerDoor('z', X(3.5), -1.15, -0.25, 2.7);
    span(innerDoor, 1.35, 2.3, 0.9, 2.7);
    innerDoor('z', X(2.45), 1.3, 2.2, 2.7);
    span(innerDoor, 1.35, 2.3, 2.7, 2.7);

    dress(X(1.2), 2.7, 4.83, Math.PI, 1, 0.9, 2.1, true);
    dress(X(4.05), 2.7, 4.83, Math.PI, 2.3, 0.9, 2.1);
    dress(X(1.85), 2.7, -4.83, 0, 1.7, 0.9, 2.1);
    dress(X(4.7), 2.7, -4.83, 0, 0.8, 1.1, 2.1, true);
    dress(X(4), 0, 4.83, Math.PI, 2.5, 0.7, 2.25);
    dress(X(2.8), 0, -4.83, 0, 4, 0, 2.3);
    radiator(X(4), 0, 4.84, Math.PI, 1.5);
    radiator(X(4), 2.7, 4.84, Math.PI, 1.3);
    radiator(X(1.8), 2.7, -4.84, 0, 1.2);
    radiator(X(5.6), 0, -3, in_, 1.1);
    for (const [u, y, z, r] of [
      [0.02, 0, -4.2, out],
      [0.02, 0, -1, out],
      [5.62, 0, -2.6, in_],
      [0.02, 0, 3.8, out],
      [0.02, 2.7, -1.9, out],
      [5.62, 2.7, 3.9, in_],
      [0.02, 2.7, 4.7, out]
    ]) {
      socket(X(u), y + 0.35, z, r);
    }
    for (const [u, y, z, r] of [
      [1.4, 0, 0.97, 0],
      [1.4, 0, 0.83, Math.PI],
      [3.4, 2.7, -1.27, Math.PI],
      [1.25, 2.7, 0.83, Math.PI],
      [1.25, 2.7, 2.63, Math.PI]
    ]) {
      socket(X(u), y + 1.2, z, r, true);
    }

    add(new T.PlaneGeometry(0.88, 0.78), frost, s * 5.9, 4.3, -1.25, upper).rotation.y = in_;
    ao(X(5.5), 2.73, -4.2, 0.1, 0.1, upper);

    /* stairs */
    setG(house);
    for (let i = 0; i < 14; i++) {
      const h = (i + 1) * 0.193;
      const z = 2.5 - i * 0.2;
      box(1.04, h - 0.04, 0.19, white, X(0.55), (h - 0.04) / 2, z);
      bev(1.08, 0.045, 0.235, oak, X(0.56), h - 0.015, z + 0.02);
      if (z > 0.95) for (const d of [-0.05, 0.05]) bev(0.032, 0.92, 0.032, white, X(1.1), h + 0.46, z + d, house);
    }
    const rail = bev(0.065, 0.055, 2.45, oak, X(1.1), 2.03, 1.8, house);
    rail.rotation.x = Math.atan(2.7 / 2.8);
    rail.position.y = 0.193 * ((2.5 - 1.8) / 0.2 + 1) + 0.93;
    bev(0.1, 1.25, 0.1, oak, X(1.1), 0.62, 2.66, house);

    /* shaker kitchen */
    const K = grp(X(5.32), 0, -1.3, in_);
    const frontCab = (g, x, y, z, w, h) => {
      B(g, w - 0.01, h - 0.01, 0.02, shakerMat, x, y, z);
      for (const a of [-1, 1]) {
        B(g, 0.055, h - 0.01, 0.016, shakerMat, x + a * (w / 2 - 0.033), y, z + 0.016);
        B(g, w - 0.12, 0.055, 0.016, shakerMat, x, y + a * (h / 2 - 0.033), z + 0.016);
      }
      B(g, 0.13, 0.016, 0.028, chrome, x, y + (h > 0.5 ? (y > 1.5 ? -h / 2 + 0.09 : h / 2 - 0.11) : 0), z + 0.038);
    };
    B(K, 3.6, 0.78, 0.56, shakerMat, 0, 0.49, 0);
    B(K, 3.6, 0.1, 0.5, black, 0, 0.05, -0.04);
    B(K, 3.66, 0.04, 0.66, quartz, 0, 0.9, 0.02);
    B(K, 3.6, 0.55, 0.02, quartz, 0, 1.19, -0.29);
    for (let i = 0; i < 6; i++) {
      const x = -1.5 + i * 0.6;
      if (i !== 2) {
        frontCab(K, x, 0.49, 0.29, 0.6, 0.76);
        B(K, 0.6, 0.72, 0.34, shakerMat, x, 1.83, -0.12);
        frontCab(K, x, 1.83, 0.06, 0.6, 0.72);
      }
    }
    B(K, 0.58, 0.62, 0.03, black, -0.3, 0.5, 0.3);
    B(K, 0.46, 0.02, 0.04, chrome, -0.3, 0.74, 0.33);
    B(K, 0.46, 0.3, 0.01, mirror, -0.3, 0.47, 0.318);
    B(K, 0.58, 0.012, 0.5, black, -0.3, 0.926, 0);
    for (const a of [-0.14, 0.14]) {
      for (const b of [-0.12, 0.12]) {
        const r = add(new T.TorusGeometry(0.085, 0.004, 6, 32), chrome, -0.3 + a, 0.934, b, K);
        r.rotation.x = Math.PI / 2;
      }
    }
    B(K, 0.6, 0.1, 0.4, chrome, -0.3, 1.7, -0.1);
    B(K, 0.24, 0.6, 0.22, chrome, -0.3, 2.05, -0.19);
    for (const x of [-1.2, 0.9]) B(K, 1.1, 0.012, 0.04, spot, x, 1.46, 0.02);

    const P = grp(X(4), 0, 0.55, Math.PI);
    B(P, 2.2, 0.78, 0.56, shakerMat, 0, 0.49, 0);
    B(P, 2.26, 0.04, 0.68, quartz, 0, 0.9, 0.02);
    for (let i = 0; i < 4; i++) frontCab(P, -0.825 + i * 0.55, 0.49, 0.29, 0.55, 0.76);
    B(P, 0.55, 0.012, 0.4, chrome, 0, 0.925, 0);
    B(P, 0.48, 0.008, 0.33, black, 0, 0.932, 0);
    C(P, 0.018, 0.022, 0.22, chrome, 0, 1.03, -0.22);
    const sp = add(new T.TorusGeometry(0.09, 0.016, 10, 24, Math.PI), chrome, 0, 1.14, -0.13, P);
    sp.rotation.y = Math.PI / 2;

    /* dining */
    const D = grp(X(3.3), 0, -1.2);
    B(D, 1, 0.05, 1.7, oak, 0, 0.75, 0);
    for (const a of [-0.4, 0.4]) for (const b of [-0.72, 0.72]) C(D, 0.038, 0.022, 0.73, oak, a, 0.365, b);
    lathe(D, [[0, 0], [0.06, 0], [0.14, 0.09], [0.15, 0.12]], ceramic, 0, 0.775, 0);
    for (const a of [-1, 1]) {
      for (const b of [-0.45, 0.45]) {
        const c = grp(X(3.3) + a * 0.72, 0, -1.2 + b, a > 0 ? -Math.PI / 2 : Math.PI / 2);
        B(c, 0.46, 0.08, 0.45, oat, 0, 0.46, 0);
        for (const i of [-0.18, 0.18]) for (const j of [-0.18, 0.18]) C(c, 0.022, 0.014, 0.44, oak, i, 0.22, j);
        const bk = add(new T.CylinderGeometry(0.27, 0.27, 0.36, 24, 1, true, Math.PI - 0.8, 1.6), oat, 0, 0.74, 0.05, c);
        bk.material.side = 2;
      }
    }
    ao(X(3.3), 0.02, -1.2, 2.6, 2.8);

    /* living room */
    const S = grp(X(0.55), 0, -3.2, out);
    B(S, 2.7, 0.24, 0.92, navy, 0, 0.22, 0);
    B(S, 2.7, 0.5, 0.2, navy, 0, 0.55, -0.36);
    for (const a of [-1.27, 1.27]) B(S, 0.2, 0.36, 0.92, navy, a, 0.46, 0);
    for (let i = -1; i <= 1; i++) {
      B(S, 0.76, 0.18, 0.68, navy, i * 0.77, 0.42, 0.1);
      k.pillow(S, navy, i * 0.77, 0.7, -0.22, 0.74, 0.46, 0.24).rotation.x = -0.15;
    }
    for (const [x, m] of [[-0.95, mustard], [-0.62, oat], [0.95, mustard]]) {
      k.pillow(S, m, x, 0.69, -0.02, 0.42, 0.42, 0.16).rotation.set(-0.25, 0, x * 0.15);
    }
    for (const a of [-1.25, 1.25]) for (const b of [-0.36, 0.36]) C(S, 0.03, 0.02, 0.1, oak, a, 0.05, b);
    ao(X(0.6), 0.02, -3.2, 1.8, 3.4);

    const T_ = grp(X(2), 0, -3.3);
    C(T_, 0.45, 0.45, 0.045, oak, 0, 0.4, 0);
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1;
      C(T_, 0.025, 0.018, 0.39, black, Math.cos(a) * 0.3, 0.195, Math.sin(a) * 0.3);
    }
    B(T_, 0.28, 0.035, 0.2, linen, 0.08, 0.44, 0);
    lathe(T_, [[0, 0], [0.05, 0], [0.09, 0.1], [0.035, 0.2], [0.045, 0.24]], shakerMat, -0.14, 0.425, 0.06);
    ao(X(2), 0.025, -3.3, 1.3, 1.3);
    B(house, 2.6, 0.016, 2.4, oat, X(1.9), 0.02, -3.3);

    const TV = grp(X(5.42), 0, -3.8, in_);
    B(TV, 1.8, 0.4, 0.4, oak, 0, 0.32, 0);
    for (const a of [-0.6, 0, 0.6]) B(TV, 0.57, 0.34, 0.02, white, a, 0.32, 0.205);
    B(TV, 1.45, 0.84, 0.045, black, 0, 1.35, -0.14);
    add(new T.PlaneGeometry(1.4, 0.79), screen, 0, 1.35, -0.115, TV);
    art(X(0.03), 1.65, -3.2, out, 1.3, 0.8);

    /* study */
    const Y = grp(X(4.1), 0, 4.3, Math.PI);
    B(Y, 1.5, 0.045, 0.6, oak, 0, 0.75, 0);
    for (const a of [-0.7, 0.7]) B(Y, 0.045, 0.73, 0.55, black, a, 0.365, 0);
    B(Y, 0.62, 0.37, 0.025, black, 0, 1.1, -0.15);
    C(Y, 0.012, 0.012, 0.14, chrome, 0, 0.84, -0.15);
    B(Y, 0.4, 0.015, 0.14, chrome, 0, 0.785, 0.08);
    lampT(Y, 0.55, 0.775, -0.05);
    B(Y, 0.48, 0.09, 0.48, oat, 0, 0.48, 0.55);
    B(Y, 0.46, 0.52, 0.09, oat, 0, 0.82, 0.8);
    C(Y, 0.03, 0.03, 0.4, chrome, 0, 0.24, 0.55);
    for (let i = 0; i < 5; i++) {
      const l = B(Y, 0.3, 0.03, 0.045, chrome, Math.cos(i * 1.256) * 0.15, 0.05, 0.55 + Math.sin(i * 1.256) * 0.15);
      l.rotation.y = -i * 1.256;
    }

    /* bedrooms */
    bed(X(1.15), 2.7, -3.2, s > 0 ? 0 : Math.PI, 1.5, [-1, 1]);
    art(X(0.03), 4.5, -3.2, out, 1, 0.5);
    wardrobe(X(0.75), 2.7, -1.55, Math.PI, 1.35);
    bed(X(4.5), 2.7, 2.95, s > 0 ? Math.PI : 0, 1.4, [-1, 1]);
    art(X(5.62), 4.5, 2.95, in_, 1, 0.5);
    wardrobe(X(3.5), 2.7, 1.27, 0, 1.35);
    bed(X(1.15), 2.7, 4.15, s > 0 ? 0 : Math.PI, 0.9, [-s]);
    art(X(0.03), 4.45, 4.15, out, 0.6, 0.45);
    wardrobe(X(2.12), 2.7, 3.35, in_, 0.9);
    for (const [u, z, w, d] of [[1.7, -3.2, 2.2, 2.6], [3.9, 2.95, 2.2, 2.3], [1.4, 4, 1.8, 1.3]]) B(upper, w, 0.016, d, oat, X(u), 2.715, z);

    /* bathrooms */
    for (const [u, z, w, d] of [[4.6, -0.75, 2.05, 3.2], [4.6, -3.65, 2.05, 2.4], [4.35, 1.65, 2.6, 1.35]]) {
      B(u > 4 && z < 0 ? upper : house, w, 0.012, d, porc, X(u), z < 0 ? 2.71 : 0.02, z);
    }
    wc(X(5.55), 0, 1.65, in_);
    basin(X(4), 0, 0.96, 0);
    towels(X(4.2), 0, 2.34, Math.PI);
    wc(X(5.55), 2.7, -0.15, in_);
    basin(X(4.2), 2.7, 0.84, Math.PI);
    towels(X(3.56), 2.7, -1.8, out);
    const H = grp(X(4.6), 2.7, -1.95);
    lathe(H, [[0, 0.1], [0.7, 0.12], [0.86, 0.55], [0.93, 0.57], [0.93, 0.6], [0.82, 0.58], [0.68, 0.2], [0, 0.18]], ceramic, 0, 0, 0, 1, 0.4);
    C(H, 0.02, 0.02, 0.18, chrome, -0.75, 0.68, -0.22);
    B(H, 0.16, 0.025, 0.03, chrome, -0.68, 0.77, -0.22);
    add(new T.PlaneGeometry(2.05, 1.1), porc, 0, 1.1, -0.39, H);

    wc(X(5.55), 2.7, -2.9, in_);
    basin(X(3.9), 2.7, -4.82, 0);
    towels(X(3.56), 2.7, -4.4, out);
    const W = grp(X(5.15), 2.7, -3.9);
    B(W, 0.95, 0.07, 1, ceramic, 0, 0.04, 0);
    B(W, 0.02, 1.9, 1, glass, -0.48, 1.03, 0);
    B(W, 0.03, 1.95, 0.03, chrome, -0.48, 1.03, 0.5);
    C(W, 0.014, 0.014, 1.2, chrome, 0.42, 1.5, 0);
    C(W, 0.11, 0.11, 0.02, chrome, 0.28, 2.1, 0);
    add(new T.PlaneGeometry(1, 2.2), porc, 0.47, 1.1, 0, W).rotation.y = -Math.PI / 2;

    for (const [u, y, z] of [
      [1.5, 0, -3.8], [4, 0, -3.8], [1.8, 0, -1.4], [4.4, 0, -1.4],
      [1.8, 0, 2], [1.8, 0, 3.8], [4, 0, 3.3], [4.3, 0, 1.65],
      [1, 2.7, -3.8], [2.6, 2.7, -2], [4.6, 2.7, -3.6], [4.6, 2.7, -1],
      [2.2, 2.7, -0.2], [4, 2.7, 2], [4, 2.7, 4], [1.2, 2.7, 3.5]
    ]) {
      const h = y ? 5.145 : 2.505;
      const g = y ? upper : house;
      C(g, 0.055, 0.055, 0.012, spot, X(u), h, z);
      C(g, 0.075, 0.075, 0.006, chrome, X(u), h + 0.006, z);
    }
    lamps.push(
      V(X(2), 2.2, -3.6), V(X(4.3), 2.1, -1), V(X(1.8), 2.2, 2.5), V(X(4), 2.2, 3.5),
      V(X(1.8), 4.7, -2.6), V(X(4.6), 4.7, -1), V(X(4.6), 4.7, -3.6), V(X(2.2), 4.7, 0)
    );
  }

  /* Solar PV & EV chargers for live customization */
  const solarPanels = [];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      solarPanels.push([s * (1.5 + i * 1.15), 6.85, 2.15, Math.atan(0.5), 0, 1.05, 1.65]);
    }
  }
  const solarGroup = createSolarArray(solarPanels);
  const evGroup = createEvChargers([[-6.12, 1.15, 2.5, -Math.PI / 2], [6.12, 1.15, 2.5, Math.PI / 2]]);

  addPerimeterTrees([[10, -8], [-12, -10], [13, -2]]);

  function heightAt(x, z, cur) {
    const a = Math.abs(x);
    if (a > 0.15 && a < 1.3 && z > -0.2 && z < 2.6) return (2.7 * (2.6 - z)) / 2.8;
    return cur > 1.35 && a < 6 && Math.abs(z) < 5 ? 2.7 : 0;
  }

  return {
    root,
    house,
    upper,
    groundMesh,
    solids,
    swing,
    lamps,
    facadeMeshes,
    doorMat,
    shakerMat,
    glass,
    shade,
    solarGroup,
    evGroup,
    chimneys: [V(-5.6, 9.5, 0), V(5.6, 9.5, 0)],
    entryPos: V(0, 0, 7.5),
    defaultDist: 21,
    defaultYaw: -0.08,
    lookY: 3.3,
    heightAt
  };
};
