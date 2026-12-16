// Futurismo y Tecnología — Kit visual oscuro con acentos en blanco, azul eléctrico y cian técnico.
import { ctx, W, H, TAU, clamp, lerp, rnd, rr, circle } from './lib.js';

export const TCOL = {
  bg: '#050912',
  bg2: '#0B1324',
  panel: 'rgba(13, 23, 42, 0.86)',
  white: '#F8FAFC',
  blue: '#3B82F6',
  cyan: '#22D3EE',
  slate: '#94A3B8',
  grid: 'rgba(59, 130, 246, 0.12)',
  alert: '#FF4D5A',
};

/** Fondo minimalista oscuro con cuadrícula de ingeniería y escaneo suave */
export function techBg(t = 0) {
  const gr = ctx.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#091224');
  gr.addColorStop(0.55, TCOL.bg);
  gr.addColorStop(1, '#020409');
  ctx.fillStyle = gr;
  ctx.fillRect(-300, -300, W + 600, H + 600);

  // Cuadrícula técnica animada sutilmente
  const step = 90, offY = (t * 18) % step;
  ctx.strokeStyle = TCOL.grid;
  ctx.lineWidth = 1.5;
  for (let x = -180; x <= W + 180; x += step) {
    ctx.beginPath(); ctx.moveTo(x, -200); ctx.lineTo(x, H + 200); ctx.stroke();
  }
  for (let y = -180 + offY; y <= H + 200; y += step) {
    ctx.beginPath(); ctx.moveTo(-200, y); ctx.lineTo(W + 200, y); ctx.stroke();
  }

  // Halo radial azul/cian suave en el centro visual
  const rad = ctx.createRadialGradient(540, 760, 40, 540, 760, 620);
  rad.addColorStop(0, 'rgba(34, 211, 238, 0.13)');
  rad.addColorStop(0.5, 'rgba(59, 130, 246, 0.06)');
  rad.addColorStop(1, 'rgba(5, 9, 18, 0)');
  ctx.fillStyle = rad;
  ctx.fillRect(-300, -300, W + 600, H + 600);
}

/** Marco HUD minimalista en esquinas + cabecera de telemetría */
export function hudFrame(title = 'SIMULACIÓN', status = 'ACTIVO', t = 0) {
  ctx.save();
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
  ctx.lineWidth = 3;
  const m = 58, L = 46;
  const corners = [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]];
  corners.forEach(([x, y, dx, dy]) => {
    ctx.beginPath(); ctx.moveTo(x, y + dy * L); ctx.lineTo(x, y); ctx.lineTo(x + dx * L, y); ctx.stroke();
  });
  ctx.font = '800 30px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = TCOL.slate;
  ctx.fillText(title.toUpperCase(), 92, 128);
  const pulse = 0.55 + 0.45 * Math.sin(t * 6);
  circle(W - 255, 128, 8, `rgba(34, 211, 238, ${pulse})`);
  ctx.textAlign = 'right'; ctx.fillStyle = TCOL.cyan;
  ctx.fillText(status.toUpperCase(), W - 92, 128);
  ctx.restore();
}

/** Red neuronal animada con pulsos eléctricos en azul y cian */
export function neuralNet(x = 540, y = 760, s = 1, t = 0, pulse = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const layers = [4, 6, 6, 4];
  const xs = [-310, -105, 105, 310];
  const nodes = layers.map((n, li) => {
    const arr = [];
    for (let i = 0; i < n; i++) arr.push([xs[li], (i - (n - 1) / 2) * 118]);
    return arr;
  });
  for (let l = 0; l < nodes.length - 1; l++) {
    nodes[l].forEach(([x1, y1], i) => {
      nodes[l + 1].forEach(([x2, y2], j) => {
        const w = 0.14 + 0.25 * Math.max(0, Math.sin(t * (2.5 + pulse * 3) + i * 1.3 + j * 0.9 - l));
        ctx.strokeStyle = `rgba(59, 130, 246, ${w})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        const u = ((t * (0.45 + 0.45 * pulse) + (i * 0.23 + j * 0.17 + l * 0.31)) % 1 + 1) % 1;
        if ((i + j) % 3 === 0) {
          circle(lerp(x1, x2, u), lerp(y1, y2, u), 5, TCOL.cyan);
        }
      });
    });
  }
  nodes.forEach((layer, li) => {
    layer.forEach(([nx, ny], i) => {
      const glow = 0.5 + 0.5 * Math.sin(t * 4 + li + i);
      circle(nx, ny, 22 + glow * 5, 'rgba(34, 211, 238, 0.18)');
      circle(nx, ny, 14, TCOL.bg2);
      ctx.strokeStyle = glow > 0.65 ? TCOL.cyan : TCOL.white;
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(nx, ny, 14, 0, TAU); ctx.stroke();
    });
  });
  ctx.restore();
}

/** Núcleo de procesador / chip cuántico animado */
export function chipCore(x = 540, y = 760, s = 1, t = 0, load = 0.7) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const pins = 9;
  for (let i = 0; i < pins; i++) {
    const o = (i - (pins - 1) / 2) * 44;
    ctx.strokeStyle = i % 2 ? TCOL.blue : TCOL.cyan;
    ctx.lineWidth = 5;
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(o, dir * 210); ctx.lineTo(o, dir * 285); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(dir * 210, o); ctx.lineTo(dir * 285, o); ctx.stroke();
    }
  }
  rr(-210, -210, 420, 420, 34); ctx.fillStyle = TCOL.bg2; ctx.fill();
  ctx.strokeStyle = TCOL.blue; ctx.lineWidth = 5; ctx.stroke();
  rr(-145, -145, 290, 290, 22); ctx.fillStyle = '#071122'; ctx.fill();
  ctx.strokeStyle = TCOL.cyan; ctx.lineWidth = 3.5; ctx.stroke();

  const pulse = 0.5 + 0.5 * Math.sin(t * (4 + load * 6));
  ctx.shadowColor = TCOL.cyan; ctx.shadowBlur = 24 * load;
  ctx.strokeStyle = TCOL.white; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 0, 74 + pulse * 10, t, t + Math.PI * 1.45); ctx.stroke();
  ctx.strokeStyle = TCOL.cyan; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(0, 0, 48, -t * 1.4, -t * 1.4 + Math.PI * 1.2); ctx.stroke();
  circle(0, 0, 18 + pulse * 6, TCOL.cyan);
  ctx.shadowBlur = 0;
  ctx.restore();
}

/** Gráfica de onda / señal técnica en vivo */
export function waveGraph(x = 120, y = 560, w = 840, h = 360, t = 0, label = 'SEÑAL', freq = 1) {
  ctx.save();
  rr(x, y, w, h, 24); ctx.fillStyle = TCOL.panel; ctx.fill();
  ctx.strokeStyle = 'rgba(59, 130, 246, 0.35)'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)'; ctx.lineWidth = 1.5;
  for (let i = 1; i < 4; i++) { const gy = y + (h * i) / 4; ctx.beginPath(); ctx.moveTo(x + 24, gy); ctx.lineTo(x + w - 24, gy); ctx.stroke(); }
  ctx.beginPath();
  for (let i = 0; i <= 120; i++) {
    const u = i / 120, px = x + 28 + u * (w - 56);
    const amp = Math.sin(u * Math.PI) * (h * 0.33);
    const py = y + h / 2 + Math.sin(u * TAU * (2.5 * freq) - t * 5.2) * amp + Math.cos(u * TAU * 6 + t * 3) * (amp * 0.25);
    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.shadowColor = TCOL.cyan; ctx.shadowBlur = 14;
  ctx.strokeStyle = TCOL.cyan; ctx.lineWidth = 6; ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.font = '800 32px Inter'; ctx.fillStyle = TCOL.white; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.fillText(label.toUpperCase(), x + 32, y + 26);
  ctx.restore();
}

/** Barras de métricas animadas: items = [{ label, value, display, accent }] */
export function dataBars(items, x = 120, y = 500, w = 840, h = 640, p = 1) {
  const maxVal = Math.max(...items.map((it) => it.value), 1);
  const rowH = h / items.length, bh = Math.min(54, rowH * 0.38);
  ctx.save();
  items.forEach((it, i) => {
    const ry = y + i * rowH;
    const f = clamp(p * items.length - i * 0.35);
    const bw = Math.max(12, (it.value / maxVal) * (w - 160) * f);
    ctx.font = '800 36px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
    ctx.fillStyle = TCOL.white; ctx.fillText(it.label, x, ry + rowH * 0.38);
    rr(x, ry + rowH * 0.44, w - 160, bh, 12); ctx.fillStyle = 'rgba(30, 41, 59, 0.7)'; ctx.fill();
    rr(x, ry + rowH * 0.44, bw, bh, 12); ctx.fillStyle = it.accent ? TCOL.cyan : TCOL.blue; ctx.fill();
    ctx.font = '900 38px Inter'; ctx.textBaseline = 'middle';
    ctx.fillStyle = it.accent ? TCOL.cyan : TCOL.white;
    ctx.fillText(it.display ?? String(it.value), x + bw + 18, ry + rowH * 0.44 + bh / 2);
  });
  ctx.restore();
}

/** Simulación orbital / cuántica minimalista */
export function orbitSim(x = 540, y = 760, r = 280, t = 0, rings = 3) {
  ctx.save(); ctx.translate(x, y);
  circle(0, 0, 42, TCOL.blue);
  circle(0, 0, 24, TCOL.white);
  for (let i = 0; i < rings; i++) {
    const rrI = r * (0.45 + (i / rings) * 0.65);
    ctx.save(); ctx.rotate(i * 0.9 + t * 0.15);
    ctx.strokeStyle = i === rings - 1 ? 'rgba(34,211,238,0.65)' : 'rgba(59,130,246,0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, 0, rrI, rrI * 0.42, 0, 0, TAU); ctx.stroke();
    const ang = t * (1.2 + i * 0.55) + i * 2.1;
    circle(Math.cos(ang) * rrI, Math.sin(ang) * rrI * 0.42, 13, i === 0 ? TCOL.white : TCOL.cyan);
    ctx.restore();
  }
  ctx.restore();
}

/** Esfera wireframe técnica (telecomunicaciones, redes globales, satélites) */
export function globeGrid(x = 540, y = 760, r = 270, t = 0) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = 'rgba(59, 130, 246, 0.45)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
  for (let i = -2; i <= 2; i++) {
    const ry = r * Math.cos(i * 0.45), y0 = r * Math.sin(i * 0.45);
    ctx.beginPath(); ctx.ellipse(0, y0, ry, ry * 0.22, 0, 0, TAU); ctx.stroke();
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI + t * 0.35;
    ctx.strokeStyle = i % 2 ? 'rgba(34, 211, 238, 0.55)' : 'rgba(59, 130, 246, 0.35)';
    ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(Math.cos(a)) * r, r, 0, 0, TAU); ctx.stroke();
  }
  ctx.restore();
}

/** Consola técnica limpia con líneas que se escriben con p (0..1) */
export function terminalBox(lines, x = 110, y = 520, w = 860, p = 1) {
  const h = 110 + lines.length * 64;
  ctx.save();
  rr(x, y, w, h, 22); ctx.fillStyle = TCOL.panel; ctx.fill();
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.font = '800 34px monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const totalChars = lines.reduce((a, s) => a + s.length, 0);
  let budget = Math.floor(totalChars * clamp(p));
  lines.forEach((ln, i) => {
    const take = Math.max(0, Math.min(ln.length, budget));
    budget -= ln.length;
    if (take <= 0) return;
    ctx.fillStyle = ln.startsWith('>') ? TCOL.cyan : TCOL.white;
    ctx.fillText(ln.slice(0, take), x + 40, y + 72 + i * 64);
  });
  ctx.restore();
}

/** Pastilla técnica flotante */
export function techPill(text, x = 540, y = 310, sc = 1, accent = TCOL.cyan) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.font = '900 50px Inter';
  const w = ctx.measureText(text).width + 72;
  rr(-w / 2, -44, w, 88, 44); ctx.fillStyle = TCOL.panel; ctx.fill();
  ctx.strokeStyle = accent; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = accent; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 3);
  ctx.restore();
}

/** Etiqueta técnica con línea guía */
export function techCallout(text, x, y, tx, ty, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(sc);
  ctx.strokeStyle = TCOL.cyan; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.stroke();
  circle(tx, ty, 9, TCOL.cyan);
  techPill(text, x, y, sc, TCOL.white);
  ctx.restore();
}

/** Alerta crítica en rojo */
export function alertBadge(text, x = 540, y = 310, sc = 1) {
  techPill(text, x, y, sc, TCOL.alert);
}
