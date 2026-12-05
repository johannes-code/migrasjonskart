// Scrollytelling: aktivt steg, globus som roterer, ruter som tegnes i takt med scroll.
(function () {
  const STEPS = window.MIGRATION_STEPS;
  const mapEl = document.getElementById('map');
  const label = document.getElementById('map-label');
  const seaLabel = document.getElementById('sea-level');
  const legends = Array.from(document.querySelectorAll('.legend'));
  const svg = document.getElementById('globe');
  const steps = Array.from(document.querySelectorAll('.step'));
  // Rekkefølgen i HTML bestemmer stegnummer; data-step er stegets id i MIGRATION_STEPS
  const order = {};
  steps.forEach((s, i) => { order[s.dataset.step] = i + 1; });
  const firstStep = STEPS[steps[0].dataset.step];
  const desktop = window.matchMedia('(min-width: 900px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';

  let activeStep = null;
  let land = null;
  let width = 0, height = 0, baseScale = 1;
  let baseKey = ''; // når kamera/størrelse/land endres, tegnes bakgrunnen på nytt
  // Nåværende kamera (interpoleres mellom steg)
  const view = { lon: firstStep.center[0], lat: firstStep.center[1], zoom: firstStep.zoom };

  const projection = d3.geoOrthographic().clipAngle(90).precision(0.5);
  const path = d3.geoPath(projection);
  const graticule = d3.geoGraticule10();

  // SVG-lag
  const gSphere = el('path', { class: 'sphere' });
  const gGrat = el('path', { class: 'graticule' });
  const gShelf = el('path', { class: 'shelf' });
  const gLand = el('path', { class: 'land' });
  const gRoutes = el('g', { class: 'routes' });
  const gPoints = el('g', { class: 'points' });
  svg.append(gSphere, gGrat, gShelf, gLand, gRoutes, gPoints);

  function el(name, attrs) {
    const node = document.createElementNS(NS, name);
    for (const k in attrs) node.setAttribute(k, attrs[k]);
    return node;
  }

  // Lag DOM-noder for alle ruter og punkter én gang
  const routeNodes = [];
  const pointNodes = [];
  Object.entries(STEPS).forEach(([id, data]) => {
    const step = order[id];
    if (!step) return; // steg som ikke finnes i HTML
    data.routes.forEach((r) => {
      const node = el('path', { class: 'route' + (r.kind ? ' route--' + r.kind : '') });
      gRoutes.append(node);
      routeNodes.push({ step, route: r, node,
        geo: { type: 'LineString', coordinates: r.coords } });
    });
    data.points.forEach((p) => {
      const g = el('g', { class: 'point' });
      const c = el('circle', { r: 4 });
      const t = el('text', { x: 7, y: 4 });
      t.textContent = p.name;
      g.append(c, t);
      gPoints.append(g);
      pointNodes.push({ step, point: p, node: g });
    });
  });

  function resize() {
    const r = mapEl.getBoundingClientRect();
    width = r.width;
    height = r.height;
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    baseScale = Math.min(width, height) / 2 - 8;
    render();
  }

  function progressOf(section) {
    const line = window.innerHeight * (desktop.matches ? 0.5 : 0.7);
    const r = section.getBoundingClientRect();
    return Math.max(0, Math.min(1, (line - r.top) / r.height));
  }

  // --- Havnivå: tørrlagt havbunn beregnes fra et grovt dybderutenett (ETOPO1, 0,25°) ---
  const SEA_STEP = 10; // meter per trinn – kontur beregnes bare for hele trinn
  let depth = null; // { values, cols, rows, step, latMax }
  const shelfCache = new Map();

  function seaLevelFor(stepEl, progress) {
    const cfg = stepEl && STEPS[stepEl.dataset.step].seaLevel;
    if (!cfg) {
      seaLabel.hidden = true;
      return 0;
    }
    const t = Math.max(0, Math.min(1, (progress - cfg.from) / (cfg.to - cfg.from)));
    const raw = cfg.max * t;
    const level = raw >= cfg.max ? cfg.max : Math.floor(raw / SEA_STEP) * SEA_STEP;
    seaLabel.hidden = false;
    seaLabel.textContent = 'Havnivå: ' + (level ? '−' + level : '0') + ' m';
    if (!depth) loadDepth();
    return level;
  }

  function loadDepth() {
    if (loadDepth.started) return;
    loadDepth.started = true;
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const px = ctx.getImageData(0, 0, c.width, c.height).data;
      // Gråtone: 0 = land, n = n meter dypt, 255 = dypere enn 254 m
      const values = new Float32Array(c.width * c.height);
      for (let i = 0; i < values.length; i++) values[i] = -px[i * 4];
      depth = { values, cols: c.width, rows: c.height, step: 360 / c.width, latMax: 84 };
      baseKey = '';
      render();
    };
    img.src = 'data/depth-025.png';
  }

  function shelfAt(level) {
    if (!depth) return null;
    if (shelfCache.has(level)) return shelfCache.get(level);
    // Alt som er grunnere enn senkingen blir land: verdi (= −dybde) ≥ −level
    const [contour] = d3.contours().size([depth.cols, depth.rows]).thresholds([-level])(depth.values);
    const toLonLat = ([x, y]) => [-180 + x * depth.step, depth.latMax - y * depth.step];
    const polygons = contour.coordinates.map((poly) => {
      const rings = poly.map((ring) => ring.map(toLonLat));
      // d3-geo tolker ringretning sfærisk: en polygon som dekker mer enn halve kloden er snudd
      if (d3.geoArea({ type: 'Polygon', coordinates: rings }) > 2 * Math.PI) rings.forEach((r) => r.reverse());
      return rings;
    });
    const shape = { type: 'MultiPolygon', coordinates: polygons };
    shelfCache.set(level, shape);
    return shape;
  }

  function render() {
    if (!width) return;
    projection
      .translate([width / 2, height / 2])
      .scale(baseScale * view.zoom)
      .rotate([-view.lon, -view.lat]);

    const center = [view.lon, view.lat];
    const current = activeStep ? order[activeStep.dataset.step] : 0;
    const progress = activeStep ? (reducedMotion ? 1 : progressOf(activeStep)) : 0;
    const level = seaLevelFor(activeStep, progress);

    // Land er tungt å tegne – bare når kameraet eller havnivået faktisk har endret seg
    const key = [width, height, view.lon, view.lat, view.zoom, land && land.res, level].join();
    if (key !== baseKey) {
      baseKey = key;
      gSphere.setAttribute('d', path({ type: 'Sphere' }));
      gGrat.setAttribute('d', path(graticule));
      if (land) gLand.setAttribute('d', path(land));
      const shelf = level > 0 ? shelfAt(level) : null;
      gShelf.setAttribute('d', shelf ? path(shelf) : '');
    }

    routeNodes.forEach(({ step, route, node, geo }) => {
      const d = path(geo);
      node.setAttribute('d', d || '');
      if (!d || step > current) { node.style.opacity = 0; return; }
      // Tidligere steg vises dempet og ferdig tegnet
      let t = 1;
      if (step === current) {
        const [a, b] = route.draw;
        t = Math.max(0, Math.min(1, (progress - a) / (b - a)));
      }
      const len = node.getTotalLength();
      node.style.strokeDasharray = `${len} ${len}`;
      node.style.strokeDashoffset = len * (1 - t);
      node.style.opacity = step === current ? (t > 0 ? 1 : 0) : 0.25;
    });

    pointNodes.forEach(({ step, point, node }) => {
      const visible = step === current && progress >= point.show &&
        (point.hide == null || progress < point.hide) &&
        d3.geoDistance(point.at, center) < Math.PI / 2 - 0.05;
      if (visible) {
        const [x, y] = projection(point.at);
        node.setAttribute('transform', `translate(${x},${y})`);
        // Etiketter som ikke får plass til høyre, flyttes til venstre side av punktet
        // høyre hvis det får plass, ellers venstre – og velg siden med mest plass hvis ingen passer
        const textW = node.querySelector('text').getComputedTextLength();
        const roomRight = width - 6 - (x + 7);
        const roomLeft = x - 14 - 6;
        node.classList.toggle('point--left', roomRight < textW && roomLeft > roomRight);
      }
      node.style.opacity = visible ? 1 : 0;
    });
  }

  // Animer kameraet til et nytt steg
  let anim = null;
  function flyTo(target) {
    if (anim) cancelAnimationFrame(anim);
    const from = { ...view };
    // Korteste vei rundt lengdegradene
    let dLon = ((target.center[0] - from.lon + 540) % 360) - 180;
    const to = { lon: from.lon + dLon, lat: target.center[1], zoom: target.zoom };
    if (reducedMotion) { Object.assign(view, to); render(); return; }
    const start = performance.now(), dur = 1200;
    const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    (function frame(now) {
      const t = ease(Math.min(1, (now - start) / dur));
      view.lon = from.lon + (to.lon - from.lon) * t;
      view.lat = from.lat + (to.lat - from.lat) * t;
      view.zoom = from.zoom + (to.zoom - from.zoom) * t;
      render();
      if (t < 1) anim = requestAnimationFrame(frame);
    })(start);
  }

  function activate(step) {
    if (step === activeStep) return;
    activeStep = step;
    steps.forEach((s) => s.classList.toggle('is-active', s === step));
    mapEl.dataset.active = step.dataset.step;
    label.textContent = 'Steg ' + order[step.dataset.step] + ': ' + step.dataset.title;
    legends.forEach((l) => { l.hidden = l.dataset.for !== step.dataset.step; });
    flyTo(STEPS[step.dataset.step]);
  }

  // Smal stripe = "lesepunktet": under kartet på mobil, midt på skjermen på desktop
  const observer = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && activate(e.target)),
    { rootMargin: desktop.matches ? '-50% 0px -50% 0px' : '-70% 0px -30% 0px' }
  );
  steps.forEach((s) => observer.observe(s));

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; render(); });
  }, { passive: true });
  window.addEventListener('resize', resize);

  // Grovt kart først for rask visning, deretter detaljert (bedre kystlinje ved zoom)
  function loadLand(file, res) {
    return fetch(file)
      .then((r) => r.json())
      .then((topo) => {
        if (land && land.res > res) return;
        land = topojson.feature(topo, topo.objects.land);
        land.res = res;
        render();
      });
  }
  loadLand('data/land-110m.json', 1).then(() => loadLand('data/land-50m.json', 2));

  resize();
})();
