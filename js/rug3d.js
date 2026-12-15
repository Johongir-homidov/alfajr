// Joynamozning 3D ko'rinishi: o'ramdan yoyilib tushadi, keyin aylantirib ko'rish mumkin.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createRugViewer(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 50);
  camera.position.set(0.9, 1.55, 1.75);

  // yorug'lik: iliq xona + tong nuri
  scene.add(new THREE.HemisphereLight(0xfff1dc, 0x2a1810, 1.1));
  const key = new THREE.DirectionalLight(0xffe2b8, 2.4);
  key.position.set(-1.4, 2.6, 1.2);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = key.shadow.camera.bottom = -1.4;
  key.shadow.camera.right = key.shadow.camera.top = 1.4;
  key.shadow.radius = 6;
  key.shadow.bias = -0.0004;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xc9a36a, 1.4);
  rim.position.set(1.6, 0.6, -1.8);
  scene.add(rim);

  // pol: faqat soyani ko'rsatadi
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: 0.42 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 0.9;
  controls.maxDistance = 3.4;
  controls.maxPolarAngle = Math.PI * 0.47;
  controls.target.set(0, 0, 0);
  controls.autoRotateSpeed = 0.6;

  const W = 0.72, SEG_Y = 220;
  let rug, back, geo, H = 1.2, progress = 1, anim = null, disposed = false;

  const loader = new THREE.TextureLoader();
  const backMat = new THREE.MeshStandardMaterial({ color: 0x3a2418, roughness: 0.95, side: THREE.BackSide });

  function layout(p) {
    // p = 0..1 : qancha qismi yoyilgan. Qolgani spiral o'ram bo'lib turadi.
    const pos = geo.attributes.position, u = p * H;
    // haqiqiy o'ramdagidek: polga tekkan qatlam eng tashqi, uchi markazda
    const turnLen = 2 * Math.PI * 0.03, rOut = 0.012 + 0.0045 * ((H - u) / turnLen);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const t = (i / (geo.parameters.widthSegments + 1) | 0) / SEG_Y * H; // tepadan masofa
      let y, z;
      if (t <= u) { y = H / 2 - t; z = 0; }
      else {
        const d = t - u;
        const r = Math.max(0.008, rOut - 0.0045 * (d / turnLen));
        const a = d / r;
        y = H / 2 - u - r * Math.sin(a);
        z = r - r * Math.cos(a);
      }
      pos.setXYZ(i, x, y, z + 0.003);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }

  function load(url) {
    return new Promise((resolve, reject) => {
      loader.load(url, (tex) => {
        if (disposed) return;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
        H = W * (tex.image.height / tex.image.width);
        if (rug) { scene.remove(rug, back); geo.dispose(); rug.material.map?.dispose(); rug.material.dispose(); }
        geo = new THREE.PlaneGeometry(W, H, 1, SEG_Y);
        const mat = new THREE.MeshPhysicalMaterial({
          map: tex, bumpMap: tex, bumpScale: 1.2, roughness: 0.72,
          sheen: 0.7, sheenRoughness: 0.45, sheenColor: new THREE.Color(0xfff0dc),
        });
        rug = new THREE.Mesh(geo, mat); back = new THREE.Mesh(geo, backMat);
        for (const m of [rug, back]) { m.rotation.x = -Math.PI / 2; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); }
        resize(); frame(); unroll(); resolve();
      }, undefined, reject);
    });
  }

  function unroll() {
    controls.autoRotate = false;
    if (reduce) { progress = 1; layout(1); controls.autoRotate = false; return; }
    const start = performance.now(), dur = 2200;
    anim = (now) => {
      const k = Math.min(1, (now - start) / dur);
      progress = 1 - Math.pow(1 - k, 3);
      layout(progress);
      if (k >= 1) { anim = null; controls.autoRotate = true; }
    };
    layout(0);
  }

  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  function frame() {
    // tor ekranda kamera biroz uzoqroq, joynamoz to'liq sig'sin
    const w = container.clientWidth || 1, h = container.clientHeight || 1;
    camera.position.set(0.9, 1.55, 1.75).setLength((w / h < 0.8 ? 3.5 : 2.3) * (H / 1.2));
    controls.update();
  }
  const ro = new ResizeObserver(resize); ro.observe(container);
  controls.addEventListener('start', () => (controls.autoRotate = false));

  renderer.setAnimationLoop((now) => {
    if (anim) anim(now);
    controls.update();
    renderer.render(scene, camera);
  });

  return {
    load,
    replay: () => { if (rug) { frame(); unroll(); } },
    dispose() {
      disposed = true; ro.disconnect(); renderer.setAnimationLoop(null); controls.dispose();
      if (rug) { geo.dispose(); rug.material.map?.dispose(); rug.material.dispose(); }
      backMat.dispose(); renderer.dispose(); renderer.domElement.remove();
    },
  };
}
