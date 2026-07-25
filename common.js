// common.js - stuff thats shared between all 3 subject pages so i dont
// have to copy paste the same texture code into every single file lol

// ============================================================
// TEXTURES (all canvas-generated, no image files needed)
// ============================================================

// grid texture for the ground - texture #1
function gridTex() {
  const size = 512;
  const cnv = document.createElement('canvas');
  cnv.width = size;
  cnv.height = size;
  const ctx = cnv.getContext('2d');

  ctx.fillStyle = '#e9fac8';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#a3d977';
  ctx.lineWidth = 2;
  const step = 32;
  for (let i = 0; i <= size; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(cnv);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

// speckly sun surface texture - texture #2
function sunTex() {
  const size = 256;
  const cnv = document.createElement('canvas');
  cnv.width = size;
  cnv.height = size;
  const ctx = cnv.getContext('2d');

  const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 1.4);
  grad.addColorStop(0, '#fff3bf');
  grad.addColorStop(0.5, '#ffd43b');
  grad.addColorStop(1, '#ff922b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 180; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 1 + Math.random() * 3;
    const shade = Math.random() > 0.5 ? '#e8590c' : '#fff9db';
    ctx.fillStyle = shade;
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  return new THREE.CanvasTexture(cnv);
}

// banded gas-giant style planet texture - texture #3 (different hue per planet)
function planetTex(hueBase) {
  const w = 256, h = 128;
  const cnv = document.createElement('canvas');
  cnv.width = w;
  cnv.height = h;
  const ctx = cnv.getContext('2d');

  const bandCount = 10 + Math.floor(Math.random() * 6);
  for (let i = 0; i < bandCount; i++) {
    const y = (i / bandCount) * h;
    const bandH = h / bandCount;
    const hue = (hueBase + (Math.random() - 0.5) * 20) % 360;
    const light = 45 + Math.random() * 20;
    ctx.fillStyle = `hsl(${hue}, 65%, ${light}%)`;
    ctx.fillRect(0, y, w, bandH + 1);
  }

  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = `hsla(${hueBase}, 70%, 30%, 0.4)`;
    const x = Math.random() * w;
    const y = Math.random() * h;
    const r = 8 + Math.random() * 14;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(cnv);
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

// electron-cloud style speckled texture for atoms - texture #4
function atomTex(baseColor, speckColor) {
  const size = 128;
  const cnv = document.createElement('canvas');
  cnv.width = size;
  cnv.height = size;
  const ctx = cnv.getContext('2d');

  const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 1.5);
  grad.addColorStop(0, baseColor.light);
  grad.addColorStop(1, baseColor.dark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = speckColor;
    ctx.globalAlpha = 0.25;
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 0.5 + Math.random() * 1.5;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  return new THREE.CanvasTexture(cnv);
}

// ============================================================
// SCENE / RENDERER SETUP
// ============================================================

// creates the scene + ground + lights that every page starts with
function initScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87ceeb);
  scene.fog = new THREE.Fog(0x87ceeb, 20, 60);

  const ambient = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambient);

  const point = new THREE.PointLight(0xffffff, 1, 100);
  point.position.set(10, 20, 10);
  scene.add(point);

  const groundTexture = gridTex();
  const groundGeo = new THREE.PlaneGeometry(60, 60);
  const groundMat = new THREE.MeshStandardMaterial({ map: groundTexture });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1;
  scene.add(ground);

  return scene;
}

function initRender() {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  document.body.appendChild(renderer.domElement);
  return renderer;
}

function fixResize(camera, renderer) {
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

// ============================================================
// CAMERA CONTROLS (drag to rotate, scroll to zoom)
// ============================================================

// returns {attach, updateCameraPosition} - call attach(renderer.domElement) once
function makeCam(camera, opts) {
  opts = opts || {};
  const cameraAngle = { theta: opts.theta || 0.9, phi: opts.phi || 1.0 };
  let cameraDist = opts.dist || 20;
  const minDist = opts.minDist || 4;
  const maxDist = opts.maxDist || 50;
  const lookY = opts.lookY !== undefined ? opts.lookY : 1;

  function updateCameraPosition() {
    const x = cameraDist * Math.sin(cameraAngle.phi) * Math.cos(cameraAngle.theta);
    const z = cameraDist * Math.sin(cameraAngle.phi) * Math.sin(cameraAngle.theta);
    const y = cameraDist * Math.cos(cameraAngle.phi);
    camera.position.set(x, y, z);
    camera.lookAt(0, lookY, 0);
  }

  function attach(domEl) {
    let isDragging = false;
    let prevMouse = { x: 0, y: 0 };

    domEl.addEventListener('mousedown', (e) => {
      isDragging = true;
      prevMouse = { x: e.clientX, y: e.clientY };
    });
    window.addEventListener('mouseup', () => isDragging = false);
    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevMouse.x;
      const dy = e.clientY - prevMouse.y;
      prevMouse = { x: e.clientX, y: e.clientY };

      cameraAngle.theta -= dx * 0.005;
      cameraAngle.phi -= dy * 0.005;
      cameraAngle.phi = Math.max(0.2, Math.min(Math.PI / 2.1, cameraAngle.phi));

      updateCameraPosition();
    });

    domEl.addEventListener('wheel', (e) => {
      cameraDist += e.deltaY * 0.02;
      cameraDist = Math.max(minDist, Math.min(maxDist, cameraDist));
      updateCameraPosition();
    });

    updateCameraPosition();
  }

  return { attach, updateCameraPosition };
}

// ============================================================
// CHEMISTRY BOND HELPER (used only on the chemistry page, but
// its generic enough that it lives here too)
// ============================================================

function mkBond(startVec, endVec) {
  const direction = new THREE.Vector3().subVectors(endVec, startVec);
  const length = direction.length();
  const bondGeo = new THREE.CylinderGeometry(0.08, 0.08, length, 8);
  const bondMat = new THREE.MeshStandardMaterial({ color: 0xadb5bd });
  const bond = new THREE.Mesh(bondGeo, bondMat);

  const midpoint = new THREE.Vector3().addVectors(startVec, endVec).multiplyScalar(0.5);
  bond.position.copy(midpoint);
  bond.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.clone().normalize());

  return bond;
}