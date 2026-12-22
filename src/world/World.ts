import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { CYAN, haze, INK, VIOLET, violetGlow } from './kit';
import * as S from './stations';

export interface WorldContent {
  kycSteps: string[];
  kycModelStep: number;
  projectTitles: string[];
  skillGroups: { skills: string[] }[];
}

const GAP = 46;
const FOV = 38;
const smooth = (t: number) => t * t * (3 - 2 * t);

export class World {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 260);
  private composer: EffectComposer;
  private bloom: UnrealBloomPass;
  private stations: S.Station[];
  private finance = S.finance();
  private projects: ReturnType<typeof S.projects>;
  private skills: ReturnType<typeof S.skills>;
  private curve: THREE.CatmullRomCurve3;
  private track: THREE.ShaderMaterial;
  private token = new THREE.Group();
  private tail: THREE.InstancedMesh;
  private dust: THREE.Points;
  private floor: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private pointer = new THREE.Vector2();
  private pointerTarget = new THREE.Vector2();
  private look = new THREE.Vector3();
  private shift = new THREE.Vector2();
  private pos = 0;
  private stop = 0;
  private local = 0;
  private travel = 0;
  private time = 0;
  private fog = new THREE.FogExp2(INK, haze.value);
  private last = 0;
  private frame = 0;
  private ratio: number;
  private slow = 0;
  private seen = 0;
  private started = false;
  private forced = new URLSearchParams(location.search).has('hq');
  private env: THREE.WebGLRenderTarget;

  constructor(private canvas: HTMLCanvasElement, content: WorldContent) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.ratio = Math.min(devicePixelRatio, innerWidth < 760 ? 1.6 : 1.75);
    this.scene.background = INK;
    this.scene.fog = this.fog;
    this.env = this.makeEnvironment();
    this.scene.environment = this.env.texture;

    const key = new THREE.DirectionalLight('#ffffff', 1.6);
    key.position.set(-6, 12, 10);
    this.scene.add(key, new THREE.HemisphereLight('#8f9dff', '#0b2a33', 0.9));

    this.projects = S.projects(content.projectTitles);
    this.skills = S.skills(content.skillGroups);
    this.stations = [
      S.hero(), this.finance.station, S.kyc(content.kycSteps, content.kycModelStep), this.projects.station,
      S.daveAI(), S.tcs(), S.amazonML(), this.skills.station, S.education(), S.contact(),
    ];
    this.stations.forEach((s, i) => {
      s.group.position.set(i ? Math.sin(i * 1.35) * 13 : 0, Math.sin(i * 0.9) * 2, -i * GAP);
      this.scene.add(s.group);
    });

    const points = this.stations.flatMap((s, i) => {
      const p = s.group.position;
      const here = new THREE.Vector3(p.x, p.y - 4.6, p.z + 3.4);
      if (i === this.stations.length - 1) return [here, new THREE.Vector3(p.x, p.y, p.z - 18)];
      return [here];
    });
    this.curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
    this.track = new THREE.ShaderMaterial({
      uniforms: { head: { value: 0 }, time: { value: 0 }, a: { value: VIOLET }, b: { value: CYAN } },
      vertexShader: 'varying float u; void main(){ u = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `uniform float head, time; uniform vec3 a, b; varying float u;
        void main(){ float done = smoothstep(head+.0006, head-.0006, u);
          float run = pow(.5+.5*sin(u*900.-time*5.), 12.);
          vec3 idle = a*(.22+run*.8), lit = mix(a, b, u)*1.35;
          gl_FragColor = vec4(mix(idle, lit, done), 1.); }`,
    });
    const rails = new THREE.Group();
    [-0.42, 0.42].forEach((x) => {
      const rail = new THREE.Mesh(new THREE.TubeGeometry(this.curve, 700, 0.055, 6), this.track);
      rail.position.x = x;
      rails.add(rail);
    });
    this.scene.add(rails);

    this.token.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), violetGlow), new THREE.PointLight('#a78bfa', 90, 18));
    const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.66, 1), new THREE.MeshBasicMaterial({ color: '#8ff0ff', wireframe: true }));
    this.token.add(shell);
    this.scene.add(this.token);
    this.tail = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 8, 6), new THREE.MeshBasicMaterial({ color: '#a58bff', transparent: true, opacity: 0.8 }), 22);
    this.tail.frustumCulled = false;
    this.scene.add(this.tail);

    const length = GAP * this.stations.length;
    const spots = new Float32Array(3600 * 3);
    const tints = new Float32Array(3600 * 3);
    const tint = new THREE.Color();
    for (let i = 0; i < 3600; i++) {
      spots.set([(Math.random() - 0.5) * 110, Math.random() * 46 - 9, 24 - Math.random() * (length + 60)], i * 3);
      tint.copy(VIOLET).lerp(CYAN, Math.random()).multiplyScalar(0.5 + Math.random() * 0.9).toArray(tints, i * 3);
    }
    this.dust = new THREE.Points(
      new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(spots, 3)).setAttribute('color', new THREE.BufferAttribute(tints, 3)),
      new THREE.PointsMaterial({ size: 0.13, vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    this.scene.add(this.dust);

    this.floor = new THREE.Mesh(
      new THREE.PlaneGeometry(240, 240),
      new THREE.ShaderMaterial({
        transparent: true, depthWrite: false,
        uniforms: { eye: { value: new THREE.Vector3() }, spot: { value: new THREE.Vector3() }, a: { value: VIOLET }, b: { value: CYAN } },
        vertexShader: 'varying vec3 w; void main(){ w = (modelMatrix*vec4(position,1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(w,1.); }',
        fragmentShader: `uniform vec3 eye, spot, a, b; varying vec3 w;
          void main(){ vec2 g = abs(fract(w.xz/3.-.5)-.5)/fwidth(w.xz/3.); float l = 1.-min(min(g.x,g.y),1.);
            float far = 1.-smoothstep(18.,78.,distance(w.xz,eye.xz)), near = exp(-distance(w.xz,spot.xz)*.13);
            gl_FragColor = vec4(mix(a, b, near), (l*(.2+near*.6)+near*.1)*far); }`,
      }),
    );
    this.floor.rotation.x = -Math.PI / 2;
    this.floor.position.y = -8;
    this.scene.add(this.floor);

    const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
    this.composer = new EffectComposer(this.renderer, target);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.55, 0.6, 0.82);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());

    this.resize();
    this.place(true);
    addEventListener('resize', this.resize);
    addEventListener('pointermove', this.onPointer, { passive: true });
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  start() {
    if (this.started) return;
    this.started = true;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  /** stop: which station. local: progress while its panel is pinned. travel: progress towards the next one. */
  setScroll(stop: number, local: number, travel: number) {
    this.stop = stop;
    this.local = local;
    this.travel = travel;
  }

  setPlan = (plan: S.Plan) => this.finance.setPlan(plan);
  setProject = (i: number) => this.projects.setActive(i);
  setSkillGroup = (i: number) => this.skills.setHighlight(i);
  spinSkills = (dx: number, dy: number) => this.skills.fling(dx, dy);

  dispose() {
    cancelAnimationFrame(this.frame);
    removeEventListener('resize', this.resize);
    removeEventListener('pointermove', this.onPointer);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      // Sprites share one geometry inside three.js, so leave theirs alone.
      if (mesh.geometry && !(o as THREE.Sprite).isSprite) mesh.geometry.dispose();
    });
    this.env.dispose();
    this.composer.dispose();
    this.renderer.dispose();
  }

  private makeEnvironment() {
    const room = new THREE.Scene();
    room.background = new THREE.Color('#05070f');
    const panel = (c: string, power: number, w: number, h: number, p: [number, number, number]) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(power), side: THREE.DoubleSide }));
      m.position.set(...p);
      m.lookAt(0, 0, 0);
      room.add(m);
    };
    panel('#cdd4ff', 1.05, 26, 16, [0, 0, 15]);
    panel('#ffffff', 5, 9, 2, [0, 9, 5]);
    panel('#8b5cf6', 7, 5, 9, [-10, 1, 3]);
    panel('#22d3ee', 6, 5, 9, [10, 0, 3]);
    panel('#5b7bff', 3, 14, 3, [0, -8, 6]);
    panel('#ffffff', 2.4, 1.2, 10, [-4, 1, 11]);
    panel('#c4b5fd', 2, 1, 8, [5, 2, 11]);
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const map = pmrem.fromScene(room, 0.03);
    pmrem.dispose();
    return map;
  }

  private onPointer = (e: PointerEvent) => {
    this.pointerTarget.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
  };

  private onVisibility = () => {
    cancelAnimationFrame(this.frame);
    if (!document.hidden && this.started) {
      this.last = performance.now();
      this.frame = requestAnimationFrame(this.tick);
    }
  };

  private resize = () => {
    const w = this.canvas.clientWidth || innerWidth;
    const h = this.canvas.clientHeight || innerHeight;
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(this.ratio);
    this.composer.setSize(w, h);
    this.bloom.setSize((w * this.ratio) / 2, (h * this.ratio) / 2);
    this.camera.aspect = w / h;
  };

  /** Part of the screen the model may fill, and where its centre is, given where the text panel sits. */
  private area(stop: number) {
    const narrow = innerWidth < 900;
    if (stop === 0) return { w: 0.92, h: narrow ? 0.4 : 0.6, x: 0, y: narrow ? 0.2 : 0.15 };
    return narrow ? { w: 0.94, h: 0.4, x: 0, y: 0.24 } : { w: 0.56, h: 0.8, x: 0.2, y: 0 };
  }

  private shot(stop: number, t: number, eye: THREE.Vector3, look: THREE.Vector3) {
    const s = this.stations[stop];
    const area = this.area(stop);
    const half = Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * 2;
    const distance = Math.max(s.height / (half * area.h), s.width / (half * this.camera.aspect * area.w));
    const f = s.focus?.(t) ?? [0, 0, 0];
    look.set(...(f as [number, number, number])).add(s.group.position);
    eye.set(...s.from).normalize().multiplyScalar(distance).add(look);
    return area;
  }

  private eyeA = new THREE.Vector3();
  private eyeB = new THREE.Vector3();
  private lookA = new THREE.Vector3();
  private lookB = new THREE.Vector3();

  private place(instant: boolean, dt = 0) {
    const i = this.stop;
    const a = this.shot(i, this.local, this.eyeA, this.lookA);
    let sx = a.x;
    let sy = a.y;
    if (this.travel > 0 && i < this.stations.length - 1) {
      const k = smooth(this.travel);
      const b = this.shot(i + 1, 0, this.eyeB, this.lookB);
      this.eyeA.lerp(this.eyeB, k);
      // Swing out and up between stops so the camera flies around the models, not through them.
      const arc = Math.sin(k * Math.PI);
      this.eyeA.x += arc * (i % 2 ? -15 : 15);
      this.eyeA.y += arc * 5.5;
      this.lookA.lerp(this.lookB, smooth(Math.min(1, k * 1.25)));
      sx += (b.x - sx) * k;
      sy += (b.y - sy) * k;
    }
    this.eyeA.x += this.pointer.x * 0.9;
    this.eyeA.y += this.pointer.y * 0.6;
    const e = instant ? 1 : 1 - Math.exp(-5.5 * dt);
    this.camera.position.lerp(this.eyeA, e);
    this.look.lerp(this.lookA, e);
    this.shift.lerp(this.eyeB.set(sx, sy, 0) as unknown as THREE.Vector2, e);
    this.camera.lookAt(this.look);
    // Narrow screens put the camera further back, so thin the haze to match.
    haze.value = THREE.MathUtils.clamp(0.44 / this.camera.position.distanceTo(this.look), 0.004, 0.021);
    this.fog.density = haze.value;
    const w = this.canvas.clientWidth || innerWidth;
    const h = this.canvas.clientHeight || innerHeight;
    this.camera.setViewOffset(w, h, -this.shift.x * w, this.shift.y * h, w, h);
  }

  private tick = (now: number) => {
    this.frame = requestAnimationFrame(this.tick);
    const raw = (now - this.last) / 1000;
    const dt = Math.min(raw, 0.1);
    this.last = now;
    this.time += dt;
    this.adapt(raw);
    this.pointer.lerp(this.pointerTarget, 1 - Math.exp(-4 * dt));
    this.place(false, dt);

    const goal = this.stop + (this.stop === this.stations.length - 1 ? 0.35 : smooth(this.travel));
    this.pos += (goal - this.pos) * (1 - Math.exp(-5 * dt));
    const toU = (p: number) => THREE.MathUtils.clamp(p / this.stations.length, 0, 1);
    const u = toU(this.pos);
    this.curve.getPoint(u, this.token.position);
    this.token.position.y += 0.75 + Math.sin(this.time * 2.4) * 0.08;
    this.token.rotation.set(this.time * 1.3, this.time * 1.7, 0);
    // TubeGeometry spaces its u by arc length, so convert.
    this.track.uniforms.head.value = this.arc(u);
    this.track.uniforms.time.value = this.time;
    for (let i = 0; i < 22; i++) {
      this.curve.getPoint(Math.max(0, u - (i + 1) * 0.0009), dummy.position);
      dummy.position.y += 0.75;
      dummy.scale.setScalar(1 - i / 22);
      dummy.updateMatrix();
      this.tail.setMatrixAt(i, dummy.matrix);
    }
    this.tail.instanceMatrix.needsUpdate = true;
    this.floor.position.x = this.camera.position.x;
    this.floor.position.z = this.camera.position.z - 40;
    this.floor.material.uniforms.eye.value.copy(this.camera.position);
    this.floor.material.uniforms.spot.value.copy(this.token.position);

    const here = this.stop + this.travel;
    this.stations.forEach((s, i) => {
      s.group.visible = i === this.stop || (i === this.stop + 1 && this.travel > 0.01) || (i < here && here - i < 1.35);
      if (!s.group.visible) return;
      const t = i === this.stop ? this.local : i < this.stop ? 1 : 0;
      s.update({ time: this.time, dt, t, pointer: this.pointer });
    });
    this.composer.render(dt);
  };

  private lengths: number[] = [];
  private arc(u: number) {
    if (!this.lengths.length) {
      const l = this.curve.getLengths(600);
      this.lengths = l.map((v) => v / l[l.length - 1]);
    }
    const x = u * 600;
    const i = Math.min(599, Math.floor(x));
    return this.lengths[i] + (this.lengths[i + 1] - this.lengths[i]) * (x - i);
  }

  /** Lowers the resolution, then the glow, on devices that can't keep up. */
  private adapt(raw: number) {
    if (this.forced || raw > 0.5) return;
    this.seen++;
    if (this.seen < 30) return;
    this.slow = this.slow * 0.95 + raw * 0.05;
    if (this.seen % 60 || this.slow < 0.026) return;
    if (this.ratio > 1) {
      this.ratio = Math.max(1, this.ratio * 0.8);
      this.resize();
    } else if (this.bloom.enabled) {
      this.bloom.enabled = false;
    } else if (this.ratio > 0.7) {
      this.ratio = 0.7;
      this.resize();
    }
    this.slow = 0;
    this.seen = 1;
  }
}

const dummy = new THREE.Object3D();
