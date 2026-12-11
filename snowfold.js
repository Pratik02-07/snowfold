const turn = Math.PI / 3;

function makeCrystal() {
  // A single connected branch. The renderer rotates it into six arms.
  const branch = [[0, 0], [0, -1]];
  for (let i = 1; i < 4; i++) {
    const y = -i * 0.22;
    const tip = (1 + y) * (0.22 + Math.random() * 0.23);
    branch.push([0, y], [-tip, y - tip], [0, y], [tip, y - tip], [0, y]);
  }
  return branch;
}

function traceCrystal(ctx, branch, x, y, radius, angle, opacity) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = opacity;
  ctx.beginPath();
  for (let arm = 0; arm < 6; arm++) {
    ctx.moveTo(0, 0);
    for (const [px, py] of branch) ctx.lineTo(px * radius, py * radius);
    ctx.rotate(turn);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Start a page-wide snowfall. Call the returned function to remove it.
 * Pass a dedicated drawSurface to sketch and release your own crystals.
 */
export function startSnowfold({ drawSurface } = {}) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483646;display:block';
  document.body.append(canvas);

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const sprites = Array.from({ length: 8 }, makeCrystal);
  const previousTouchAction = drawSurface?.style.touchAction;
  let ambient = [];
  let released = [];
  let sketch;
  let still;
  let width, height;
  let frame = 0;
  let lastTime = 0;
  let disposed = false;

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    width = Math.max(1, bounds.width);
    height = Math.max(1, bounds.height);
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.strokeStyle = '#b5d9e8';
    ctx.lineWidth = 1.15;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const count = Math.min(60, Math.max(14, Math.round(width * height / 23000)));
    ambient = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width, y: Math.random() * height,
      radius: 2.3 + Math.random() * 5.5, angle: Math.random() * 6,
      branch: sprites[i % sprites.length], phase: Math.random() * 6,
      opacity: 0.35 + Math.random() * 0.48
    }));
    render(0);
  }

  function render(dt) {
    ctx.clearRect(0, 0, width, height);
    if (!motion.matches) {
      for (const flake of ambient) {
        flake.phase += dt * 0.45;
        flake.x += dt * (8 + flake.radius * 1.4 + 14 * Math.sin(flake.phase));
        flake.y += dt * (10 + flake.radius * 3);
        flake.angle += dt * 0.14;
        if (flake.y > height + 9) flake.y = -8;
        if (flake.x > width + 9) flake.x = -8;
        traceCrystal(ctx, flake.branch, flake.x, flake.y, flake.radius, flake.angle, flake.opacity);
      }
      for (const flake of released) {
        const blend = 1 - Math.exp(-dt * 1.8);
        flake.vx += (20 - flake.vx) * blend;
        flake.vy += (32 - flake.vy) * blend;
        flake.x += flake.vx * dt;
        flake.y += flake.vy * dt;
        flake.scale += (0.42 - flake.scale) * blend;
        flake.angle += dt * 0.22;
        traceCrystal(ctx, flake.points, flake.x, flake.y, flake.scale, flake.angle, 1);
      }
      released = released.filter(flake => flake.y < height + 150 && flake.x < width + 150);
    }
    if (sketch) traceCrystal(ctx, sketch.points, sketch.x, sketch.y, 1, 0, 1);
    if (still) {
      const box = drawSurface.getBoundingClientRect();
      ctx.save();
      ctx.beginPath();
      ctx.rect(box.left, box.top, box.width, box.height);
      ctx.clip();
      traceCrystal(ctx, still.points, box.left + still.x, box.top + still.y, 1, 0, 1);
      ctx.restore();
    }
  }

  function animate(time) {
    render(lastTime ? Math.min((time - lastTime) / 1000, 0.06) : 0);
    lastTime = time;
    frame = requestAnimationFrame(animate);
  }

  function syncMotion() {
    cancelAnimationFrame(frame);
    lastTime = 0;
    if (motion.matches) released = [];
    else still = undefined;
    render(0);
    if (!document.hidden && !motion.matches) frame = requestAnimationFrame(animate);
  }

  function begin(event) {
    if (sketch || event.button !== 0 || !event.isPrimary) return;
    drawSurface.setPointerCapture(event.pointerId);
    still = undefined;
    sketch = {
      id: event.pointerId, x: event.clientX, y: event.clientY, points: [[0, 0]],
      lastX: event.clientX, lastY: event.clientY, time: event.timeStamp,
      vx: 0, vy: 0, angle: 0, scale: 1
    };
  }

  function extend(event) {
    if (!sketch || event.pointerId !== sketch.id) return;
    const dx = event.clientX - sketch.lastX;
    const dy = event.clientY - sketch.lastY;
    if (Math.hypot(dx, dy) < 2) return;
    const perSecond = 1000 / Math.max(8, event.timeStamp - sketch.time);
    sketch.vx = Math.max(-480, Math.min(480, dx * perSecond));
    sketch.vy = Math.max(-480, Math.min(480, dy * perSecond));
    sketch.lastX = event.clientX;
    sketch.lastY = event.clientY;
    sketch.time = event.timeStamp;
    const x = event.clientX - sketch.x;
    const y = event.clientY - sketch.y;
    const fit = Math.min(1, 130 / Math.hypot(x, y));
    if (sketch.points.length >= 128) sketch.points = sketch.points.filter((_, i) => i % 2 === 0);
    sketch.points.push([x * fit, y * fit]);
    render(0);
  }

  function end(event) {
    if (!sketch || event.pointerId !== sketch.id) return;
    if (event.type === 'pointerup') {
      extend(event);
      if (sketch.points.length > 1) {
        if (event.timeStamp - sketch.time > 100) sketch.vx = sketch.vy = 0;
        if (motion.matches) {
          const box = drawSurface.getBoundingClientRect();
          still = { points: sketch.points, x: sketch.x - box.left, y: sketch.y - box.top };
        }
        else {
          sketch.x = event.clientX;
          sketch.y = event.clientY;
          released.push(sketch);
          if (released.length > 32) released.shift();
        }
      }
    }
    sketch = undefined;
    render(0);
  }

  if (drawSurface) {
    drawSurface.style.touchAction = 'none';
    drawSurface.addEventListener('pointerdown', begin, options);
    drawSurface.addEventListener('pointermove', extend, options);
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      drawSurface.addEventListener(name, end, options);
    }
    document.addEventListener('scroll', () => { if (still) render(0); }, {
      ...options, capture: true, passive: true
    });
  }
  window.addEventListener('resize', resize, options);
  document.addEventListener('visibilitychange', syncMotion, options);
  motion.addEventListener('change', syncMotion, options);
  resize();
  syncMotion();
  return function stopSnowfold() {
    if (disposed) return;
    disposed = true;
    listeners.abort();
    cancelAnimationFrame(frame);
    if (drawSurface) {
      if (sketch && drawSurface.hasPointerCapture(sketch.id)) drawSurface.releasePointerCapture(sketch.id);
      drawSurface.style.touchAction = previousTouchAction;
    }
    canvas.remove();
  };
}
