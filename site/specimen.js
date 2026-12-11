// A static dendrite study for the empty sketchpad. All artwork stays in the demo.
export function drawSpecimen(canvas, showCrystal) {
  const { width, height } = canvas.getBoundingClientRect();
  const dpi = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpi);
  canvas.height = Math.round(height * dpi);
  const ctx = canvas.getContext('2d');
  if (!ctx || !width || !height) return;
  ctx.scale(dpi, dpi);
  const radius = Math.min(width * 0.44, height * 0.435);
  ctx.translate(width / 2, height / 2);
  const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, radius * 1.6);
  halo.addColorStop(0, '#305663');
  halo.addColorStop(0.65, '#1b3945');
  halo.addColorStop(1, '#0c222c');
  ctx.fillStyle = halo;
  ctx.fillRect(-width / 2, -height / 2, width, height);

  let state = 31;
  const noise = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  for (let n = 0; n < 3200; n++) {
    ctx.fillStyle = `rgba(207,232,229,${noise() * 0.22})`;
    ctx.fillRect((noise() - 0.5) * width, (noise() - 0.5) * height, 0.8, 0.8);
  }
  ctx.strokeStyle = '#91c1c128';
  ctx.lineWidth = 0.65;
  ctx.setLineDash([2, 5]);
  for (const ring of [0.56, 1.06]) {
    ctx.beginPath();
    ctx.arc(0, 0, radius * ring, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  for (let i = 0; i < 60; i++) {
    ctx.save();
    ctx.rotate(i * Math.PI / 30);
    ctx.fillStyle = i % 5 ? '#81b0b14a' : '#a6cccc80';
    ctx.fillRect(-0.45, -radius * 1.1, 0.9, i % 5 ? 2 : 5);
    ctx.restore();
  }
  if (!showCrystal) return;

  // Two contrasting faces on each rib give the dendrite an etched-ice texture.
  const rib = (length, base) => {
    ctx.beginPath();
    ctx.moveTo(-base, 0);
    ctx.lineTo(0, -length);
    ctx.lineTo(base, -length * 0.26);
    ctx.lineTo(base * 0.6, 0);
    ctx.closePath();
    ctx.fillStyle = '#88b9c6';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -length);
    ctx.lineTo(-base, -length * 0.2);
    ctx.closePath();
    ctx.fillStyle = '#e1faf7';
    ctx.fill();
  };
  ctx.scale(radius, radius);
  ctx.rotate(-0.24);
  for (let arm = 0; arm < 6; arm++) {
    rib(1, 0.034);
    for (let i = 0; i < 19; i++) {
      const position = 0.13 + i * 0.044;
      const length = (1 - position) * (0.27 + 0.28 * Math.abs(Math.sin(i * 0.58)));
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(0, -position);
        ctx.rotate(side * Math.PI / 3.15);
        rib(length, 0.008 + length * 0.032);
        for (let j = 1; j < 6; j++) {
          ctx.save();
          ctx.translate(0, -length * j / 6.5);
          ctx.rotate(-side * Math.PI / 3);
          rib(length * (1 - j / 7) * 0.38, 0.006);
          ctx.restore();
        }
        ctx.restore();
      }
    }
    ctx.rotate(Math.PI / 3);
  }
}
