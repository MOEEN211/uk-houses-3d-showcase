(function () {
  const { HOUSES, FINISHES, UPGRADES, createEngine } = window.UKHouses;

  const $ = (id) => document.getElementById(id);
  const gbp = (n) => '£' + Number(n).toLocaleString('en-GB');

  /* State per house id so buyer selections persist while browsing */
  const houseConfigs = {};
  HOUSES.forEach((h) => {
    houseConfigs[h.id] = {
      finishes: Object.assign({}, h.defaultFinishes),
      upgrades: new Set(
        [
          h.defaultFinishes.solarPanels ? 'solar-pv' : null,
          h.defaultFinishes.evCharger ? 'ev-charger' : null
        ].filter(Boolean)
      ),
      plot: h.plots[0],
      notes: ''
    };
  });

  let activeHouse = HOUSES[0]; // Plots 5 & 6 default
  let activeFilter = 'all';
  let studioOpen = true;

  /* Architectural elevation / original brochure preview for listing cards */
  const BROCHURE_CROPS = {
    'plots-5-6': { cardPos: 'center 34%', planPos: 'center 74%' },
    'plot-1-oakridge': { cardPos: 'center 12%', planPos: 'center 85%' },
    'plot-2-cotswold': { cardPos: 'center 10%', planPos: 'center 76%' }
  };

  function cardIllustration(house) {
    const pos = (BROCHURE_CROPS[house.id] || {}).cardPos || 'center 25%';
    return `<img class="brochure-card-thumb" style="object-position:${pos}" src="${house.brochureImage}" alt="${house.title} architectural elevation">`;
  }

  function setLoader(visible, pct, label, title) {
    const el = $('viewer-loader');
    if (!el) return;
    if (title) $('loader-title').textContent = title;
    if (pct != null) {
      $('loader-pct').textContent = `${pct}%`;
      $('loader-bar-fill').style.width = `${pct}%`;
    }
    if (label) $('loader-label').textContent = label;
    el.classList.toggle('hidden', !visible);
  }

  let loadToken = 0;

  function loadHouseWithProgress(house, finishes) {
    const token = ++loadToken;
    engine.clearHouse();
    setLoader(true, 18, 'Clearing previous plot & preparing PBR materials…', `Loading ${house.title}`);

    setTimeout(() => {
      if (token !== loadToken) return;
      setLoader(true, 55, 'Constructing exact exterior facade, roof tiles & floorplan…');
      setTimeout(() => {
        if (token !== loadToken) return;
        engine.loadHouse(house, finishes);
        setLoader(true, 88, 'Compiling shaders, HDRI reflections & interior lighting…');
        setTimeout(() => {
          if (token !== loadToken) return;
          engine.renderNow();
          setLoader(true, 100, '3D model ready');
          setTimeout(() => {
            if (token === loadToken) setLoader(false);
          }, 160);
        }, 25);
      }, 25);
    }, 25);
  }

  /* Initialize 3D Engine */
  const engine = createEngine($('viewer-stage'), {
    onModeChange(isWalk, roofVisible) {
      $('viewer-stage').parentElement.classList.toggle('is-walk', isWalk);
      $('btn-mode').textContent = isWalk ? 'View outside' : 'Walk inside';
      $('walk-pad').style.display = isWalk ? 'grid' : 'none';
      $('btn-cut').textContent = roofVisible ? 'Cut away roof' : 'Show roof';
      const mobile = window.innerWidth <= 640;
      $('viewer-tip').textContent = isWalk
        ? mobile
          ? 'Drag to look · Tap door to open'
          : 'Drag to look, arrows or WASD to move. Tap a door to open it'
        : mobile
          ? 'Drag to orbit · Tap house to customise'
          : 'Drag to orbit, scroll to zoom, tap a door to open it, or click the house to customise';
    },
    onHouseClick() {
      setStudioOpen(true);
      switchTab('guide');
      const studioEl = $('buyer-studio');
      studioEl.classList.add('pulse-highlight');
      setTimeout(() => studioEl.classList.remove('pulse-highlight'), 600);
    }
  });

  function setStudioOpen(open) {
    studioOpen = open;
    $('stage-layout').classList.toggle('studio-collapsed', !open);
    $('btn-toggle-studio').textContent = open ? 'Hide Buyer Studio' : 'Buyer Guide & Customise';
    setTimeout(() => engine.resize(), 40);
  }

  function switchTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach((b) => {
      const active = b.dataset.tab === tabName;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('.tab-panel').forEach((p) => {
      p.classList.toggle('active', p.id === `panel-${tabName}`);
    });
  }

  function getConfiguredTotal(house) {
    const cfg = houseConfigs[house.id];
    let upgradesCost = 0;
    UPGRADES.forEach((u) => {
      if (cfg.upgrades.has(u.id)) upgradesCost += u.price;
    });
    return { base: house.price, upgradesCost, total: house.price + upgradesCost, count: cfg.upgrades.size };
  }

  function updatePriceDisplays() {
    const { base, upgradesCost, total, count } = getConfiguredTotal(activeHouse);
    $('studio-total-price').textContent = gbp(total);
    $('base-price-display').textContent = gbp(base);
    $('upgrades-count').textContent = String(count);
    $('upgrades-price-display').textContent = `+${gbp(upgradesCost)}`;
    $('total-price-display').textContent = gbp(total);
  }

  function renderStudio() {
    const h = activeHouse;
    const cfg = houseConfigs[h.id];

    $('active-plot-badge').textContent = h.plotBadge;
    $('studio-kicker').textContent = `${h.plotBadge} · ${h.type}`;
    $('studio-title').textContent = h.title;
    $('studio-location').textContent = h.location;
    $('studio-summary').textContent = h.summary;

    /* Populate Room Jumper Dropdown */
    const sel = $('sel-room');
    sel.innerHTML = '';
    sel.add(new Option('Go to room', ''));
    h.rooms3D.forEach((r, idx) => sel.add(new Option(r[0], String(idx))));

    /* Key UK Property Facts */
    const facts = [
      ['Floor Area', `${h.areaSqFt.toLocaleString()} sq ft (${h.areaSqM} m²)`],
      ['Accommodation', `${h.bedrooms} Beds · ${h.bathrooms} Baths`],
      ['EPC & Tenure', `EPC ${h.epc} · ${h.tenure}`],
      ['Council Tax & NHBC', `${h.councilTax} · 10-Yr Warranty`],
      ['Parking', h.parking],
      ['Target Completion', h.completion]
    ];
    $('facts-grid').innerHTML = facts
      .map(([lbl, val]) => `<div class="fact-cell"><span class="fact-label">${lbl}</span><span class="fact-val">${val}</span></div>`)
      .join('');

    /* Architectural Floorplan & Brochure Map */
    renderFloorplanMap(h);

    /* Interactive Room Dimensions Schedule */
    $('rooms-schedule').innerHTML = h.floors
      .map(
        (fl) => `
      <div class="floor-group">
        <p class="floor-title">${fl.name}</p>
        ${fl.rooms
          .map(
            (rm) => `
          <button type="button" class="room-row" data-room-index="${rm.roomIndex}">
            <span class="room-name">${rm.name}</span>
            <span class="room-dims"><strong>${rm.dimsMetric}</strong>${rm.dimsImp}</span>
          </button>`
          )
          .join('')}
      </div>`
      )
      .join('');

    $('rooms-schedule').querySelectorAll('.room-row').forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.roomIndex);
        if (h.rooms3D[idx]) engine.goToRoom(h.rooms3D[idx]);
      };
    });

    /* Buyer Guidance Bullets */
    $('buyer-guidance-list').innerHTML = h.buyerGuidance.map((line) => `<li>${line}</li>`).join('');

    /* Swatches: Facade, Door, Kitchen Cabinets */
    renderSwatches('facade', 'swatches-facade', 'label-facade', (item) => item.swatch);
    renderSwatches('door', 'swatches-door', 'label-door', (item) => item.css);
    renderSwatches('cabinet', 'swatches-cabinet', 'label-cabinet', (item) => item.css);

    /* Upgrades Checklist */
    $('upgrades-list').innerHTML = UPGRADES.map((u) => {
      const checked = cfg.upgrades.has(u.id);
      return `
      <label class="upgrade-item ${checked ? 'checked' : ''}">
        <input type="checkbox" data-upgrade-id="${u.id}" ${checked ? 'checked' : ''}>
        <div class="upgrade-info">
          <div class="upgrade-top">
            <span>${u.name}</span>
            <span class="upgrade-price">+${gbp(u.price)}</span>
          </div>
          <p class="upgrade-desc">${u.desc}</p>
        </div>
      </label>`;
    }).join('');

    $('upgrades-list').querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.onchange = () => {
        const id = cb.dataset.upgradeId;
        if (cb.checked) cfg.upgrades.add(id);
        else cfg.upgrades.delete(id);
        cb.closest('.upgrade-item').classList.toggle('checked', cb.checked);
        cfg.finishes.solarPanels = cfg.upgrades.has('solar-pv');
        cfg.finishes.evCharger = cfg.upgrades.has('ev-charger');
        engine.setFinishes(cfg.finishes);
        updatePriceDisplays();
      };
    });

    /* Plot Selector & Quick Requirement Chips */
    const plotSel = $('req-plot');
    plotSel.innerHTML = '';
    h.plots.forEach((p) => plotSel.add(new Option(p, p)));
    plotSel.value = cfg.plot;
    plotSel.onchange = () => {
      cfg.plot = plotSel.value;
    };

    $('quick-presets').innerHTML = h.quickPresets
      .map((text) => `<button type="button" class="preset-chip">+ ${text}</button>`)
      .join('');
    $('quick-presets').querySelectorAll('.preset-chip').forEach((chip, i) => {
      chip.onclick = () => {
        const line = h.quickPresets[i];
        const ta = $('req-notes');
        if (!ta.value.includes(line)) {
          ta.value = ta.value ? `${ta.value.trim()}\n- ${line}` : `- ${line}`;
          cfg.notes = ta.value;
        }
      };
    });

    $('req-notes').value = cfg.notes;
    $('req-notes').oninput = () => {
      cfg.notes = $('req-notes').value;
    };

    $('requirements-form').classList.remove('hidden');
    $('req-confirmation').classList.add('hidden');
    updatePriceDisplays();
  }

  function renderSwatches(groupKey, containerId, labelId, getColor) {
    const cfg = houseConfigs[activeHouse.id];
    const items = FINISHES[groupKey];
    const currentId = cfg.finishes[groupKey];
    const currentItem = items.find((i) => i.id === currentId) || items[0];
    $(labelId).textContent = currentItem.label;

    $(containerId).innerHTML = items
      .map(
        (item) => `
      <button type="button" class="swatch-btn ${item.id === currentId ? 'active' : ''}" data-id="${item.id}">
        <span class="swatch-dot" style="background:${getColor(item)}"></span>
        <span>${item.label}</span>
      </button>`
      )
      .join('');

    $(containerId).querySelectorAll('.swatch-btn').forEach((btn) => {
      btn.onclick = () => {
        cfg.finishes[groupKey] = btn.dataset.id;
        engine.setFinishes(cfg.finishes);
        renderSwatches(groupKey, containerId, labelId, getColor);
      };
    });
  }

  function renderListings() {
    const list = activeFilter === 'all' ? HOUSES : HOUSES.filter((h) => h.type === activeFilter);
    $('house-grid').innerHTML = list
      .map((h) => {
        const isActive = h.id === activeHouse.id;
        return `
      <article class="house-card ${isActive ? 'active' : ''}" data-house-id="${h.id}">
        <div class="card-visual">
          ${cardIllustration(h)}
          <span class="card-plot-pill">${h.plotBadge}</span>
          ${isActive ? '<span class="card-active-pill">Active in 3D</span>' : ''}
        </div>
        <div class="card-body">
          <div class="card-top">
            <h3 class="card-title">${h.title}</h3>
            <span class="card-price">${gbp(h.price)}</span>
          </div>
          <p class="card-sub">${h.subtitle} &middot; ${h.status}</p>
          <div class="card-specs">
            <span class="spec-pill">${h.bedrooms} Bed</span>
            <span class="spec-pill">${h.bathrooms} Bath</span>
            <span class="spec-pill">${h.areaSqFt.toLocaleString()} sq ft</span>
            <span class="spec-pill">EPC ${h.epc}</span>
          </div>
          <p class="card-desc">${h.summary}</p>
          <div class="card-actions">
            <button type="button" class="btn-secondary btn-load-3d">View 3D Model</button>
            <button type="button" class="btn-primary-sm btn-customise-card">Buyer Spec &rarr;</button>
          </div>
        </div>
      </article>`;
      })
      .join('');

    $('house-grid').querySelectorAll('.house-card').forEach((card) => {
      const id = card.dataset.houseId;
      const selectHouse = (tabName) => {
        const target = HOUSES.find((x) => x.id === id);
        if (!target) return;
        setStudioOpen(true);
        switchTab(tabName);
        window.scrollTo({ top: 0, behavior: 'auto' });
        if (activeHouse.id !== target.id) {
          activeHouse = target;
          renderStudio();
          renderListings();
          loadHouseWithProgress(activeHouse, houseConfigs[activeHouse.id].finishes);
        }
      };

      card.querySelector('.btn-load-3d').onclick = (e) => {
        e.stopPropagation();
        selectHouse('guide');
      };
      card.querySelector('.btn-customise-card').onclick = (e) => {
        e.stopPropagation();
        selectHouse('spec');
      };
      card.onclick = () => selectHouse('guide');
    });
  }

  /* Bind Viewer & Studio UI events */
  $('btn-mode').onclick = () => engine.toggleWalk();
  $('btn-night').onclick = () => {
    const isNight = engine.toggleNight();
    $('btn-night').textContent = isNight ? 'Daytime' : 'Evening';
  };
  $('btn-cut').onclick = () => engine.toggleRoof();
  $('btn-toggle-studio').onclick = () => setStudioOpen(!studioOpen);
  $('btn-open-studio-top').onclick = () => {
    setStudioOpen(true);
    switchTab('request');
    $('stage-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  $('sel-room').onchange = (e) => {
    if (!e.target.value) return;
    const idx = Number(e.target.value);
    if (activeHouse.rooms3D[idx]) engine.goToRoom(activeHouse.rooms3D[idx]);
    e.target.value = '';
    e.target.blur();
  };

  document.querySelectorAll('#walk-pad button').forEach((b) => {
    const k = b.dataset.k;
    b.onpointerdown = () => engine.setKey(k, true);
    b.onpointerup = b.onpointerleave = b.onpointercancel = () => engine.setKey(k, false);
  });

  document.querySelectorAll('.tab-btn').forEach((b) => {
    b.onclick = () => switchTab(b.dataset.tab);
  });
  $('btn-goto-spec').onclick = () => switchTab('spec');
  $('btn-goto-request').onclick = () => switchTab('request');

  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.onclick = () => {
      activeFilter = btn.dataset.filter;
      document.querySelectorAll('.filter-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderListings();
    };
  });

  /* Requirements Form Submit */
  $('requirements-form').onsubmit = (e) => {
    e.preventDefault();
    const h = activeHouse;
    const cfg = houseConfigs[h.id];
    const { base, upgradesCost, total } = getConfiguredTotal(h);
    const facadeLbl = (FINISHES.facade.find((f) => f.id === cfg.finishes.facade) || {}).label;
    const doorLbl = (FINISHES.door.find((f) => f.id === cfg.finishes.door) || {}).label;
    const cabLbl = (FINISHES.cabinet.find((f) => f.id === cfg.finishes.cabinet) || {}).label;
    const selectedUpgrades = UPGRADES.filter((u) => cfg.upgrades.has(u.id)).map((u) => `  • ${u.name} (+${gbp(u.price)})`);

    const summary = [
      `UK NEW HOME BUYER REQUIREMENT BRIEF`,
      `===================================`,
      `House Model:    ${h.title} (${h.type})`,
      `Selected Plot:  ${$('req-plot').value}`,
      `Base Price:     ${gbp(base)}`,
      `Upgrades Total: +${gbp(upgradesCost)}`,
      `Estimated Spec: ${gbp(total)}`,
      ``,
      `3D FINISH SPECIFICATION`,
      `  • Exterior:   ${facadeLbl}`,
      `  • Front Door: ${doorLbl}`,
      `  • Cabinetry:  ${cabLbl}`,
      ``,
      `SELECTED UPGRADES`,
      selectedUpgrades.length ? selectedUpgrades.join('\n') : '  • Standard Turnkey Specification',
      ``,
      `BUYER DETAILS & REQUIREMENTS`,
      `  • Buyer:      ${$('req-name').value.trim()}`,
      `  • Email:      ${$('req-email').value.trim()}`,
      `  • Phone:      ${$('req-phone').value.trim() || 'Not provided'}`,
      `  • Position:   ${$('req-position').value}`,
      `  • Move-in:    ${$('req-timeline').value}`,
      `  • Notes:      ${$('req-notes').value.trim() || 'None'}`
    ].join('\n');

    $('req-summary-text').textContent = summary;
    $('requirements-form').classList.add('hidden');
    $('req-confirmation').classList.remove('hidden');
  };

  $('btn-copy-brief').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('req-summary-text').textContent);
      $('btn-copy-brief').textContent = 'Copied!';
      setTimeout(() => ($('btn-copy-brief').textContent = 'Copy Summary'), 1800);
    } catch {
      $('btn-copy-brief').textContent = 'Select & Copy Above';
    }
  };

  $('btn-edit-brief').onclick = () => {
    $('req-confirmation').classList.add('hidden');
    $('requirements-form').classList.remove('hidden');
  };

  function schematicFloorplanSvg(house) {
    const gf = house.floors[0]?.rooms || [];
    const ff = house.floors[1]?.rooms || [];
    const boxRoom = (x, y, w, h, title, sub, fill = '#f2efe7') =>
      `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="#1a252d" stroke-width="1.5"/>
       <text x="${x + w / 2}" y="${y + h / 2 - 4}" text-anchor="middle" font-size="9" font-weight="700" fill="#1a252d">${title}</text>
       <text x="${x + w / 2}" y="${y + h / 2 + 8}" text-anchor="middle" font-size="7.5" fill="#5b6770">${sub || ''}</text></g>`;
    return `<svg viewBox="0 0 420 190" xmlns="http://www.w3.org/2000/svg">
      <text x="102" y="14" text-anchor="middle" font-size="10" font-weight="700" fill="#4d6b5b">GROUND FLOOR PLAN</text>
      <text x="316" y="14" text-anchor="middle" font-size="10" font-weight="700" fill="#4d6b5b">FIRST FLOOR PLAN</text>
      <rect x="12" y="22" width="180" height="156" fill="#fff" stroke="#1a252d" stroke-width="2.5"/>
      ${boxRoom(16, 26, 86, 80, gf[0]?.name || 'Kitchen/Dining', gf[0]?.dimsImp || '', '#e9efe8')}
      ${boxRoom(104, 26, 84, 80, gf[1]?.name || 'Living', gf[1]?.dimsImp || '')}
      ${boxRoom(16, 108, 86, 66, gf[2]?.name || 'Study / Hall', gf[2]?.dimsImp || '')}
      ${boxRoom(104, 108, 84, 66, gf[3]?.name || 'Porch / Utility', gf[3]?.dimsImp || '', '#f7f5ef')}
      <rect x="226" y="22" width="180" height="156" fill="#fff" stroke="#1a252d" stroke-width="2.5"/>
      ${boxRoom(230, 26, 86, 76, ff[0]?.name || 'Bedroom 1', ff[0]?.dimsImp || '', '#e9efe8')}
      ${boxRoom(318, 26, 84, 76, ff[1]?.name || 'Bedroom 2', ff[1]?.dimsImp || '')}
      ${boxRoom(230, 104, 86, 70, ff[2]?.name || 'Bedroom 3', ff[2]?.dimsImp || '')}
      ${boxRoom(318, 104, 84, 70, ff[3]?.name || 'Bathroom / Bed 4', ff[3]?.dimsImp || '', '#f7f5ef')}
    </svg>`;
  }

  function renderFloorplanMap(house) {
    const container = $('floorplan-map-container');
    const openLightbox = (title, html) => {
      $('lightbox-title').textContent = title;
      $('lightbox-body').innerHTML = html;
      $('map-lightbox').classList.remove('hidden');
    };

    if (house.brochureImage) {
      const planPos = (BROCHURE_CROPS[house.id] || {}).planPos || 'center 75%';
      container.innerHTML = `
        <button type="button" class="brochure-preview-btn" aria-label="Enlarge original architectural brochure and floorplan map">
          <div class="brochure-img-crop">
            <img class="brochure-img" style="object-position:${planPos}" src="${house.brochureImage}" alt="${house.brochureCaption || house.title}">
          </div>
          <div class="brochure-caption">
            <span>${house.brochureCaption || 'Original Architectural Floorplan Map'}</span>
            <strong>Enlarge &rarr;</strong>
          </div>
        </button>`;
      container.querySelector('.brochure-preview-btn').onclick = () =>
        openLightbox(
          `${house.title} — Original Brochure & Architectural Floorplan`,
          `<img src="${house.brochureImage}" alt="${house.title} original floorplan and elevation">`
        );
    } else {
      const svgHtml = schematicFloorplanSvg(house);
      container.innerHTML = `
        <button type="button" class="brochure-preview-btn" aria-label="Enlarge architectural floorplan map">
          <div class="floorplan-schematic">${svgHtml}</div>
          <div class="brochure-caption">
            <span>Architectural Ground &amp; First Floor Schematic (${house.title})</span>
            <strong>Enlarge &rarr;</strong>
          </div>
        </button>`;
      container.querySelector('.brochure-preview-btn').onclick = () =>
        openLightbox(`${house.title} — Architectural Floorplan Schematic`, svgHtml);
    }
  }

  $('btn-close-lightbox').onclick = () => $('map-lightbox').classList.add('hidden');
  $('map-lightbox').onclick = (e) => {
    if (e.target === $('map-lightbox')) $('map-lightbox').classList.add('hidden');
  };
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') $('map-lightbox').classList.add('hidden');
  });

  /* Boot with Default Model (Plots 5 & 6) or optional ?model= query */
  const urlModel = new URLSearchParams(window.location.search).get('model');
  const initial = HOUSES.find((h) => h.id === urlModel);
  if (initial) activeHouse = initial;
  loadHouseWithProgress(activeHouse, houseConfigs[activeHouse.id].finishes);
  renderStudio();
  renderListings();
})();
