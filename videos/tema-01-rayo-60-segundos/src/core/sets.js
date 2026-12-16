// Simulación Científica 3D: sets limpios sobre fondo oscuro (laboratorio 3D, rayos X, cerebro, vaso sanguíneo, neuronas y física).
import * as THREE from 'three';
import { ellipsoid, capsule, smin, sphere, mesh, noise3 } from './sdf.js';
import { lightRig } from './engine.js';

function canvasTex(w, h, draw, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...rep);
  t.anisotropy = 8;
  return t;
}

// ═════════════════════════ DARK SCIENTIFIC LAB STUDIO ═════════════════════════
export function darkLab(E) {
  const scene = new THREE.Scene();
  scene.environment = E.envMap;
  scene.environmentIntensity = 0.25;
  scene.background = canvasTex(64, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#091527');
    gr.addColorStop(0.55, '#050B16');
    gr.addColorStop(1, '#020408');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });
  scene.fog = new THREE.Fog('#050B16', 5, 16);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    new THREE.MeshStandardMaterial({ color: '#07111F', roughness: 0.45, metalness: 0.25 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const grid = new THREE.GridHelper(18, 36, '#1E5D7A', '#0E293C');
  grid.position.y = 0.002;
  grid.material.transparent = true;
  grid.material.opacity = 0.35;
  scene.add(grid);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.62, 0.66, 64),
    new THREE.MeshBasicMaterial({ color: '#4FD1E8', transparent: true, opacity: 0.45, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.005;
  scene.add(ring);

  const L = lightRig(scene, {
    key: '#DCEEFF', keyI: 3.4, keyPos: [2.4, 3.6, 2.8], target: [0, 1.2, 0],
    rimCol: '#4FD1E8', rimI: 2.6, sky: '#9FD9FF', ground: '#07101C', hemiI: 0.65, shadowBox: 3.0,
  });
  const fill = new THREE.DirectionalLight('#7FB8E6', 0.9);
  fill.position.set(-2.5, 2.2, 2.0);
  scene.add(fill);
  return { scene, lights: L, ring, update() {} };
}

// ═════════════════════════ X-RAY STAGE ═════════════════════════
/** Cristal de rayos X cian con efecto Fresnel en bordes */
export function xrayMaterial(color = '#4FD1E8', strength = 1) {
  return new THREE.ShaderMaterial({
    uniforms: { uCol: { value: new THREE.Color(color) }, uS: { value: strength } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 uCol; uniform float uS; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2); gl_FragColor = vec4(uCol * (0.06 + f * 1.6) * uS, 1.0); }',
  });
}

export function xrayStage(E) {
  const scene = new THREE.Scene();
  scene.background = canvasTex(64, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#0A192E');
    gr.addColorStop(1, '#02060D');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });
  scene.add(new THREE.HemisphereLight('#9FD9FF', '#04070D', 0.6));
  const k = new THREE.DirectionalLight('#DDF4FF', 2.2);
  k.position.set(2, 3, 3);
  scene.add(k);
  const grid = new THREE.GridHelper(20, 40, '#1F6F88', '#123A4A');
  grid.material.transparent = true;
  grid.material.opacity = 0.32;
  scene.add(grid);
  return { scene, update() {} };
}

/** Esqueleto + órganos para el torso de un Human (añadir a human.spine) */
export function insides() {
  const g = new THREE.Group();
  const bone = new THREE.MeshStandardMaterial({ color: '#E6F7FF', emissive: '#7FDDF2', emissiveIntensity: 0.28, roughness: 0.4 });
  const spineGeo = new THREE.CylinderGeometry(0.018, 0.02, 0.03, 16);
  for (let i = 0; i < 17; i++) {
    const v = new THREE.Mesh(spineGeo, bone);
    v.position.set(0, -0.05 + i * 0.034, -0.085 + Math.sin(i / 16 * Math.PI) * 0.015);
    g.add(v);
  }
  for (let i = 0; i < 9; i++) {
    const r = 0.12 + Math.sin(Math.min(1, i / 4) * 1.4) * 0.05 - (i > 5 ? (i - 5) * 0.012 : 0);
    const rib = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0085, 8, 48, Math.PI * 1.55), bone);
    rib.rotation.set(Math.PI / 2 + 0.3, 0, Math.PI * 0.725);
    rib.scale.set(1.2, 0.85, 1);
    rib.position.set(0, 0.47 - i * 0.04, -0.02);
    g.add(rib);
  }
  const sternum = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.18, 6, 12), bone);
  sternum.position.set(0, 0.33, 0.1);
  g.add(sternum);
  for (const s of [-1, 1]) {
    const cl = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.14, 6, 12), bone);
    cl.rotation.z = Math.PI / 2 + s * 0.15;
    cl.position.set(s * 0.09, 0.47, 0.06);
    g.add(cl);
  }
  const pelvis = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 10, 40, Math.PI), bone);
  pelvis.rotation.x = Math.PI / 2 + 0.6;
  pelvis.position.set(0, -0.06, 0);
  g.add(pelvis);

  const organ = (col) => new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.3, emissive: col, emissiveIntensity: 0.18 });
  const stomach = new THREE.Mesh(
    mesh((p) => {
      let d = capsule(p, [-0.02, 0.1, 0], [-0.07, 0.02, 0.01], 0.045, 0.06);
      d = smin(d, capsule(p, [-0.07, 0.02, 0.01], [0.03, -0.03, 0.02], 0.06, 0.045), 0.04);
      d = smin(d, capsule(p, [0.03, -0.03, 0.02], [0.07, 0.02, 0.02], 0.045, 0.028), 0.03);
      return smin(d, capsule(p, [-0.02, 0.1, 0], [-0.01, 0.2, -0.02], 0.016), 0.02);
    }, [[-0.15, -0.11, -0.09], [0.13, 0.24, 0.1]], 0.005),
    organ('#E87A8C')
  );
  stomach.position.set(0.03, 0.14, 0.02);
  g.add(stomach);

  const heart = new THREE.Mesh(
    mesh((p) => smin(smin(sphere(p, [-0.018, 0.02, 0], 0.035), sphere(p, [0.018, 0.02, 0], 0.035), 0.02), ellipsoid(p, [0, -0.02, 0], [0.04, 0.05, 0.035]), 0.03), [[-0.07, -0.08, -0.06], [0.07, 0.07, 0.06]], 0.004),
    organ('#D62839')
  );
  heart.position.set(0.025, 0.36, 0.03);
  heart.rotation.z = -0.4;
  g.add(heart);

  const lungs = [];
  for (const s of [-1, 1]) {
    const lung = new THREE.Mesh(
      mesh((p) => ellipsoid(p, [0, 0, 0], [0.06, 0.11, 0.07]), [[-0.08, -0.13, -0.09], [0.08, 0.13, 0.09]], 0.008),
      new THREE.MeshPhysicalMaterial({ color: '#F2A3AE', roughness: 0.6, transparent: true, opacity: 0.45, emissive: '#F2A3AE', emissiveIntensity: 0.1 })
    );
    lung.position.set(s * 0.085, 0.36, 0);
    g.add(lung);
    lungs.push(lung);
  }
  g.position.y = 0.04;
  return { group: g, stomach, heart, lungs };
}

// ═════════════════════════ SCULPTED 3D BRAIN ═════════════════════════
export function brainOrgan() {
  const g = new THREE.Group();
  const brainGeo = mesh((p) => {
    const l = ellipsoid(p, [-0.036, 0.165, -0.005], [0.044, 0.058, 0.072]);
    const r = ellipsoid(p, [0.036, 0.165, -0.005], [0.044, 0.058, 0.072]);
    const cb = ellipsoid(p, [0, 0.105, -0.048], [0.046, 0.028, 0.032]);
    const stem = capsule(p, [0, 0.03, -0.02], [0, 0.115, -0.015], 0.015, 0.02);
    let d = Math.min(l, r);
    d = smin(d, cb, 0.012);
    d = smin(d, stem, 0.014);
    const folds = 0.0055 * Math.sin(p[0] * 140 + noise3(p[0] * 35, p[1] * 35, p[2] * 35) * 4.0) * Math.cos(p[2] * 110 + p[1] * 90);
    return d + folds;
  }, [[-0.095, 0.01, -0.095], [0.095, 0.24, 0.085]], 0.0055);
  const brainMat = new THREE.MeshPhysicalMaterial({
    color: '#F29BB0', roughness: 0.35, clearcoat: 0.7, clearcoatRoughness: 0.25,
    emissive: '#E06088', emissiveIntensity: 0.2, transparent: true, opacity: 0.9,
  });
  g.add(new THREE.Mesh(brainGeo, brainMat));

  const pfcMat = new THREE.MeshPhysicalMaterial({
    color: '#5FE4FF', emissive: '#4FD1E8', emissiveIntensity: 0.9, roughness: 0.2,
    transparent: true, opacity: 0.72, depthWrite: false,
  });
  const pfcGeo = mesh((p) => {
    const l = ellipsoid(p, [-0.03, 0.168, 0.048], [0.032, 0.042, 0.03]);
    const r = ellipsoid(p, [0.03, 0.168, 0.048], [0.032, 0.042, 0.03]);
    return smin(l, r, 0.015);
  }, [[-0.075, 0.11, 0.005], [0.075, 0.225, 0.09]], 0.006);
  const prefrontal = new THREE.Mesh(pfcGeo, pfcMat);
  g.add(prefrontal);

  const amygMat = new THREE.MeshStandardMaterial({ color: '#FF3B4E', emissive: '#FF1F38', emissiveIntensity: 0.2, roughness: 0.25 });
  const amygdala = new THREE.Group();
  for (const s of [-1, 1]) {
    const node = new THREE.Mesh(new THREE.SphereGeometry(0.016, 20, 14), amygMat);
    node.scale.set(0.85, 0.9, 1.35);
    node.position.set(s * 0.024, 0.138, 0.006);
    amygdala.add(node);
  }
  g.add(amygdala);

  const NG = 42;
  const gMat = new THREE.MeshStandardMaterial({ color: '#6CF0FF', emissive: '#4FD1E8', emissiveIntensity: 0.9, roughness: 0.2, transparent: true, opacity: 0.85 });
  const gInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0065, 10, 8), gMat, NG);
  const gSeeds = [];
  for (let i = 0; i < NG; i++) gSeeds.push([i * 1.618 * Math.PI * 2, (i / NG - 0.5) * 2.2, 0.075 + (i % 5) * 0.006, 0.6 + (i % 4) * 0.25]);
  g.add(gInst);

  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  const CYAN = new THREE.Color('#4FD1E8'), DIM = new THREE.Color('#182436'), TOX = new THREE.Color('#C8B45A'), RED = new THREE.Color('#FF2A3B'), PINK = new THREE.Color('#E06088');
  return {
    group: g, brainMat, prefrontal, amygdala,
    update(t, { wash = 0, pfc = 0, amyg = 0, waste = 0, flowPhase = t } = {}) {
      pfcMat.opacity = 0.12 + 0.65 * pfc;
      pfcMat.emissive.copy(DIM).lerp(CYAN, pfc);
      pfcMat.color.copy(DIM).lerp(CYAN, pfc);
      pfcMat.emissiveIntensity = 0.08 + 0.9 * pfc;
      amygMat.emissiveIntensity = 0.15 + 2.4 * amyg;
      amygdala.scale.setScalar(1 + 0.32 * amyg);
      brainMat.opacity = 0.92 - 0.5 * amyg;
      brainMat.emissive.copy(PINK).lerp(RED, amyg * 0.55);
      brainMat.emissiveIntensity = 0.18 + 0.25 * amyg;
      gInst.visible = wash > 0.01 || waste > 0.01;
      if (gInst.visible) {
        gMat.color.copy(CYAN).lerp(TOX, waste);
        gMat.emissive.copy(CYAN).lerp(TOX, waste);
        gMat.emissiveIntensity = 0.85 * Math.max(wash, waste);
        gMat.opacity = Math.min(0.88, Math.max(wash, waste));
        for (let i = 0; i < NG; i++) {
          const [a0, y0, r, sz] = gSeeds[i];
          const ang = a0 + flowPhase * (0.9 - 0.75 * waste);
          v.set(Math.cos(ang) * r * 0.95, 0.165 + Math.sin(y0 + flowPhase * 0.4) * 0.055, -0.005 + Math.sin(ang) * r * 1.15);
          sc.setScalar(sz * (0.6 + 0.5 * Math.max(wash, waste)));
          m.compose(v, q, sc);
          gInst.setMatrixAt(i, m);
        }
        gInst.instanceMatrix.needsUpdate = true;
      }
    },
  };
}

// ═════════════════════════ BLOOD VESSEL (macro) ═════════════════════════
export function vessel(E) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#2A0508'); scene.fog = new THREE.FogExp2('#3A070C', 0.11);
  const tubeGeo = new THREE.CylinderGeometry(1.6, 1.6, 40, 96, 200, true); const pos = tubeGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), a = Math.atan2(z, x), n = 1 + 0.08 * noise3(Math.cos(a) * 3, y * 0.6, Math.sin(a) * 3) + 0.03 * Math.sin(y * 3 + a * 5); pos.setXYZ(i, x * n, y, z * n); }
  tubeGeo.computeVertexNormals();
  const wall = new THREE.Mesh(tubeGeo, new THREE.MeshPhysicalMaterial({ color: '#B8283A', roughness: 0.35, clearcoat: 1, side: THREE.BackSide, emissive: '#5A0A14', emissiveIntensity: 0.5 }));
  wall.rotation.x = Math.PI / 2; scene.add(wall);
  const prof = []; for (let i = 0; i <= 24; i++) { const r = i / 24 * 0.32; const t = r / 0.32; prof.push(new THREE.Vector2(r, 0.05 * (0.35 + 0.65 * Math.sqrt(1 - t * t)) * (0.6 + 0.8 * t * t))); }
  const cellGeo = new THREE.LatheGeometry(prof, 48);
  const rbc = new THREE.MeshPhysicalMaterial({ color: '#D8243A', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.2, emissive: '#5C0610', emissiveIntensity: 0.4, side: THREE.DoubleSide, sheen: 0.6, sheenColor: new THREE.Color('#ff8090') });
  const N = 46, inst = new THREE.InstancedMesh(cellGeo, rbc, N * 2), seeds = [];
  for (let i = 0; i < N; i++) seeds.push([Math.random() * Math.PI * 2, 0.55 + Math.random() * 0.75, Math.random() * 26, Math.random() * 6, Math.random() * 6]);
  scene.add(inst);
  const NB = 60, bub = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 20, 14), new THREE.MeshPhysicalMaterial({ color: '#CFE3EA', roughness: 0.1, transparent: true, opacity: 0.55, emissive: '#7FA6B4', emissiveIntensity: 0.35 }), NB); bub.count = 0; scene.add(bub);
  const bseeds = []; for (let i = 0; i < NB; i++) bseeds.push([Math.random() * Math.PI * 2, 0.3 + Math.random() * 1.0, Math.random() * 24, 0.4 + Math.random() * 1.2]);
  const RED = new THREE.Color('#D8243A'), DARK = new THREE.Color('#5E0E1C');
  const l1 = new THREE.PointLight('#FFB0A0', 60, 14, 1.4); scene.add(l1); scene.add(new THREE.HemisphereLight('#FF6B6B', '#300308', 0.9));
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(0.5, 0.5, 0.5);
  return {
    scene, light: l1,
    update(t, camZ = 0, co2 = 0, dark = 0) {
      rbc.color.copy(RED).lerp(DARK, dark);
      bub.count = Math.floor(NB * co2);
      for (let i = 0; i < bub.count; i++) { const [a, r, z0, sz] = bseeds[i]; v.set(Math.cos(a + t * 0.2) * r, Math.sin(a + t * 0.2) * r + Math.sin(t * 2 + i) * 0.05, camZ - 1.5 - ((z0 + t * 1.8) % 24)); q.identity(); sc.setScalar(sz); m.compose(v, q, sc); bub.setMatrixAt(i, m); }
      bub.instanceMatrix.needsUpdate = true; sc.setScalar(0.5);
      l1.position.set(0.2, 0.3, camZ - 3.5);
      seeds.forEach(([a, r, z0, rx, ry], i) => {
        const z = camZ - 2.2 - ((z0 + t * 2.2) % 26); e.set(rx + t * 0.6, ry + t * 0.4, 0); q.setFromEuler(e); v.set(Math.cos(a + t * 0.1) * r, Math.sin(a + t * 0.1) * r, z);
        m.compose(v, q, sc); inst.setMatrixAt(i * 2, m); e.set(rx + t * 0.6 + Math.PI, ry + t * 0.4, 0); q.setFromEuler(e); m.compose(v, q, sc); inst.setMatrixAt(i * 2 + 1, m);
      });
      inst.instanceMatrix.needsUpdate = true;
    },
  };
}

// ═════════════════════════ NEURAL MACRO WORLD ═════════════════════════
export function neuralMacro(E) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#090514');
  scene.fog = new THREE.FogExp2('#0D071E', 0.085);
  const l1 = new THREE.PointLight('#6CE0FF', 13, 18, 1.4);
  const l2 = new THREE.PointLight('#E85A82', 9, 20, 1.5);
  scene.add(l1, l2, new THREE.HemisphereLight('#5CB8F0', '#1A0714', 0.55));

  const axonMat = new THREE.MeshPhysicalMaterial({ color: '#2E5B88', emissive: '#14446B', emissiveIntensity: 0.55, roughness: 0.28, clearcoat: 0.85 });
  const somaMat = new THREE.MeshPhysicalMaterial({ color: '#4CA4E8', emissive: '#2898D8', emissiveIntensity: 0.68, roughness: 0.22, clearcoat: 0.95 });
  const curves = [];
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2 + (i % 3) * 0.25, rad = 0.95 + (i % 4) * 0.4, pts = [];
    for (let k = 0; k <= 6; k++) {
      const z = 1 - k * 3.8, a = ang + Math.sin(k * 0.9 + i) * 0.42, r = rad + Math.cos(k * 1.1 + i * 1.7) * 0.32;
      pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts); curves.push(curve);
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.06 + (i % 3) * 0.018, 10, false), axonMat));
    const soma = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18 + (i % 2) * 0.05, 2), somaMat);
    soma.position.copy(curve.getPoint(0.22 + (i % 3) * 0.24));
    scene.add(soma);
  }
  const NS = 32, sparkMat = new THREE.MeshBasicMaterial({ color: '#7CEEFF' });
  const sparks = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 12, 10), sparkMat, NS); scene.add(sparks);
  const NW = 85, wasteMat = new THREE.MeshPhysicalMaterial({ color: '#D4B448', emissive: '#7A5E14', emissiveIntensity: 0.42, roughness: 0.55, transparent: true, opacity: 0.92 });
  const waste = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.115, 1), wasteMat, NW); scene.add(waste);
  const wSeeds = [];
  for (let i = 0; i < NW; i++) wSeeds.push([(i * 2.39996) % (Math.PI * 2), 0.32 + ((i * 37) % 100) / 100 * 1.25, ((i * 19) % 100) / 100 * 20, 0.55 + ((i * 13) % 10) * 0.11]);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  const BRIGHT = new THREE.Color('#7CEEFF'), DIMSPARK = new THREE.Color('#2B3A54');
  return {
    scene,
    update(t, camZ = 0, wasteAmt = 0, pulseAmt = 1) {
      l1.position.set(0.35, 0.45, camZ - 3.6); l2.position.set(-0.55, -0.35, camZ - 7.0); l1.intensity = 7 + 10 * pulseAmt;
      somaMat.emissiveIntensity = 0.25 + 0.9 * pulseAmt; axonMat.emissiveIntensity = 0.2 + 0.65 * pulseAmt;
      sparkMat.color.copy(DIMSPARK).lerp(BRIGHT, pulseAmt);
      const speed = 0.04 + 0.22 * pulseAmt;
      for (let i = 0; i < NS; i++) {
        const p = curves[i % curves.length].getPoint(((i * 0.31 + t * speed) % 1 + 1) % 1);
        const flicker = pulseAmt < 0.5 ? (Math.sin(t * 14 + i * 3) > 0.2 ? 0.65 : 0.15) : 1.0;
        sc.setScalar((0.55 + 0.55 * pulseAmt) * flicker); q.identity(); m.compose(p, q, sc); sparks.setMatrixAt(i, m);
      }
      sparks.instanceMatrix.needsUpdate = true;
      waste.count = Math.floor(NW * wasteAmt);
      for (let i = 0; i < waste.count; i++) {
        const [a, r, z0, sz] = wSeeds[i];
        v.set(Math.cos(a + t * 0.12) * r, Math.sin(a + t * 0.12) * r + Math.sin(t * 1.4 + i) * 0.08, camZ - 1.4 - ((z0 + t * 0.45) % 20));
        e.set(t * 0.3 + i, t * 0.2 + i * 0.7, 0); q.setFromEuler(e); sc.setScalar(sz * (0.65 + 0.5 * wasteAmt)); m.compose(v, q, sc); waste.setMatrixAt(i, m);
      }
      waste.instanceMatrix.needsUpdate = true;
    },
  };
}

// ═════════════════════════ PHYSICS / PARTICLE CHAMBER (3D macro) ═════════════════════════
export function physicsChamber(E) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#050912');
  scene.fog = new THREE.FogExp2('#070C18', 0.08);
  scene.add(new THREE.HemisphereLight('#8FE4FF', '#12080A', 0.55));
  const l1 = new THREE.PointLight('#FFB36B', 7, 16, 1.5); l1.position.set(1.8, 2.2, 2.4); scene.add(l1);
  const coreMat = new THREE.MeshPhysicalMaterial({ color: '#3AC8E8', emissive: '#146E96', emissiveIntensity: 0.45, roughness: 0.25, clearcoat: 0.9 });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.44, 3), coreMat); scene.add(core);
  const rings = [];
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.82 + i * 0.34, 0.015, 12, 72), new THREE.MeshBasicMaterial({ color: i === 1 ? '#FFD46B' : '#FF7B4A', transparent: true, opacity: 0.65 }));
    r.rotation.set(i * 0.9, i * 0.6, 0.3); scene.add(r); rings.push(r);
  }
  const NP = 64, pMat = new THREE.MeshStandardMaterial({ color: '#FFE5A8', emissive: '#FF8A3D', emissiveIntensity: 0.65, roughness: 0.25 });
  const parts = new THREE.InstancedMesh(new THREE.SphereGeometry(0.042, 12, 10), pMat, NP); scene.add(parts);
  const pSeeds = []; for (let i = 0; i < NP; i++) pSeeds.push([i * 2.399, (i / NP - 0.5) * 2, 0.85 + (i % 7) * 0.24, 0.55 + (i % 4) * 0.22]);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  const CYAN = new THREE.Color('#3AC8E8'), HOT = new THREE.Color('#FF5A2C'), HOT_EM = new THREE.Color('#D93818');
  return {
    scene, core,
    update(t, energy = 0.5) {
      coreMat.color.copy(CYAN).lerp(HOT, energy);
      coreMat.emissive.copy(CYAN).lerp(HOT_EM, energy);
      coreMat.emissiveIntensity = 0.35 + energy * 0.55;
      core.scale.setScalar(1 + Math.sin(t * (3 + energy * 5)) * 0.05);
      core.rotation.set(t * 0.4, t * 0.6, 0);
      rings.forEach((r, i) => { r.rotation.x = i * 0.9 + t * 0.25; r.rotation.z = t * (0.45 + i * 0.25) * (0.6 + energy); });
      for (let i = 0; i < NP; i++) {
        const [a0, y0, r, sz] = pSeeds[i], a = a0 + t * (0.6 + energy * 1.6) * (i % 2 ? 1 : -1);
        v.set(Math.cos(a) * r, Math.sin(y0 * 2 + t) * r * 0.52, Math.sin(a) * r);
        sc.setScalar(sz); q.identity(); m.compose(v, q, sc); parts.setMatrixAt(i, m);
      }
      parts.instanceMatrix.needsUpdate = true;
    },
  };
}

// ═════════════════════════ 3D LIGHTNING BOLT & SURFACE FLASHOVER ARCS ═════════════════════════
export function lightningArcs() {
  const group = new THREE.Group();
  const boltMat = new THREE.MeshBasicMaterial({ color: '#D8F8FF', transparent: true, opacity: 0.95 });
  const glowMat = new THREE.MeshBasicMaterial({ color: '#22B8E8', transparent: true, opacity: 0.55 });

  const makeBolt = (pts, rad, mat) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    return new THREE.Mesh(new THREE.TubeGeometry(curve, 36, rad, 8, false), mat);
  };

  // Main overhead jagged lightning channel striking y=3.6 down to y=1.80
  const mainPts = [
    [0.24, 3.6, -0.05], [0.06, 3.15, 0.04], [0.18, 2.75, -0.02],
    [-0.08, 2.42, 0.06], [0.07, 2.12, 0.01], [0.0, 1.80, 0.02],
  ];
  const mainBolt = new THREE.Group();
  mainBolt.add(makeBolt(mainPts, 0.014, boltMat), makeBolt(mainPts, 0.032, glowMat));
  const forkPts = [[-0.08, 2.42, 0.06], [-0.26, 2.18, 0.1], [-0.38, 1.92, 0.04]];
  mainBolt.add(makeBolt(forkPts, 0.008, boltMat), makeBolt(forkPts, 0.02, glowMat));
  group.add(mainBolt);

  // Surface flashover arcs wrapping around the exterior of the body (head -> shoulders -> torso -> legs)
  const arcGroup = new THREE.Group();
  const arcs = [];
  for (let i = 0; i < 6; i++) {
    const a0 = (i / 6) * Math.PI * 2 + 0.35;
    const pts = [];
    for (let k = 0; k <= 8; k++) {
      const u = k / 8;
      const y = 1.78 - u * 1.52;
      const baseR = u < 0.16 ? 0.15 : u < 0.55 ? 0.25 : 0.19;
      const ang = a0 + Math.sin(u * 9 + i * 2.1) * 0.55;
      const jit = ((k % 2 ? 1 : -1) * 0.026) * Math.sin(u * Math.PI);
      pts.push([Math.cos(ang) * (baseR + jit), y, Math.sin(ang) * (baseR * 0.8 + jit)]);
    }
    const core = makeBolt(pts, 0.006, boltMat);
    const aura = makeBolt(pts, 0.014, glowMat);
    const holder = new THREE.Group();
    holder.add(core, aura);
    arcGroup.add(holder);
    arcs.push(holder);
  }
  group.add(arcGroup);

  const flashLight = new THREE.PointLight('#6CE0FF', 0, 8, 1.6);
  flashLight.position.set(0, 1.95, 0.85);
  group.add(flashLight);

  return {
    group,
    update(t, { strike = 0, flashover = 0 } = {}) {
      const flicker = 0.78 + 0.22 * Math.sin(t * 58);
      mainBolt.visible = strike > 0.02;
      mainBolt.scale.set(1 + Math.sin(t * 42) * 0.12, 1, 1);
      mainBolt.rotation.y = Math.sin(t * 31) * 0.16;

      arcGroup.visible = flashover > 0.02;
      arcs.forEach((a, i) => {
        a.rotation.y = t * (1.8 + (i % 3) * 0.5) * (i % 2 ? 1 : -1);
        a.scale.setScalar(0.96 + 0.06 * Math.sin(t * 36 + i * 1.9));
        a.visible = ((Math.sin(t * 28 + i * 2.3) + 1) * 0.5) < (0.45 + flashover * 0.55);
      });

      boltMat.opacity = Math.min(0.95, Math.max(strike, flashover) * flicker);
      glowMat.opacity = Math.min(0.6, Math.max(strike, flashover) * 0.55 * flicker);
      flashLight.intensity = (strike * 4.5 + flashover * 1.8) * flicker;
    },
  };
}

