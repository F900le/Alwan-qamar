// A bench for looking at models while building (never shipped)
import * as THREE from 'three'; import { setModels, geo, info, has } from './models.js'; import { toy, LIGHT } from './toy.js'; import { Rig } from './rig.js';
window.THREE = THREE; const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; document.body.appendChild(R.domElement);
window.bench = async cfg => {
  const [h, b] = await Promise.all([fetch('build/models.json').then(r => r.json()), fetch('build/models.bin').then(r => r.arrayBuffer())]); setModels(h, b);
  const W = cfg.w || 1200, H = cfg.h || 800; R.setSize(W, H, true); const s = new THREE.Scene(); s.background = new THREE.Color(cfg.bg || '#cfe9ff'); LIGHT.uFogC.value.set(cfg.bg || '#cfe9ff');
  const cam = new THREE.PerspectiveCamera(cfg.fov || 28, W / H, .1, 200); cam.position.set(...(cfg.cam || [0, 2.2, 11])); cam.lookAt(new THREE.Vector3(...(cfg.at || [0, 1, 0])));
  const L = new THREE.DirectionalLight('#fff', 1); L.position.set(3.5, 7, 6); L.castShadow = true; L.shadow.mapSize.set(2048, 2048); Object.assign(L.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: .5, far: 30 }); L.shadow.bias = -.0015; L.shadow.normalBias = .02; L.shadow.radius = 4; s.add(L);
  const gr = new THREE.Mesh(new THREE.CircleGeometry(60, 40).rotateX(-Math.PI / 2), toy({ gloss: 0 })); const n = gr.geometry.attributes.position.count; const c = new Uint8Array(n * 4); const gc = new THREE.Color(cfg.ground || '#a8dc7c'); const gs = gc.convertLinearToSRGB(); for (let i = 0; i < n; i++) c.set([gs.r * 255, gs.g * 255, gs.b * 255, 255], i * 4); gr.geometry.setAttribute('col', new THREE.BufferAttribute(c, 4, true)); gr.receiveShadow = true; s.add(gr);
  for (const it of cfg.items) { const p = it.p || [0, 0, 0]; let g; if (info(it.m).bones) { const r = new Rig(it.m, it.o || {}); for (const [sl, m, o] of it.wear || []) r.wear(m, sl, o); r.base = it.base || 'idle'; if (it.mood) r.mood = it.mood; r.talk = it.talk || 0; if (it.act) r.play(it.act, 1e6, it.ao); if (it.look) r.look = new THREE.Vector3(...it.look); r.t = it.t || 0; r.blinkT = 99; for (let i = 0; i < 60; i++) r.update(1 / 60); g = r.g; } else { g = new THREE.Mesh(geo(it.m), toy(it.o || {})); g.castShadow = g.receiveShadow = true; } g.position.set(...p); g.rotation.set(...(it.r || [0, 0, 0])); g.scale.setScalar(it.s || 1); s.add(g); }
  R.render(s, cam); const e = R.getContext().getError(); return { calls: R.info.render.calls, tris: R.info.render.triangles, err: e };
};
window.ready = 1;
