// Three.js 3D WebGL Scenes:
// 1. Optimized 3D Starfield with forward scroll travel, cursor parallax, click shockwaves
//    & 3D Spiral Vortex + Hyperdrive Warp Surge when entering Projects
// 2. Floating 3D Wireframe Polyhedra & Orbital Rings
// 3. Interactive 3D Shattered Glass-Shard Hero Portrait

import * as THREE from 'three';
import { initHeroShards } from './heroShards.js';
import { debounce } from './utils.js';

export function initWebGLScenes() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;

  initBackgroundField(reduced, isMobile);
  initHeroShards();
}

function initBackgroundField(reduced, isMobile) {
  const container = document.getElementById('webgl-bg');
  if (!container) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' });
  } catch {
    return;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 200);
  camera.position.set(0, 0, 6);

  const count = isMobile ? 700 : 1500;
  const DEPTH = 90;
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const seeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const radius = Math.pow(Math.random(), 0.7) * 26;
    const angle = Math.random() * Math.PI * 2;
    positions[i * 3] = Math.cos(angle) * radius * 1.45 + (Math.random() - 0.5) * 4;
    positions[i * 3 + 1] = Math.sin(angle) * radius * 0.95 + (Math.random() - 0.5) * 4;
    positions[i * 3 + 2] = -Math.random() * DEPTH + 4;
    sizes[i] = 1.4 + Math.pow(Math.random(), 2.0) * 4.4;
    seeds[i] = Math.random();
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

  const clicks = Array.from({ length: 4 }, () => new THREE.Vector3(0, 0, -99));
  let clickIdx = 0;

  const uniforms = {
    uTime: { value: 0 },
    uTravel: { value: 0 },
    uDepth: { value: DEPTH },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uSpeed: { value: 0 },
    uVortex: { value: 0 },
    uPixelRatio: { value: dpr },
    uClock: { value: 0 },
    uAspect: { value: 1 },
    uClick: { value: clicks },
    uLightMode: { value: document.documentElement.dataset.theme === 'light' ? 1.0 : 0.0 },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute float aSize;
      attribute float aSeed;
      uniform float uTime;
      uniform float uTravel;
      uniform float uDepth;
      uniform vec2 uMouse;
      uniform float uSpeed;
      uniform float uVortex;
      uniform float uPixelRatio;
      uniform float uClock;
      uniform float uAspect;
      uniform vec3 uClick[4];
      varying float vAlpha;
      varying float vSeed;
      varying float vSize;

      void main() {
        vec3 p = position;
        p.x += sin(uTime * (0.14 + aSeed * 0.22) + aSeed * 31.0) * (0.35 + aSeed * 0.55);
        p.y += cos(uTime * (0.12 + aSeed * 0.20) + aSeed * 17.0) * (0.35 + aSeed * 0.55);

        // 3D Cosmic Vortex Swirl when entering Projects
        if (uVortex > 0.001) {
          float r = length(p.xy) + 0.001;
          float twist = uVortex * (1.8 / (0.3 + r * 0.12));
          float cs = cos(twist);
          float sn = sin(twist);
          p.xy = mat2(cs, -sn, sn, cs) * p.xy;
          p.xy *= (1.0 + uVortex * 0.22 * sin(r * 0.4 - uTime * 4.0));
        }

        float z = p.z + uTravel + uTime * 0.55 + uVortex * 18.0;
        z = mod(z + uDepth, uDepth + 6.0) - uDepth;
        p.z = z;

        float near = clamp((z + uDepth) / (uDepth + 6.0), 0.0, 1.0);
        p.xy += uMouse * near * near * 2.0;

        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vec4 clip0 = projectionMatrix * mv;
        vec2 ndc = clip0.xy / clip0.w;

        for (int i = 0; i < 4; i++) {
          float age = uClock - uClick[i].z;
          if (age > 0.0 && age < 3.4) {
            vec2 d = ndc - uClick[i].xy;
            d.x *= uAspect;
            float dist = length(d);
            float reach = 0.15 + age * 0.58;
            float fall = exp(-dist * dist / (reach * reach * 0.35));
            float env = age * exp(-age * 2.1) * 6.0;
            vec2 dir = dist > 0.0001 ? d / dist : vec2(0.0, 1.0);
            dir.x /= uAspect;
            mv.xy += dir * fall * env * 0.24 * -mv.z;
          }
        }

        gl_Position = projectionMatrix * mv;
        float pulse = 0.78 + 0.22 * sin(uTime * (0.7 + aSeed) + aSeed * 50.0);
        gl_PointSize = aSize * uPixelRatio * (1.0 + uSpeed * 0.7 + uVortex * 0.9) * (62.0 / -mv.z) * (0.85 + near * near * 1.8);

        float fadeFar = smoothstep(-uDepth, -uDepth + 14.0, z);
        float fadeNear = 1.0 - smoothstep(2.0, 5.5, z);
        vAlpha = fadeFar * fadeNear * pulse * (0.45 + aSeed * 0.55) * (0.65 + near * 0.7);
        vSeed = aSeed;
        vSize = aSize;
      }
    `,
    fragmentShader: `
      uniform float uLightMode;
      varying float vAlpha;
      varying float vSeed;
      varying float vSize;

      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        float core = exp(-d * d * 55.0);
        float halo = exp(-d * d * 7.0) * (0.38 + vSize * 0.04);
        float a = (core + halo) * vAlpha * (uLightMode > 0.5 ? 0.45 : 1.0);
        if (a < 0.004) discard;
        vec3 indigo = vec3(0.48, 0.54, 0.99);
        vec3 cyan = vec3(0.22, 0.80, 0.99);
        vec3 col = mix(indigo, cyan, core * (0.4 + vSeed * 0.6));
        gl_FragColor = vec4(col * a, a);
      }
    `,
  });

  const points = new THREE.Points(geo, mat);
  scene.add(points);

  // Floating 3D Wireframe Polyhedra
  const floaters = [];
  const shapes = [
    new THREE.IcosahedronGeometry(2.1, 0),
    new THREE.OctahedronGeometry(1.5, 0),
    new THREE.TorusGeometry(2.2, 0.03, 10, 48),
  ];
  const placements = [
    [-7.5, 3.2, -14],
    [8.2, -3.5, -18],
    [7.0, 4.0, -16],
  ];

  placements.forEach(([x, y, z], idx) => {
    const m = new THREE.MeshBasicMaterial({
      color: idx % 2 === 0 ? 0x38bdf8 : 0x818cf8,
      wireframe: true,
      transparent: true,
      opacity: 0.13,
    });
    const mesh = new THREE.Mesh(shapes[idx], m);
    mesh.position.set(x, y, z);
    scene.add(mesh);
    floaters.push({ mesh, baseY: y, baseX: x, speed: 0.24 + idx * 0.08, phase: idx * 1.7 });
  });

  const resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    uniforms.uAspect.value = w / h;
  };
  resize();
  window.addEventListener('resize', debounce(resize, 150), { passive: true });

  const targetMouse = new THREE.Vector2(0, 0);
  window.addEventListener(
    'pointermove',
    (e) => {
      targetMouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      targetMouse.y = -(e.clientY / window.innerHeight - 0.5) * 2;
    },
    { passive: true }
  );

  window.addEventListener(
    'pointerdown',
    (e) => {
      const ndcX = (e.clientX / window.innerWidth) * 2 - 1;
      const ndcY = -(e.clientY / window.innerHeight) * 2 + 1;
      clicks[clickIdx].set(ndcX, ndcY, uniforms.uClock.value);
      clickIdx = (clickIdx + 1) % clicks.length;
    },
    { passive: true }
  );

  // Trigger 3D Cosmic Vortex + Hyperdrive Warp Surge on entering Projects
  let vortexTarget = 0;
  const projectsSec = document.getElementById('projects');
  if (projectsSec) {
    let wasInProjects = false;
    const projIO = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !wasInProjects) {
          wasInProjects = true;
          vortexTarget = 1.0;
          setTimeout(() => {
            vortexTarget = 0;
          }, 950);
        } else if (!entry.isIntersecting) {
          wasInProjects = false;
        }
      },
      { threshold: 0.1 }
    );
    projIO.observe(projectsSec);
  }

  const observer = new MutationObserver(() => {
    const isLight = document.documentElement.dataset.theme === 'light';
    uniforms.uLightMode.value = isLight ? 1.0 : 0.0;
    floaters.forEach((f) => {
      f.mesh.material.opacity = isLight ? 0.08 : 0.13;
    });
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  let lastScroll = window.scrollY;
  let smoothScroll = window.scrollY;
  let smoothSpeed = 0;
  let lastTime = performance.now();

  const animate = (now) => {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (!reduced) {
      const damp = 1 - Math.exp(-8 * dt);
      uniforms.uTime.value += dt;
      uniforms.uClock.value += dt;
      uniforms.uVortex.value += (vortexTarget - uniforms.uVortex.value) * (1 - Math.exp(-4.5 * dt));

      const sy = window.scrollY;
      const dy = Math.abs(sy - lastScroll);
      lastScroll = sy;
      smoothScroll += (sy - smoothScroll) * damp;
      smoothSpeed += (Math.min(dy * 0.05, 1.8) - smoothSpeed) * damp;

      uniforms.uSpeed.value = smoothSpeed;
      uniforms.uTravel.value = smoothScroll * 0.036;
      uniforms.uMouse.value.lerp(targetMouse, 0.07);

      const t = uniforms.uTime.value;
      floaters.forEach((f) => {
        f.mesh.rotation.x = t * f.speed * 0.7 + uniforms.uMouse.value.y * 0.25;
        f.mesh.rotation.y = t * f.speed + uniforms.uMouse.value.x * 0.35;
        f.mesh.position.y = f.baseY + Math.sin(t * 0.6 + f.phase) * 0.7 + smoothScroll * 0.002;
        f.mesh.position.x = f.baseX + uniforms.uMouse.value.x * 0.75;
      });
    }

    renderer.render(scene, camera);
    if (!reduced) requestAnimationFrame(animate);
  };
  requestAnimationFrame(animate);
}
