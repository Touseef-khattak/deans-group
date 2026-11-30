/* Fly-through engine — the motion-lab flagship (01), adapted to live inside a
   section of the home page instead of owning the whole window:
   - the canvas sizes to its sticky stage, not the window;
   - progress comes from how far the visitor has scrolled through the section's
     track, not the page;
   - the render loop only runs while the section is on screen.
   Loaded with a dynamic import so three.js stays out of the main bundle. */

import * as THREE from 'three';
import { PROJECTS } from './projects';

export type FlyHandle = { destroy: () => void; setRunning: (on: boolean) => void; jumpTo: (k: number) => void };

const N = PROJECTS.length;   // 11 stops
export const SEG = N + 1;    // intro + 11 stops + finale → 12 segments

export function createFlythrough(opts: { stage: HTMLElement; track: HTMLElement; canvas: HTMLCanvasElement; coarse: boolean }): FlyHandle {
  const { stage, track, canvas, coarse } = opts;
  const $ = <T extends HTMLElement>(sel: string) => stage.querySelector<T>(sel)!;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, coarse ? 1.5 : 2));
  renderer.setClearColor(0x0b0e0f, 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0b0e0f, 0.026);
  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 400);
  const texLoader = new THREE.TextureLoader();
  const disposables: { dispose: () => void }[] = [];

  /* ---------- panels */
  const SPACING = 16, FLOOR_Y = -4.6, PANEL_H = 6;
  type Panel = { mesh: THREE.Mesh; refl: THREE.Mesh; pos: THREE.Vector3; rotY: number; w: number; h: number;
    uniforms: Record<string, THREE.IUniform>; rUniforms: Record<string, THREE.IUniform> };
  const panels: Panel[] = [];

  const panelVert = `
    varying vec2 vUv;
    void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
  const panelFrag = `
    varying vec2 vUv;
    uniform sampler2D uTex; uniform float uFocus; uniform float uTime; uniform float uReflect; uniform float uLoaded;
    void main(){
      vec3 c = texture2D(uTex, vUv).rgb;
      float g = dot(c, vec3(.299,.587,.114));
      vec3 col = mix(vec3(g), c, .3 + .7*uFocus) * (.32 + .68*uFocus);
      float edge = min(min(vUv.x, 1.-vUv.x), min(vUv.y, 1.-vUv.y));
      float frame = 1. - smoothstep(0., .005, edge);
      col = mix(col, vec3(.65,.81,.22), frame * (.25 + .75*uFocus));
      float s = fract(uTime*.07);
      float sweep = smoothstep(.10, 0., abs((vUv.x + vUv.y*.35) - (s*1.9 - .3)));
      col += sweep * .07 * uFocus;
      float a = uLoaded;
      if(uReflect > .5){ a *= .2 * (1. - smoothstep(0., .5, vUv.y)); col *= .65; }
      gl_FragColor = vec4(col, a);
    }`;

  const geo = new THREE.PlaneGeometry(1, 1);
  disposables.push(geo);
  let alive = true;

  const fadeIn = (u: Record<string, THREE.IUniform>) => {
    const t0 = performance.now();
    const f = () => { if (!alive) return; u.uLoaded.value = Math.min(1, (performance.now() - t0) / 900); if (u.uLoaded.value < 1) requestAnimationFrame(f); };
    f();
  };

  PROJECTS.forEach((p, i) => {
    const side = i % 2 === 0 ? -1 : 1;
    const rotY = -side * 0.42;
    const pos = new THREE.Vector3(side * 4.6, [0.2, -0.3, 0.5][i % 3], -i * SPACING);
    const mk = (reflect: number): Record<string, THREE.IUniform> =>
      ({ uTex: { value: null }, uFocus: { value: 0 }, uTime: { value: 0 }, uReflect: { value: reflect }, uLoaded: { value: 0 } });
    const uniforms = mk(0), rUniforms = mk(1);
    const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: panelVert, fragmentShader: panelFrag, transparent: true });
    const rMat = new THREE.ShaderMaterial({ uniforms: rUniforms, vertexShader: panelVert, fragmentShader: panelFrag, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    disposables.push(mat, rMat);
    const mesh = new THREE.Mesh(geo, mat); mesh.position.copy(pos); mesh.rotation.y = rotY; scene.add(mesh);
    const refl = new THREE.Mesh(geo, rMat); refl.rotation.y = rotY; scene.add(refl);

    const entry: Panel = { mesh, refl, pos, rotY, w: PANEL_H * 1.5, h: PANEL_H, uniforms, rUniforms };
    const setSize = (w: number, h: number) => {
      entry.w = w; entry.h = h;
      mesh.scale.set(w, h, 1); refl.scale.set(w, -h, 1);
      refl.position.set(pos.x, 2 * FLOOR_Y - pos.y, pos.z);
    };
    setSize(entry.w, entry.h);
    texLoader.load(p.image, tex => {
      if (!alive) { tex.dispose(); return; }
      disposables.push(tex);
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      uniforms.uTex.value = tex; rUniforms.uTex.value = tex;
      const img = tex.image as HTMLImageElement;
      setSize(PANEL_H * Math.min(img.width / img.height, 1.9), PANEL_H);
      fadeIn(uniforms); fadeIn(rUniforms);
      layout();
    });
    panels.push(entry);
  });

  /* ---------- the Deans mark at the end of the journey */
  const END_Z = -(N - 1) * SPACING - 34;
  const logoMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, fog: false });
  const logo = new THREE.Mesh(geo, logoMat);
  const LOGO_Y = 2.5;
  logo.position.set(0, LOGO_Y, END_Z);
  scene.add(logo);
  disposables.push(logoMat);
  texLoader.load('/img/logos/deans-group.png', tex => {
    if (!alive) { tex.dispose(); return; }
    disposables.push(tex);
    tex.colorSpace = THREE.SRGBColorSpace;
    logoMat.map = tex; logoMat.needsUpdate = true;
    const img = tex.image as HTMLImageElement;
    logo.scale.set(5.2 * img.width / img.height, 5.2, 1);
  });
  const glowCanvas = document.createElement('canvas'); glowCanvas.width = glowCanvas.height = 256;
  const gctx = glowCanvas.getContext('2d')!;
  const grd = gctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, 'rgba(166,206,57,.5)'); grd.addColorStop(.45, 'rgba(14,124,66,.16)'); grd.addColorStop(1, 'rgba(14,124,66,0)');
  gctx.fillStyle = grd; gctx.fillRect(0, 0, 256, 256);
  const glowTex = new THREE.CanvasTexture(glowCanvas); glowTex.colorSpace = THREE.SRGBColorSpace;
  const glowMat = new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.AdditiveBlending });
  disposables.push(glowTex, glowMat);
  const glow = new THREE.Mesh(geo, glowMat);
  glow.scale.set(26, 26, 1); glow.position.set(0, LOGO_Y - .2, END_Z - 1);
  scene.add(glow);

  /* ---------- floor grid */
  const floorMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uCam: { value: new THREE.Vector3() } },
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `
      varying vec3 vW; uniform vec3 uCam;
      void main(){
        vec2 c = vW.xz / 4.;
        vec2 g = abs(fract(c - .5) - .5) / fwidth(c);
        float line = 1. - min(min(g.x, g.y), 1.);
        float d = length(vW.xz - uCam.xz);
        float a = line * .22 * exp(-d * .045);
        gl_FragColor = vec4(vec3(.35,.62,.47), a);
      }`,
  });
  const floorGeo = new THREE.PlaneGeometry(120, 420);
  disposables.push(floorMat, floorGeo);
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, FLOOR_Y, -N * SPACING / 2);
  scene.add(floor);

  /* ---------- drifting dust */
  const DUST = coarse ? 600 : 1400;
  const dGeo = new THREE.BufferGeometry();
  const dPos = new Float32Array(DUST * 3);
  for (let i = 0; i < DUST; i++) {
    dPos[i * 3] = (Math.random() - .5) * 34;
    dPos[i * 3 + 1] = FLOOR_Y + Math.random() * 16;
    dPos[i * 3 + 2] = 40 - Math.random() * (N * SPACING + 90);
  }
  dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  const dMat = new THREE.PointsMaterial({ color: 0xd4ecb0, size: .055, transparent: true, opacity: .5, depthWrite: false });
  disposables.push(dGeo, dMat);
  const dust = new THREE.Points(dGeo, dMat);
  scene.add(dust);

  /* ---------- camera path */
  let camCurve: THREE.CatmullRomCurve3, lookCurve: THREE.CatmullRomCurve3;
  const tmpN = new THREE.Vector3(), tmpR = new THREE.Vector3();
  let W = 1, H = 1;
  function layout() {
    const aspect = W / H, portrait = aspect < 0.9;
    camera.fov = portrait ? 60 : 46; camera.aspect = aspect; camera.updateProjectionMatrix();
    const vHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), hHalf = vHalf * aspect;
    const cams = [new THREE.Vector3(0, 2.6, 30)];
    const looks = [new THREE.Vector3(0, 0, -10)];
    panels.forEach(pn => {
      // narrow screens: face panels square-on so the neighbour across the corridor stays out of shot
      const rot = portrait ? 0 : pn.rotY;
      pn.mesh.rotation.y = pn.refl.rotation.y = rot;
      tmpN.set(Math.sin(rot), 0, Math.cos(rot));
      tmpR.set(Math.cos(rot), 0, -Math.sin(rot));
      const fitH = (pn.h * (portrait ? 1.25 : 1.55)) / (2 * vHalf);
      const fitW = (pn.w * (portrait ? 1.12 : 1.9)) / (2 * hHalf);
      const d = Math.max(fitH, fitW, 7);
      cams.push(pn.pos.clone().addScaledVector(tmpN, d).add(new THREE.Vector3(0, .35, 0)));
      const look = pn.pos.clone();
      if (portrait) look.y -= pn.h * .32;                     // panel in the upper part, card below
      else look.addScaledVector(tmpR, -pn.w * .27).y -= .5;   // panel right of centre, card bottom-left
      looks.push(look);
    });
    cams.push(new THREE.Vector3(0, 1.6, END_Z + (portrait ? 26 : 17)));
    looks.push(new THREE.Vector3(0, portrait ? 0.4 : 0.9, END_Z));
    camCurve = new THREE.CatmullRomCurve3(cams, false, 'centripetal');
    lookCurve = new THREE.CatmullRomCurve3(looks, false, 'centripetal');
  }
  const resize = () => {
    W = Math.max(1, stage.clientWidth); H = Math.max(1, stage.clientHeight);
    renderer.setSize(W, H, false);
    layout();
  };
  const ro = new ResizeObserver(resize); ro.observe(stage);
  resize();

  /* ---------- scroll progress through the section's track */
  const travel = () => Math.max(1, track.offsetHeight - stage.offsetHeight);
  const rawProgress = () => THREE.MathUtils.clamp(-track.getBoundingClientRect().top / travel(), 0, 1);
  // linger at every stop: slow near whole numbers, quicker between them
  const dwell = (p: number) => {
    const u = p * SEG, k = Math.floor(u), f = u - k;
    if (k >= SEG) return 1;
    return (k + f - Math.sin(2 * Math.PI * f) / (2 * Math.PI) * .88) / SEG;
  };
  const jumpTo = (k: number) => {
    const top = window.scrollY + track.getBoundingClientRect().top + (k / SEG) * travel();
    window.scrollTo({ top, behavior: 'smooth' });
  };

  /* ---------- overlays */
  const card = $('.sf-card'), intro = $('.sf-intro'), outro = $('.sf-outro'), prog = $('.sf-progress i');
  const cNo = $('.sf-no b'), cName = $('.sf-name'), cKind = $('.sf-kind'), cLoc = $('.sf-loc'), cStatus = $('.sf-pill');
  const railBtns = Array.from(stage.querySelectorAll<HTMLButtonElement>('.sf-rail button'));
  const railHandlers = railBtns.map(b => { const h = () => jumpTo(+b.dataset.k!); b.addEventListener('click', h); return h; });
  const replay = stage.querySelector<HTMLButtonElement>('[data-sf-replay]');
  const onReplay = () => jumpTo(0);
  replay?.addEventListener('click', onReplay);

  let shown = -1, swapT = 0;
  function setCard(i: number) {
    if (i === shown) return;
    window.clearTimeout(swapT);
    if (i < 0) { card.classList.remove('show'); shown = -1; return; }
    const apply = () => {
      const p = PROJECTS[i];
      cNo.textContent = String(i + 1).padStart(2, '0'); cName.textContent = p.name; cKind.textContent = p.kind; cLoc.textContent = p.location;
      cStatus.textContent = p.statusLabel; cStatus.classList.toggle('hand', p.status !== 'done');
      card.classList.add('show');
    };
    if (shown >= 0) { card.classList.remove('show'); swapT = window.setTimeout(apply, 220); } else apply();
    shown = i;
  }

  /* ---------- pointer parallax (relative to the stage) */
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const onMove = (e: PointerEvent) => {
    const r = stage.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) / r.width * 2 - 1; mouse.y = (e.clientY - r.top) / r.height * 2 - 1;
  };
  stage.addEventListener('pointermove', onMove, { passive: true });

  /* ---------- loop (only while on screen) */
  const t0 = performance.now();
  let smooth = rawProgress();
  const camPos = new THREE.Vector3(), lookPos = new THREE.Vector3();
  let running = false, raf = 0;

  function frame() {
    raf = requestAnimationFrame(frame);
    if (document.hidden) return;
    const t = (performance.now() - t0) / 1000;
    smooth += (rawProgress() - smooth) * .1;
    const e = dwell(smooth), u = e * SEG;

    camCurve.getPoint(e, camPos); lookCurve.getPoint(e, lookPos);
    mouse.sx += (mouse.x - mouse.sx) * .05; mouse.sy += (mouse.y - mouse.sy) * .05;
    camera.position.set(camPos.x + mouse.sx * .55, camPos.y - mouse.sy * .35 + Math.sin(t * .5) * .06, camPos.z);
    camera.lookAt(lookPos.x + mouse.sx * .2, lookPos.y - mouse.sy * .12, lookPos.z);

    panels.forEach((pn, i) => {
      const f = THREE.MathUtils.clamp(1 - Math.abs(u - (i + 1)) * 1.15, 0, 1);
      const focus = f * f * (3 - 2 * f);
      pn.uniforms.uFocus.value = pn.rUniforms.uFocus.value = focus;
      pn.uniforms.uTime.value = pn.rUniforms.uTime.value = t;
      const bob = Math.sin(t * .6 + i) * .05;
      pn.mesh.position.y = pn.pos.y + bob;
      pn.refl.position.y = 2 * FLOOR_Y - pn.pos.y - bob;
    });

    const endF = THREE.MathUtils.smoothstep(u, SEG - 1.1, SEG - .25);
    logoMat.opacity = endF; glowMat.opacity = endF * .9;
    logo.position.y = LOGO_Y + Math.sin(t * .8) * .08;
    floorMat.uniforms.uCam.value.copy(camera.position);
    dust.position.y = Math.sin(t * .12) * .4;
    dust.rotation.y = Math.sin(t * .05) * .03;

    intro.style.opacity = String(1 - THREE.MathUtils.smoothstep(u, .05, .5));
    intro.style.transform = `translateY(${-u * 40}px)`;
    intro.style.visibility = u > .55 ? 'hidden' : 'visible';
    const k = Math.round(u);
    setCard(k >= 1 && k <= N && Math.abs(u - k) < .4 ? k - 1 : -1);
    outro.classList.toggle('show', u > SEG - .35);
    railBtns.forEach((b, i) => b.classList.toggle('on', k === i + 1));
    prog.style.transform = `scaleX(${smooth.toFixed(4)})`;

    renderer.render(scene, camera);
  }

  const setRunning = (on: boolean) => {
    if (on === running) return;
    running = on;
    if (on) { smooth = rawProgress(); raf = requestAnimationFrame(frame); }
    else cancelAnimationFrame(raf);
  };

  return {
    setRunning,
    jumpTo,
    destroy() {
      alive = false;
      setRunning(false);
      window.clearTimeout(swapT);
      ro.disconnect();
      stage.removeEventListener('pointermove', onMove);
      railBtns.forEach((b, i) => b.removeEventListener('click', railHandlers[i]));
      replay?.removeEventListener('click', onReplay);
      disposables.forEach(d => d.dispose());
      renderer.dispose();
    },
  };
}
