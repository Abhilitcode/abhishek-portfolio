import * as THREE from 'three';
import { FontLoader, type FontData } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import typeface from './archivo.typeface.json';

export const VIOLET = new THREE.Color('#8b5cf6');
export const CYAN = new THREE.Color('#22d3ee');
export const PINK = new THREE.Color('#f472b6');
export const INK = new THREE.Color('#070a12');

/** Fog thickness, shared with the custom shader. */
export const haze = { value: 0.021 };

const font = new FontLoader().parse(typeface as unknown as FontData);

export const metal = new THREE.MeshStandardMaterial({ color: '#e9ecff', metalness: 0.88, roughness: 0.24, envMapIntensity: 1.35 });
export const dark = new THREE.MeshStandardMaterial({ color: '#28304a', metalness: 0.85, roughness: 0.32, envMapIntensity: 1.3 });
export const paper = new THREE.MeshStandardMaterial({ color: '#dfe5f5', metalness: 0.1, roughness: 0.55, side: THREE.DoubleSide });
export const glow = (color: THREE.ColorRepresentation, strength = 1.5) =>
  new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(strength), toneMapped: false });
export const violetGlow = glow(VIOLET, 1.9);
export const cyanGlow = glow(CYAN, 1.35);
export const pinkGlow = glow(PINK, 1.3);

export const box = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y, z);
  return mesh;
};
export const cyl = (r: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0, seg = 40) => {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m);
  mesh.position.set(x, y, z);
  return mesh;
};
export const ball = (r: number, m: THREE.Material, x = 0, y = 0, z = 0) => {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 18), m);
  mesh.position.set(x, y, z);
  return mesh;
};

/** Extruded text, one mesh per letter so each can move by itself. Centred on x. */
export function letters(text: string, size: number, depth = size * 0.28, material: THREE.Material = metal) {
  const group = new THREE.Group();
  const scale = size / font.data.resolution;
  let x = 0;
  for (const char of text) {
    const glyph = font.data.glyphs[char] as { ha: number };
    if (char !== ' ') {
      const geometry = new TextGeometry(char, {
        font, size, depth, curveSegments: 8, bevelEnabled: true, bevelThickness: size * 0.03, bevelSize: size * 0.018, bevelSegments: 3,
      });
      const mid = (glyph.ha * scale) / 2;
      geometry.translate(-mid, 0, -depth / 2);
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.x = x + mid;
      mesh.userData.home = mesh.position.clone();
      group.add(mesh);
    }
    x += glyph.ha * scale;
  }
  group.children.forEach((c) => {
    c.position.x -= x / 2;
    c.userData.home.x -= x / 2;
  });
  group.userData.width = x;
  return group;
}

/** Flat text that always faces the camera. */
export function label(text: string, height: number, color = '#e6edf3', weight = 600) {
  const px = 64;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  const face = `${weight} ${px}px "Archivo Variable", system-ui, sans-serif`;
  ctx.font = face;
  canvas.width = Math.ceil(ctx.measureText(text).width) + 16;
  canvas.height = px * 1.4;
  ctx.font = face;
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 8, canvas.height / 2);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false }));
  sprite.scale.set((height * canvas.width) / canvas.height, height, 1);
  return sprite;
}

/** The language model: a restless violet surface that turns cyan at its edge. */
export function modelCore(radius: number, detail = 40) {
  const material = new THREE.ShaderMaterial({
    uniforms: { time: { value: 0 }, energy: { value: 0.5 }, a: { value: VIOLET }, b: { value: CYAN }, haze },
    vertexShader: `
      uniform float time, energy; varying vec3 vN, vV; varying float vD;
      float wave(vec3 p){ return sin(p.x*2.1+time)*sin(p.y*2.7-time*.8)*sin(p.z*2.4+time*.6)
        + .5*sin(p.x*5.2-time*1.3)*sin(p.y*4.6+time)*sin(p.z*5.8-time*.7); }
      void main(){
        vec3 n = normalize(position); float r = length(position), e = .02;
        float d = wave(n*1.5); vD = d;
        vec3 t = normalize(cross(n, abs(n.y) < .9 ? vec3(0.,1.,0.) : vec3(1.,0.,0.))), bt = cross(n, t);
        float k = .2 * energy;
        vec3 p0 = n*(1.+k*d), p1 = normalize(n+t*e)*(1.+k*wave(normalize(n+t*e)*1.5)), p2 = normalize(n+bt*e)*(1.+k*wave(normalize(n+bt*e)*1.5));
        vec3 nn = normalize(cross(p1-p0, p2-p0));
        vec4 mv = modelViewMatrix * vec4(p0*r, 1.);
        vN = normalMatrix * nn; vV = -mv.xyz; gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 a, b; uniform float haze; varying vec3 vN, vV; varying float vD;
      void main(){
        vec3 n = normalize(vN), v = normalize(vV);
        float f = pow(1. - abs(dot(n, v)), 2.2), spec = pow(max(dot(reflect(-normalize(vec3(.4,.9,.6)), n), v), 0.), 24.);
        float line = smoothstep(.06, .0, abs(fract(vD*4.) - .5));
        vec3 c = mix(a*.16, a*.75, smoothstep(-.7,.9,vD)) + mix(a, b, f)*f*1.7 + line*mix(a,b,.35)*.55 + spec*.9;
        float far = length(vV) * haze; gl_FragColor = vec4(mix(vec3(.0021,.003,.006), c, exp(-far*far)), 1.);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(radius, detail), material);
  mesh.userData.uniforms = material.uniforms;
  return mesh;
}
