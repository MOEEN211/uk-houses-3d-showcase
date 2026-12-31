window.UKHouses = window.UKHouses || {};
window.UKHouses.builders = window.UKHouses.builders || {};

window.UKHouses.builders['plot-1-oakridge'] = function buildOakridge(ctx) {
  const k = window.UKHouses.createBuilderKit(ctx);
  const {
    T, V, R, root, house, upper, solids, swing, lamps, facadeMeshes,
    setG, mats, box, bev, cyl, wall, win, inst, add, ao, grp, B, C, lathe,
    innerDoor, lampT, art, wardrobe, bed, wc, basin, towels, dress, radiator, socket,
    createSolarArray, createEvChargers, addPerimeterTrees, leafG, lm
  } = k;
  const {
    brick, wood, plaster, white, fabric, linen, oak, black, steel,
    doorMat, lime, grass, stone, soil, iron, brass, paint,
    chrome, ceramic, mirror, oat, navy, mustard, quartz, shakerMat,
    porc, glass, shade, screen, eave
  } = mats;

  /* Exact warm red-orange multi-stock brick & terracotta interlocking roof tiles */
  const warmBrick = ctx.M(
    {},
    ctx.tex(0.9, ctx.courses('#b8afa0', ['#a95637', '#b55e3c', '#984a2f', '#be6945', '#8d432b', '#b25b39'], 64, 256 / 12, 2.5)),
    0.022
  );
  ctx.pbr(warmBrick, 4, 0.85);
  facadeMeshes.push = Array.prototype.push;

  const terracotta = ctx.M(
    { roughness: 0.82 },
    ctx.tex(1.3, ctx.courses('#5d2d20', ['#8d4430', '#7e3b29', '#994b35', '#733424', '#86402c'], 32, 32, 2.2)),
    0.028
  );
  terracotta.side = T.DoubleSide;
  ctx.pbr(terracotta, 3, 0.8);

  const blueSlateHang = ctx.M(
    { roughness: 0.72 },
    ctx.tex(0.8, ctx.courses('#35404a', ['#4e5d6a', '#465460', '#586774', '#404d58'], 42, 32, 2)),
    0.02
  );
  ctx.pbr(blueSlateHang, 2.5, 0.78);

  const pavingMat = ctx.M({}, ctx.tex(1.0, ctx.courses('#707378', ['#91949a', '#86898f', '#9b9ea4', '#7e8187'], 64, 48, 2.2)), 0.015);
  ctx.pbr(pavingMat, 2.2, 0.85);

  const unit = new T.BoxGeometry(1, 1, 1);

  /* Custom box helper that tags warmBrick meshes as swappable facade */
  const bWall = (ax, c, a, b, y, h, t, m, holes = [], solid = true) => {
    const before = house.children.length + upper.children.length;
    wall(ax, c, a, b, y, h, t, m, holes, solid);
    if (m === warmBrick) {
      [house, upper].forEach((grpTarget) => {
        grpTarget.children.forEach((ch) => {
          if (ch.material === warmBrick && !facadeMeshes.includes(ch)) facadeMeshes.push(ch);
        });
      });
    }
  };

  /* Ground: light grey block-paved driveway across front + green lawn front-left */
  const groundMesh = box(60, 0.2, 40, grass, 0, -0.16, 0);
  box(60, 0.05, 5, mats.road, 0, -0.04, 12.6);
  /* Block-paved driveway covering front right, entrance approach, and curving past lawn */
  box(13.6, 0.06, 6.8, pavingMat, 1.8, -0.03, 7.6);
  box(5.6, 0.06, 2.6, pavingMat, -2.3, -0.03, 5.2);
  /* Rear patio */
  box(11.4, 0.06, 3.8, stone, 0, -0.03, -6.0);

  /* Ground floor interior slabs */
  setG(house);
  box(6.5, 0.08, 8.0, wood, -2.25, -0.03, 0);
  box(4.5, 0.08, 3.7, porc, 3.25, -0.03, -2.15);
  box(4.5, 0.08, 4.3, stone, 3.25, -0.03, 1.85);
  box(2.9, 0.08, 1.5, porc, -0.45, -0.03, -4.75);

  /* Upper floor slabs leaving central stairwell opening */
  setG(upper);
  [[5.4, 8.0, -2.8, 0], [1.1, 2.7, 0.45, -2.65], [1.1, 2.0, 0.45, 3.0], [4.5, 8.0, 3.25, 0]].forEach(([w, d, x, z]) => {
    box(w, 0.12, d, plaster, x, 2.57, z);
    box(w, 0.07, d, wood, x, 2.665, z);
  });
  box(11.0, 0.1, 8.0, plaster, 0, 5.2, 0);

  /* Exterior & interior shell */
  for (const f of [0, 1]) {
    setG(f ? upper : house);
    const y = f * 2.7;
    const H = f ? 2.5 : 2.7;

    if (f === 0) {
      /* Rear wall: Family Room French doors, Sun Room opening, Kitchen wide window */
      bWall('x', -4.0, -5.5, 5.5, y, H, 0.16, warmBrick, [[-4.5, -2.8, 0.05, 2.25], [-1.9, 1.0, 0, 2.5], [2.0, 4.6, 0.9, 2.25]]);
      wall('x', -3.88, -5.38, 5.38, y, H, 0.1, plaster, [[-4.5, -2.8, 0.05, 2.25], [-1.9, 1.0, 0, 2.5], [2.0, 4.6, 0.9, 2.25]]);
      win('x', -3.95, -4.5, -2.8, 0.05, 2.25);
      win('x', -3.95, 2.0, 4.6, 0.9, 2.25);
      box(2.85, 0.14, 0.1, lime, 3.3, 2.32, -4.08);

      /* Rear-center Sun Room projection (x: -1.9..1.0, z: -5.5..-4.0) */
      bWall('x', -5.5, -1.9, 1.0, y, H, 0.16, warmBrick, [[-1.35, 0.45, 0.05, 2.25]]);
      wall('x', -5.38, -1.78, 0.88, y, H, 0.1, plaster, [[-1.35, 0.45, 0.05, 2.25]]);
      win('x', -5.45, -1.35, 0.45, 0.05, 2.25);
      bWall('z', -1.9, -5.5, -4.0, y, H, 0.16, warmBrick, [[-5.1, -4.3, 0.65, 2.2]]);
      wall('z', -1.78, -5.38, -4.0, y, H, 0.1, plaster, [[-5.1, -4.3, 0.65, 2.2]]);
      win('z', -1.85, -5.1, -4.3, 0.65, 2.2);
      bWall('z', 1.0, -5.5, -4.0, y, H, 0.16, warmBrick, [[-5.1, -4.3, 0.65, 2.2]]);
      wall('z', 0.88, -5.38, -4.0, y, H, 0.1, plaster, [[-5.1, -4.3, 0.65, 2.2]]);
      win('z', 0.95, -5.1, -4.3, 0.65, 2.2);

      /* Front wall: Living Room square bay (-5.0..-2.4), Front Door (-0.95..0.05), WC sidelight (0.2..0.7), Wide Double Garage (1.3..5.1) */
      bWall('x', 4.0, -5.5, 5.5, y, H, 0.16, warmBrick, [[-5.0, -2.4, 0, 2.45], [-0.95, 0.05, 0, 2.25], [0.2, 0.7, 0.65, 2.2], [1.3, 5.1, 0, 2.35]]);
      wall('x', 3.88, -5.38, 5.38, y, H, 0.1, plaster, [[-5.0, -2.4, 0, 2.45], [-0.95, 0.05, 0, 2.25], [0.2, 0.7, 0.65, 2.2], [1.3, 5.1, 0, 2.35]]);
      win('x', 3.95, 0.2, 0.7, 0.65, 2.2);

      bWall('z', -5.5, -4.0, 4.0, y, H, 0.16, warmBrick, []);
      wall('z', -5.38, -3.88, 3.88, y, H, 0.1, plaster, []);
      bWall('z', 5.5, -4.0, 4.0, y, H, 0.16, warmBrick, [[-2.0, -1.1, 0, 2.15]]);
      wall('z', 5.38, -3.88, 3.88, y, H, 0.1, plaster, [[-2.0, -1.1, 0, 2.15]]);
    } else {
      /* First floor rear & front */
      bWall('x', -4.0, -5.5, 5.5, y, H, 0.16, warmBrick, [[-4.5, -2.9, 0.9, 2.1], [-1.2, -0.1, 0.9, 2.1], [1.3, 2.3, 0.9, 2.1], [3.5, 4.9, 0.9, 2.1]]);
      wall('x', -3.88, -5.38, 5.38, y, H, 0.1, plaster, [[-4.5, -2.9, 0.9, 2.1], [-1.2, -0.1, 0.9, 2.1], [1.3, 2.3, 0.9, 2.1], [3.5, 4.9, 0.9, 2.1]]);
      for (const [a, b] of [[-4.5, -2.9], [-1.2, -0.1], [1.3, 2.3], [3.5, 4.9]]) {
        win('x', -3.95, a, b, y + 0.9, y + 2.1);
        box(b - a + 0.25, 0.12, 0.14, lime, (a + b) / 2, y + 2.18, -4.08);
      }

      bWall('x', 4.0, -5.5, 5.5, y, H, 0.16, warmBrick, [[-4.9, -2.5, 0.6, 2.15], [-1.1, -0.2, 0.9, 2.1], [0.4, 1.3, 0.9, 2.1], [2.05, 4.45, 0.6, 2.15]]);
      wall('x', 3.88, -5.38, 5.38, y, H, 0.1, plaster, [[-4.9, -2.5, 0.6, 2.15], [-1.1, -0.2, 0.9, 2.1], [0.4, 1.3, 0.9, 2.1], [2.05, 4.45, 0.6, 2.15]]);
      for (const [a, b] of [[-1.1, -0.2], [0.4, 1.3]]) {
        win('x', 3.95, a, b, y + 0.9, y + 2.1);
        box(b - a + 0.25, 0.12, 0.16, lime, (a + b) / 2, y + 0.82, 4.08);
        box(b - a + 0.25, 0.14, 0.12, lime, (a + b) / 2, y + 2.18, 4.08);
      }
      bWall('z', -5.5, -4.0, 4.0, y, H, 0.16, warmBrick, []);
      wall('z', -5.38, -3.88, 3.88, y, H, 0.1, plaster, []);
      bWall('z', 5.5, -4.0, 4.0, y, H, 0.16, warmBrick, []);
      wall('z', 5.38, -3.88, 3.88, y, H, 0.1, plaster, []);
    }
  }

  /* Projecting Bay Windows: Ground Left (Brick base), First Floor Left & Far-Right (Blue-Grey Slate Cladding + Hipped Tile Canopy) */
  function buildBay(cx, y, w, isUpper) {
    const L = cx - w / 2;
    const Q = cx + w / 2;
    if (isUpper) {
      bev(w + 0.08, 0.72, 0.74, blueSlateHang, cx, y + 0.36, 4.35);
      /* Vertical tile-hanging batten accents */
      for (let bx = L + 0.15; bx < Q; bx += 0.32) bev(0.02, 0.7, 0.02, black, bx, y + 0.36, 4.72);
    } else {
      const bBase = bev(w + 0.08, 0.65, 0.72, warmBrick, cx, y + 0.325, 4.35);
      facadeMeshes.push(bBase);
      bev(w + 0.16, 0.09, 0.8, lime, cx, y + 0.68, 4.37);
    }
    win('x', 4.7, L + 0.08, Q - 0.08, y + 0.72, y + 2.18);
    for (const x of [L + 0.05, Q - 0.05]) {
      win('z', x, 4.05, 4.65, y + 0.72, y + 2.18);
      bev(0.12, 1.48, 0.12, white, x, y + 1.45, 4.7);
    }
    bev(w + 0.22, 0.12, 0.86, white, cx, y + 2.22, 4.38);

    if (isUpper) {
      /* Hipped terracotta roof canopy over upper bay (matching photo) */
      const E = [[L - 0.14, y + 2.28, 4.0], [L - 0.14, y + 2.28, 4.86], [Q + 0.14, y + 2.28, 4.86], [Q + 0.14, y + 2.28, 4.0]];
      const K = [[cx - w * 0.22, y + 2.88, 4.0], [cx + w * 0.22, y + 2.88, 4.0]];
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
      const bayRoof = new T.Mesh(hg, terracotta);
      bayRoof.castShadow = bayRoof.receiveShadow = true;
      upper.add(bayRoof);
    }
  }

  setG(house);
  buildBay(-3.7, 0, 2.6, false);
  setG(upper);
  buildBay(-3.7, 2.7, 2.4, true);
  buildBay(3.25, 2.7, 2.4, true);

  /* Continuous Ground-Floor Front Lean-To Tiled Canopy spanning across Bay, Entrance & Garage */
  setG(house);
  const leanSlope = Math.hypot(0.95, 0.65);
  const leanRoof = box(11.4, 0.12, leanSlope + 0.22, terracotta, 0, 2.84, 4.46);
  leanRoof.rotation.x = Math.atan(0.65 / 0.95);
  box(11.45, 0.11, 0.08, white, 0, 2.52, 4.92);
  add(new T.PlaneGeometry(11.3, 0.35), eave, 0, 2.38, 4.08, house).castShadow = false;

  /* Charcoal-Grey Composite Front Door with vertical glazed panel + 2 potted shrubs */
  const fDoor = new T.Group();
  fDoor.position.set(-0.95, 0, 3.98);
  house.add(fDoor);
  box(1.0, 2.25, 0.06, doorMat, 0.5, 1.125, 0, fDoor);
  box(0.18, 1.45, 0.08, glass, 0.5, 1.15, 0, fDoor);
  box(0.05, 0.6, 0.12, chrome, 0.88, 1.15, 0, fDoor);
  const fSol = [-0.95, 0.05, 3.9, 4.1, 0];
  solids.push(fSol);
  const fdObj = { g: fDoor, base: 0, turn: 1.55, solid: fSol, level: 0, open: false };
  fDoor.userData.door = fdObj;
  swing.push(fdObj);
  lamps.push(V(-1.1, 2.0, 4.2));

  for (const px of [-1.25, 0.2]) {
    cyl(0.14, 0.11, 0.38, black, px, 0.19, 4.32);
    add(new T.SphereGeometry(0.22, 12, 10), ctx.M({ color: 0x2c4b28, roughness: 0.85 }), px, 0.58, 4.32);
  }

  /* Wide White Horizontal-Ribbed Sectional Double Garage Door (with top vent row) */
  for (let y = 0.28; y < 2.25; y += 0.14) bev(3.8, 0.12, 0.07, white, 3.2, y, 4.02);
  bev(3.86, 0.2, 0.1, white, 3.2, 2.34, 4.04);
  for (let x = 1.55; x <= 4.85; x += 0.28) box(0.18, 0.11, 0.09, glass, x, 2.15, 4.03);
  solids.push([1.3, 5.1, 3.9, 4.1, 0]);

  /* Rear-Center Sun Room Pitched Terracotta Roof */
  setG(house);
  const srSlope = Math.hypot(1.5, 0.65);
  for (const s of [-1, 1]) {
    const sr = box(srSlope, 0.1, 1.65, terracotta, -0.45 + s * 0.78, 2.86, -4.75);
    sr.rotation.z = -s * Math.atan(0.65 / 1.5);
  }
  box(0.16, 0.12, 1.65, terracotta, -0.45, 3.22, -4.75);

  /* Main Pitched Terracotta Roof with Hipped Ends (matching photo!), White UPVC Fascia & Black Gutters */
  setG(upper);
  const hipR = [
    [-5.75, 5.2, 4.35],
    [5.75, 5.2, 4.35],
    [5.75, 5.2, -4.35],
    [-5.75, 5.2, -4.35]
  ];
  const hipK = [[-3.1, 7.65, 0], [3.1, 7.65, 0]];
  const rp = [];
  const ru = [];
  const P3 = (a) => V(...a);
  const roofTris = [
    [hipR[0], hipR[1], hipK[1]],
    [hipR[0], hipK[1], hipK[0]],
    [hipR[1], hipR[2], hipK[1]],
    [hipR[2], hipR[3], hipK[0]],
    [hipR[2], hipK[0], hipK[1]],
    [hipR[3], hipR[0], hipK[0]]
  ];
  for (const f of roofTris) {
    const o = P3(f[0]);
    const e = P3(f[1]).sub(o).normalize();
    const n = e.clone().cross(P3(f[2]).sub(o)).normalize();
    const up = n.clone().cross(e);
    f.forEach((q) => {
      const d = P3(q).sub(o);
      rp.push(...q);
      ru.push(d.dot(e), d.dot(up));
    });
  }
  const mainRoofGeo = new T.BufferGeometry();
  mainRoofGeo.setAttribute('position', new T.Float32BufferAttribute(rp, 3));
  mainRoofGeo.setAttribute('uv', new T.Float32BufferAttribute(ru, 2));
  mainRoofGeo.computeVertexNormals();
  const mainRoof = new T.Mesh(mainRoofGeo, terracotta);
  mainRoof.castShadow = mainRoof.receiveShadow = true;
  upper.add(mainRoof);

  /* Ridge cap + hip caps + white UPVC fascia & gutters/downpipes */
  const ridgeCap = new T.CylinderGeometry(0.14, 0.14, 6.4, 12, 1, false, 0, Math.PI);
  ridgeCap.rotateZ(Math.PI / 2);
  add(ridgeCap, terracotta, 0, 7.67, 0, upper);
  for (const [m, n] of [[hipR[0], hipK[0]], [hipR[1], hipK[1]], [hipR[2], hipK[1]], [hipR[3], hipK[0]]]) {
    const d = P3(n).sub(P3(m));
    const o = cyl(0.06, 0.06, d.length(), terracotta, 0, 0, 0, upper);
    o.position.copy(P3(m).addScaledVector(d, 0.5));
    o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  }
  for (const s of [-1, 1]) {
    box(11.5, 0.14, 0.1, white, 0, 5.16, s * 4.32);
    box(11.5, 0.08, 0.1, black, 0, 5.1, s * 4.4);
    box(0.08, 5.15, 0.08, white, s * 5.46, 2.58, 4.18);
  }
  for (const s of [-1, 1]) box(0.1, 0.14, 8.7, white, s * 5.72, 5.16, 0);

  /* Ground Floor Interior Walls & 4-Panel Doors */
  setG(house);
  wall('x', -0.5, -5.38, -1.9, 0, 2.5, 0.1, plaster, []);
  wall('z', -1.9, -3.88, 3.88, 0, 2.5, 0.1, plaster, [[-2.7, -1.8, 0, 2.1], [1.6, 2.5, 0, 2.1]]);
  wall('z', 1.0, -3.88, 3.88, 0, 2.5, 0.1, plaster, [[-2.7, -1.8, 0, 2.1]]);
  wall('x', -1.3, -1.9, 1.0, 0, 2.5, 0.1, plaster, [[-0.9, 0.0, 0, 2.1]]);
  wall('x', -0.3, 1.0, 5.38, 0, 2.5, 0.1, plaster, [[1.4, 2.3, 0, 2.1]]);
  wall('x', 2.2, -0.4, 1.0, 0, 2.5, 0.1, plaster, []);
  wall('z', -0.4, 2.2, 3.88, 0, 2.5, 0.1, plaster, [[2.6, 3.4, 0, 2.1]]);

  innerDoor('z', -1.9, -2.7, -1.8, 0);
  innerDoor('z', -1.9, 1.6, 2.5, 0);
  innerDoor('z', 1.0, -2.7, -1.8, 0);
  innerDoor('x', -1.3, -0.9, 0.0, 0);
  innerDoor('x', -0.3, 1.4, 2.3, 0);
  innerDoor('z', -0.4, 2.6, 3.4, 0);

  /* Oak Staircase with White Spindles & Handrail */
  for (let i = 0; i < 14; i++) {
    const h = (i + 1) * 0.193;
    const z = 1.6 - i * 0.21;
    box(1.0, h - 0.04, 0.2, white, 0.45, (h - 0.04) / 2, z);
    bev(1.04, 0.045, 0.24, oak, 0.45, h - 0.015, z + 0.02);
    if (z > -0.2) for (const d of [-0.05, 0.05]) bev(0.03, 0.9, 0.03, white, -0.03, h + 0.45, z + d, house);
  }
  const rail = bev(0.06, 0.05, 2.5, oak, -0.03, 1.9, 0.5, house);
  rail.rotation.x = Math.atan(2.7 / 2.9);

  /* Ground Floor Bespoke Furniture */
  const K = grp(3.2, 0, -3.55, 0);
  B(K, 4.1, 0.85, 0.6, shakerMat, 0, 0.45, 0);
  B(K, 4.16, 0.04, 0.66, quartz, 0, 0.9, 0.02);
  B(K, 2.0, 0.85, 0.85, shakerMat, -0.2, 0.45, 1.65);
  B(K, 2.08, 0.04, 0.92, quartz, -0.2, 0.9, 1.65);
  const D = grp(2.8, 0, -1.5);
  B(D, 1.5, 0.05, 0.9, oak, 0, 0.75, 0);
  for (const a of [-0.6, 0.6]) for (const b of [-0.35, 0.35]) C(D, 0.035, 0.02, 0.73, oak, a, 0.365, b);

  const S1 = grp(-4.85, 0, 1.8, Math.PI / 2);
  B(S1, 2.4, 0.24, 0.9, navy, 0, 0.22, 0);
  B(S1, 2.4, 0.48, 0.2, navy, 0, 0.54, -0.35);
  k.pillow(S1, mustard, -0.7, 0.66, 0, 0.4, 0.4, 0.16);
  k.pillow(S1, oat, 0.7, 0.66, 0, 0.4, 0.4, 0.16);
  ao(-4.6, 0.02, 1.8, 1.4, 2.8, house);

  const TV1 = grp(-2.25, 0, 1.8, -Math.PI / 2);
  B(TV1, 1.6, 0.4, 0.38, oak, 0, 0.3, 0);
  B(TV1, 1.3, 0.75, 0.04, black, 0, 1.25, -0.1);
  add(new T.PlaneGeometry(1.24, 0.7), screen, 0, 1.25, -0.075, TV1);

  const S2 = grp(-3.7, 0, -3.3, 0);
  B(S2, 2.2, 0.24, 0.88, oat, 0, 0.22, 0);
  B(S2, 2.2, 0.46, 0.18, oat, 0, 0.52, -0.35);
  const SR = grp(-0.45, 0, -4.6);
  B(SR, 1.0, 0.05, 1.0, oak, 0, 0.72, 0);
  for (const a of [-0.4, 0.4]) for (const b of [-0.4, 0.4]) C(SR, 0.03, 0.02, 0.7, oak, a, 0.35, b);
  wc(0.3, 0, 3.3, Math.PI);
  for (const h of [0.6, 1.3, 1.95]) box(0.42, 0.04, 2.6, oak, 5.15, h, 1.8);

  /* First Floor Partitions (Master front-right + twin front-center En-Suites + 3 rear Bedrooms + front-left Bedroom + Bathroom) */
  setG(upper);
  wall('x', -0.6, -5.38, -1.9, 2.7, 2.5, 0.1, plaster, []);
  wall('x', 0.1, -5.38, -1.9, 2.7, 2.5, 0.1, plaster, []);
  wall('z', -1.9, -3.88, 3.88, 2.7, 2.5, 0.1, plaster, [[-2.9, -2.0, 0, 2.1], [1.1, 2.0, 0, 2.1]]);
  wall('z', 0.6, -3.88, -1.7, 2.7, 2.5, 0.1, plaster, []);
  wall('z', 3.0, -3.88, -0.6, 2.7, 2.5, 0.1, plaster, [[-2.9, -2.0, 0, 2.1]]);
  wall('x', -1.7, -1.9, 3.0, 2.7, 2.5, 0.1, plaster, [[-1.0, -0.1, 0, 2.1], [1.3, 2.2, 0, 2.1]]);
  wall('x', -0.6, 1.8, 5.38, 2.7, 2.5, 0.1, plaster, []);
  wall('z', 1.8, -0.6, 3.88, 2.7, 2.5, 0.1, plaster, [[0.8, 1.7, 0, 2.1], [2.4, 3.3, 0, 2.1]]);
  wall('x', 2.0, -1.9, 1.8, 2.7, 2.5, 0.1, plaster, []);
  wall('z', -0.1, 2.0, 3.88, 2.7, 2.5, 0.1, plaster, [[2.3, 3.1, 0, 2.1]]);

  innerDoor('z', -1.9, -2.9, -2.0, 2.7);
  innerDoor('z', -1.9, 1.1, 2.0, 2.7);
  innerDoor('z', 3.0, -2.9, -2.0, 2.7);
  innerDoor('x', -1.7, -1.0, -0.1, 2.7);
  innerDoor('x', -1.7, 1.3, 2.2, 2.7);
  innerDoor('z', 1.8, 0.8, 1.7, 2.7);
  innerDoor('z', 1.8, 2.4, 3.3, 2.7);

  bed(3.6, 2.7, 1.6, Math.PI, 1.5, [-1, 1]);
  bed(-3.7, 2.7, 1.6, 0, 1.45, [-1, 1]);
  wardrobe(-3.6, 2.7, -0.22, 0, 1.6);
  bed(-3.7, 2.7, -2.6, 0, 1.35, [1]);
  bed(-0.65, 2.7, -2.8, Math.PI / 2, 0.95, [1]);
  bed(4.25, 2.7, -2.8, Math.PI / 2, 0.95, [-1]);
  art(5.32, 4.3, 1.6, -Math.PI / 2, 1.0, 0.55);

  wc(2.4, 2.7, -3.5, 0);
  basin(1.2, 2.7, -3.6, 0);
  towels(2.9, 2.7, -2.6, -Math.PI / 2);
  wc(-0.5, 2.7, 3.4, Math.PI);
  basin(-1.4, 2.7, 2.5, Math.PI / 2);
  wc(0.35, 2.7, 3.4, Math.PI);
  basin(1.2, 2.7, 2.5, -Math.PI / 2);

  dress(-3.7, 2.7, 3.8, Math.PI, 2.2, 0.7, 2.1);
  dress(3.25, 2.7, 3.8, Math.PI, 2.2, 0.7, 2.1);
  dress(-3.7, 0, -3.85, 0, 1.6, 0.65, 2.25);
  dress(3.3, 0, -3.85, 0, 2.4, 0.9, 2.25);
  radiator(-3.7, 0, -3.85, 0, 1.3);
  radiator(3.3, 0, -3.85, 0, 1.3);
  radiator(-3.7, 2.7, -3.85, 0, 1.2);
  socket(-5.32, 0.35, 1.2, Math.PI / 2);
  socket(5.32, 3.05, 1.2, -Math.PI / 2);

  /* Mature Deciduous Tree on Front-Left Lawn (matching photo) + Right Grey Fence */
  cyl(0.14, 0.22, 2.6, soil, -6.5, 1.3, 8.0, root);
  inst(leafG, lm, 2500, (o) => {
    const v = V(R() - 0.5, R() - 0.5, R() - 0.5).normalize().multiplyScalar(2.2 * Math.cbrt(R()));
    o.position.set(-6.5 + v.x, 3.8 + v.y * 0.85, 8.0 + v.z);
    o.rotation.set(R() * 6, R() * 6, R() * 6);
    o.scale.setScalar(0.18 + R() * 0.14);
    return [0.24 + R() * 0.08, 0.42, 0.09 + R() * 0.1];
  }, root);

  for (let x = 5.65; x < 7.3; x += 0.14) bev(0.11, 1.8, 0.05, black, x, 0.9, 2.2, house);

  /* Lawn grass blades across front-left lawn & rear garden */
  const verts = [];
  for (let b = 0; b < 5; b++) {
    const g = new T.PlaneGeometry(0.016, 1, 1, 3).toNonIndexed();
    const q = g.attributes.position;
    const bend = 0.25 + R() * 0.35;
    const a = b * 1.3 + R();
    const h = 0.6 + R() * 0.45;
    for (let i = 0; i < q.count; i++) {
      const t = q.getY(i) + 0.5;
      const px = q.getX(i) * (1 - t * 0.9);
      const pz = bend * t * t * 0.14;
      verts.push(px * Math.cos(a) + pz * Math.sin(a), t * h * 0.14, pz * Math.cos(a) - px * Math.sin(a));
    }
  }
  const tuft = new T.BufferGeometry();
  tuft.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
  tuft.setAttribute('normal', new T.Float32BufferAttribute(verts.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  inst(tuft, ctx.M({ side: T.DoubleSide }), 5500, (o) => {
    let x, z;
    do {
      x = R() * 24 - 13;
      z = R() * 18 - 10;
    } while ((Math.abs(x) < 5.7 && z > -8.0 && z < 4.5) || (x > -5.1 && x < 8.6 && z > 3.9 && z < 11.1));
    o.position.set(x, -0.06, z);
    o.rotation.y = R() * 6;
    o.scale.set(1, 0.55 + R() * 0.7, 1);
    return [0.23 + R() * 0.07, 0.35 + R() * 0.15, 0.07 + R() * 0.08];
  }, root).castShadow = false;

  lamps.push(
    V(-3.5, 2.2, 1.8), V(-3.5, 2.2, -2.2), V(3.1, 2.2, -2.0), V(-0.45, 2.2, -4.2),
    V(3.6, 4.7, 1.6), V(-3.7, 4.7, 1.6), V(-3.7, 4.7, -2.6), V(1.8, 4.7, -2.4)
  );

  const solarPanels = [];
  for (let i = 0; i < 6; i++) solarPanels.push([-3.1 + i * 1.25, 6.58, 1.85, Math.atan(2.3 / 4.3), 0, 1.08, 1.6]);
  const solarGroup = createSolarArray(solarPanels);
  const evGroup = createEvChargers([[5.58, 1.15, 2.8, Math.PI / 2]]);
  addPerimeterTrees([[12, -8], [-12, -9]]);

  function heightAt(x, z, cur) {
    if (x > -0.1 && x < 1.0 && z > -1.3 && z < 1.8) return (2.7 * (1.8 - z)) / 3.1;
    return cur > 1.35 && Math.abs(x) < 5.5 && Math.abs(z) < 4.0 ? 2.7 : 0;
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
    chimneys: [],
    entryPos: V(-0.45, 0, 7.6),
    defaultDist: 23.5,
    defaultYaw: -0.2,
    lookY: 3.3,
    customX: (_, u) => u,
    heightAt
  };
};
