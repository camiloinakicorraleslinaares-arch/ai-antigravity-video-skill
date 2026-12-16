// Futurismo y Tecnología — Ejemplo base: mejora recursiva de una IA.
import { clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);

  { const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.08, note: 'neural net awakening + HUD', draw(lt, d, t) {
      K.techBg(t); K.hudFrame('IA · MODO RECURSIVO', 'EN LÍNEA', t);
      K.neuralNet(540, 780, 1.02, t, 0.7);
      K.techPill('AUTO-MEJORA', 540, 310, eob(seg(lt, 0.2, 0.5)));
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'pop'); }

  { const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 760], zoom: 0.07, note: 'chip core v1.0 -> v1.2', draw(lt, d, t) {
      K.techBg(t); K.hudFrame('ITERACIÓN 01', 'COMPILANDO', t);
      K.chipCore(540, 760, 1.08, t, lerp(0.3, 0.7, clamp(lt / d)));
      K.techPill('VELOCIDAD ×1.2', 540, 310, eob(seg(lt, 0.15, 0.45)), '#3B82F6');
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'tock'); }

  { const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 760], zoom: 0.09, note: 'terminal rewriting code + orbital loop', draw(lt, d, t) {
      K.techBg(t); K.hudFrame('CICLO AUTÓNOMO', 'OPTIMIZANDO', t);
      K.terminalBox([
        '> analizando_arquitectura()',
        '> optimizando pesos: +48%',
        '> compilando v2.0 ... OK',
        '> tiempo_restante: 0.4s',
      ], 105, 560, 870, eo(clamp(lt / (d * 0.85))));
      K.techPill('CICLO ×2', 540, 310, eob(seg(lt, 0.15, 0.45)));
    } });
    cue(st, 'whoosh'); cue(st + 0.15, 'slide', { dur: 1.0 }); }

  { const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 760], zoom: 0.1, note: 'exponential bars + signal surge', draw(lt, d, t) {
      K.techBg(t); K.hudFrame('ESCALA EXPONENCIAL', 'ACELERANDO', t);
      K.dataBars([
        { label: 'v1.0 (HUMANO)', value: 14, display: '1×' },
        { label: 'v2.0 (ASISTIDA)', value: 42, display: '10×' },
        { label: 'v5.0 (AUTÓNOMA)', value: 100, display: '10,000×', accent: true },
      ], 110, 520, 860, 560, eio(clamp(lt / Math.min(1.6, d * 0.55))));
      K.techPill('MEJORA EXPONENCIAL', 540, 310, eob(seg(lt, 0.15, 0.45)));
    } });
    cue(st, 'whoosh'); cue(st + 0.4, 'sparkle', { dur: 1.0 }); }

  { const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 760], zoom: 0.11, note: 'singularity orbit + alert badge', draw(lt, d, t) {
      K.techBg(t); K.hudFrame('PUNTO CRÍTICO', 'SINGULARIDAD', t);
      K.orbitSim(540, 780, 310, t * 1.5, 4);
      K.alertBadge('SINGULARIDAD', 540, 310, eob(seg(lt, 0.15, 0.45)));
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'alarm', { dur: 1.4 }); }

  { const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 760], zoom: 0.06, note: 'global grid + alignment wave', draw(lt, d, t) {
      K.techBg(t); K.hudFrame('ALINEACIÓN', 'PRIORIDAD', t);
      K.globeGrid(540, 680, 220, t);
      K.waveGraph(120, 960, 840, 260, t, 'ALINEACIÓN HUMANA', 0.9);
      K.techPill('CONTROL Y VALORES', 540, 310, eob(seg(lt, 0.2, 0.5)), '#F8FAFC');
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'pop'); }

  return { shots: S, cues: CUES };
}
