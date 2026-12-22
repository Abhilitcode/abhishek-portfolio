import * as THREE from 'three';
import { ball, box, CYAN, cyanGlow, cyl, dark, glow, label, letters, metal, modelCore, paper, PINK, pinkGlow, VIOLET, violetGlow } from './kit';
import { KYC_GAP, kycCard, kycEnd } from './layout';

export interface Frame {
  time: number;
  dt: number;
  /** How far through this stop the visitor has scrolled, 0 to 1. */
  t: number;
  pointer: THREE.Vector2;
}

export interface Station {
  group: THREE.Group;
  /** Size of the area the camera must fit. */
  width: number;
  height: number;
  /** Direction the camera sits in, from the centre. */
  from: [number, number, number];
  /** Moves the point the camera looks at. */
  focus?: (t: number) => [number, number, number];
  update: (frame: Frame) => void;
}

const ease = (current: number, target: number, dt: number, speed = 5) => current + (target - current) * (1 - Math.exp(-speed * dt));
const smooth = THREE.MathUtils.smoothstep;
const color = new THREE.Color();
const matrix = new THREE.Object3D();

export function hero(): Station {
  const group = new THREE.Group();
  const first = letters('Abhishek', 3.5);
  const last = letters('Khale', 3.5);
  first.position.y = 0.7;
  last.position.y = -3.4;
  const all = [...first.children, ...last.children];
  all.forEach((l, i) => (l.userData.seed = i * 1.7));
  const core = modelCore(4.3, 48);
  core.position.set(0, 0.2, -7);
  group.add(first, last, core);

  const nodes: THREE.Vector3[] = [];
  for (let i = 0; i < 130; i++) {
    const y = 1 - (i / 129) * 2;
    const a = i * 2.39996;
    const r = Math.sqrt(1 - y * y);
    nodes.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(6.6 + Math.sin(i * 9.1) * 0.9));
  }
  const lines: number[] = [];
  nodes.forEach((p, i) => nodes.slice(i + 1).forEach((q) => p.distanceTo(q) < 2.1 && lines.push(...p.toArray(), ...q.toArray())));
  const net = new THREE.Group();
  net.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(lines, 3)),
      new THREE.LineBasicMaterial({ color: '#7c6cf0', transparent: true, opacity: 0.42 }),
    ),
  );
  const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.085, 10, 8), glow('#ffffff', 1), nodes.length);
  nodes.forEach((p, i) => {
    matrix.position.copy(p);
    matrix.updateMatrix();
    dots.setMatrixAt(i, matrix.matrix);
    dots.setColorAt(i, color.copy(i % 3 ? VIOLET : CYAN).multiplyScalar(1.5));
  });
  net.add(dots);
  net.position.copy(core.position);
  group.add(net);

  let age = 0;
  return {
    group, width: 20.5, height: 10.5, from: [0, 0.02, 1],
    update({ time, dt, t, pointer }) {
      age += dt;
      core.userData.uniforms.time.value = time * 0.9;
      core.userData.uniforms.energy.value = 0.75 + Math.sin(time * 0.7) * 0.25;
      net.rotation.y = time * 0.1 + pointer.x * 0.3;
      net.rotation.x = pointer.y * -0.2;
      all.forEach((l, i) => {
        const home = l.userData.home as THREE.Vector3;
        const arrive = 1 - Math.pow(1 - THREE.MathUtils.clamp((age - 0.15 - i * 0.07) / 1.1, 0, 1), 4);
        const near = Math.max(0, 1 - Math.hypot(home.x - pointer.x * 11, (l.parent!.position.y + 1.2 - pointer.y * 6) * 0.9) / 4.2);
        const out = t * t;
        l.position.set(
          home.x * (1 + out * 0.9),
          home.y + Math.sin(time * 1.1 + l.userData.seed) * 0.05 + (1 - arrive) * 9,
          ease(l.position.z, near * 1.5 + out * 9, dt, 7),
        );
        l.rotation.y = ease(l.rotation.y, (1 - arrive) * 3 + near * 0.55 * Math.sign(pointer.x * 11 - home.x || 1) + out * Math.sin(l.userData.seed), dt, 7);
        l.rotation.x = ease(l.rotation.x, near * -0.25 + out * 0.8, dt, 7);
      });
    },
  };
}

export interface Plan {
  savings: number[];
  baseline: number[];
  missed: boolean[];
  buffer: number;
}

const RUPEE = 7.2 / 800000;

export function finance() {
  const group = new THREE.Group();
  const n = 24;
  const at = (i: number) => (i - (n - 1) / 2) * 0.66;
  const bars = Array.from({ length: n }, (_, i) => {
    const material = new THREE.MeshStandardMaterial({ color: '#0f5f73', emissive: CYAN, emissiveIntensity: 0.32, metalness: 0.55, roughness: 0.22 });
    const bar = box(0.46, 1, 0.46, material, at(i));
    const cap = box(0.46, 0.07, 0.46, cyanGlow.clone(), at(i));
    const ghost = box(0.46, 1, 0.46, new THREE.MeshBasicMaterial({ color: '#7b86ad', transparent: true, opacity: 0.15, depthWrite: false }), at(i), 0, -1);
    group.add(bar, cap, ghost);
    return { bar, cap, ghost, h: 0.01, g: 0.01 };
  });
  const deck = box(17.4, 0.22, 3.4, dark, 0, -0.13, -0.5);
  const rim = box(17.4, 0.05, 0.05, violetGlow, 0, -0.1, 1.22);
  const buffer = new THREE.Group();
  buffer.add(
    box(16.8, 0.015, 2.8, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.13, depthWrite: false })),
    box(16.8, 0.045, 0.045, glow('#ffffff', 1.1), 0, 0, 1.4),
  );
  const bufferText = label('Minimum buffer', 0.55);
  bufferText.position.set(-6.6, 0.45, 1.8);
  buffer.add(bufferText);
  buffer.position.z = -0.5;
  group.add(deck, rim, buffer);
  [6, 12, 18, 24].forEach((m) => {
    const text = label(`Month ${m}`, 0.55, '#a9b4c6');
    text.position.set(at(m - 1), -0.65, 1.9);
    group.add(text);
  });

  let plan: Plan = { savings: Array(n).fill(0), baseline: Array(n).fill(0), missed: Array(n).fill(false), buffer: 0 };
  const inner = new THREE.Group();
  inner.add(...group.children);
  inner.position.y = -2.6;
  group.add(inner);

  const station: Station = {
    group, width: 16.5, height: 11, from: [-0.45, 0.42, 1],
    update({ time, dt, pointer }) {
      inner.rotation.y = ease(inner.rotation.y, pointer.x * 0.22, dt, 3);
      buffer.position.y = ease(buffer.position.y, plan.buffer * RUPEE, dt);
      bars.forEach((b, i) => {
        b.h = ease(b.h, plan.savings[i] * RUPEE, dt, 9 - i * 0.22);
        b.g = ease(b.g, plan.baseline[i] * RUPEE, dt, 6);
        b.bar.scale.y = Math.max(0.02, Math.abs(b.h));
        b.bar.position.y = b.h / 2;
        b.cap.position.y = b.h;
        b.ghost.scale.y = Math.max(0.02, b.g);
        b.ghost.position.y = b.g / 2;
        const target = plan.missed[i] ? PINK : CYAN;
        (b.bar.material as THREE.MeshStandardMaterial).emissive.lerp(target, 0.12);
        (b.bar.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.3 + 0.16 * Math.max(0, Math.sin(time * 1.8 - i * 0.35));
        (b.cap.material as THREE.MeshBasicMaterial).color.lerp(color.copy(target).multiplyScalar(1.35), 0.12);
      });
    },
  };
  return { station, setPlan: (next: Plan) => (plan = next) };
}

function idCard() {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 400;
  const x = c.getContext('2d')!;
  const g = x.createLinearGradient(0, 0, 640, 400);
  g.addColorStop(0, '#eef1ff');
  g.addColorStop(1, '#c9d6f5');
  x.fillStyle = g;
  x.fillRect(0, 0, 640, 400);
  x.fillStyle = '#5b4bd6';
  x.fillRect(0, 0, 640, 74);
  x.fillStyle = '#fff';
  x.font = '700 38px "Archivo Variable", sans-serif';
  x.fillText('Sample ID', 32, 51);
  x.fillStyle = '#aebbe0';
  x.fillRect(32, 108, 190, 250);
  x.fillStyle = '#55618f';
  x.beginPath();
  x.arc(127, 200, 48, 0, 7);
  x.fill();
  x.beginPath();
  x.ellipse(127, 358, 82, 88, 0, Math.PI, 0);
  x.fill();
  [330, 240, 290, 180].forEach((w, i) => {
    x.fillStyle = i % 2 ? '#8c99c4' : '#3a456f';
    x.fillRect(260, 122 + i * 58, w, 22);
  });
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const face = new THREE.MeshStandardMaterial({ map, roughness: 0.4, metalness: 0.1, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.25 });
  return new THREE.Mesh(new THREE.BoxGeometry(3.2, 2, 0.09), [metal, metal, metal, metal, face, face]);
}

export function kyc(names: string[], modelIndex: number): Station {
  const group = new THREE.Group();
  const x = (i: number) => i * KYC_GAP;
  const gates = names.map((name, i) => {
    const base = i === modelIndex ? VIOLET : CYAN;
    const g = new THREE.Group();
    const light = glow(base, 0.4);
    const h = 5;
    const d = 4.6;
    g.add(box(0.5, h, 0.34, dark, 0, 0, d / 2), box(0.5, h, 0.34, dark, 0, 0, -d / 2), box(0.5, 0.34, d + 0.34, dark, 0, h / 2, 0), box(0.5, 0.34, d + 0.34, dark, 0, -h / 2, 0));
    g.add(box(0.54, h - 0.4, 0.07, light, 0, 0, d / 2 - 0.19), box(0.54, h - 0.4, 0.07, light, 0, 0, -d / 2 + 0.19), box(0.54, 0.07, d - 0.4, light, 0, h / 2 - 0.19, 0), box(0.54, 0.07, d - 0.4, light, 0, -h / 2 + 0.19, 0));
    const sheet = new THREE.Mesh(
      new THREE.PlaneGeometry(d - 0.4, h - 0.4),
      new THREE.MeshBasicMaterial({ color: base, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    sheet.rotation.y = Math.PI / 2;
    const beam = box(0.06, 0.06, d - 0.4, glow(base, 1.8));
    g.add(sheet, beam);
    const text = label(name, 0.78);
    text.position.set(0, h / 2 + 0.85, 0);
    g.add(text);
    g.position.x = x(i);
    group.add(g);
    return { light, sheet, beam, base, text, on: 0, h };
  });
  const core = modelCore(0.8, 20);
  core.position.set(x(modelIndex), 4.75, -0.2);
  group.add(core);
  const rail = box(x(names.length - 1) + 16, 0.12, 0.5, dark, x(names.length - 1) / 2, -1.9, 0);
  group.add(rail);
  const card = idCard();
  group.add(card);
  const stamp = new THREE.Group();
  stamp.add(new THREE.Mesh(new THREE.TorusGeometry(1, 0.1, 12, 48), cyanGlow));
  const a = box(0.16, 0.62, 0.16, cyanGlow, -0.35, -0.12);
  a.rotation.z = 0.75;
  const b = box(0.16, 1.15, 0.16, cyanGlow, 0.18, 0.06);
  b.rotation.z = -0.65;
  stamp.add(a, b);
  group.add(stamp);

  const end = kycEnd(names.length);
  const travel = (t: number) => kycCard(t, names.length);
  return {
    group, width: 9.5, height: 9.5, from: [-0.62, 0.26, 1],
    focus: (t) => [travel(t) + 0.9, 0.7, 0],
    update({ time, dt, t }) {
      const cx = ease(card.position.x, travel(t), dt, 7);
      card.position.set(cx, Math.sin(time * 1.4) * 0.1, 0);
      card.rotation.y = -0.5 + Math.sin(time * 0.8) * 0.1;
      card.rotation.z = Math.sin(time) * 0.03;
      gates.forEach((g, i) => {
        const distance = Math.abs(cx - x(i));
        g.on = ease(g.on, cx > x(i) - 1 ? 1 : 0, dt, 6);
        const active = Math.max(0, 1 - distance / 2.6);
        g.light.color.copy(g.base).multiplyScalar(0.3 + g.on * 0.75 + active * 0.9);
        (g.sheet.material as THREE.MeshBasicMaterial).opacity = 0.03 + active * 0.24;
        g.beam.position.y = Math.sin(time * 2.6 + i) * (g.h / 2 - 0.5);
        g.beam.visible = active > 0.02;
        g.text.material.opacity = 1 - smooth(cx - x(i), 0.6, 2.6);
      });
      core.userData.uniforms.time.value = time * (1 + gates[modelIndex].on * 1.5);
      core.userData.uniforms.energy.value = 0.6 + Math.max(0, 1 - Math.abs(cx - core.position.x) / 3) * 0.9;
      const passed = smooth(cx, x(names.length - 1) + 1, end - 0.4);
      stamp.position.set(cx + 1.25, card.position.y + 1.05, 0.95);
      stamp.scale.setScalar(Math.max(0.001, passed));
      stamp.rotation.y = -0.4 + (1 - passed) * 4;
    },
  };
}

/** A small model for each project, in the same order as the project data. */
const minis: Record<string, () => { group: THREE.Group; tick?: (time: number) => void }> = {
  TikerTalk: () => {
    const group = new THREE.Group();
    const candles = [[-1.2, 0.7, 1], [-0.72, 1.1, 0], [-0.24, 0.9, 1], [0.24, 1.5, 1], [0.72, 1.2, 0], [1.2, 2, 1]].map(([x, h, up], i) => {
      const m = up ? cyanGlow : pinkGlow;
      const c = new THREE.Group();
      c.add(box(0.32, h * 0.62, 0.32, m), box(0.05, h * 1.15, 0.05, metal));
      c.position.set(x, 0.55 + i * 0.16, 0);
      group.add(c);
      return c;
    });
    return { group, tick: (time) => candles.forEach((c, i) => (c.scale.y = 1 + Math.sin(time * 2.2 + i * 1.3) * 0.22)) };
  },
  'Voice-powered PDF chatbot': () => {
    const group = new THREE.Group();
    [0, 1, 2].forEach((i) => {
      const sheet = box(1.5, 2, 0.05, paper, i * 0.16 - 0.5, 1.15 + i * 0.05, -i * 0.24);
      sheet.rotation.y = 0.3;
      group.add(sheet);
    });
    [0.4, 0.75, 1.1].forEach((y) => {
      const l = box(1, 0.09, 0.03, dark, -0.48, y + 0.7, 0.05);
      l.rotation.y = 0.3;
      group.add(l);
    });
    const wave = Array.from({ length: 9 }, (_, i) => {
      const b = box(0.09, 0.8, 0.09, violetGlow, 0.45 + i * 0.16, 1, 0.55);
      group.add(b);
      return b;
    });
    return { group, tick: (time) => wave.forEach((b, i) => (b.scale.y = 0.25 + Math.abs(Math.sin(time * 4 + i * 0.8)) * 1.1)) };
  },
  'Credit risk prediction': () => {
    const group = new THREE.Group();
    [[cyanGlow, 2.1], [violetGlow, 1.05], [pinkGlow, 0]].forEach(([m, start]) => {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.15, 14, 30, 0.96), m as THREE.Material);
      arc.rotation.z = start as number;
      arc.position.y = 0.5;
      group.add(arc);
    });
    const needle = new THREE.Group();
    needle.add(box(0.09, 1.05, 0.09, metal, 0, 0.5, 0.12), ball(0.17, metal, 0, 0, 0.12));
    needle.position.y = 0.5;
    group.add(needle);
    return { group, tick: (time) => (needle.rotation.z = 0.75 + Math.sin(time * 1.1) * 0.35) };
  },
  'Term deposit forecasting': () => {
    const group = new THREE.Group();
    const coins = Array.from({ length: 11 }, (_, i) => {
      const stack = i < 5 ? 0 : i < 9 ? 1 : 2;
      const level = [0, 1, 2, 3, 4, 0, 1, 2, 3, 0, 1][i];
      const coin = cyl(0.46, 0.15, i % 2 ? metal : cyanGlow, stack * 1.02 - 1, 0.16 + level * 0.21, 0);
      coin.userData.y = coin.position.y;
      group.add(coin);
      return coin;
    });
    return { group, tick: (time) => coins.forEach((c, i) => (c.position.y = c.userData.y + Math.max(0, Math.sin(time * 1.5 - i * 0.4)) * 0.22)) };
  },
  'IMDb review sentiment': () => {
    const group = new THREE.Group();
    const board = box(2.3, 1.45, 0.16, dark, 0, 0.8);
    const arm = new THREE.Group();
    for (let i = 0; i < 6; i++) arm.add(box(0.385, 0.3, 0.2, i % 2 ? dark : metal, 0.19 + i * 0.385, 0.15));
    arm.position.set(-1.15, 1.56, 0);
    group.add(board, arm, box(1.7, 0.07, 0.02, violetGlow, 0, 1.05, 0.1), box(1.2, 0.07, 0.02, cyanGlow, -0.25, 0.7, 0.1));
    return { group, tick: (time) => (arm.rotation.z = Math.pow(Math.abs(Math.sin(time * 1.3)), 0.6) * 0.5) };
  },
  'Subscription propensity': () => {
    const group = new THREE.Group();
    group.add(box(2.5, 1.55, 0.14, dark, 0, 1.15), box(0.14, 0.4, 0.14, metal, 0, 0.25), box(1, 0.08, 0.5, metal, 0, 0.06));
    const play = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.16, 3), violetGlow);
    play.rotation.set(Math.PI / 2, Math.PI / 2, 0);
    play.position.set(-0.05, 1.18, 0.16);
    group.add(play);
    return { group, tick: (time) => play.scale.setScalar(1 + Math.sin(time * 3) * 0.12) };
  },
  LanguageBuddy: () => {
    const group = new THREE.Group();
    const globe = new THREE.Group();
    globe.add(ball(0.92, dark), new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.SphereGeometry(0.97, 14, 9)), new THREE.LineBasicMaterial({ color: '#4fdcf2', transparent: true, opacity: 0.6 })));
    globe.position.y = 1.15;
    group.add(globe);
    const words = ['नमस्ते', 'નમસ્તે', 'Bonjour', 'Hola'].map((w, i) => {
      const s = label(w, 0.46, i % 2 ? '#c9b8ff' : '#8ff0ff', 700);
      group.add(s);
      return s;
    });
    return {
      group,
      tick: (time) => {
        globe.rotation.y = time * 0.5;
        words.forEach((w, i) => w.position.set(Math.cos(time * 0.6 + i * 1.57) * 1.6, 1.15 + Math.sin(i * 2) * 0.6, Math.sin(time * 0.6 + i * 1.57) * 1.6));
      },
    };
  },
  'Traffic light optimization': () => {
    const group = new THREE.Group();
    group.add(box(0.8, 2.1, 0.55, dark, 0, 1.45), cyl(0.09, 0.5, metal, 0, 0.2));
    const lamps = ['#ff4d6d', '#ffc247', '#31e58b'].map((c, i) => {
      const lamp = ball(0.26, glow(c, 1), 0, 2.1 - i * 0.65, 0.24);
      lamp.userData.c = new THREE.Color(c);
      group.add(lamp);
      return lamp;
    });
    return {
      group,
      tick: (time) => {
        const on = Math.floor(time * 0.7) % 3;
        lamps.forEach((l, i) => (l.material as THREE.MeshBasicMaterial).color.copy(l.userData.c).multiplyScalar(i === on ? 1.5 : 0.12));
      },
    };
  },
  'Loan default prediction': () => {
    const group = new THREE.Group();
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.3, 0.9, 4), violetGlow);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 1.72;
    group.add(box(1.5, 1.2, 1.5, metal, 0, 0.66), roof, box(0.36, 0.66, 0.05, dark, 0, 0.42, 0.77));
    return { group, tick: (time) => (roof.position.y = 1.74 + Math.max(0, Math.sin(time * 1.5)) * 0.18) };
  },
};

export function projects(titles: string[]) {
  const group = new THREE.Group();
  const wheel = new THREE.Group();
  const radius = 7.6;
  const step = (Math.PI * 2) / titles.length;
  const items = titles.map((title, i) => {
    const holder = new THREE.Group();
    const mini = minis[title]?.() ?? { group: new THREE.Group() };
    const plinth = cyl(1.75, 0.5, dark, 0, -0.32, 0, 6);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.045, 8, 6), glow(VIOLET, 0.6));
    ring.rotation.set(Math.PI / 2, 0, Math.PI / 6);
    ring.position.y = -0.06;
    holder.add(mini.group, plinth, ring);
    holder.position.set(Math.sin(i * step) * radius, 0, Math.cos(i * step) * radius);
    wheel.add(holder);
    return { holder, mini, ring, s: 1 };
  });
  wheel.position.y = -1.6;
  group.add(wheel);
  let active = 0;
  const station: Station = {
    group, width: 9.8, height: 8.2, from: [0, 0.27, 1],
    focus: () => [0, 0.1, 6],
    update({ time, dt, pointer }) {
      let target = -active * step;
      while (target - wheel.rotation.y > Math.PI) target -= Math.PI * 2;
      while (target - wheel.rotation.y < -Math.PI) target += Math.PI * 2;
      wheel.rotation.y = ease(wheel.rotation.y, target, dt, 4.5);
      items.forEach((item, i) => {
        const on = i === active;
        item.s = ease(item.s, on ? 1.5 : 0.72, dt, 5);
        item.holder.scale.setScalar(item.s);
        item.holder.rotation.y = -wheel.rotation.y + (on ? Math.sin(time * 0.7) * 0.4 + pointer.x * 0.5 : 0);
        (item.ring.material as THREE.MeshBasicMaterial).color.copy(on ? CYAN : VIOLET).multiplyScalar(on ? 1.5 : 0.45);
        item.mini.tick?.(time);
      });
    },
  };
  return { station, setActive: (i: number) => (active = i) };
}

export function daveAI(): Station {
  const group = new THREE.Group();
  const name = letters('DaveAI', 2.3);
  name.position.y = 1.6;
  const n = 56;
  const wave = new THREE.InstancedMesh(new THREE.BoxGeometry(0.15, 1, 0.3), glow('#ffffff', 1), n);
  const head = box(0.06, 4.6, 0.8, glow('#ffffff', 1.4), 0, -1.6);
  group.add(name, wave, head);
  return {
    group, width: 13.5, height: 8.5, from: [-0.35, 0.12, 1],
    update({ time }) {
      const play = ((time * 0.16) % 1) * n;
      head.position.x = (play - n / 2) * 0.23;
      for (let i = 0; i < n; i++) {
        const word = Math.pow(Math.abs(Math.sin(i * 0.36)), 0.7);
        const h = 0.15 + word * (1.1 + Math.abs(Math.sin(i * 1.9)) * 1.9) * (0.75 + 0.25 * Math.sin(time * 5 + i));
        matrix.position.set((i - n / 2) * 0.23, -1.6, 0);
        matrix.scale.set(1, h, 1);
        matrix.updateMatrix();
        wave.setMatrixAt(i, matrix.matrix);
        wave.setColorAt(i, color.copy(i < play ? CYAN : VIOLET).multiplyScalar(i < play ? 1.25 : 0.85));
      }
      matrix.scale.set(1, 1, 1);
      wave.instanceMatrix.needsUpdate = true;
      if (wave.instanceColor) wave.instanceColor.needsUpdate = true;
      name.children.forEach((l, i) => (l.rotation.y = Math.sin(time * 0.8 + i * 0.5) * 0.16));
    },
  };
}

export function tcs(): Station {
  const group = new THREE.Group();
  const name = letters('TCS', 3);
  name.position.y = 1.3;
  const n = 48;
  const sheets = new THREE.InstancedMesh(new THREE.BoxGeometry(0.95, 0.03, 1.25), paper, n);
  const gate = new THREE.Group();
  gate.add(box(0.3, 3.2, 0.3, dark, 0, 0, 1.4), box(0.3, 3.2, 0.3, dark, 0, 0, -1.4), box(0.3, 0.3, 3.1, dark, 0, 1.6, 0), box(0.34, 0.06, 2.6, cyanGlow, 0, 1.42, 0));
  gate.position.set(0, -1.9, 0);
  group.add(name, sheets, gate);
  return {
    group, width: 13, height: 9, from: [0.38, 0.24, 1],
    update({ time }) {
      for (let i = 0; i < n; i++) {
        const u = (i / n + time * 0.045) % 1;
        const messy = 1 - smooth(u, 0.36, 0.52);
        const s = i * 12.98;
        matrix.position.set(-7 + u * 14, -2.2 + messy * Math.sin(s) * 1.1, messy * Math.sin(s * 1.7) * 1.3 + (1 - messy) * ((i % 2) - 0.5) * 1.6);
        matrix.rotation.set(messy * (Math.sin(s * 2.1) + time * 0.6), messy * (s + time * 0.5), messy * Math.cos(s) * 1.4);
        matrix.updateMatrix();
        sheets.setMatrixAt(i, matrix.matrix);
      }
      matrix.rotation.set(0, 0, 0);
      sheets.instanceMatrix.needsUpdate = true;
      name.children.forEach((l, i) => (l.rotation.y = Math.sin(time * 0.8 + i * 0.7) * 0.18));
    },
  };
}

export function amazonML(): Station {
  const group = new THREE.Group();
  const name = letters('Amazon ML', 1.75);
  name.position.y = 2.6;
  group.add(name);
  const layers = [4, 6, 6, 3].map((count, l) => Array.from({ length: count }, (_, i) => new THREE.Vector3((l - 1.5) * 3.1, (i - (count - 1) / 2) * 0.86 - 1.1, Math.sin(i * 2 + l) * 0.9)));
  const nodes = layers.flat().map((p) => {
    const b = ball(0.25, glow(VIOLET, 1), p.x, p.y, p.z);
    group.add(b);
    return b;
  });
  const edges: [THREE.Vector3, THREE.Vector3][] = [];
  layers.slice(0, -1).forEach((layer, l) => layer.forEach((a) => layers[l + 1].forEach((b) => edges.push([a, b]))));
  group.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(edges.flat()),
      new THREE.LineBasicMaterial({ color: '#6f7fd8', transparent: true, opacity: 0.35 }),
    ),
  );
  const pulses = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 8, 6), cyanGlow, 40);
  group.add(pulses);
  return {
    group, width: 13.5, height: 9, from: [-0.3, 0.1, 1],
    update({ time, pointer }) {
      const beat = (time * 0.55) % 1;
      nodes.forEach((n) => {
        const layer = (n.position.x / 3.1 + 1.5) / 3;
        const lit = Math.max(0, 1 - Math.abs(layer - beat) * 5);
        (n.material as THREE.MeshBasicMaterial).color.copy(VIOLET).lerp(CYAN, lit).multiplyScalar(0.8 + lit);
      });
      for (let i = 0; i < 40; i++) {
        const [a, b] = edges[(i * 7 + Math.floor(time * 0.8 + i * 0.13) * 3) % edges.length];
        matrix.position.lerpVectors(a, b, (time * 0.8 + i * 0.13) % 1);
        matrix.updateMatrix();
        pulses.setMatrixAt(i, matrix.matrix);
      }
      pulses.instanceMatrix.needsUpdate = true;
      group.rotation.y = pointer.x * 0.25;
    },
  };
}

export function skills(groups: { skills: string[] }[]) {
  const group = new THREE.Group();
  const globe = new THREE.Group();
  const all = groups.flatMap((g, gi) => g.skills.map((name) => ({ name, gi })));
  const tones = ['#b9a2ff', '#7fb0ff', '#6be9fb', '#ffb3d6'];
  const words = all.map(({ name, gi }, i) => {
    const s = label(name, 0.78, tones[gi], 650);
    const y = 1 - ((i + 0.5) / all.length) * 2;
    const a = i * 2.39996;
    const r = Math.sqrt(1 - y * y);
    s.position.set(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(5.1);
    globe.add(s);
    return { s, gi, size: s.scale.clone(), k: 1 };
  });
  const core = modelCore(1.9, 28);
  const cage = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(3.4, 1)), new THREE.LineBasicMaterial({ color: '#6d63d9', transparent: true, opacity: 0.4 }));
  globe.add(cage);
  group.add(globe, core);
  let highlight = -1;
  const spin = { x: 0.15, y: 0.12 };
  const world = new THREE.Vector3();
  const centre = new THREE.Vector3();
  const station: Station = {
    group, width: 12.6, height: 11.6, from: [0, 0.08, 1],
    update({ time, dt }) {
      globe.rotation.y += spin.y * dt;
      globe.rotation.x = THREE.MathUtils.clamp(globe.rotation.x + spin.x * dt, -0.9, 0.9);
      spin.y = ease(spin.y, 0.16, dt, 1.2);
      spin.x = ease(spin.x, 0, dt, 2);
      core.userData.uniforms.time.value = time;
      group.getWorldPosition(centre);
      words.forEach((w) => {
        const front = (w.s.getWorldPosition(world).z - centre.z) / 5.1;
        const on = highlight < 0 || highlight === w.gi;
        w.k = ease(w.k, highlight >= 0 && on ? 1.25 : 1, dt, 7);
        w.s.scale.copy(w.size).multiplyScalar(w.k * (0.8 + front * 0.22));
        w.s.material.opacity = (on ? 1 : 0.08) * THREE.MathUtils.clamp(0.52 + front * 0.62, 0.07, 1);
      });
    },
  };
  return {
    station,
    setHighlight: (i: number) => (highlight = i),
    fling: (dx: number, dy: number) => {
      spin.y = THREE.MathUtils.clamp(dx * 0.35, -5, 5);
      spin.x = THREE.MathUtils.clamp(dy * 0.35, -3, 3);
    },
  };
}

export function education(): Station {
  const group = new THREE.Group();
  const score = letters('9.84', 3.7);
  score.position.y = 0.3;
  group.add(score);
  // One hundred classmates, one standing at the front of the field.
  const field = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.17, 0.17, 1, 14), new THREE.MeshStandardMaterial({ metalness: 0.7, roughness: 0.3 }), 100);
  group.add(field);
  const beacon = new THREE.Group();
  beacon.add(cyl(0.2, 2.3, cyanGlow, 0, 1.15), ball(0.33, cyanGlow, 0, 2.65));
  beacon.position.set(0, -3.4, 3.6);
  group.add(beacon);
  for (let i = 0; i < 100; i++) field.setColorAt(i, color.set(i % 3 ? '#4a4390' : '#2b6d8c'));
  return {
    group, width: 12.6, height: 9.6, from: [0.32, 0.3, 1],
    update({ time, pointer }) {
      for (let i = 0; i < 100; i++) {
        const x = (i % 20) - 9.5;
        const z = Math.floor(i / 20);
        const h = 0.5 + 0.22 * Math.sin(time * 1.5 + x * 0.5 + z);
        matrix.position.set(x * 0.62, -3.4 + h / 2, z * 0.7 - 0.6);
        matrix.scale.set(1, h, 1);
        matrix.updateMatrix();
        field.setMatrixAt(i, matrix.matrix);
      }
      matrix.scale.set(1, 1, 1);
      field.instanceMatrix.needsUpdate = true;
      beacon.scale.y = 1 + Math.sin(time * 2) * 0.04;
      score.children.forEach((l, i) => {
        l.rotation.y = Math.sin(time * 0.7 + i * 0.6) * 0.2 + pointer.x * 0.25;
        l.position.y = Math.sin(time + i) * 0.08;
      });
    },
  };
}

export function contact(): Station {
  const group = new THREE.Group();
  const words = letters('Let’s talk', 2);
  words.position.set(0, -0.7, 2);
  const rings = Array.from({ length: 9 }, (_, i) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(5.6 - i * 0.32, 0.085, 10, 110),
      glow(color.copy(VIOLET).lerp(CYAN, i / 8), 1.25),
    );
    ring.position.z = -i * 2.2;
    group.add(ring);
    return ring;
  });
  const core = modelCore(1.7, 28);
  core.position.z = -19;
  group.add(words, core);
  return {
    group, width: 13.6, height: 12.4, from: [0, 0.03, 1],
    update({ time, pointer }) {
      core.userData.uniforms.time.value = time;
      rings.forEach((r, i) => {
        r.position.x = pointer.x * i * 0.16 + Math.sin(time * 0.7 + i * 0.5) * 0.1;
        r.position.y = pointer.y * i * 0.14 + Math.cos(time * 0.6 + i * 0.5) * 0.1;
        r.scale.setScalar(1 + Math.sin(time * 1.6 - i * 0.6) * 0.025);
      });
      words.children.forEach((l, i) => {
        l.position.y = Math.sin(time * 1.5 + i * 0.5) * 0.1;
        l.rotation.y = pointer.x * 0.35;
      });
    },
  };
}
