import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import {
  createCropMesh,
  createCumulusCloud,
  createEvilCat,
  createLightningBolt,
  createPixarCloud,
  createRidingMower,
  createRobloxAvatar,
  createRobloxDog,
  makeSignTexture,
  makeStudMaterial
} from './roblox.js';

/**
 * Renders a LIVE, ULTRA-SHINY, CRISP PBR 3D WebGL Promoted App Store Hero Key-Art Diorama
 * with RoomEnvironment clearcoat reflections & selective HDR UnrealBloomPass:
 * - Holly McDowell smiling wide with CROSSED EYES roaring in on her glossy JOHN DEERE!
 * - YOU ascending as PODCAST GOD (metallic gold crown + glowing halo) with Dan, Jake (ACL brace) & Kip!
 * - Earlybird 2.5mg THC Gummy Jar + Brandon Aubrey Goalpost + Dragon Den Neon + Dallas Reunion Tower!
 * - Cumulus ("THE CLOUD") firing lightning & red C&D papers from the upper left!
 *
 * Returns a `{ destroy() }` handle so gameplay runs at full GPU speed once Play is clicked.
 */
export function createSplashHeroScene(canvas) {
  if (!canvas) return { destroy() {} };

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.96;

  const scene = new THREE.Scene();

  // Studio PBR Environment Reflections (sharp clearcoat highlights on toy plastic, gold & John Deere paint!)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.42;

  const camera = new THREE.PerspectiveCamera(39, 1200 / 500, 0.1, 140);
  camera.position.set(0.25, 2.75, 12.7);
  camera.lookAt(0.35, 2.35, -0.5);

  // Selective HDR Bloom — ONLY true glowing emissives (>1.35) get a sleek neon sparkle halo!
  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(1200, 500), 0.18, 0.35, 1.35);
  const outputPass = new OutputPass();
  composer.addPass(renderPass);
  composer.addPass(bloomPass);
  composer.addPass(outputPass);

  // --- 1. DEEP ELECTRIC ROYAL BLUE → GOLDEN SUNSET SKY DOME (ZERO WASHED-OUT HAZE!) ---
  const skyGeo = new THREE.SphereGeometry(68, 32, 24);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(0x0b2580) },
      midColor: { value: new THREE.Color(0x1680f5) },
      horizonColor: { value: new THREE.Color(0xffb449) },
      sunDir: { value: new THREE.Vector3(-0.08, 0.2, -0.97).normalize() }
    },
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 horizonColor;
      uniform vec3 sunDir;
      varying vec3 vWorldDir;
      void main() {
        vec3 d = normalize(vWorldDir);
        float h = clamp(d.y * 1.65 + 0.04, 0.0, 1.0);
        vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.38, h));
        col = mix(col, topColor, smoothstep(0.32, 0.9, h));
        // Crisp comic App-Store sunburst rays (balanced below bloom threshold!)
        float sunDot = max(dot(d, sunDir), 0.0);
        col += vec3(1.0, 0.85, 0.42) * pow(sunDot, 28.0) * 0.52;
        float angle = atan(d.y - sunDir.y, d.x - sunDir.x);
        float rays = pow(max(0.0, sin(angle * 11.0)), 4.0) * smoothstep(0.45, 0.98, sunDot);
        col += vec3(1.0, 0.92, 0.6) * rays * 0.14;
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // --- 2. CRISP HIGH-CONTRAST STUDIO LIGHTING ---
  const hemi = new THREE.HemisphereLight(0xcdeaff, 0x166534, 0.6);
  scene.add(hemi);

  // Crisp sculpt Key Light (gives glossy highlights + rich shadow contrast on every face & brick!)
  const keyLight = new THREE.DirectionalLight(0xfff7e6, 1.35);
  keyLight.position.set(7, 11, 10);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.left = -12;
  keyLight.shadow.camera.right = 12;
  keyLight.shadow.camera.top = 10;
  keyLight.shadow.camera.bottom = -8;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  // Warm Golden Sunset Rim Light from behind (makes characters & mower POP cleanly off the background!)
  const rimLight = new THREE.DirectionalLight(0xffb74d, 1.25);
  rimLight.position.set(-4, 7, -10);
  scene.add(rimLight);

  // Subtle cool sky fill left & warm sparkle fill right
  const coolFill = new THREE.PointLight(0x38bdf8, 4.2, 22);
  coolFill.position.set(-6, 4.5, 6);
  scene.add(coolFill);

  const hollyFill = new THREE.PointLight(0xfff3c4, 3.2, 14);
  hollyFill.position.set(5.4, 4.6, 4.0);
  scene.add(hollyFill);

  // --- 3. VIBRANT STUDDED EMERALD LAWN + FARM PLOT ---
  const lawnBase = new THREE.Mesh(
    new THREE.BoxGeometry(48, 1, 34),
    makeStudMaterial(0x2fb344, 24, 17, { roughness: 0.36, metalness: 0.06 })
  );
  lawnBase.position.set(0, -0.5, 0);
  lawnBase.receiveShadow = true;
  scene.add(lawnBase);

  // Raised wooden crop bed on left foreground
  const bedFrame = new THREE.Mesh(
    new THREE.BoxGeometry(4.0, 0.3, 3.3),
    new THREE.MeshPhysicalMaterial({ color: 0x7c340b, roughness: 0.35, clearcoat: 0.55 })
  );
  bedFrame.position.set(-4.1, 0.15, 2.75);
  bedFrame.rotation.y = 0.22;
  bedFrame.receiveShadow = true;
  const bedSoil = new THREE.Mesh(
    new THREE.BoxGeometry(3.55, 0.34, 2.85),
    makeStudMaterial(0x47250e, 2, 2, { roughness: 0.72 })
  );
  bedSoil.position.set(-4.1, 0.18, 2.75);
  bedSoil.rotation.y = 0.22;
  bedSoil.receiveShadow = true;
  scene.add(bedFrame, bedSoil);

  // --- 4. BACKGROUND: CRISP DALLAS SKYLINE + GLOWING REUNION TOWER + DRAGON DEN MARQUEE ---
  const skyline = new THREE.Group();
  const cityMat = new THREE.MeshStandardMaterial({ color: 0x162b54, roughness: 0.55, metalness: 0.35 });
  const specs = [
    [-16, 9, -22, 3.2, 9, 3],
    [-11.5, 13, -24, 3.6, 13, 3.2],
    [-7, 8, -21, 3.0, 8, 2.8],
    [8.5, 11, -22, 3.4, 11, 3.2],
    [13, 15.5, -24, 3.6, 15.5, 3.4], // Green neon BofA Plaza!
    [17.5, 9.5, -22, 3.2, 9.5, 3]
  ];
  specs.forEach(([x, h, z, w, hh, d], i) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), cityMat);
    b.position.set(x, h / 2 - 0.5, z);
    skyline.add(b);
    if (i === 4) {
      const neon = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.26, hh + 0.26, 0.3),
        new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x22c55e, emissiveIntensity: 1.8 })
      );
      neon.position.set(x, h / 2 - 0.5, z + d / 2);
      skyline.add(neon);
    }
  });
  // Sparkling Golden Reunion Tower!
  const rShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.52, 13.0, 10),
    new THREE.MeshStandardMaterial({ color: 0xdbeafe, metalness: 0.5, roughness: 0.3 })
  );
  rShaft.position.set(4.5, 6.0, -21);
  const rBall = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.2, 1),
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.7,
      flatShading: true
    })
  );
  rBall.position.set(4.5, 12.9, -21);
  skyline.add(rShaft, rBall);
  scene.add(skyline);

  // Glossy "THE DRAGON DEN" Studio Backdrop + Blazing Neon Sign (positioned cleanly above heroes!)
  const denGroup = new THREE.Group();
  denGroup.position.set(-0.5, 0, -6.5);
  const denBody = new THREE.Mesh(
    new THREE.BoxGeometry(10.6, 4.4, 3.2),
    new THREE.MeshPhysicalMaterial({ color: 0x111a2e, roughness: 0.28, metalness: 0.2, clearcoat: 0.85 })
  );
  denBody.position.y = 2.2;
  denBody.receiveShadow = true;
  const denTrimL = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 4.4, 0.24),
    new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xfacc15, emissiveIntensity: 1.9 })
  );
  denTrimL.position.set(-5.32, 2.2, 1.6);
  const denTrimR = denTrimL.clone();
  denTrimR.position.x = 5.32;

  const signBack = new THREE.Mesh(
    new THREE.BoxGeometry(8.8, 1.85, 0.38),
    new THREE.MeshPhysicalMaterial({ color: 0x0b1220, roughness: 0.2, clearcoat: 1.0 })
  );
  signBack.position.set(0, 6.05, 1.35);
  const signNeonBorder = new THREE.Mesh(
    new THREE.BoxGeometry(9.08, 2.1, 0.26),
    new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 1.65 })
  );
  signNeonBorder.position.set(0, 6.05, 1.24);
  const signFace = new THREE.Mesh(
    new THREE.PlaneGeometry(8.5, 1.62),
    new THREE.MeshBasicMaterial({
      map: makeSignTexture('🐉 THE DRAGON DEN', 'GAMEDAY TRT STUDIO • LIVE TO TAPE', '#0b1220', '#fde047', '#46e878')
    })
  );
  signFace.position.set(0, 6.05, 1.56);
  denGroup.add(denBody, denTrimL, denTrimR, signNeonBorder, signBack, signFace);
  scene.add(denGroup);

  // Clean sculpted flat-bottom Pixar white clouds in the sky (just like Image 1!)
  const skyCloudR = createPixarCloud(0.68);
  skyCloudR.position.set(5.4, 5.5, -5.5);
  scene.add(skyCloudR);

  // --- 5. CENTER HEROES (DYNAMIC [IMAGE 1] VINYL-TOY ACTION POSES!) ---
  // YOU — PODCAST GOD (Dynamic mid-sprint heroic leap with C-clamp hands, spiky hair, crown & halo!)
  const heroYou = createRobloxAvatar({
    skin: 0xf7c991,
    shirt: 0x1589d6,
    pants: 0x242933,
    shirtText: 'PODCAST\nGOD',
    shirtAccent: '#fef08a',
    face: 'happy',
    hat: 'spikyHero',
    hatColor: 0x6e4422,
    scale: 1.08,
    hideUI: true
  });
  heroYou.setPodcastGod(true);
  heroYou.root.position.set(-0.6, 0.25, 1.85);
  heroYou.root.rotation.set(0.14, 0.22, -0.06); // Dynamic mid-air sprint tilt!
  scene.add(heroYou.root);

  // Dan McDowell (Real caricature: navy cap, 3D rectangular glasses, 3D salt-and-pepper beard!)
  const heroDan = createRobloxAvatar({
    skin: 0xf7c9a0,
    shirt: 0x1e2533,
    pants: 0x334155,
    shirtText: 'DUMB\nZONE',
    shirtAccent: '#fde047',
    face: 'dan',
    hat: 'cap',
    hatColor: 0x1e3a8a,
    scale: 1.02,
    hideUI: true
  });
  heroDan.root.position.set(-2.55, 0, 0.35);
  heroDan.root.rotation.y = 0.36;
  heroDan.leftArmPivot.rotation.set(-0.95, 0, -0.25);
  heroDan.rightArmPivot.rotation.set(-0.45, 0, 0.2);
  scene.add(heroDan.root);

  // Jake Kemp (Real caricature: sculpted dark hair fade, crisp white NO PUPPET tee + Blue ACL Brace!)
  const heroJake = createRobloxAvatar({
    skin: 0xf7c9a0,
    shirt: 0xf8fafc,
    pants: 0x2c3442,
    shirtText: 'NO\nPUPPET',
    shirtAccent: '#0f172a',
    face: 'jake',
    hat: 'jakeHair',
    hatColor: 0x261a12,
    aclBrace: true,
    scale: 1.08,
    hideUI: true
  });
  heroJake.root.position.set(1.0, 0, -0.45);
  heroJake.root.rotation.y = -0.24;
  heroJake.rightArmPivot.rotation.set(-1.35, 0, 0.28);
  scene.add(heroJake.root);

  // Evil Caricature Cat sneaking cleanly beside Kip & the Earlybird THC jar!
  const heroCat = createEvilCat({ hideUI: true });
  heroCat.root.position.set(-3.85, 0.04, 4.05);
  heroCat.root.rotation.y = 0.62;
  heroCat.root.scale.setScalar(0.95);
  scene.add(heroCat.root);

  // Kip leaping happily in front center-left!
  const heroKip = createRobloxDog('Kip', { hideUI: true });
  heroKip.root.position.set(-1.95, 0.08, 3.85);
  heroKip.root.rotation.y = 0.65;
  heroKip.root.scale.setScalar(1.02);
  scene.add(heroKip.root);

  // --- 6. STAR OF THE FOREGROUND RIGHT: HOLLY SMILING WITH CROSSED EYES ON HER JOHN DEERE!! ---
  const heroMower = createRidingMower({ hideUI: true, glossy: true });
  heroMower.root.position.set(2.85, 0.08, 3.45);
  heroMower.root.rotation.set(-0.05, -0.46, -0.04); // Dynamic action charge right toward viewer!
  heroMower.root.scale.setScalar(1.25);
  if (heroMower.dHead) {
    // Turn Holly's smiling crossed-eyed face straight toward the camera!
    heroMower.dHead.rotation.y = 0.26;
  }
  scene.add(heroMower.root);

  // --- 7. LEFT FOREGROUND PROPS: EARLYBIRD 2.5MG THC JAR + AUBREY GOALPOST + VIEWER MAIL ---
  const earlybirdProp = createCropMesh('earlybird');
  earlybirdProp.position.set(-4.15, 0.36, 2.75);
  earlybirdProp.scale.setScalar(1.28);
  scene.add(earlybirdProp);

  const aubreyProp = createCropMesh('aubrey');
  aubreyProp.position.set(-5.15, 0.0, 0.15);
  aubreyProp.rotation.y = 0.32;
  aubreyProp.scale.setScalar(1.22);
  scene.add(aubreyProp);

  const mailProp = createCropMesh('viewermail');
  mailProp.position.set(-5.35, 0.34, 2.55);
  mailProp.rotation.y = 0.58;
  mailProp.scale.setScalar(0.84);
  scene.add(mailProp);

  // --- 8. UPPER LEFT: PUFFY ROUNDED "CUMULUS" HURLING A BLAZING 3D LIGHTNING BOLT + RED C&D! ---
  const stormGroup = createCumulusCloud({ scale: 0.62, showPlate: false });
  stormGroup.position.set(-5.35, 5.2, -1.6);
  stormGroup.rotation.y = 0.38;

  // Blazing jagged 3D lightning bolt shooting straight down from Cumulus!
  const heroBolt = createLightningBolt(new THREE.Vector3(-4.8, 4.3, -1.1), new THREE.Vector3(-4.15, 1.5, 2.2));
  heroBolt.scale.setScalar(0.85);
  scene.add(heroBolt);

  // Spinning red Cease & Desist paper
  const cdCard = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.88, 0.1),
    new THREE.MeshBasicMaterial({ map: makeSignTexture('C&D!', 'CUMULUS', '#dc2626', '#ffffff', '#fef08a') })
  );
  cdCard.position.set(2.2, -2.0, 1.6);
  stormGroup.add(cdCard);
  scene.add(stormGroup);

  // --- 9. FLOATING SHINY METALLIC GOLD COINS (Framed cleanly around edges — never blocking faces!) ---
  const coins = [];
  const coinGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.07, 16);
  const coinMat = new THREE.MeshStandardMaterial({
    color: 0xffd700,
    metalness: 0.92,
    roughness: 0.12,
    emissive: 0xb45309,
    emissiveIntensity: 0.35
  });
  const coinSpots = [
    [-5.8, 3.8, 1.2], [-3.4, 4.4, -0.5], [-1.7, 4.6, 0.4],
    [1.8, 4.6, 0.5], [4.6, 4.2, 1.5], [5.4, 2.5, 2.4],
    [4.8, 1.2, 3.8], [-5.5, 2.0, 3.5]
  ];
  coinSpots.forEach(([cx, cy, cz], i) => {
    const coin = new THREE.Mesh(coinGeo, coinMat);
    coin.rotation.x = Math.PI / 2;
    const base = new THREE.Vector3(cx, cy, cz);
    coin.position.copy(base);
    scene.add(coin);
    coins.push({ mesh: coin, base, phase: i * 0.9, spd: 1.8 + (i % 3) * 0.45 });
  });

  // Flying emerald grass blades kicking out behind Holly's John Deere deck!
  const grassSpray = [];
  const grassMat = new THREE.MeshStandardMaterial({
    color: 0x4ade80,
    emissive: 0x16a34a,
    emissiveIntensity: 0.65,
    roughness: 0.25
  });
  const grassGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
  for (let i = 0; i < 20; i++) {
    const g = new THREE.Mesh(grassGeo, grassMat);
    scene.add(g);
    grassSpray.push({
      mesh: g,
      t: Math.random(),
      spreadX: 0.6 + Math.random() * 2.2,
      spreadY: 0.3 + Math.random() * 1.4,
      spreadZ: -0.5 - Math.random() * 2.0
    });
  }

  // Resize helper matched to container dimensions
  const syncSize = () => {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(320, Math.round(rect.width || 1000));
    const h = Math.max(180, Math.round(rect.height || 420));
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    bloomPass.setSize(w, h);
  };
  syncSize();
  window.addEventListener('resize', syncSize);

  // --- LIVE HERO ANIMATION LOOP ---
  let rafId = 0;
  let disposed = false;
  const clock = new THREE.Clock();
  let t = 0;

  const animate = () => {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    t += dt;

    // Gentle glossy App-Store trailer camera breathe
    camera.position.x = 0.25 + Math.sin(t * 0.55) * 0.36;
    camera.position.y = 2.75 + Math.sin(t * 0.85) * 0.1;
    camera.lookAt(0.35, 2.35, -0.5);

    // Podcast God Hero dynamic mid-sprint leap hover + halo spin
    heroYou.root.position.y = 0.28 + Math.sin(t * 3.0) * 0.12;
    heroYou.animate(dt, 0, t, true);

    heroDan.body.position.y = Math.sin(t * 2.5) * 0.03;
    heroJake.body.position.y = Math.sin(t * 2.5 + 1.4) * 0.03;
    heroCat.animate(dt, false, t);
    heroKip.animate(dt, true, t, true);

    // Holly's John Deere roaring with rumbling vibration & spinning blades!
    heroMower.animate(dt, 9.5, t);
    heroMower.root.position.y = 0.08 + Math.abs(Math.sin(t * 14)) * 0.035;
    if (heroMower.driver) {
      heroMower.driver.rotation.z = Math.sin(t * 7) * 0.04;
    }

    // Earlybird jar gently rotates & sparkles
    earlybirdProp.rotation.y = t * 0.85;

    // Reunion Tower golden slow spin
    rBall.rotation.y = t * 0.45;

    // Cumulus Cloud hover + crackling lightning flicker + tumbling C&D
    stormGroup.position.y = 5.2 + Math.sin(t * 1.9) * 0.16;
    heroBolt.visible = Math.sin(t * 9) > -0.45;
    cdCard.rotation.z = Math.sin(t * 3.5) * 0.35;
    cdCard.rotation.y = t * 1.6;

    // Floating metallic coins
    for (const c of coins) {
      c.mesh.rotation.z = t * c.spd + c.phase;
      c.mesh.position.y = c.base.y + Math.sin(t * 2.1 + c.phase) * 0.22;
    }

    // Grass clippings spraying from Holly's John Deere deck!
    for (const g of grassSpray) {
      g.t = (g.t + dt * 1.35) % 1;
      const p = g.t;
      g.mesh.position.set(
        3.8 + g.spreadX * p,
        0.35 + g.spreadY * Math.sin(p * Math.PI),
        2.6 + g.spreadZ * p
      );
      g.mesh.rotation.set(t * 7, t * 6, t * 5);
      g.mesh.scale.setScalar(1.0 - p * 0.65);
    }

    composer.render();
  };
  animate();

  return {
    destroy() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', syncSize);
      envTex.dispose();
      pmrem.dispose();
      composer.dispose();
      renderer.dispose();
    }
  };
}
