const canvas = document.querySelector(".portfolio-scene");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let THREE;
let GLTFLoader;

if (canvas && !reducedMotion.matches) {
  void initializeScene();
}

async function initializeScene() {
  try {
    const [threeModule, loaderModule] = await Promise.all([
      import("https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js"),
      import("https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js"),
    ]);
    THREE = threeModule;
    GLTFLoader = loaderModule.GLTFLoader;
  } catch (error) {
    console.info("3D libraries unavailable; showing the static portfolio artwork.", error);
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: window.innerWidth > 700,
      powerPreference: "low-power",
    });
  } catch (error) {
    console.info("3D scene unavailable; showing the static portfolio artwork.", error);
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60);
  const cameraAim = new THREE.Vector3(0.65, 0.72, 0);
  const cameraPosition = new THREE.Vector3(2.6, 2.1, 7.7);
  camera.position.copy(cameraPosition);
  camera.lookAt(cameraAim);

  scene.add(new THREE.HemisphereLight(0xb9c9ff, 0x141329, 1.8));
  scene.add(new THREE.AmbientLight(0xe0e5ff, 0.65));

  const keyLight = new THREE.DirectionalLight(0xffe6d2, 3.2);
  keyLight.position.set(-3.5, 6, 4);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.left = -5;
  keyLight.shadow.camera.right = 5;
  keyLight.shadow.camera.top = 6;
  keyLight.shadow.camera.bottom = -4;
  keyLight.shadow.bias = -0.00015;
  scene.add(keyLight);

  const fillLight = new THREE.PointLight(0x7867ff, 14, 12);
  fillLight.position.set(3.2, 3.4, -2.6);
  scene.add(fillLight);
  const rimLight = new THREE.PointLight(0x59bdff, 9, 10);
  rimLight.position.set(-3.6, 2.2, -2);
  scene.add(rimLight);

  const groundMaterial = new THREE.MeshStandardMaterial({
    color: 0x080a16,
    roughness: 0.92,
    metalness: 0.02,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), groundMaterial);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.035;
  ground.receiveShadow = true;
  scene.add(ground);

  const desk = buildDesk();
  desk.scale.setScalar(0.9);
  scene.add(desk);
  scene.add(createContactShadow());
  scene.add(createParticles());

  const cameraStages = {
    home: { position: [1.75, 2.1, 7.7], aim: [-0.2, 0.72, 0] },
    about: { position: [2.15, 2.65, 8.2], aim: [-0.1, 0.95, 0] },
    work: { position: [1.3, 1.8, 6.7], aim: [-0.25, 0.62, 0] },
    contact: { position: [2.5, 2.3, 7.6], aim: [0, 0.78, 0] },
  };
  let cameraGoal = cameraStages.home;
  canvas.dataset.cameraStage = "home";
  let pointerX = 0;
  let pointerY = 0;
  let frameId = 0;
  let lastFrameTime = 0;

  function resize() {
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    render();
  }

  function setStage(stage) {
    if (!cameraStages[stage]) return;
    cameraGoal = cameraStages[stage];
    canvas.dataset.cameraStage = stage;
    if (reducedMotion.matches) {
      cameraPosition.fromArray(cameraGoal.position);
      camera.position.copy(cameraPosition);
      cameraAim.fromArray(cameraGoal.aim);
      camera.lookAt(cameraAim);
      render();
    }
  }

  function observeSections() {
    const sections = document.querySelectorAll("[data-camera-stage]");
    if (!("IntersectionObserver" in window)) {
      window.addEventListener("scroll", updateStageFromScroll, { passive: true });
      updateStageFromScroll();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const active = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (active) setStage(active.target.dataset.cameraStage);
      },
      { rootMargin: "-18% 0px -10% 0px", threshold: [0, 0.1, 0.3] },
    );
    sections.forEach((section) => observer.observe(section));
  }

  function updateStageFromScroll() {
    const sections = [...document.querySelectorAll("[data-camera-stage]")];
    const active = sections.find((section) => {
      const bounds = section.getBoundingClientRect();
      return bounds.top <= window.innerHeight * 0.58 && bounds.bottom >= window.innerHeight * 0.3;
    });
    setStage(active ? active.dataset.cameraStage : "home");
  }

  function render() {
    renderer.render(scene, camera);
  }

  function animate(now) {
    frameId = window.requestAnimationFrame(animate);
    if (document.hidden || now - lastFrameTime < 32) return;
    lastFrameTime = now;

    const ease = 0.035;
    cameraPosition.x += (cameraGoal.position[0] - cameraPosition.x) * ease;
    cameraPosition.y += (cameraGoal.position[1] - cameraPosition.y) * ease;
    cameraPosition.z += (cameraGoal.position[2] - cameraPosition.z) * ease;
    cameraAim.x += (cameraGoal.aim[0] - cameraAim.x) * ease;
    cameraAim.y += (cameraGoal.aim[1] - cameraAim.y) * ease;
    cameraAim.z += (cameraGoal.aim[2] - cameraAim.z) * ease;
    camera.position.copy(cameraPosition);
    camera.position.x += pointerX * 0.12;
    camera.position.y += pointerY * 0.08;
    camera.lookAt(cameraAim);
    scene.rotation.y = Math.sin(now * 0.00018) * 0.012;
    render();
  }

  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !reducedMotion.matches) {
      lastFrameTime = 0;
      frameId = window.requestAnimationFrame(animate);
    } else {
      window.cancelAnimationFrame(frameId);
    }
  });
  window.addEventListener(
    "pointermove",
    (event) => {
      pointerX = (event.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (0.5 - event.clientY / window.innerHeight) * 2;
    },
    { passive: true },
  );
  observeSections();
  resize();
  document.body.classList.add("has-portfolio-scene");
  void loadOptionalModel(desk, scene);
  frameId = window.requestAnimationFrame(animate);
}

function buildDesk() {
  const desk = new THREE.Group();
  const materials = {
    wood: new THREE.MeshStandardMaterial({ color: 0x402c41, roughness: 0.48, metalness: 0.12 }),
    edge: new THREE.MeshStandardMaterial({ color: 0x79539f, roughness: 0.38, metalness: 0.32 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x14182b, roughness: 0.48, metalness: 0.35 }),
    screen: new THREE.MeshStandardMaterial({ color: 0x101a34, emissive: 0x171f52, emissiveIntensity: 0.75, roughness: 0.3 }),
    key: new THREE.MeshStandardMaterial({ color: 0x8c7ae8, roughness: 0.4, metalness: 0.2 }),
    glow: new THREE.MeshStandardMaterial({ color: 0x72c8ff, emissive: 0x2887cc, emissiveIntensity: 1.4 }),
  };

  function addBox(parent, material, size, position, castShadow = true) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
    mesh.position.set(...position);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  addBox(desk, materials.wood, [4.1, 0.16, 2.05], [0, 1.02, 0]);
  addBox(desk, materials.edge, [4.12, 0.035, 2.07], [0, 0.925, 0], false);
  for (const x of [-1.72, 1.72]) {
    for (const z of [-0.78, 0.78]) {
      addBox(desk, materials.dark, [0.13, 0.96, 0.13], [x, 0.47, z]);
      addBox(desk, materials.edge, [0.18, 0.055, 0.18], [x, 0.045, z]);
    }
  }

  const stand = new THREE.Group();
  addBox(stand, materials.edge, [0.13, 0.42, 0.11], [0, 0.22, 0]);
  addBox(stand, materials.dark, [0.67, 0.055, 0.36], [0, 0.03, 0.08]);
  addBox(stand, materials.dark, [1.73, 1.1, 0.1], [0, 0.98, -0.16]);
  addBox(stand, materials.screen, [1.55, 0.91, 0.035], [0, 0.98, -0.097], false);
  for (let row = 0; row < 5; row += 1) {
    const line = new THREE.Mesh(
      new THREE.BoxGeometry(0.32 + (row % 3) * 0.16, 0.018, 0.012),
      row === 1 ? materials.glow : materials.key,
    );
    line.position.set(-0.49 + (row % 2) * 0.1, 1.28 - row * 0.12, -0.072);
    stand.add(line);
  }
  desk.add(stand);
  stand.position.set(-0.12, 1.13, -0.62);

  const keyboard = new THREE.Group();
  addBox(keyboard, materials.dark, [1.28, 0.07, 0.43], [0, 0, 0]);
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 11; col += 1) {
      addBox(
        keyboard,
        materials.key,
        [0.075, 0.028, 0.074],
        [-0.53 + col * 0.105, 0.048, -0.13 + row * 0.105],
        false,
      );
    }
  }
  keyboard.position.set(-0.36, 1.12, 0.55);
  desk.add(keyboard);

  const mouse = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 12), materials.dark);
  mouse.scale.set(0.9, 0.38, 1.35);
  mouse.position.set(0.62, 1.12, 0.53);
  mouse.castShadow = true;
  desk.add(mouse);

  const lamp = new THREE.Group();
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.08, 24), materials.dark);
  lampBase.position.y = 0.04;
  lampBase.castShadow = true;
  lamp.add(lampBase);
  addBeam(lamp, materials.edge, 0.055, [0, 0.08, 0], [0, 0.52, -0.08]);
  addBeam(lamp, materials.edge, 0.05, [0, 0.5, -0.08], [0, 0.92, -0.42]);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.31, 0.33, 24, 1, true), materials.edge);
  shade.position.set(0, 0.95, -0.5);
  shade.rotation.x = Math.PI;
  shade.castShadow = true;
  lamp.add(shade);
  const bulb = new THREE.PointLight(0xffd69a, 4, 2.5);
  bulb.position.set(0, 0.82, -0.5);
  lamp.add(bulb);
  lamp.position.set(1.46, 1.1, -0.45);
  desk.add(lamp);

  return desk;
}

function addBeam(parent, material, radius, start, end) {
  const from = new THREE.Vector3(...start);
  const to = new THREE.Vector3(...end);
  const direction = to.clone().sub(from);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.8, radius, direction.length(), 12), material);
  mesh.position.copy(from.add(to).multiplyScalar(0.5));
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

function createContactShadow() {
  const size = 128;
  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = size;
  shadowCanvas.height = size;
  const context = shadowCanvas.getContext("2d");
  const gradient = context.createRadialGradient(size / 2, size / 2, 6, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, "rgba(0, 0, 0, 0.42)");
  gradient.addColorStop(0.55, "rgba(0, 0, 0, 0.23)");
  gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(shadowCanvas);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(5.3, 3.1),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, -0.012, 0);
  return shadow;
}

function createParticles() {
  const count = window.innerWidth < 650 ? 90 : 180;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 11;
    positions[i * 3 + 1] = Math.random() * 6 + 0.1;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 5 - 2;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      color: 0x9ebdff,
      size: window.innerWidth < 650 ? 0.025 : 0.018,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      sizeAttenuation: true,
    }),
  );
  particles.name = "soft-background-particles";
  return particles;
}

async function loadOptionalModel(desk, scene) {
  try {
    const modelUrl = new URL("./model.glb", import.meta.url);
    const response = await fetch(modelUrl, { method: "HEAD" });
    if (!response.ok) return;

    const gltf = await new GLTFLoader().loadAsync(modelUrl.href);
    const model = gltf.scene;
    const bounds = new THREE.Box3().setFromObject(model);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    const largestDimension = Math.max(size.x, size.y, size.z);
    if (!Number.isFinite(largestDimension) || largestDimension <= 0) {
      throw new Error("model.glb has no visible 3D geometry.");
    }

    model.scale.setScalar(3.8 / largestDimension);
    model.position.set(-center.x * model.scale.x, -bounds.min.y * model.scale.y, -center.z * model.scale.z);
    model.traverse((object) => {
      if (object.isMesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });
    scene.remove(desk);
    disposeObject(desk);
    scene.add(model);
  } catch (error) {
    console.info("Using the built-in desk because model.glb could not be loaded.", error);
  }
}

function disposeObject(object) {
  object.traverse((child) => {
    if (!child.isMesh) return;
    child.geometry.dispose();
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    materials.forEach((material) => material.dispose());
  });
}

const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const cards = document.querySelectorAll(".project-card");

if (finePointer.matches && !reducedMotion.matches) {
  cards.forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      const rotateY = (x - 0.5) * 5;
      const rotateX = (0.5 - y) * 5;
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-2px)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });
}
