// TEMA #1: ¿QUÉ LE PASA A TU CUERPO DURANTE LOS PRIMEROS 60 SEGUNDOS SI TE CAE UN RAYO?
// Estilo: Simulación Científica 3D (fondo oscuro de laboratorio, rayos X cian, macro partículas/neuronas).
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { label, pill, warning } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

/** Electrocardiograma limpio en 2D para mostrar latido -> paro cardíaco -> recuperación */
function ecgStrip(t, mode, x = 540, y = 1210, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  const w = 680, h = 110;
  ctx.fillStyle = 'rgba(8, 14, 24, 0.84)';
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 24); ctx.fill();
  ctx.strokeStyle = mode === 'flat' ? 'rgba(255,75,75,0.6)' : 'rgba(79,209,232,0.5)';
  ctx.lineWidth = 3; ctx.stroke();

  ctx.beginPath();
  for (let i = 0; i <= 140; i++) {
    const u = i / 140, px = -w / 2 + 28 + u * (w - 56);
    let dy = 0;
    if (mode === 'fibril') {
      dy = Math.sin(u * 48 + t * 22) * 14 + Math.cos(u * 82 - t * 17) * 9;
    } else if (mode === 'normal') {
      const ph = ((u * 2.8 - t * 1.1) % 1 + 1) % 1;
      if (ph > 0.42 && ph < 0.47) dy = 10;
      else if (ph >= 0.47 && ph < 0.51) dy = -34;
      else if (ph >= 0.51 && ph < 0.55) dy = 16;
      else if (ph >= 0.62 && ph < 0.72) dy = -8 * Math.sin(((ph - 0.62) / 0.1) * Math.PI);
    }
    i === 0 ? ctx.moveTo(px, dy) : ctx.lineTo(px, dy);
  }
  ctx.strokeStyle = mode === 'flat' ? '#FF4D5A' : mode === 'fibril' ? '#FFD43B' : '#7CF29A';
  ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.restore();
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const LABLOOK = { aperture: 0.002, maxblur: 0.008, bloom: 0.34, bloomThreshold: 0.68, vignette: 0.45, warm: -0.02 };
  const XLOOK = { aperture: 0.0014, bloom: 0.34, bloomThreshold: 0.66, vignette: 0.45 };
  const NLOOK = { aperture: 0.0035, maxblur: 0.008, bloom: 0.38, bloomThreshold: 0.62, focus: 3.6 };

  // ── 3D scientific worlds on dark studio backgrounds ────────────────────
  // 1) Dark laboratory studio + figure + overhead lightning bolt
  const LAB = SETS.darkLab(E);
  const hero = new Human({ shirt: '#1E3A5F', pants: '#131C2E', hair: '#231A15', iris: '#463124' });
  LAB.scene.add(hero.group);
  const LAB_BOLT = SETS.lightningArcs();
  LAB.scene.add(LAB_BOLT.group);

  // 2) X-ray stage + cyan translucent anatomy + skeleton/organs + 3D brain + flashover arcs
  const X = SETS.xrayStage(E);
  const xh = new Human({ face: false });
  const xmat = SETS.xrayMaterial('#3CC4E2', 0.72);
  xh.setAllMaterial(xmat);
  const I = SETS.insides();
  xh.spine.add(I.group);
  const B = SETS.brainOrgan();
  xh.head.add(B.group);
  const X_BOLT = SETS.lightningArcs();
  X.scene.add(xh.group, X_BOLT.group);

  // 3) Macro physics plasma chamber (30,000 °C) & macro neural network
  const PC = SETS.physicsChamber(E);
  const NM = SETS.neuralMacro(E);

  const CYAN = new THREE.Color('#3CC4E2'), RED = new THREE.Color('#FF3B3B'), GREEN = new THREE.Color('#5CE69A'), DARKHEART = new THREE.Color('#5A1018'), BRIGHTHEART = new THREE.Color('#E62038');
  const chest = (h, k) => h.parts[0].scale.set(1 + 0.028 * k, 1 + 0.012 * k, 1 + 0.07 * k);
  const lungs = (k, op = 0.42) => I.lungs.forEach((l) => { l.scale.set(1 + 0.14 * k, 1 + 0.1 * k, 1 + 0.14 * k); l.material.opacity = op; });
  const reset = () => {
    hero.pose({}); chest(hero, 0);
    xh.pose({}); chest(xh, 0); lungs(0.4, 0.42);
    I.heart.scale.setScalar(1);
    I.heart.material.color.copy(BRIGHTHEART);
    I.heart.material.emissive.copy(BRIGHTHEART);
    I.heart.material.emissiveIntensity = 0.25;
    xmat.uniforms.uCol.value.copy(CYAN);
    xmat.uniforms.uS.value = 0.72;
    B.update(0, { wash: 0, pfc: 0.45, amyg: 0, waste: 0 });
    LAB_BOLT.update(0, { strike: 0, flashover: 0 });
    X_BOLT.update(0, { strike: 0, flashover: 0 });
  };

  // S01 · HOOK: dark lab figure — dramatic 3D lightning strike on "segundos" -> "rayo"
  {
    const st = cut(0), hit = Math.max(1.4, Wd('segundos', 0) - st);
    add({
      id: 'S01', at: st, note: 'dark lab figure: sudden 3D lightning bolt impact',
      draw(lt, d, t, blit) {
        reset();
        const flash = seg(lt, hit, hit + 0.12) * (1 - 0.25 * seg(lt, hit + 0.6, d));
        const recoil = eo(seg(lt, hit, hit + 0.25));
        hero.pose({
          head: [-6 * recoil, 4, Math.sin(lt * 35) * 2.2 * flash],
          spine: [-4 * recoil, 0, Math.sin(lt * 28) * 1.4 * flash],
          shL: [10 * recoil, 0, 8 + 10 * recoil], shR: [10 * recoil, 0, 8 + 10 * recoil],
          lid: lerp(0, -0.35, recoil),
        });
        LAB_BOLT.update(t, { strike: flash, flashover: flash * 0.9 });
        const shake = flash * 0.025 * Math.sin(lt * 60);
        cam.position.copy(lerpV(V3(0.52, 1.52, 2.75), V3(0.24, 1.48, 2.25), eio(lt / d)));
        cam.position.x += shake;
        cam.lookAt(0, 1.34, 0);
        E.render(LAB.scene, cam, { ...LABLOOK, bloom: 0.24 + 0.14 * flash, exposure: 1.0, focus: cam.position.distanceTo(V3(0, 1.34, 0)) });
        blit();
        if (lt >= hit && lt < hit + 0.14) {
          ctx.fillStyle = `rgba(180, 242, 255, ${(1 - (lt - hit) / 0.14) * 0.32})`;
          ctx.fillRect(0, 0, W, H);
        }
        pill('PRIMEROS 60s', 540, 260, eob(seg(lt, 0.3, 0.6)), '#FFD43B', 'rgba(8,14,24,0.88)', 64);
      },
    });
    cue(st, 'whoosh');
    cue(st + hit, 'slam', { gain: 1.0 });
    cue(st + hit + 0.05, 'sizzle', { dur: 0.9, gain: 0.8 });
  }

  // S02 · FLASHOVER: x-ray full body with crisp 30,000 A electric arcs racing across outer skin
  {
    const st = cut(1);
    add({
      id: 'S02', at: st, note: 'x-ray full body: 30,000 A external flashover arcs',
      draw(lt, d, t, blit) {
        reset();
        xmat.uniforms.uCol.value.copy(CYAN);
        xmat.uniforms.uS.value = 0.62;
        B.update(t, { pfc: 0.55, wash: 0.4, flowPhase: t * 3.0 });
        X_BOLT.update(t, { strike: 0.85 * (1 - seg(lt, 2.2, d)), flashover: 1.0 });
        xh.pose({ head: [-3, Math.sin(lt * 3) * 5, 0], shL: [6, 0, 14], shR: [6, 0, 14] });
        const ang = lerp(-0.45, 0.45, eio(lt / d));
        cam.position.set(Math.sin(ang) * 2.25, lerp(1.38, 1.48, lt / d), Math.cos(ang) * 2.25);
        cam.lookAt(0, 1.18, 0);
        E.render(X.scene, cam, { ...XLOOK, bloom: 0.36, bloomThreshold: 0.68, focus: cam.position.distanceTo(V3(0, 1.18, 0)) });
        blit();
        pill('30,000 AMPERIOS', 540, 260, eob(seg(lt, 0.12, 0.38)), '#4FD1E8', 'rgba(8,14,24,0.88)', 64);
        const [lx, ly] = screen(V3(0.24, 1.32, 0.04), cam);
        label('EFECTO SUPERFICIAL', 540, 1180, lx, ly, eob(seg(lt, 0.45, 0.72)));
      },
    });
    cue(st, 'whoosh');
    cue(st + 0.08, 'sizzle', { dur: Math.max(1.2, cut(2) - st - 0.1), gain: 0.75 });
  }

  // S03 · SUPERHEATED PLASMA: 30,000 °C — 5x hotter than the Sun's surface (physicsChamber)
  {
    const st = cut(2);
    add({
      id: 'S03', at: st, note: '3D plasma physics chamber: 30,000 C (5x Sun heat)',
      draw(lt, d, t, blit) {
        const k = eo(clamp(lt / (d * 0.75)));
        PC.update(t * 1.4, lerp(0.25, 1.0, k));
        const ang = lerp(0.1, 0.95, eio(lt / d));
        const r = lerp(3.2, 2.35, eio(lt / d));
        cam.position.set(Math.sin(ang) * r, lerp(0.35, -0.1, lt / d), Math.cos(ang) * r);
        cam.lookAt(0, 0, 0);
        E.render(PC.scene, cam, { aperture: 0.0025, bloom: 0.30, bloomThreshold: 0.72, vignette: 0.45, focus: r });
        blit();
        pill('30,000 °C · 5× EL SOL', 540, 260, eob(seg(lt, 0.15, 0.42)), '#FF6B4A', 'rgba(8,14,24,0.88)', 60);
      },
    });
    cue(st, 'whoosh');
    cue(st + 0.12, 'thud', { gain: 0.7 });
  }

  // S04 · NERVOUS SYSTEM OVERLOAD: macro neural network flashes electric cyan then freezes (zero toxins)
  {
    const st = cut(3), blk = Math.max(0.35, Wd('bloquea', 3) - st);
    add({
      id: 'S04', at: st, note: 'macro neural axons: electric spike then sudden freeze',
      draw(lt, d, t, blit) {
        const drop = eo(seg(lt, blk - 0.1, blk + 0.55));
        const pulseAmt = lerp(1.0, 0.06, drop);
        const cz = -lt * lerp(1.6, 0.25, drop);
        NM.update(t * (1 - 0.75 * drop), cz, 0.0, pulseAmt);
        cam.position.set(Math.sin(lt * 1.2) * 0.1, Math.cos(lt * 0.9) * 0.08, cz);
        cam.lookAt(0.05, -0.04, cz - 5);
        E.render(NM.scene, cam, { ...NLOOK, bloom: lerp(0.55, 0.18, drop) });
        blit();
        pill(lt < blk ? 'SOBRECARGA ELÉCTRICA' : 'SISTEMA BLOQUEADO', 540, 260, eob(seg(lt, 0.12, 0.36)), lt < blk ? '#4FD1E8' : '#FF5A5A', 'rgba(8,14,24,0.88)', 56);
      },
    });
    cue(st, 'whoosh');
    cue(st + blk, 'slam', { gain: 0.65 });
  }

  // S05 · CARDIAC ARREST & BREATHING STOP: crisp 3D heart inside subtle x-ray chest + ECG flatline
  {
    const st = cut(4), stopAt = Math.max(0.4, Wd('corazón', 4) - st + 0.15);
    add({
      id: 'S05', at: st, note: 'x-ray chest close-up: heart fibrillation -> sudden cardiac arrest',
      draw(lt, d, t, blit) {
        reset();
        const stopped = lt >= stopAt;
        const stopK = eo(seg(lt, stopAt - 0.05, stopAt + 0.35));
        const beat = stopped ? 0 : Math.abs(Math.sin(lt * 24)) * 0.2;
        I.heart.scale.setScalar(1 + beat);
        I.heart.material.color.copy(BRIGHTHEART).lerp(DARKHEART, stopK);
        I.heart.material.emissive.copy(BRIGHTHEART).lerp(DARKHEART, stopK);
        I.heart.material.emissiveIntensity = stopped ? 0.12 : 0.45 + beat * 1.8;
        lungs(stopped ? 0.1 : 0.45 + Math.sin(lt * 7) * 0.12, 0.16);
        xmat.uniforms.uCol.value.copy(CYAN).lerp(RED, stopK * 0.85);
        xmat.uniforms.uS.value = 0.42;
        const H0 = V3(0.025, 1.38, 0.05);
        cam.position.copy(lerpV(V3(0.32, 1.44, 0.82), V3(0.14, 1.40, 0.58), eio(lt / d)));
        cam.lookAt(H0);
        E.render(X.scene, cam, { ...XLOOK, bloom: 0.28, bloomThreshold: 0.72, focus: cam.position.distanceTo(H0) });
        blit();
        pill(stopped ? 'PARO CARDÍACO' : 'ARRITMIA CRÍTICA', 540, 260, eob(seg(lt, 0.12, 0.36)), '#FF4D5A', 'rgba(8,14,24,0.88)', 62);
        ecgStrip(t, stopped ? 'flat' : 'fibril', 540, 1210, eob(seg(lt, 0.18, 0.42)));
      },
    });
    cue(st, 'whoosh');
    cue(st + 0.15, 'heartbeat', { gain: 0.9 });
    cue(st + 0.55, 'heartbeat', { gain: 0.9 });
    cue(st + stopAt, 'alarm', { dur: Math.max(0.8, cut(5) - st - stopAt), gain: 0.75 });
  }

  // S06 · SURVIVAL TWIST: x-ray shifts from red alarm back to crisp healthy cyan — 90% SOBREVIVE
  {
    const st = cut(5);
    add({
      id: 'S06', at: st, note: 'x-ray recovery glow: 90% survival stat',
      draw(lt, d, t, blit) {
        reset();
        const k = eio(seg(lt, 0.05, 1.1));
        xmat.uniforms.uCol.value.copy(RED).lerp(CYAN, k);
        xmat.uniforms.uS.value = 0.65;
        const pulse = Math.exp(-(((lt % 0.85) * 8)));
        I.heart.scale.setScalar(1 + pulse * 0.16 * k);
        I.heart.material.emissiveIntensity = 0.25 + pulse * 0.85 * k;
        lungs(0.4 + 0.4 * (0.5 - 0.5 * Math.cos(lt * 2.8)) * k, 0.32);
        B.update(t, { wash: 0.55 * k, pfc: 0.2 + 0.55 * k, amyg: 0.45 * (1 - k), flowPhase: t });
        cam.position.copy(lerpV(V3(-0.42, 1.5, 1.55), V3(0.08, 1.48, 1.25), eio(lt / d)));
        cam.lookAt(0, 1.42, 0);
        E.render(X.scene, cam, { ...XLOOK, bloom: 0.32, bloomThreshold: 0.68, focus: cam.position.distanceTo(V3(0, 1.42, 0)) });
        blit();
        const pct = Math.round(lerp(10, 90, eo(seg(lt, 0.12, 1.1))));
        pill(`${pct}% SOBREVIVE`, 540, 260, eob(seg(lt, 0.12, 0.38)), '#7CF29A', 'rgba(8,14,24,0.88)', 70);
      },
    });
    cue(st, 'whoosh');
    cue(st + 0.35, 'sparkle', { dur: 1.0, gain: 0.75 });
    cue(st + 0.8, 'heartbeat', { gain: 0.75 });
  }

  // S07 · CLOSING: crisp 3D brain inside x-ray skull restored + steady green ECG
  {
    const st = cut(6);
    add({
      id: 'S07', at: st, note: 'x-ray skull & brain restored + steady normal ECG',
      draw(lt, d, t, blit) {
        reset();
        const glow = eo(seg(lt, 0.08, 0.9));
        xmat.uniforms.uCol.value.copy(CYAN).lerp(GREEN, 0.22 * glow);
        xmat.uniforms.uS.value = 0.62;
        B.update(t, { wash: 0.65 * glow, pfc: 0.25 + 0.4 * glow, amyg: 0, flowPhase: t * 1.1 });
        xh.pose({ head: [-2 * glow, lerp(-8, 6, eio(lt / d)), 0] });
        cam.position.copy(lerpV(V3(0.24, 1.74, 0.82), V3(-0.08, 1.72, 0.66), eio(lt / d)));
        cam.lookAt(0, 1.71, 0);
        E.render(X.scene, cam, { ...XLOOK, bloom: 0.30, bloomThreshold: 0.7, focus: cam.position.distanceTo(V3(0, 1.71, 0)) });
        blit();
        pill('RCP EN 60s = VIDA ✓', 540, 260, eob(seg(lt, 0.18, 0.45)), '#7CF29A', 'rgba(8,14,24,0.88)', 60);
        ecgStrip(t, 'normal', 540, 1210, eob(seg(lt, 0.2, 0.45)));
      },
    });
    cue(st, 'whoosh');
    cue(st + 0.35, 'heartbeat', { gain: 0.75 });
    cue(st + 1.2, 'heartbeat', { gain: 0.7 });
  }

  return { shots: S, cues: CUES };
}
