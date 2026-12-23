// Browser half of make.mjs: stands a figure in front of a flat camera and gives back what the page maker needs:
// the plain colour of every point, and how much every part of the body (head, arm, leg…) covers it.
import * as THREE from 'three'; import { setModels, geo, info, has } from '../../src/models.js'; import { FRIENDS } from '../../src/cast.js';
export const PW = 1200, PH = 800, K = 2; const W = PW * K, H = PH * K; let R, cam, RT;
const GROUP = { head: 0, earL: 0, earR: 0, hip: 1, chest: 1, root: 1, armL: 2, armR: 3, legL: 4, legR: 5, tail1: 6, tail2: 6, tail3: 6 };
const mat = (vs, fs, u = {}) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, side: THREE.DoubleSide });
const colM = () => mat('attribute vec4 col; varying vec3 c; void main(){c=col.rgb;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', 'varying vec3 c; void main(){gl_FragColor=vec4(c,1.);}');
const tintM = tint => mat('attribute vec4 col; attribute vec4 skin; varying vec3 c; varying float t; void main(){c=col.rgb;t=skin.w/255.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', 'varying vec3 c; varying float t; uniform vec3 T; void main(){gl_FragColor=vec4(mix(c,T,step(.5,t)),1.);}', { T: { value: new THREE.Vector3(...tint) } });
const partM = map => mat(`attribute vec4 skin; varying float v; uniform float M[12]; void main(){float w=skin.z/255.;v=M[int(skin.x+.5)]*w+M[int(skin.y+.5)]*(1.-w);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, 'varying float v; void main(){gl_FragColor=vec4(v,0.,0.,1.);}', { M: { value: map } });
const flatM = v => mat('void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', `void main(){gl_FragColor=vec4(${v.toFixed(3)},0.,0.,1.);}`);
async function init() { const head = await (await fetch('/build/models.json')).json(), buf = await (await fetch('/build/models.bin')).arrayBuffer(); setModels(head, buf); R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.outputColorSpace = THREE.LinearSRGBColorSpace; R.setSize(16, 16); RT = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type: THREE.UnsignedByteType }); cam = new THREE.OrthographicCamera(0, PW, PH, 0, -4000, 4000); cam.position.z = 0; window.ready = 1; }
const read = s => { R.setRenderTarget(RT); R.setClearColor(0x000000, 0); R.clear(); R.render(s, cam); const b = new Uint8Array(W * H * 4); R.readRenderTargetPixels(RT, 0, 0, W, H, b); return b; };
const flip = (b, ch) => { const o = new Uint8Array(W * H * ch.length); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const s = ((H - 1 - y) * W + x) * 4, d = (y * W + x) * ch.length; for (let c = 0; c < ch.length; c++) o[d + c] = b[s + ch[c]]; } return o; };
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
// items: [{n: model, x, y, s: page units for one unit of the model, rig, ry, rz, tint}] x,y = where the model's own zero stands on the page
export function grab(items) {
  const S = new THREE.Scene(), M = items.map(q => { const m = new THREE.Mesh(geo(q.n)); m.position.set(q.x, PH - q.y, (q.z || 0) * q.s); m.scale.set(q.mx ? -q.s : q.s, q.s, q.s); m.rotation.set(q.rx || 0, q.ry || 0, q.rz || 0); S.add(m); return m; });
  items.forEach((q, i) => { M[i].material = q.tint ? tintM(q.tint) : colM(); }); const col = flip(read(S), [0, 1, 2, 3]); const parts = [];
  // one picture per part: white where that part is in front
  items.forEach((q, i) => { if (!q.rig || q.on !== undefined) { M.forEach((m, j) => { m.material = flatM(i === j ? 1 : 0); }); parts.push({ n: i + ':all', d: b64(flip(read(S), [0])) }); return; } const bones = info(q.n).bones.map(b => b[0]); const G = [...new Set(bones.map(b => GROUP[b] === undefined ? 1 : GROUP[b]))]; for (const g of G) { const map = new Array(12).fill(0); bones.forEach((b, k) => { map[k] = (GROUP[b] === undefined ? 1 : GROUP[b]) === g ? 1 : 0; }); M.forEach((m, j) => { m.material = i === j ? partM(map) : flatM(0); }); parts.push({ n: i + ':' + g, d: b64(flip(read(S), [0])) }); } });
  return { col: b64(col), parts };
}
window.PG = { grab, info: n => ({ bb: [geo(n).boundingBox.min.toArray(), geo(n).boundingBox.max.toArray()], bones: (info(n).bones || []).map(b => b[0]) }), has, FRIENDS }; init();
