/* WebGL scene for the "Constellation" variant: one cloud of particles that can stand as
   scattered stars, the logo, or any building, plus a photo plane that the building resolves into. */
import * as THREE from 'three';
import { drawMap, loadBuilding, loadLogo, samplePoints } from './sampling';
import { CITIES, CITY_ARCS, MAP_VIEW, PK_PATH } from './map-data';

const vertex = /* glsl */ `
  attribute vec3 aFrom, aTo;
  attribute vec4 aFromColor, aToColor;
  attribute float aSeed;
  uniform float uProgress, uTime, uSizeFrom, uSizeTo, uScale, uSwirl, uPhoto;
  uniform vec2 uPointer;
  varying vec4 vColor;

  void main() {
    // particles leave in a wave, so one shape stays readable while the next is being built
    float sweep = clamp(aFrom.x / 11.0 + 0.5, 0.0, 1.0); // the change travels left to right
    float t = clamp((uProgress - aSeed * 0.1 - sweep * 0.35) / 0.55, 0.0, 1.0);
    t = t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
    float flight = sin(t * 3.14159265);

    vec3 p = mix(aFrom, aTo, t);
    float a = aSeed * 6.2831853 + uTime * 0.35;
    p += vec3(
      sin(p.y * 1.7 + a * 3.0),
      cos(p.x * 1.3 + a * 2.0),
      sin(a * 5.0) * 1.8
    ) * flight * uSwirl * (0.35 + aSeed);
    p.xy += vec2(sin(uTime * 0.9 + aSeed * 40.0), cos(uTime * 0.7 + aSeed * 60.0)) * 0.006;

    // the pointer pushes nearby particles aside
    vec2 away = p.xy - uPointer;
    float force = smoothstep(1.1, 0.0, length(away)) * (1.0 - uPhoto);
    p.xy += normalize(away + 0.0001) * force * 0.45;
    p.z += force * 0.7;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    float size = mix(uSizeFrom, uSizeTo, t);
    float spark = step(0.985, fract(aSeed * 91.7));
    gl_PointSize = size * uScale / -mv.z * (1.0 + spark * flight * 1.5 - flight * 0.15);

    vec4 c = mix(aFromColor, aToColor, t);
    c.rgb = mix(c.rgb, vec3(0.93, 0.78, 0.45), flight * (0.12 + spark * 0.8));
    float twinkle = 0.88 + 0.12 * sin(uTime * 2.2 + aSeed * 80.0);
    c.rgb *= mix(twinkle, 1.0, uPhoto) + flight * 0.05;
    c.a *= 1.0 - uPhoto * 0.97;
    vColor = c;
  }
`;

const fragment = /* glsl */ `
  varying vec4 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float alpha = vColor.a * smoothstep(0.5, 0.28, d);
    if (alpha < 0.02) discard;
    gl_FragColor = vec4(vColor.rgb, alpha);
  }
`;

type Shape = { position: Float32Array; color: Float32Array; spacing: number; height: number; width?: number; photo?: THREE.Texture };

const arcVertex = /* glsl */ `
  attribute float aT, aPhase;
  uniform float uTime, uScale, uOpacity;
  varying float vA;
  void main() {
    float head = fract(uTime * 0.28 + aPhase);
    float trail = fract(head - aT);                 // 0 at the head of the light, growing behind it
    float pulse = pow(1.0 - trail, 5.0);
    vA = (0.16 + pulse) * uOpacity;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (0.026 + pulse * 0.075) * uScale / -mv.z;
  }
`;
const arcFragment = /* glsl */ `
  varying float vA;
  void main() {
    float a = vA * smoothstep(0.5, 0.1, length(gl_PointCoord - 0.5));
    if (a < 0.01) discard;
    gl_FragColor = vec4(1.0, 0.86, 0.55, a);
  }
`;

const LOGO_WIDTH = 7.4, BUILDING_WIDTH = 11, BUILDING_MAX_HEIGHT = 6.4; // keeps taller images clear of the header and title

export type BuildingSource = { src: string; mode: 'cut' | 'frame' };

/* shape indexes: 0 stars, 1 logo, then one per building, then the map */
export async function createEngine(host: HTMLElement, logoSrc: string, sources: BuildingSource[]) {
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const count = small ? 55_000 : 170_000;

  const [logo, ...buildings] = await Promise.all([loadLogo(logoSrc), ...sources.map(s => loadBuilding(s.src, s.mode))]);

  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // colours pass straight through, as in the source files
  const dpr = Math.min(window.devicePixelRatio, small ? 1.5 : 2);
  renderer.setPixelRatio(dpr);
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  const group = new THREE.Group();
  scene.add(group);

  // shape 0: scattered stars
  const stars: Shape = { position: new Float32Array(count * 3), color: new Float32Array(count * 4), spacing: 0.022, height: 0 };
  for (let i = 0; i < count; i++) {
    const r = 6 + Math.random() * 12, a = Math.random() * Math.PI * 2;
    stars.position.set([Math.cos(a) * r, Math.sin(a) * r * 0.6, (Math.random() - 0.7) * 10], i * 3);
    const gold = Math.random() < 0.55;
    stars.color.set(gold ? [0.86, 0.72, 0.42, 0.5] : [0.15, 0.72, 0.45, 0.45], i * 4);
  }
  const shapes: Shape[] = [stars, samplePoints(logo, count, LOGO_WIDTH, 0.12)];
  for (const b of buildings) {
    const photo = new THREE.CanvasTexture(b.canvas);
    photo.minFilter = THREE.LinearFilter;
    photo.generateMipmaps = false;
    const width = Math.min(BUILDING_WIDTH, BUILDING_MAX_HEIGHT * b.w / b.h);
    shapes.push({ ...samplePoints(b, count, width, 0.55), width, photo });
  }

  const mapWidth = BUILDING_MAX_HEIGHT * MAP_VIEW.w / MAP_VIEW.h;
  shapes.push(samplePoints(drawMap(PK_PATH, MAP_VIEW, CITIES), count, mapWidth, 0.1));
  const toWorld = (x: number, y: number) => new THREE.Vector3(
    (x / MAP_VIEW.w - 0.5) * mapWidth, (0.5 - y / MAP_VIEW.h) * BUILDING_MAX_HEIGHT, 0.1);

  const geometry = new THREE.BufferGeometry();
  const attr = (name: string, size: number) => {
    const a = new THREE.BufferAttribute(new Float32Array(count * size), size);
    geometry.setAttribute(name, a);
    return a;
  };
  attr('position', 3);
  const aFrom = attr('aFrom', 3), aTo = attr('aTo', 3), aFromColor = attr('aFromColor', 4), aToColor = attr('aToColor', 4);
  const seeds = attr('aSeed', 1);
  for (let i = 0; i < count; i++) seeds.setX(i, Math.random());

  const uniforms = {
    uProgress: { value: 0 }, uTime: { value: 0 }, uSizeFrom: { value: 0.02 }, uSizeTo: { value: 0.02 },
    uScale: { value: 1 }, uSwirl: { value: 0.5 }, uPhoto: { value: 0 }, uPointer: { value: new THREE.Vector2(99, 99) },
  };
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  group.add(points);

  const photoMaterial = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  const photo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), photoMaterial);
  photo.renderOrder = -1;
  group.add(photo);

  // arcs of light between the three cities
  const arcPos: number[] = [], arcT: number[] = [], arcPhase: number[] = [];
  CITY_ARCS.forEach(([from, to, lift], n) => {
    const a = toWorld(CITIES[from].x, CITIES[from].y), b = toWorld(CITIES[to].x, CITIES[to].y);
    const mid = a.clone().add(b).multiplyScalar(0.5).add(new THREE.Vector3(lift, Math.abs(lift) * 0.35, 0.9));
    new THREE.QuadraticBezierCurve3(a, mid, b).getPoints(240).forEach((p, i) => {
      arcPos.push(p.x, p.y, p.z); arcT.push(i / 240); arcPhase.push(n / CITY_ARCS.length);
    });
  });
  const arcGeometry = new THREE.BufferGeometry();
  arcGeometry.setAttribute('position', new THREE.Float32BufferAttribute(arcPos, 3));
  arcGeometry.setAttribute('aT', new THREE.Float32BufferAttribute(arcT, 1));
  arcGeometry.setAttribute('aPhase', new THREE.Float32BufferAttribute(arcPhase, 1));
  const arcMaterial = new THREE.ShaderMaterial({
    uniforms: { uTime: uniforms.uTime, uScale: uniforms.uScale, uOpacity: { value: 0 } },
    vertexShader: arcVertex, fragmentShader: arcFragment, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const arcs = new THREE.Points(arcGeometry, arcMaterial);
  arcs.frustumCulled = false;
  group.add(arcs);

  const sizeFor = (s: Shape) => s.spacing * (s.photo ? 1.55 : s === stars ? 1 : 1.5);

  let pair = '';
  /* Load the two shapes a morph runs between; uniforms.uProgress (0..1) then moves from one to the other. */
  const setPair = (from: number, to: number) => {
    const key = `${from}>${to}`;
    if (key === pair) return;
    pair = key;
    const a = shapes[from], b = shapes[to];
    aFrom.array.set(a.position); aTo.array.set(b.position);
    aFromColor.array.set(a.color); aToColor.array.set(b.color);
    aFrom.needsUpdate = aTo.needsUpdate = aFromColor.needsUpdate = aToColor.needsUpdate = true;
    uniforms.uSizeFrom.value = sizeFor(a);
    uniforms.uSizeTo.value = sizeFor(b);
  };

  /* Which real image the particles sharpen into. Returns false for shapes without one. */
  const setPhoto = (shape: number) => {
    const s = shapes[shape];
    if (!s.photo) return false;
    if (photoMaterial.map !== s.photo) {
      photoMaterial.map = s.photo;
      photoMaterial.needsUpdate = true;
      photo.scale.set(s.width!, s.height, 1);
    }
    return true;
  };

  let narrow = false;
  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    narrow = camera.aspect < 1;
    // fit the widest shape; on tall screens let it bleed slightly past the sides
    const halfTan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const need = narrow ? 9 : BUILDING_WIDTH * 1.12;
    camera.position.z = Math.max(need / (2 * halfTan * camera.aspect), 9.4 / (2 * halfTan));
    camera.updateProjectionMatrix();
    uniforms.uScale.value = (h * dpr) / (2 * halfTan);
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(host);

  const pointer = new THREE.Vector2(0, 0), target = new THREE.Vector2(99, 99);
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3();
  const onMove = (e: PointerEvent) => {
    const rect = host.getBoundingClientRect();
    pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(pointer, camera);
    if (ray.ray.intersectPlane(plane, hit)) target.set((hit.x - group.position.x) / group.scale.x, (hit.y - group.position.y) / group.scale.y);
  };
  const onLeave = () => { target.set(99, 99); pointer.set(0, 0); };
  window.addEventListener('pointermove', onMove);
  document.documentElement.addEventListener('pointerleave', onLeave);

  const clock = new THREE.Timer();
  let active = true; // off while a solid section covers the canvas
  renderer.setAnimationLoop(stamp => {
    if (!active) return;
    clock.update(stamp);
    uniforms.uTime.value = clock.getElapsed();
    uniforms.uPointer.value.lerp(target, target.x > 50 ? 1 : 0.14);
    group.rotation.y += (pointer.x * 0.09 - group.rotation.y) * 0.04;
    group.rotation.x += (-pointer.y * 0.035 - group.rotation.x) * 0.04;
    photoMaterial.opacity = uniforms.uPhoto.value;
    renderer.render(scene, camera);
  });

  const projected = new THREE.Vector3();

  return {
    uniforms,
    setPair,
    setPhoto,
    /* where the cloud sits: x and scale make room for text beside it on wide screens; narrow screens
       keep it centred and above the copy */
    place(x: number, y: number, scale = 1) {
      group.position.set(narrow ? 0 : x, narrow ? y + 1.1 : y, 0);
      group.scale.setScalar(narrow ? 1 : scale);
    },
    setActive(on: boolean) { active = on; },
    setArcs(v: number) { arcMaterial.uniforms.uOpacity.value = v; arcs.visible = v > 0.01; },
    /* screen position (px, relative to the canvas) of a city on the map */
    cityOnScreen(i: number) {
      projected.copy(toWorld(CITIES[i].x, CITIES[i].y));
      group.localToWorld(projected).project(camera);
      return { x: (projected.x + 1) / 2 * host.clientWidth, y: (1 - projected.y) / 2 * host.clientHeight };
    },
    dispose() {
      renderer.setAnimationLoop(null);
      observer.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      shapes.forEach(s => s.photo?.dispose());
      geometry.dispose(); material.dispose(); arcGeometry.dispose(); arcMaterial.dispose(); photo.geometry.dispose(); photoMaterial.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

export type Engine = Awaited<ReturnType<typeof createEngine>>;
