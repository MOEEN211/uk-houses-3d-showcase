window.UKHouses = window.UKHouses || {};

window.UKHouses.createEngine = function createEngine(container, callbacks) {
  const T = THREE;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const R = Math.random;

  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.physicallyCorrectLights = true;
  renderer.toneMappingExposure = 0.82;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(45, 1, 0.05, 600);

  function resize() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    renderer.setSize(w, h);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  /* Shared procedural texture & PBR helpers */
  function tex(metres, draw) {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const g = c.getContext('2d');
    g.scale(2, 2);
    draw(g);
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(1 / metres, 1 / metres);
    t.encoding = T.sRGBEncoding;
    t.anisotropy = 8;
    return t;
  }

  const noise = (g, a, n = 5000) => {
    for (let i = 0; i < n; i++) {
      g.fillStyle = `rgba(${R() < 0.5 ? '0,0,0' : '255,255,255'},${R() * a})`;
      g.fillRect(R() * 256, R() * 256, 2, 2);
    }
  };

  const courses = (base, cols, w, h, gap) => (g) => {
    g.fillStyle = base;
    g.fillRect(0, 0, 256, 256);
    for (let y = 0, r = 0; y < 256; y += h, r++) {
      for (let x = -((r % 2) * w) / 2; x < 256; x += w) {
        g.fillStyle = cols[(R() * cols.length) | 0];
        g.fillRect(x + gap, y + gap, w - gap, h - gap);
      }
    }
    noise(g, 0.15);
  };

  const flat = (c, a = 0.08) => (g) => {
    g.fillStyle = c;
    g.fillRect(0, 0, 256, 256);
    noise(g, a);
  };

  const M = (o, t, bump) => {
    const m = new T.MeshStandardMaterial(Object.assign({ roughness: 0.8 }, o));
    if (t) {
      m.map = t;
      if (bump) {
        m.bumpMap = t;
        m.bumpScale = bump;
      }
    }
    return m;
  };

  function pbr(m, k, lo) {
    const N = m.map.image.width;
    const src = m.map.image.getContext('2d').getImageData(0, 0, N, N).data;
    const H = (x, y) => src[(((y & (N - 1)) * N) + (x & (N - 1))) * 4] / 255;
    const make = (fn) => {
      const c = document.createElement('canvas');
      c.width = c.height = N;
      const g = c.getContext('2d');
      const d = g.createImageData(N, N);
      for (let y = 0; y < N; y++) {
        for (let x = 0; x < N; x++) {
          const i = (y * N + x) * 4;
          d.data.set([...fn(x, y), 255], i);
        }
      }
      g.putImageData(d, 0, 0);
      const t = new T.CanvasTexture(c);
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.repeat.copy(m.map.repeat);
      t.anisotropy = 8;
      return t;
    };
    m.bumpMap = null;
    m.normalMap = make((x, y) => {
      const v = V((H(x - 1, y) - H(x + 1, y)) * k, (H(x, y + 1) - H(x, y - 1)) * k, 1).normalize();
      return [v.x * 127 + 128, v.y * 127 + 128, v.z * 127 + 128];
    });
    m.roughnessMap = make((x, y) => {
      const r = 255 * (lo + (1 - lo) * (1 - H(x, y) * 0.5));
      return [r, r, r];
    });
    m.roughness = 1;
  }

  const soft = (draw) => {
    const t = tex(1, draw);
    t.repeat.set(1, 1);
    return new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false });
  };

  /* Build facade material cache once */
  const facadeMaterials = {};
  (window.UKHouses.FINISHES.facade || []).forEach((f) => {
    const isClad = f.id === 'charred-larch';
    const mat = M(
      {},
      tex(isClad ? 1.1 : 0.9, isClad ? courses(f.base, f.palette, 256, 22, 2.2) : courses(f.base, f.palette, 64, 256 / 12, 2.6)),
      0.02
    );
    pbr(mat, isClad ? 3 : 4, 0.85);
    facadeMaterials[f.id] = mat;
  });

  /* Shared persistent environment, sky, smoke, fireflies, lighting */
  const U = { t: { value: 0 }, n: { value: 0 } };
  const sky = new T.Mesh(
    new T.SphereGeometry(300, 32, 16),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: U,
      vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 d;uniform float t,n;
float h(vec3 p){return fract(sin(dot(p,vec3(17.1,31.7,11.3)))*43758.5);}
float v(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1)),f.x),f.y),f.z);}
void main(){vec3 r=normalize(d),c=mix(mix(vec3(.62,.74,.87),vec3(.13,.27,.50),max(r.y,0.)),mix(vec3(.45,.24,.25),vec3(.02,.04,.11),clamp(r.y*3.,0.,1.)),n);
float a=0.;if(r.y>.03)for(int i=0;i<20;i++){float y=1.+float(i)*.04;vec3 p=r*(y/r.y)*1.3+vec3(t*.02,0,0);
float q=v(p)*.55+v(p*2.3)*.3+v(p*5.1)*.15;float k=smoothstep(.56,.8,q)*.18*(1.-a);
c=mix(c,mix(vec3(.75,.78,.85),vec3(1),float(i)/20.)*mix(1.,.25,n),k*smoothstep(.03,.25,r.y));a+=k;}
gl_FragColor=vec4(c,1.);}`
    })
  );
  scene.add(sky);

  const sg = new T.BufferGeometry();
  const sp = [];
  const seed = [];
  for (let i = 0; i < 500; i++) {
    sp.push((i % 2 ? -1 : 1) * 5.6, 9.5, 0);
    seed.push(R());
  }
  sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3));
  sg.setAttribute('s', new T.Float32BufferAttribute(seed, 1));
  const smoke = new T.Points(
    sg,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: U,
      vertexShader:
        'attribute float s;uniform float t;varying float a;void main(){float l=fract(t*.12+s);vec3 p=position+vec3(l*l*2.5+sin(s*40.+t)*.3*l,l*3.5,cos(s*71.+t)*.4*l);vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=(60.+l*350.)/-m.z;a=(1.-l)*.22;gl_Position=projectionMatrix*m;}',
      fragmentShader: 'varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.75),a*smoothstep(.5,.1,r));}'
    })
  );
  smoke.frustumCulled = false;
  scene.add(smoke);

  const trails = [...Array(7)].map((_, i) => {
    const N = 50;
    const g = new T.BufferGeometry();
    const p = new Float32Array(N * 3);
    const c = [];
    for (let j = 0; j < N; j++) {
      const k = (1 - j / N) ** 2;
      c.push(k, 0.85 * k, 0.3 * k);
    }
    g.setAttribute('position', new T.BufferAttribute(p, 3));
    g.setAttribute('color', new T.BufferAttribute(new Float32Array(c), 3));
    const l = new T.Line(g, new T.LineBasicMaterial({ vertexColors: true, blending: T.AdditiveBlending, transparent: true }));
    l.frustumCulled = false;
    scene.add(l);
    return { p, g, l, i };
  });

  const hemi = new T.HemisphereLight(0xcfe3ff, 0x6b5a44, 0.5);
  const sun = new T.DirectionalLight(0xffdcae, 3.3);
  sun.position.set(-12, 18, 14);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(window.innerWidth > 800 ? 4096 : 2048);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  scene.add(hemi, sun);

  const pool = [...Array(8)].map(() => {
    const l = new T.PointLight(0xffd6a0, 8, 7, 2);
    scene.add(l);
    return l;
  });

  const pm = new T.PMREMGenerator(renderer);
  const es = new T.Scene();
  const eg = new T.SphereGeometry(300, 32, 16);
  const ec = [];
  for (let i = 0; i < eg.attributes.position.count; i++) {
    const h = Math.max(0, eg.attributes.position.getY(i) / 300);
    const c = new T.Color(0.72, 0.82, 0.92).lerp(new T.Color(0.2, 0.36, 0.65), h);
    ec.push(c.r, c.g, c.b);
  }
  eg.setAttribute('color', new T.Float32BufferAttribute(ec, 3));
  const envSky = new T.Mesh(eg, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide }));
  es.add(envSky);
  const gp = new T.Mesh(new T.CircleGeometry(250, 32), new T.MeshBasicMaterial({ color: 0x4a5238 }));
  gp.rotation.x = -Math.PI / 2;
  gp.position.y = -4;
  es.add(gp);
  const sd = new T.Mesh(new T.SphereGeometry(12, 16, 8), new T.MeshBasicMaterial({ color: new T.Color(9, 8, 6.5) }));
  sd.position.set(-90, 135, 105);
  es.add(sd);
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * 6.283;
    const tr = new T.Mesh(new T.IcosahedronGeometry(14 + R() * 16, 1), new T.MeshBasicMaterial({ color: 0x1d2a14 }));
    tr.position.set(Math.cos(a) * 150, R() * 14, Math.sin(a) * 150);
    es.add(tr);
  }
  scene.environment = pm.fromScene(es, 0, 0.1, 500).texture;

  /* Current active house state */
  let activeModel = null;
  let activeHouseId = null;
  let walk = false;
  let night = 0;
  let yaw = -0.08;
  let pitch = 0.27;
  let dist = container.clientWidth < container.clientHeight ? 33 : 21;
  const keys = {};
  const pos = V(0, 0, 7.5);
  const ptr = new Map();
  let pinch = 0;
  let down = [0, 0];
  const ray = new T.Raycaster();

  function disposeObject(root) {
    if (!root) return;
    root.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m && !Object.values(facadeMaterials).includes(m)) {
            if (m.map && !m.map._shared) m.map.dispose();
            m.dispose();
          }
        });
      }
    });
  }

  function clearHouse() {
    if (activeModel && activeModel.root) {
      scene.remove(activeModel.root);
      disposeObject(activeModel.root);
      activeModel = null;
      activeHouseId = null;
      renderer.render(scene, cam);
    }
  }

  function loadHouse(houseData, finishes) {
    clearHouse();

    const builders = window.UKHouses.builders || {};
    const builder = builders[houseData.id] || builders['plots-5-6'];
    const ctx = { T, V, R, tex, noise, courses, flat, M, pbr, soft, facadeMaterials };
    activeModel = builder(ctx, houseData);
    activeHouseId = houseData.id;
    activeDefaultFacade = houseData.defaultFinishes ? houseData.defaultFinishes.facade : null;
    scene.add(activeModel.root);

    /* Update smoke chimney emitter positions if provided */
    if (activeModel.chimneys && activeModel.chimneys.length) {
      const posAttr = sg.getAttribute('position');
      for (let i = 0; i < 500; i++) {
        const ch = activeModel.chimneys[i % activeModel.chimneys.length];
        posAttr.setXYZ(i, ch.x, ch.y, ch.z);
      }
      posAttr.needsUpdate = true;
      smoke.visible = true;
    } else {
      smoke.visible = false;
    }

    if (finishes) setFinishes(finishes, finishes.facade === activeDefaultFacade);

    setWalk(false);
    const portraitScale = container.clientWidth < container.clientHeight ? 1.45 : 1;
    dist = (activeModel.defaultDist || 21) * portraitScale;
    yaw = activeModel.defaultYaw != null ? activeModel.defaultYaw : -0.08;
    pitch = 0.27;
    pos.copy(activeModel.entryPos || V(0, 0, 7.5));

    /* Apply current night state to newly loaded glass/lamps */
    if (activeModel.glass) activeModel.glass.emissiveIntensity = night * 0.9;
    if (activeModel.shade) activeModel.shade.emissiveIntensity = night ? 2.5 : 0.5;
  }

  let activeDefaultFacade = null;

  function setFinishes(finishes, skipFacadeOverride = false) {
    if (!activeModel || !finishes) return;
    const F = window.UKHouses.FINISHES;

    if (!skipFacadeOverride && finishes.facade && facadeMaterials[finishes.facade] && activeModel.facadeMeshes) {
      const mat = facadeMaterials[finishes.facade];
      activeModel.facadeMeshes.forEach((m) => {
        m.material = mat;
      });
    }
    if (finishes.door && activeModel.doorMat) {
      const d = F.door.find((x) => x.id === finishes.door);
      if (d) activeModel.doorMat.color.setHex(d.hex).convertSRGBToLinear();
    }
    if (finishes.cabinet && activeModel.shakerMat) {
      const c = F.cabinet.find((x) => x.id === finishes.cabinet);
      if (c) activeModel.shakerMat.color.setHex(c.hex).convertSRGBToLinear();
    }
    if (activeModel.solarGroup) {
      activeModel.solarGroup.visible = !!finishes.solarPanels;
    }
    if (activeModel.evGroup) {
      activeModel.evGroup.visible = !!finishes.evCharger;
    }
  }

  function setWalk(v) {
    walk = v;
    if (!activeModel) return;
    if (v) {
      activeModel.upper.visible = true;
      pitch = 0;
      yaw = 0;
    } else {
      pitch = 0.27;
      const portraitScale = container.clientWidth < container.clientHeight ? 1.45 : 1;
      dist = (activeModel.defaultDist || 21) * portraitScale;
      yaw = activeModel.defaultYaw != null ? activeModel.defaultYaw : -0.08;
    }
    if (callbacks && callbacks.onModeChange) callbacks.onModeChange(walk, activeModel.upper.visible);
  }

  function toggleWalk() {
    if (!walk && activeModel) {
      pos.copy(activeModel.entryPos || V(0, 0, 7.5));
    }
    setWalk(!walk);
  }

  function toggleRoof() {
    if (!activeModel) return;
    if (walk) setWalk(false);
    activeModel.upper.visible = !activeModel.upper.visible;
    if (!activeModel.upper.visible) pitch = 1.05;
    if (callbacks && callbacks.onModeChange) callbacks.onModeChange(walk, activeModel.upper.visible);
    return activeModel.upper.visible;
  }

  function toggleNight() {
    night = 1 - night;
    U.n.value = night;
    sun.color.set(night ? 0x8fa8ff : 0xffdcae);
    sun.intensity = night ? 0.25 : 3.3;
    hemi.intensity = night ? 0.3 : 0.5;
    if (activeModel && activeModel.glass) activeModel.glass.emissiveIntensity = night * 0.9;
    if (activeModel && activeModel.shade) activeModel.shade.emissiveIntensity = night ? 2.5 : 0.5;
    envSky.material.color.setScalar(night ? 0.25 : 1);
    gp.material.color.set(night ? 0x101208 : 0x4a5238);
    sd.visible = !night;
    scene.environment.dispose();
    scene.environment = pm.fromScene(es, 0, 0.1, 500).texture;
    return !!night;
  }

  function goToRoom(roomDef) {
    if (!roomDef || !activeModel) return;
    const [, s, u, z, floor, roomYaw] = roomDef;
    setWalk(true);
    const xPos = activeModel.customX ? activeModel.customX(s, u) : s * (0.15 + u);
    pos.set(xPos, floor * 2.7, z);
    yaw = s * roomYaw;
    pitch = -0.15;
  }

  function setKey(k, pressed) {
    keys[k.toLowerCase()] = pressed ? 1 : 0;
  }

  function tap(clientX, clientY) {
    if (!activeModel) return;
    const rect = renderer.domElement.getBoundingClientRect();
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = 1 - ((clientY - rect.top) / rect.height) * 2;
    ray.setFromCamera({ x: nx, y: ny }, cam);
    const hits = ray.intersectObject(activeModel.house, true);
    for (const h of hits) {
      let o = h.object;
      let seen = true;
      let d = null;
      for (; o; o = o.parent) {
        if (!o.visible) seen = false;
        d = d || o.userData.door;
      }
      if (!seen || h.object === activeModel.groundMesh || (activeModel.glass && h.object.material === activeModel.glass)) continue;
      if (d && (!walk || h.distance < 4)) {
        d.open = !d.open;
        d.solid[4] = d.open ? -1 : d.level;
        return;
      }
      if (!walk && callbacks && callbacks.onHouseClick) {
        callbacks.onHouseClick(activeHouseId);
        return;
      }
      return;
    }
  }

  /* Pointer & keyboard controls */
  const el = renderer.domElement;
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    ptr.set(e.pointerId, [e.clientX, e.clientY]);
    pinch = 0;
    down = [e.clientX, e.clientY];
  };
  el.onpointercancel = (e) => {
    ptr.delete(e.pointerId);
    pinch = 0;
  };
  el.onpointerup = (e) => {
    if (ptr.size === 1 && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 7) {
      tap(e.clientX, e.clientY);
    }
    ptr.delete(e.pointerId);
    pinch = 0;
  };
  el.onpointermove = (e) => {
    const q = ptr.get(e.pointerId);
    if (!q) return;
    const dx = e.clientX - q[0];
    const dy = e.clientY - q[1];
    ptr.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptr.size > 1) {
      const [a, b] = [...ptr.values()];
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch && !walk) dist = T.MathUtils.clamp((dist * pinch) / d, 8, 48);
      pinch = d;
      return;
    }
    yaw += dx * 0.005 * (walk ? 1 : -1);
    if (!walk) yaw = T.MathUtils.clamp(yaw, -1.35, 1.35);
    const upperVis = activeModel ? activeModel.upper.visible : true;
    pitch = T.MathUtils.clamp(pitch + dy * 0.004 * (walk ? -1 : 1), walk ? -1.2 : 0.02, walk ? 1.2 : upperVis ? 0.78 : 1.18);
  };
  el.onwheel = (e) => {
    if (e.ctrlKey || walk) return;
    e.preventDefault();
    dist = T.MathUtils.clamp(dist * (1 + e.deltaY * 0.001), 8, 48);
  };

  window.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
    keys[e.key.toLowerCase()] = 1;
    if (walk && e.key.startsWith('Arrow')) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = 0;
  });

  function move(x, z) {
    if (!activeModel) return;
    const h = activeModel.heightAt(x, z, pos.y);
    if (Math.abs(h - pos.y) > 0.45 || Math.abs(x) > 15 || Math.abs(z) > 14) return;
    const lv = h > 1.35 ? 1 : 0;
    for (const [a, b, c, d, l] of activeModel.solids) {
      if (l === lv && Math.hypot(x - Math.max(a, Math.min(x, b)), z - Math.max(c, Math.min(z, d))) < 0.2) return;
    }
    pos.set(x, h, z);
  }

  let last = 0;
  renderer.setAnimationLoop((ms) => {
    const t = ms / 1000;
    const dt = Math.min(t - last, 0.05);
    last = t;
    U.t.value = t;

    if (walk) {
      const f = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0);
      const r = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
      const v = 2.5 * dt;
      const dx = (Math.sin(yaw) * f + Math.cos(yaw) * r) * v;
      const dz = (-Math.cos(yaw) * f + Math.sin(yaw) * r) * v;
      move(pos.x + dx, pos.z);
      move(pos.x, pos.z + dz);
      cam.position.set(pos.x, pos.y + 1.6, pos.z);
      cam.rotation.set(pitch, -yaw, 0, 'YXZ');
    } else {
      const lookY = activeModel && activeModel.lookY != null ? activeModel.lookY : 3.3;
      cam.position.set(
        Math.sin(yaw) * Math.cos(pitch) * dist,
        2 + Math.sin(pitch) * dist,
        Math.cos(yaw) * Math.cos(pitch) * dist
      );
      cam.lookAt(0, lookY, 0);
    }

    const fov = walk ? 68 : 45;
    if (cam.fov !== fov) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }

    if (activeModel) {
      activeModel.swing.forEach((d) => {
        d.g.rotation.y += (d.base + (d.open ? d.turn : 0) - d.g.rotation.y) * Math.min(1, dt * 7);
      });

      const inside = walk && Math.abs(pos.x) < 9 && Math.abs(pos.z) < 6;
      hemi.intensity = inside ? 0.22 : night ? 0.3 : 0.5;
      const ref = walk ? cam.position : V(0, 2, 6);
      const lamps = activeModel.lamps;
      if (lamps.length) {
        lamps.sort((a, b) => a.distanceToSquared(ref) - b.distanceToSquared(ref));
        pool.forEach((l, i) => {
          const lp = lamps[i % lamps.length];
          l.position.copy(lp);
          l.intensity = (night ? 7 : walk ? 2.6 : 0.6) * (activeModel.upper.visible || lp.y < 2.6 ? 1 : 0);
        });
      }
    }

    trails.forEach(({ p, g, l, i }) => {
      l.visible = !!night;
      if (!night) return;
      for (let j = 0; j < 50; j++) {
        const q = t - j * 0.006;
        p[j * 3] = Math.sin(q * 0.25 + i * 0.9) * 5.5 + Math.sin(q * 1.1 + i) * 0.5;
        p[j * 3 + 1] = 0.55 + Math.sin(q * 1.3 + i * 3) * 0.3;
        p[j * 3 + 2] = 7.2 + Math.cos(q * 0.8 + i) * 0.8;
      }
      g.attributes.position.needsUpdate = true;
    });

    sky.position.copy(cam.position);
    renderer.render(scene, cam);
  });

  return {
    clearHouse,
    loadHouse,
    setFinishes,
    renderNow: () => renderer.render(scene, cam),
    toggleWalk,
    setWalk,
    toggleRoof,
    toggleNight,
    goToRoom,
    setKey,
    resize,
    isWalk: () => walk,
    isNight: () => !!night
  };
};
