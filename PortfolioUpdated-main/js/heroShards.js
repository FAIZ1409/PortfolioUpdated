// 3D Interactive Shattered Glass-Shard Hero Portrait (Three.js + RoomEnvironment)
// Features: 5 interlocking beveled 3D shards, hover Z-lift + cursor light,
// spring-physics drag & snap-back, and scroll-driven 3D fly-apart & tumble.

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { debounce } from './utils.js';

const SHARD_POLYGONS = [
  [[0, 0], [0.24, 0], [0.48, 0.60], [0.38, 0.72], [0.32, 1], [0, 1]],
  [[0.24, 0], [0.54, 0], [0.70, 0.48], [0.48, 0.60]],
  [[0.54, 0], [0.84, 0], [0.70, 0.48]],
  [[0.84, 0], [1, 0], [1, 1], [0.85, 1], [0.70, 0.48]],
  [[0.38, 0.72], [0.48, 0.60], [0.70, 0.48], [0.85, 1], [0.32, 1]],
];

const SPRING_STIFFNESS = 88;
const SPRING_DAMPING = 14;

function stepSpring(s, target, dt) {
  let remaining = Math.min(Math.max(dt, 0), 0.05);
  while (remaining > 0) {
    const h = Math.min(remaining, 1 / 120);
    s.v += ((target - s.p) * SPRING_STIFFNESS - s.v * SPRING_DAMPING) * h;
    s.p += s.v * h;
    remaining -= h;
  }
  if (Math.abs(s.p - target) < 1e-4 && Math.abs(s.v) < 1e-4) {
    s.p = target;
    s.v = 0;
  }
}

function insetPolygon(pts, d) {
  const n = pts.length;
  const area = pts.reduce((sum, p, i) => {
    const q = pts[(i + 1) % n];
    return sum + (p[0] * q[1] - q[0] * p[1]);
  }, 0);
  const sign = area > 0 ? 1 : -1;

  const edges = pts.map((p, i) => {
    const q = pts[(i + 1) % n];
    let nx = -(q[1] - p[1]);
    let ny = q[0] - p[0];
    const len = Math.hypot(nx, ny) || 1;
    nx = (nx / len) * sign * d;
    ny = (ny / len) * sign * d;
    return [[p[0] + nx, p[1] + ny], [q[0] + nx, q[1] + ny]];
  });

  return edges.map((e, i) => {
    const [a, b] = edges[(i - 1 + n) % n];
    const [c] = e;
    const dx1 = b[0] - a[0], dy1 = b[1] - a[1];
    const dx2 = e[1][0] - c[0], dy2 = e[1][1] - c[1];
    const det = dx1 * dy2 - dy1 * dx2;
    if (Math.abs(det) < 1e-9) return c;
    const t = ((c[0] - a[0]) * dy2 - (c[1] - a[1]) * dx2) / det;
    return [a[0] + dx1 * t, a[1] + dy1 * t];
  });
}

function roundedShape(pts, r) {
  const shape = new THREE.Shape();
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const prev = pts[(i - 1 + n) % n];
    const next = pts[(i + 1) % n];
    const v1 = [prev[0] - p[0], prev[1] - p[1]];
    const v2 = [next[0] - p[0], next[1] - p[1]];
    const l1 = Math.hypot(v1[0], v1[1]) || 1;
    const l2 = Math.hypot(v2[0], v2[1]) || 1;
    const rad = Math.min(r, l1 * 0.4, l2 * 0.4);
    const a = [p[0] + (v1[0] / l1) * rad, p[1] + (v1[1] / l1) * rad];
    const b = [p[0] + (v2[0] / l2) * rad, p[1] + (v2[1] / l2) * rad];
    if (i === 0) shape.moveTo(a[0], a[1]);
    else shape.lineTo(a[0], a[1]);
    shape.quadraticCurveTo(p[0], p[1], b[0], b[1]);
  }
  shape.closePath();
  return shape;
}

export function initHeroShards() {
  const stage = document.getElementById('heroShardStage');
  const heroSection = document.getElementById('home');
  const fallbackImg = document.getElementById('heroPortraitFallback');
  if (!stage || !heroSection) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = window.matchMedia('(pointer: coarse)').matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  stage.appendChild(renderer.domElement);
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;cursor:grab;';

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRT = pmrem.fromScene(roomEnv, 0.04);
  roomEnv.dispose();
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.35;

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 9.2);

  const plate = new THREE.Group();
  scene.add(plate);

  scene.add(new THREE.AmbientLight(0xffffff, 0.2));
  const keyLight = new THREE.DirectionalLight(0xe0f2fe, 0.85);
  keyLight.position.set(-4, 5, 6);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.8);
  rimLight.position.set(5, -3, 3);
  scene.add(rimLight);

  const cursorLight = new THREE.PointLight(0x38bdf8, 0, 6, 1.5);
  cursorLight.position.set(0, 0, 1.6);
  scene.add(cursorLight);

  let textureReady = false;
  const portraitTex = new THREE.TextureLoader().load('img/SuitPic2.jpeg', () => {
    textureReady = true;
  });
  portraitTex.colorSpace = THREE.SRGBColorSpace;
  portraitTex.anisotropy = 8;

  const edgeMat = new THREE.LineBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
  });

  const plateW = 3.55;
  const plateH = 4.45;
  const minSide = Math.min(plateW, plateH);
  const shards = [];

  SHARD_POLYGONS.forEach((poly, idx) => {
    const world = poly.map(([px, py]) => [(px - 0.5) * plateW, (0.5 - py) * plateH]);
    // Zero inset & tiny bevel radius so the portrait is 100% seamless with no hole at rest
    const shape = roundedShape(insetPolygon(world, 0.001), minSide * 0.005);
    const depth = minSide * 0.05;

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: depth * 0.35,
      bevelSize: depth * 0.3,
      bevelSegments: 3,
      curveSegments: 8,
    });
    geo.translate(0, 0, -depth);

    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) / plateW + 0.5;
      const v = pos.getY(i) / plateH + 0.5;
      uv.setXY(i, u, v * 0.92 + 0.08);
    }
    uv.needsUpdate = true;

    const mat = new THREE.MeshPhysicalMaterial({
      color: 0x0b1224,
      roughness: 0.25,
      metalness: 0.05,
      specularIntensity: 0.65,
      specularColor: new THREE.Color(0x38bdf8),
      clearcoat: 0.85,
      clearcoatRoughness: 0.1,
      iridescence: 0.65,
      iridescenceIOR: 1.55,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: portraitTex,
      emissiveIntensity: 0.95,
      envMapIntensity: 0.45,
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.userData.idx = idx;
    plate.add(mesh);

    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 22), edgeMat);
    mesh.add(edge);

    const cx = world.reduce((s, p) => s + p[0], 0) / world.length;
    const cy = world.reduce((s, p) => s + p[1], 0) / world.length;
    const dir = new THREE.Vector3(cx, cy, (idx % 2 === 0 ? 1 : -0.6) * 0.9).normalize();

    shards.push({
      mesh,
      mat,
      dir,
      spin: new THREE.Vector3((idx - 2) * 0.38, (idx % 2 === 0 ? 1 : -1) * 0.58, (idx - 1.5) * 0.3),
      lift: 0,
      phase: idx * 1.25,
      x: { p: 0, v: 0 },
      y: { p: 0, v: 0 },
      targetX: 0,
      targetY: 0,
    });
  });

  const resize = () => {
    const w = stage.clientWidth || 380;
    const h = stage.clientHeight || 480;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', debounce(resize, 150), { passive: true });

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2(9, 9);
  const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const grabLocal = new THREE.Vector3();
  const dragStart = new THREE.Vector2();
  let hovering = false;
  let dragIndex = -1;

  const updateNdc = (e) => {
    const r = stage.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  };

  stage.addEventListener('pointermove', (e) => {
    hovering = true;
    updateNdc(e);
    if (dragIndex >= 0) {
      raycaster.setFromCamera(ndc, camera);
      const hitPt = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(dragPlane, hitPt)) {
        const local = plate.worldToLocal(hitPt);
        const s = shards[dragIndex];
        const maxOff = plateW * 0.18;
        s.targetX = Math.max(-maxOff, Math.min(maxOff, dragStart.x + (local.x - grabLocal.x)));
        s.targetY = Math.max(-maxOff, Math.min(maxOff, dragStart.y + (local.y - grabLocal.y)));
      }
    }
  });

  stage.addEventListener('pointerleave', () => {
    hovering = false;
    ndc.set(9, 9);
  });

  stage.addEventListener('pointerdown', (e) => {
    updateNdc(e);
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(shards.map((s) => s.mesh), false);
    if (hits.length) {
      dragIndex = hits[0].object.userData.idx;
      const s = shards[dragIndex];
      dragPlane.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 0, 1), hits[0].point);
      grabLocal.copy(plate.worldToLocal(hits[0].point.clone()));
      dragStart.set(s.x.p, s.y.p);
      stage.setPointerCapture?.(e.pointerId);
      renderer.domElement.style.cursor = 'grabbing';
    }
  });

  const releaseDrag = () => {
    if (dragIndex >= 0) {
      shards[dragIndex].targetX = 0;
      shards[dragIndex].targetY = 0;
      dragIndex = -1;
      renderer.domElement.style.cursor = 'grab';
    }
  };
  window.addEventListener('pointerup', releaseDrag);
  window.addEventListener('pointercancel', releaseDrag);

  let visible = true;
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) releaseDrag();
  });
  io.observe(heroSection);

  const tilt = { x: 0, y: 0 };
  let scrollSmooth = 0;
  let lastTime = performance.now();

  const frame = (nowMs) => {
    requestAnimationFrame(frame);
    if (!visible) {
      lastTime = nowMs;
      return;
    }

    const dt = Math.min((nowMs - lastTime) / 1000, 0.05);
    lastTime = nowMs;
    const t = nowMs / 1000;
    const damp = (k) => 1 - Math.exp(-k * dt);

    const wantX = hovering && !reduced ? -ndc.y * 0.13 : 0;
    const wantY = hovering && !reduced ? ndc.x * 0.16 : 0;
    tilt.x += (wantX - tilt.x) * damp(6);
    tilt.y += (wantY - tilt.y) * damp(6);
    plate.rotation.set(tilt.x, tilt.y, 0);
    plate.updateMatrixWorld(true);

    const rect = heroSection.getBoundingClientRect();
    const scrollTarget = Math.max(0, Math.min(1, -rect.top / (rect.height * 0.65)));
    scrollSmooth += (scrollTarget - scrollSmooth) * damp(8);
    const sp = scrollSmooth * scrollSmooth * (3 - 2 * scrollSmooth);

    // Keep fallback crisp & whole at scroll=0; reveal 3D shards as soon as user scrolls or drags
    const isBreaking = sp > 0.015 || dragIndex >= 0;
    if (fallbackImg) {
      fallbackImg.style.opacity = isBreaking ? '0' : '1';
    }
    edgeMat.opacity = isBreaking ? Math.min(0.65, sp * 2.5 + (dragIndex >= 0 ? 0.5 : 0)) : 0;

    let hoverIdx = -1;
    if (hovering && !coarse && sp > 0.01 && sp < 0.2 && dragIndex < 0) {
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(shards.map((s) => s.mesh), false)[0];
      if (hit) {
        hoverIdx = hit.object.userData.idx;
        cursorLight.position.set(hit.point.x, hit.point.y, hit.point.z + 1.2);
      }
    }
    cursorLight.intensity += ((hoverIdx >= 0 || dragIndex >= 0 ? 2.4 : 0) - cursorLight.intensity) * damp(7);

    const fly = sp * plateW * 1.3;
    shards.forEach((s, i) => {
      const moved = dragIndex === i || s.x.p !== 0 || s.y.p !== 0;
      s.lift += ((!moved && hoverIdx === i ? 1 : 0) - s.lift) * damp(8);
      stepSpring(s.x, s.targetX, dt);
      stepSpring(s.y, s.targetY, dt);

      s.mesh.position.set(
        s.dir.x * fly + s.x.p,
        s.dir.y * fly + s.y.p,
        (dragIndex === i ? 0.3 : s.lift * 0.35) + s.dir.z * fly * 0.75
      );
      s.mesh.rotation.set(
        s.spin.x * sp + s.lift * -0.07 * ndc.y + s.y.p * -0.08,
        s.spin.y * sp + s.lift * 0.08 * ndc.x + s.x.p * 0.08,
        s.spin.z * sp + s.x.p * 0.03
      );
      s.mat.emissiveIntensity = (textureReady ? 0.95 : 0) * (1 - sp * 0.65) + s.lift * 0.14;
      s.mat.opacity = isBreaking ? Math.max(0, 1 - sp * 0.9) : 0;
      s.mat.transparent = true;
    });

    renderer.render(scene, camera);
  };
  requestAnimationFrame(frame);
}
