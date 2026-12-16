// Simulación Científica 3D — Ejemplo base sobre fondo oscuro de laboratorio (sin cocina caricaturesca).
import * as THREE from 'three';
import { clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { label, pill, warning } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * 1080, (1 - v.y) / 2 * 1920]; }

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const LABLOOK = { aperture: 0.002, maxblur: 0.008, bloom: 0.35, bloomThreshold: 0.55, vignette: 0.45, warm: -0.02 };
  const XLOOK = { aperture: 0.0014, bloom: 0.5, bloomThreshold: 0.45, vignette: 0.45 };
  const VLOOK = { aperture: 0.004, maxblur: 0.01, bloom: 0.5, bloomThreshold: 0.5, focus: 3.2 };

  const LAB = SETS.darkLab(E);
  const hero = new Human({ shirt: '#1E3A5F', pants: '#131C2E', hair: '#231A15', iris: '#463124' });
  LAB.scene.add(hero.group);

  const X = SETS.xrayStage(E);
  const xh = new Human({ face: false });
  const xmat = SETS.xrayMaterial('#4FD1E8', 0.9);
  xh.setAllMaterial(xmat);
  const I = SETS.insides();
  xh.spine.add(I.group);
  const B = SETS.brainOrgan();
  xh.head.add(B.group);
  X.scene.add(xh.group);

  const VS = SETS.vessel(E);
  const CYAN = new THREE.Color('#4FD1E8'), RED = new THREE.Color('#FF3B3B');
  const chest = (h, k) => h.parts[0].scale.set(1 + 0.03 * k, 1 + 0.012 * k, 1 + 0.08 * k);
  const lungs = (k) => I.lungs.forEach((l) => l.scale.set(1 + 0.14 * k, 1 + 0.1 * k, 1 + 0.14 * k));
  const reset = () => { hero.pose({}); chest(hero, 0); xh.pose({}); chest(xh, 0); lungs(0); I.heart.scale.setScalar(1); xmat.uniforms.uCol.value.copy(CYAN); B.update(0, { pfc: 0.5 }); };

  // S01 · Dark lab intro
  { const st = cut(0);
    add({ id: 'S01', at: st, note: 'dark lab figure inhaling', draw(lt, d, t, blit) {
      reset(); const k = eo(seg(lt, 0.1, 1.0));
      hero.pose({ head: [-5 * k, 4, 0], lid: -0.25 * k }); chest(hero, k);
      cam.position.copy(lerpV(V3(0.45, 1.65, 1.35), V3(0.25, 1.62, 0.92), eio(lt / d))); cam.lookAt(0, 1.56, 0);
      E.render(LAB.scene, cam, { ...LABLOOK, focus: cam.position.distanceTo(V3(0, 1.56, 0)) }); blit();
    } });
    cue(st + 0.1, 'inhale', { dur: 0.9 }); }

  // S02 · X-ray lungs full
  { const st = cut(1);
    add({ id: 'S02', at: st, note: 'x-ray lungs inflated', draw(lt, d, t, blit) {
      reset(); lungs(1 + Math.sin(lt * 3) * 0.05); chest(xh, 1);
      cam.position.copy(lerpV(V3(0.55, 1.5, 1.5), V3(0.28, 1.42, 1.05), eio(lt / d))); cam.lookAt(0, 1.35, 0);
      E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(V3(0, 1.35, 0)) }); blit();
      label('PULMONES: 100%', 540, 340, ...screen(V3(0.08, 1.42, 0.05), cam), eob(seg(lt, 0.2, 0.45)));
    } });
    cue(st, 'whoosh'); }

  // S03 · Blood vessel macro CO2 rise
  { const st = cut(2);
    add({ id: 'S03', at: st, note: 'blood vessel CO2 bubbles rising', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); VS.update(t, -lt * 1.4, 0.2 + 0.8 * k, 0.5 * k);
      cam.position.set(Math.sin(lt) * 0.1, 0, -lt * 1.4); cam.lookAt(0.1, -0.05, -lt * 1.4 - 5);
      E.render(VS.scene, cam, VLOOK); blit();
      pill('CO₂ EN SANGRE ↑', 540, 330, eob(seg(lt, 0.15, 0.4)), '#FFD43B');
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'bubbles', { dur: Math.max(1, cut(3) - st) }); }

  // S04 · Brain alarm red
  { const st = cut(3);
    add({ id: 'S04', at: st, note: 'x-ray brain red CO2 alarm', draw(lt, d, t, blit) {
      reset(); const p = 0.5 + 0.5 * Math.sin(lt * 8); xmat.uniforms.uCol.value.copy(CYAN).lerp(RED, 0.6 + 0.4 * p);
      B.update(t, { pfc: 0.2, amyg: 0.7 + 0.3 * p });
      cam.position.copy(lerpV(V3(-0.35, 1.74, 0.72), V3(-0.18, 1.72, 0.52), eio(lt / d))); cam.lookAt(0, 1.71, 0);
      E.render(X.scene, cam, { ...XLOOK, bloom: 0.7, focus: cam.position.distanceTo(V3(0, 1.71, 0)) }); blit();
      pill('ALARMA DE CO₂', 540, 330, eob(seg(lt, 0.15, 0.4)), '#FF5A5A');
    } });
    cue(st, 'whoosh'); cue(st + 0.15, 'alarm', { dur: Math.max(1, cut(4) - st - 0.15) }); }

  // S05 · Heart slows down
  { const st = cut(4);
    add({ id: 'S05', at: st, note: 'heart close-up slowing down', draw(lt, d, t, blit) {
      reset(); const p = Math.exp(-((lt % 0.9) * 8)); I.heart.scale.setScalar(1 + p * 0.16);
      const H0 = V3(0.025, 1.41, 0.07); cam.position.copy(lerpV(V3(0.24, 1.48, 0.62), V3(0.12, 1.44, 0.44), eio(lt / d))); cam.lookAt(H0);
      E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(H0) }); blit();
      pill('PULSO ↓', 540, 330, eob(seg(lt, 0.15, 0.4)), '#FF8A8A');
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'heartbeat'); cue(st + 1.1, 'heartbeat'); }

  // S06 · Dark lab closing with warning
  { const st = cut(5);
    add({ id: 'S06', at: st, note: 'dark lab warning closing', draw(lt, d, t, blit) {
      reset(); hero.pose({ head: [-2, 0, 0] });
      cam.position.copy(lerpV(V3(0, 1.56, 1.25), V3(0.05, 1.58, 0.95), eio(lt / d))); cam.lookAt(0, 1.52, 0);
      E.render(LAB.scene, cam, { ...LABLOOK, focus: cam.position.distanceTo(V3(0, 1.52, 0)) }); blit();
      warning(540, 1180, eob(seg(lt, 0.2, 0.5)) * 0.8);
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slam', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
