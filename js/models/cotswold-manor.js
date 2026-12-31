window.UKHouses = window.UKHouses || {};
window.UKHouses.builders = window.UKHouses.builders || {};

window.UKHouses.builders['plot-2-cotswold'] = function buildCotswoldManor(ctx) {
  const k = window.UKHouses.createBuilderKit(ctx);
  const {
    T, V, R, root, house, upper, solids, swing, lamps, facadeMeshes,
    setG, mats, box, bev, cyl, wall, win, inst, add, ao, grp, B, C, lathe,
    innerDoor, lampT, art, wardrobe, bed, wc, basin, towels, dress, radiator, socket,
    createSolarArray, createEvChargers, addPerimeterTrees, leafG, lm
  } = k;
  const {
    wood, plaster, white, fabric, linen, oak, black, steel,
    doorMat, lime, grass, stone, soil, iron, brass, paint,
    chrome, ceramic, mirror, oat, navy, mustard, quartz, shakerMat,
    porc, glass, shade, screen, eave
  } = mats;

  /* 1. EXACT EXTERIOR MATERIALS — NO TEXTURE MIXUPS */
  /* Rough-dressed warm buff/honey Cotswold natural stone masonry with recessed mortar */
  const cotswoldStone = ctx.M(
    { roughness: 0.92 },
    ctx.tex(1.05, (g) => {
      g.fillStyle = '#9a8e76';
      g.fillRect(0, 0, 256, 256);
      const cols = ['#d6c39a', '#cbb589', '#deceaa', '#bfa87b', '#cfbd93', '#c4b084'];
      for (let y = 0, r = 0; y < 256; y += 22, r++) {
        for (let x = -((r % 2) * 28); x < 256; ) {
          const w = 36 + ((R() * 28) | 0);
          g.fillStyle = cols[(R() * cols.length) | 0];
          g.fillRect(x + 2.4, y + 2.4, w - 3.2, 18.6);
          x += w;
        }
      }
      ctx.noise(g, 0.22, 6000);
    }),
    0.03
  );
  ctx.pbr(cotswoldStone, 4.5, 0.9);

  /* Dressed stone quoins & window surrounds */
  const dressedStone = ctx.M({ roughness: 0.85 }, ctx.tex(1.0, ctx.flat('#d8cbb0', 0.14)), 0.01);
  ctx.pbr(dressedStone, 1.5, 0.86);

  /* Smooth matte off-white / warm cream painted render for Right Main Section & Porch */
  const creamRender = ctx.M({ roughness: 0.92 }, ctx.tex(2.0, ctx.flat('#ebe5d8', 0.035)));
  ctx.pbr(creamRender, 0.4, 0.92);

  /* Pale oatmeal / grey-beige flat concrete/stone roof tiles */
  const oatmealRoof = ctx.M(
    { roughness: 0.86 },
    ctx.tex(1.4, ctx.courses('#8f877b', ['#afa596', '#a49b8c', '#b7ae9f', '#9c9384'], 32, 32, 2)),
    0.024
  );
  oatmealRoof.side = T.DoubleSide;
  ctx.pbr(oatmealRoof, 2.5, 0.85);

  /* Sage-green painted timber casement window frames */
  const sageTimber = ctx.M({ color: 0x67775f, roughness: 0.45 });

  /* Golden-beige gravel driveway */
  const gravelMat = ctx.M(
    { roughness: 0.95 },
    ctx.tex(0.85, (g) => {
      g.fillStyle = '#bba27d';
      g.fillRect(0, 0, 256, 256);
      const cols = ['#cbb48e', '#b29770', '#d5c09b', '#a88c65', '#c3aa83'];
      for (let i = 0; i < 4500; i++) {
        g.fillStyle = cols[(R() * cols.length) | 0];
        g.fillRect(R() * 256, R() * 256, 2 + R() * 2, 2 + R() * 2);
      }
    }),
    0.02
  );
  ctx.pbr(gravelMat, 3.8, 0.92);

  /* Helper to add stone walls to facadeMeshes while keeping creamRender untouched */
  const stoneWall = (ax, c, a, b, y, h, t, holes = [], solid = true) => {
    wall(ax, c, a, b, y, h, t, cotswoldStone, holes, solid);
    [house, upper].forEach((grpTarget) => {
      grpTarget.children.forEach((ch) => {
        if (ch.material === cotswoldStone && !facadeMeshes.includes(ch)) facadeMeshes.push(ch);
      });
    });
  };

  /* Sage-green painted timber casement windows with 6-pane/4-pane glazing bars & stone surrounds/sills */
  function sageWin(ax, c, a, b, lo, hi, panes = 3) {
    const l = b - a;
    const h = hi - lo;
    const p = (a + b) / 2;
    const y = (lo + hi) / 2;
    const bar = (len, ht, off, dy, dp = 0.09) =>
      bev(ax === 'x' ? len : dp, ht, ax === 'x' ? dp : len, sageTimber, ax === 'x' ? p + off : c, y + dy, ax === 'x' ? c : p + off);

    if (ax === 'x') box(l, h, 0.02, glass, p, y, c);
    else box(0.02, h, l, glass, c, y, p);

    /* Outer frame + transom + vertical mullions for 4-pane or 6-pane glazing */
    bar(l + 0.08, 0.075, 0, h / 2);
    bar(l + 0.08, 0.075, 0, -h / 2);
    bar(l, 0.04, 0, 0.12, 0.06);
    for (let i = 0; i <= panes; i++) {
      bar(i === 0 || i === panes ? 0.075 : 0.036, h, -l / 2 + (l * i) / panes, 0, 0.065);
    }

    /* Dressed stone sill & lintel surround */
    const offSign = c < 0 ? -1 : 1;
    if (ax === 'x') {
      bev(l + 0.24, 0.1, 0.16, dressedStone, p, lo - 0.06, c + offSign * 0.08);
      bev(l + 0.24, 0.16, 0.1, dressedStone, p, hi + 0.09, c + offSign * 0.06);
      for (const sx of [a - 0.07, b + 0.07]) bev(0.11, h + 0.06, 0.09, dressedStone, sx, y, c + offSign * 0.05);
    } else {
      bev(0.16, 0.1, l + 0.24, dressedStone, c + offSign * 0.08, lo - 0.06, p);
      bev(0.1, 0.16, l + 0.24, dressedStone, c + offSign * 0.06, hi + 0.09, p);
    }
  }

  /* Ground: golden-beige gravel driveway in front, stone flagstone path & low wall borders */
  const groundMesh = box(60, 0.2, 40, grass, 0, -0.16, 0);
  box(32, 0.05, 8.6, gravelMat, 0, -0.04, 10.2);
  /* Stone flagstone path across front & rear footpaths */
  box(17.5, 0.045, 2.2, stone, -0.2, -0.03, 5.4);
  box(17.5, 0.045, 2.2, stone, -0.2, -0.03, -5.2);
  box(2.2, 0.045, 11.0, stone, -9.0, -0.03, 0);

  /* Ground Floor Slabs */
  setG(house);
  box(10.6, 0.08, 8.0, wood, 0, -0.03, 0);
  box(4.1, 0.08, 0.7, wood, -3.25, -0.03, 4.35);
  box(2.5, 0.08, 5.4, wood, -6.55, -0.03, 0.1);
  box(1.6, 0.08, 5.0, porc, 6.1, -0.03, -0.1);

  /* Upper Floor Slabs — Double-Height Void overlooking Front Hall (x: -1.1..1.7, z: 0.9..3.9) */
  setG(upper);
  [[4.1, 8.6, -3.25, 0.3], [3.0, 4.9, 0.25, -1.55], [3.5, 8.0, 3.55, 0]].forEach(([w, d, x, z]) => {
    box(w, 0.12, d, plaster, x, 2.57, z);
    box(w, 0.07, d, wood, x, 2.665, z);
  });
  /* Oak & glass balustrade on Landing overlooking the double-height Void */
  box(2.8, 0.95, 0.03, glass, 0.25, 3.16, 0.92);
  box(2.85, 0.045, 0.07, oak, 0.25, 3.64, 0.92);
  box(10.6, 0.1, 8.0, plaster, 0, 5.2, 0);
  box(4.1, 0.1, 0.7, plaster, -3.25, 5.2, 4.35);

  /* Main Two-Storey Shell */
  for (const f of [0, 1]) {
    setG(f ? upper : house);
    const y = f * 2.7;
    const H = f ? 2.5 : 2.7;

    /* Left Projecting Cotswold Stone Gable (x: -5.3..-1.2, z: 4.0..4.65) */
    const gableWins = [[-4.45, -3.55, 0.75, 2.15], [-2.9, -2.0, 0.75, 2.15]];
    stoneWall('x', 4.65, -5.3, -1.2, y, H, 0.18, gableWins);
    wall('x', 4.52, -5.18, -1.32, y, H, 0.1, plaster, gableWins);
    gableWins.forEach(([a, b, lo, hi]) => sageWin('x', 4.6, a, b, y + lo, y + hi, 2));

    stoneWall('z', -1.2, 4.0, 4.65, y, H, 0.18, []);
    stoneWall('z', -5.3, 4.0, 4.65, y, H, 0.18, []);

    /* Dressed Stone Quoins on Left Stone Gable Corners */
    for (let qy = y + 0.18; qy < y + H - 0.1; qy += 0.42) {
      const long = Math.round(qy * 2.4) % 2 === 0;
      bev(long ? 0.34 : 0.22, 0.2, 0.24, dressedStone, -5.24, qy, 4.62);
      bev(long ? 0.34 : 0.22, 0.2, 0.24, dressedStone, -1.26, qy, 4.62);
    }

    /* Right Main Section: Smooth Matte Off-White / Warm Cream Painted Render (z = 4.0) */
    const renderFront = f
      ? [[-0.2, 0.75, 0.85, 2.1], [2.05, 2.95, 0.85, 2.1], [3.8, 4.7, 0.85, 2.1]]
      : [[-0.25, 0.8, 0, 2.25], [2.05, 2.95, 0.75, 2.15], [3.8, 4.7, 0.75, 2.15]];
    wall('x', 4.0, -1.2, 5.3, y, H, 0.16, creamRender, renderFront);
    wall('x', 3.88, -1.2, 5.18, y, H, 0.1, plaster, renderFront);
    renderFront.forEach(([a, b, lo, hi]) => {
      if (f || lo > 0.1) sageWin('x', 3.95, a, b, y + lo, y + hi, 2);
    });

    /* Rear Wall across main house */
    const rearHoles = f
      ? [[-4.4, -2.5, 0.85, 2.1], [-0.4, 0.8, 0.9, 2.1], [2.5, 4.2, 0.85, 2.1]]
      : [[-4.2, -2.2, 0.05, 2.25], [0.5, 3.6, 0.85, 2.2]];
    wall('x', -4.0, -5.3, 5.3, y, H, 0.16, creamRender, rearHoles);
    wall('x', -3.88, -5.18, 5.18, y, H, 0.1, plaster, rearHoles);
    rearHoles.forEach(([a, b, lo, hi]) => sageWin('x', -3.95, a, b, y + lo, y + hi, 3));

    /* Outer Side Walls (West = Cotswold Stone, East = Cream Render) */
    const westHoles = f ? [] : [[-1.9, 0.3, 0, 2.2]];
    const eastHoles = f ? [] : [[-1.9, -1.0, 0, 2.1]];
    stoneWall('z', -5.3, -4.0, 4.0, y, H, 0.16, westHoles);
    wall('z', -5.18, -3.88, 3.88, y, H, 0.1, plaster, westHoles);
    wall('z', 5.3, -4.0, 4.0, y, H, 0.16, creamRender, eastHoles);
    wall('z', 5.18, -3.88, 3.88, y, H, 0.1, plaster, eastHoles);
  }

  /* Left Single-Storey Sun Room Wing (Cotswold Stone, Dressed Quoins & Twin Skylights) */
  setG(house);
  stoneWall('x', 2.8, -7.8, -5.3, 0, 2.55, 0.16, [[-7.4, -5.6, 0.7, 2.15]]);
  wall('x', 2.68, -7.68, -5.3, 0, 2.55, 0.1, plaster, [[-7.4, -5.6, 0.7, 2.15]]);
  sageWin('x', 2.75, -7.4, -5.6, 0.7, 2.15, 3);

  stoneWall('z', -7.8, -2.6, 2.8, 0, 2.55, 0.16, [[-1.0, 0.8, 0.05, 2.2]]);
  wall('z', -7.68, -2.48, 2.68, 0, 2.55, 0.1, plaster, [[-1.0, 0.8, 0.05, 2.2]]);
  sageWin('z', -7.75, -1.0, 0.8, 0.05, 2.2, 2);

  stoneWall('x', -2.6, -7.8, -5.3, 0, 2.55, 0.16, [[-7.2, -5.9, 0.05, 2.2]]);
  sageWin('x', -2.55, -7.2, -5.9, 0.05, 2.2, 2);

  for (let qy = 0.18; qy < 2.45; qy += 0.42) {
    bev(0.28, 0.2, 0.22, dressedStone, -7.74, qy, 2.75);
    bev(0.28, 0.2, 0.22, dressedStone, -7.74, qy, -2.55);
  }

  /* Sun Room Lean-to Oatmeal Roof with Twin Skylights */
  const srSlope = Math.hypot(2.6, 1.3);
  const srLeft = box(srSlope, 0.12, 5.6, oatmealRoof, -6.55, 3.2, 0.1);
  srLeft.rotation.z = Math.atan(1.3 / 2.6);
  for (const sz of [-0.9, 1.1]) {
    const skyBox = box(0.95, 0.06, 1.15, glass, -6.4, 3.28, sz);
    skyBox.rotation.z = Math.atan(1.3 / 2.6);
    const skyFr = box(1.05, 0.08, 1.25, black, -6.42, 3.25, sz);
    skyFr.rotation.z = Math.atan(1.3 / 2.6);
  }
  box(0.08, 0.1, 5.6, black, -7.85, 2.55, 0.1);

  /* Right Single-Storey Utility & WC Wing (Smooth Cream Render) */
  wall('x', 2.4, 5.3, 6.9, 0, 2.55, 0.16, creamRender, [[5.65, 6.55, 0.75, 2.1]]);
  sageWin('x', 2.35, 5.65, 6.55, 0.75, 2.1, 2);
  wall('z', 6.9, -2.6, 2.4, 0, 2.55, 0.16, creamRender, []);
  wall('x', -2.6, 5.3, 6.9, 0, 2.55, 0.16, creamRender, [[5.7, 6.4, 1.1, 2.1]]);
  sageWin('x', -2.55, 5.7, 6.4, 1.1, 2.1, 1);
  const utSlope = Math.hypot(1.7, 0.95);
  const utRoof = box(utSlope, 0.12, 5.2, oatmealRoof, 6.1, 3.05, -0.1);
  utRoof.rotation.z = -Math.atan(0.95 / 1.7);
  box(0.08, 0.1, 5.2, black, 6.95, 2.55, -0.1);

  /* Central Recessed Flat/Canopy Porch with Stone Surround, Natural Oak Vertical-Plank Door, Black Lanterns & Potted Plants */
  const fDoor = new T.Group();
  fDoor.position.set(-0.25, 0, 3.98);
  house.add(fDoor);
  box(1.05, 2.25, 0.06, doorMat, 0.525, 1.125, 0, fDoor);
  /* Vertical oak plank grooves + small glazed vision panel + black iron latch */
  for (let px = 0.18; px < 0.95; px += 0.18) bev(0.015, 2.2, 0.07, oak, px, 1.125, 0, fDoor);
  box(0.24, 0.42, 0.08, glass, 0.525, 1.52, 0, fDoor);
  bev(0.14, 0.04, 0.12, black, 0.85, 1.05, 0, fDoor);
  const fSol = [-0.25, 0.8, 3.9, 4.1, 0];
  solids.push(fSol);
  const fdObj = { g: fDoor, base: 0, turn: 1.55, solid: fSol, level: 0, open: false };
  fDoor.userData.door = fdObj;
  swing.push(fdObj);

  /* Stone-pillared Porch Surround & Oatmeal Canopy */
  bev(2.2, 0.1, 1.0, dressedStone, 0.275, 0.05, 4.46);
  for (const px of [-0.65, 1.2]) bev(0.24, 2.55, 0.24, creamRender, px, 1.32, 4.78);
  bev(2.3, 0.22, 1.08, dressedStone, 0.275, 2.66, 4.48);
  const pRoof = box(2.4, 0.1, 1.25, oatmealRoof, 0.275, 2.9, 4.48);
  pRoof.rotation.x = 0.42;

  /* Black Wall Lanterns & Flanking Potted Plants */
  for (const lx of [-0.95, 1.5]) {
    bev(0.04, 0.04, 0.12, iron, lx, 2.02, 4.06, house);
    bev(0.12, 0.2, 0.12, shade, lx, 1.85, 4.12, house);
    add(new T.ConeGeometry(0.13, 0.09, 4), iron, lx, 2.0, 4.12).rotation.y = Math.PI / 4;
    lamps.push(V(lx, 1.85, 4.3));
  }

  for (const px of [-0.98, 1.52]) {
    cyl(0.21, 0.15, 0.42, ctx.M({ color: px < 0 ? 0x8f8a82 : 0xa56542, roughness: 0.9 }), px, 0.21, 4.66);
    cyl(0.03, 0.04, 0.65, soil, px, 0.68, 4.66);
    add(new T.SphereGeometry(0.32, 12, 10), ctx.M({ color: 0x4b6340, roughness: 0.85 }), px, 1.06, 4.66);
  }

  /* Main Roof, Cross-Gable over Stone Wing, Individual Ridge Tiles, Black Half-Round Gutters/Downpipes & Two Tall Cotswold Stone Chimneys */
  setG(upper);
  const slope = Math.hypot(4.3, 2.6);
  const tri = new T.Shape([new T.Vector2(-4.1, 0), new T.Vector2(4.1, 0), new T.Vector2(0, 2.55)]);
  for (const s of [-1, 1]) {
    const r = box(10.9, 0.14, slope, oatmealRoof, 0, 6.45, s * 2.15);
    r.rotation.x = s * Math.atan(2.6 / 4.3);
    const g = new T.Mesh(new T.ExtrudeGeometry(tri, { depth: 0.16, bevelEnabled: false }), s < 0 ? cotswoldStone : creamRender);
    g.rotation.y = Math.PI / 2;
    g.position.set(s * 5.22 - 0.08, 5.2, 0);
    g.castShadow = g.receiveShadow = true;
    if (s < 0) facadeMeshes.push(g);
    upper.add(g);
    box(10.9, 0.1, 0.12, black, 0, 5.18, s * 4.25);
  }

  /* Individual matching oatmeal ridge tiles along main ridge & cross-gable */
  const ridgeGeo = new T.CylinderGeometry(0.15, 0.15, 0.38, 12, 1, false, 0, Math.PI);
  ridgeGeo.rotateZ(Math.PI / 2);
  inst(ridgeGeo, oatmealRoof, 28, (o, i) => o.position.set(-5.3 + i * 0.4, 7.77, 0), upper);

  /* Black half-round gutters & downpipes */
  const gut = new T.CylinderGeometry(0.085, 0.085, 11.0, 12, 1, true, Math.PI, Math.PI);
  gut.rotateZ(Math.PI / 2);
  const gm = iron.clone();
  gm.side = T.DoubleSide;
  for (const s of [-1, 1]) add(gut, gm, 0, 5.14, s * 4.34, upper);
  cyl(0.045, 0.045, 5.2, iron, -1.16, 2.6, 4.1, house);
  cyl(0.045, 0.045, 5.2, iron, 5.26, 2.6, 4.1, house);
  add(new T.PlaneGeometry(6.5, 0.38), eave, 2.0, 4.94, 4.08, upper).castShadow = false;

  /* Left Front Projecting Cotswold Stone Cross-Gable Roof */
  const gTri = new T.Shape([new T.Vector2(-2.1, 0), new T.Vector2(2.1, 0), new T.Vector2(0, 2.3)]);
  const gFace = new T.Mesh(new T.ExtrudeGeometry(gTri, { depth: 0.18, bevelEnabled: false }), cotswoldStone);
  gFace.position.set(-3.25, 5.2, 4.56);
  gFace.castShadow = gFace.receiveShadow = true;
  facadeMeshes.push(gFace);
  upper.add(gFace);
  const cgSlope = Math.hypot(2.2, 2.3);
  for (const s of [-1, 1]) {
    const cr = box(cgSlope, 0.14, 4.9, oatmealRoof, -3.25 + s * 1.1, 6.35, 2.35);
    cr.rotation.z = -s * Math.atan(2.3 / 2.2);
  }
  box(0.22, 0.14, 4.9, oatmealRoof, -3.25, 7.52, 2.35);

  /* Two Tall Cotswold Stone Chimneys with Clay Pots */
  for (const [cx, cz] of [[-3.25, 0.1], [4.65, 0]]) {
    const ch = box(0.7, 2.1, 0.88, cotswoldStone, cx, 7.85, cz);
    facadeMeshes.push(ch);
    box(0.86, 0.14, 1.02, dressedStone, cx, 8.92, cz);
    for (const d of [-0.2, 0.2]) cyl(0.1, 0.13, 0.38, ctx.M({ color: 0xb5603f }), cx, 9.15, cz + d);
  }

  /* 2. EXACT FLOOR PLAN LAYOUT — GROUND FLOOR */
  setG(house);
  /* Front-left Sitting Room / Rear-left Dining Room divider */
  wall('x', 0.2, -5.18, -1.2, 0, 2.5, 0.1, plaster, [[-3.5, -2.5, 0, 2.1]]);
  /* Hall left wall (into Sitting Room & Dining Room) */
  wall('z', -1.2, -3.88, 3.88, 0, 2.5, 0.1, plaster, [[-2.4, -1.4, 0, 2.1], [1.4, 2.4, 0, 2.1]]);
  /* Hall rear wall into rear-center Kitchen */
  wall('x', -0.6, -1.2, 5.18, 0, 2.5, 0.1, plaster, [[-0.5, 0.6, 0, 2.1]]);
  /* Study front-right wall */
  wall('z', 1.8, -0.6, 3.88, 0, 2.5, 0.1, plaster, [[1.4, 2.3, 0, 2.1]]);
  /* Utility & WC divider on far-right wing */
  wall('x', 0.2, 5.3, 6.8, 0, 2.5, 0.1, plaster, [[5.7, 6.4, 0, 2.1]]);

  innerDoor('x', 0.2, -3.5, -2.5, 0);
  innerDoor('z', -1.2, -2.4, -1.4, 0);
  innerDoor('z', -1.2, 1.4, 2.4, 0);
  innerDoor('x', -0.6, -0.5, 0.6, 0);
  innerDoor('z', 1.8, 1.4, 2.3, 0);

  /* Central Staircase in Front Hall */
  for (let i = 0; i < 14; i++) {
    const h = (i + 1) * 0.193;
    const z = 1.6 - i * 0.2;
    box(1.05, h - 0.04, 0.19, white, -0.5, (h - 0.04) / 2, z);
    bev(1.09, 0.045, 0.23, oak, -0.5, h - 0.015, z + 0.02);
    if (z > -0.1) for (const d of [-0.05, 0.05]) bev(0.03, 0.9, 0.03, white, 0.04, h + 0.45, z + d, house);
  }
  const rail = bev(0.06, 0.05, 2.4, oak, 0.04, 1.9, 0.6, house);
  rail.rotation.x = Math.atan(2.7 / 2.8);

  /* Ground Floor Bespoke Furniture */
  const K = grp(2.2, 0, -3.55, 0);
  B(K, 4.8, 0.85, 0.6, shakerMat, 0, 0.45, 0);
  B(K, 4.86, 0.04, 0.66, quartz, 0, 0.9, 0.02);
  B(K, 2.3, 0.85, 0.95, shakerMat, -0.4, 0.45, 1.65);
  B(K, 2.38, 0.04, 1.02, quartz, -0.4, 0.9, 1.65);
  ao(1.8, 0.02, -1.9, 2.6, 1.2, house);

  const D = grp(-3.1, 0, -2.1);
  B(D, 1.05, 0.05, 1.9, oak, 0, 0.75, 0);
  for (const a of [-0.4, 0.4]) for (const b of [-0.75, 0.75]) C(D, 0.035, 0.02, 0.73, oak, a, 0.365, b);
  ao(-3.1, 0.02, -2.1, 1.9, 2.4, house);

  const S = grp(-4.5, 0, 2.2, Math.PI / 2);
  B(S, 2.5, 0.24, 0.9, oat, 0, 0.22, 0);
  B(S, 2.5, 0.48, 0.2, oat, 0, 0.54, -0.35);
  k.pillow(S, mustard, -0.7, 0.66, 0, 0.4, 0.4, 0.16);
  k.pillow(S, navy, 0.7, 0.66, 0, 0.4, 0.4, 0.16);
  ao(-4.3, 0.02, 2.2, 1.4, 2.8, house);

  const SR = grp(-6.55, 0, 0.1, Math.PI / 2);
  B(SR, 2.1, 0.22, 0.85, linen, 0, 0.22, 0);
  B(SR, 2.1, 0.44, 0.18, linen, 0, 0.5, -0.34);

  const ST = grp(3.5, 0, 2.6, Math.PI);
  B(ST, 1.5, 0.045, 0.65, oak, 0, 0.75, 0);
  for (const a of [-0.7, 0.7]) B(ST, 0.045, 0.73, 0.55, black, a, 0.365, 0);
  B(ST, 0.62, 0.37, 0.025, black, 0, 1.1, -0.15);
  lampT(ST, 0.55, 0.775, -0.05);

  wc(6.1, 0, -2.0, 0);
  basin(6.1, 0, -1.0, Math.PI / 2);

  /* 3. EXACT FLOOR PLAN LAYOUT — FIRST FLOOR */
  setG(upper);
  /* Master Bedroom rear-left, En-Suite & Walk-in Wardrobe front-left */
  wall('x', 0.4, -5.18, -1.2, 2.7, 2.5, 0.1, plaster, [[-3.5, -2.6, 0, 2.1]]);
  wall('z', -2.6, 0.4, 2.4, 2.7, 2.5, 0.1, plaster, [[1.0, 1.9, 0, 2.1]]);
  wall('x', 2.4, -5.18, -2.6, 2.7, 2.5, 0.1, plaster, []);
  /* Landing & Double-Height Void boundaries */
  wall('z', -1.2, -3.88, 3.88, 2.7, 2.5, 0.1, plaster, [[-2.4, -1.5, 0, 2.1]]);
  wall('z', 1.8, -3.88, 3.88, 2.7, 2.5, 0.1, plaster, [[-2.4, -1.5, 0, 2.1], [1.2, 2.1, 0, 2.1]]);
  /* Main Bathroom rear-center */
  wall('x', -1.2, -1.2, 1.8, 2.7, 2.5, 0.1, plaster, [[-0.2, 0.7, 0, 2.1]]);
  /* Two Bedrooms on the right side (rear-right & front-right) */
  wall('x', -0.2, 1.8, 5.18, 2.7, 2.5, 0.1, plaster, []);

  innerDoor('x', 0.4, -3.5, -2.6, 2.7);
  innerDoor('z', -2.6, 1.0, 1.9, 2.7);
  innerDoor('z', -1.2, -2.4, -1.5, 2.7);
  innerDoor('z', 1.8, -2.4, -1.5, 2.7);
  innerDoor('z', 1.8, 1.2, 2.1, 2.7);
  innerDoor('x', -1.2, -0.2, 0.7, 2.7);

  /* Furnish First Floor */
  bed(-3.2, 2.7, -2.2, 0, 1.6, [-1, 1]);
  wardrobe(-4.6, 2.7, 3.4, Math.PI / 2, 1.8);
  wc(-1.9, 2.7, 1.1, -Math.PI / 2);
  basin(-1.9, 2.7, 2.0, -Math.PI / 2);
  bed(3.5, 2.7, -2.1, Math.PI, 1.4, [-1, 1]);
  bed(3.5, 2.7, 1.9, Math.PI, 1.35, [-1, 1]);
  wc(0.3, 2.7, -3.5, 0);
  basin(-0.6, 2.7, -3.6, 0);
  towels(1.5, 2.7, -2.6, -Math.PI / 2);
  art(-5.1, 4.3, -2.2, Math.PI / 2, 1.1, 0.6);

  /* Curtains, Radiators & Sockets */
  dress(-3.25, 2.7, 4.45, Math.PI, 2.4, 0.75, 2.15);
  dress(3.4, 2.7, 3.85, Math.PI, 2.6, 0.85, 2.1);
  dress(-3.2, 0, -3.85, 0, 2.0, 0.05, 2.25);
  radiator(-3.25, 0, 4.45, Math.PI, 1.4);
  radiator(3.4, 0, 3.85, Math.PI, 1.2);
  radiator(3.4, 2.7, 3.85, Math.PI, 1.2);
  socket(-5.12, 0.35, 2.0, Math.PI / 2);
  socket(5.12, 3.05, 1.8, -Math.PI / 2);

  /* Low Lavender & Herb Border Beds along Front Walls */
  const bushes = [];
  for (let i = 0; i < 14; i++) {
    const bx = i < 7 ? -7.6 + i * 0.9 : 1.7 + (i - 7) * 0.78;
    const bz = bx < -1.2 && bx > -5.3 ? 5.15 : 4.55;
    bushes.push([bx, 0.22, bz, 0.28]);
  }
  inst(leafG, lm, bushes.length * 180, (o, i) => {
    const [x, y, z, r] = bushes[(i / 180) | 0];
    const v = V(R() - 0.5, R() - 0.5, R() - 0.5).normalize().multiplyScalar(r * Math.cbrt(R()));
    o.position.set(x + v.x, y + v.y, z + v.z);
    o.rotation.set(R() * 6, R() * 6, R() * 6);
    o.scale.setScalar(0.06 + R() * 0.05);
    return [0.24 + R() * 0.1, 0.42, 0.14 + R() * 0.16];
  }, root);
  inst(new T.ConeGeometry(0.018, 0.13, 6), paint, 950, (o, i) => {
    const c = (i / 68) | 0;
    const [bx, , bz] = bushes[c % bushes.length];
    const a = R() * 6;
    const r = R() * 0.22;
    o.position.set(bx + Math.cos(a) * r, 0.34 + R() * 0.12, bz + Math.sin(a) * r);
    o.rotation.z = (R() - 0.5) * 0.5;
    return [0.73, 0.3 + R() * 0.2, 0.15 + R() * 0.15];
  }, root);

  lamps.push(
    V(-3.1, 2.2, 2.2), V(-3.1, 2.2, -2.0), V(1.5, 2.2, -2.0), V(-6.5, 2.2, 0.1),
    V(-3.2, 4.7, -2.2), V(3.5, 4.7, -2.1), V(3.5, 4.7, 1.9), V(0.2, 4.7, 0.2)
  );

  const solarPanels = [];
  for (let i = 0; i < 6; i++) solarPanels.push([0.4 + i * 1.15, 6.65, 1.85, Math.atan(2.6 / 4.3), 0, 1.05, 1.6]);
  const solarGroup = createSolarArray(solarPanels);
  const evGroup = createEvChargers([[5.42, 1.15, 3.0, Math.PI / 2]]);
  addPerimeterTrees([[-12, -7], [12, -8], [-11, 4]]);

  function heightAt(x, z, cur) {
    if (x > -1.05 && x < 0.05 && z > -1.1 && z < 1.8) return (2.7 * (1.8 - z)) / 2.9;
    return cur > 1.35 && Math.abs(x) < 5.3 && Math.abs(z) < 4.5 ? 2.7 : 0;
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
    chimneys: [V(-3.25, 9.35, 0.1), V(4.65, 9.35, 0)],
    entryPos: V(0.25, 0, 7.6),
    defaultDist: 24,
    defaultYaw: 0.05,
    lookY: 3.3,
    customX: (_, u) => u,
    heightAt
  };
};
