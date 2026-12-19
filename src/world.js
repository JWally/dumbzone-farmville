import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  createCumulusCloud,
  createGhostBodhi,
  createMilkTruck,
  createNameplate,
  createPixarCloud,
  createRidingMower,
  createRobloxAvatar,
  createRobloxDog,
  makeSignTexture,
  makeStudMaterial,
  makeVinylMat
} from './roblox.js';
import { UPGRADES } from './lore.js';

export function buildWorld(scene) {
  const world = {
    plots: [],
    pads: new Map(),
    buildings: {},
    npcs: {},
    colliders: [], // simple AABB [{minX, maxX, minZ, maxZ}]
    interactables: [],
    drone: null,
    pizzaSign: null,
    mixerLight: null,
    theCloud: null,
    carpetPieces: []
  };

  // --- SKY & LIGHTING (Bright cheerful classic Roblox day) ---
  scene.background = new THREE.Color(0x6ec3ff);
  scene.fog = new THREE.Fog(0x6ec3ff, 58, 125);

  const hemi = new THREE.HemisphereLight(0xeef8ff, 0x4ca952, 1.12);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff9e6, 1.5);
  sun.position.set(18, 38, 28);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 5;
  sun.shadow.camera.far = 110;
  sun.shadow.camera.left = -36;
  sun.shadow.camera.right = 36;
  sun.shadow.camera.top = 36;
  sun.shadow.camera.bottom = -36;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  // --- CLASSIC ROBLOX STUDDED GRASS BASEPLATE ---
  const grass = new THREE.Mesh(
    new THREE.BoxGeometry(96, 1, 96),
    makeStudMaterial(0x4cb944, 48, 48, { roughness: 0.72 })
  );
  grass.position.y = -0.5;
  grass.receiveShadow = true;
  scene.add(grass);

  // Concrete Driveway / Studio Pad (North to South walkway)
  const driveway = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.08, 34),
    makeStudMaterial(0xb0b8c4, 3, 17, { roughness: 0.8 })
  );
  driveway.position.set(0, 0.04, 17.5);
  driveway.receiveShadow = true;
  scene.add(driveway);

  // Central wooden plaza border around farm plots
  const farmPad = new THREE.Mesh(
    new THREE.BoxGeometry(19.5, 0.06, 14.5),
    makeStudMaterial(0xd9b37c, 10, 7, { roughness: 0.75 })
  );
  farmPad.position.set(0, 0.03, 1.2);
  farmPad.receiveShadow = true;
  scene.add(farmPad);

  // --- WHITE ROBLOX PICKET FENCE AROUND COMPOUND ---
  const fenceMat = makeStudMaterial(0xf8fafc, 1, 1);
  const addFenceLine = (x1, z1, x2, z2) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(len, 0.25, 0.22), fenceMat);
    bar.position.set((x1 + x2) / 2, 1.0, (z1 + z2) / 2);
    bar.rotation.y = -Math.atan2(dz, dx);
    bar.castShadow = true;
    scene.add(bar);
    const bar2 = bar.clone();
    bar2.position.y = 0.5;
    scene.add(bar2);
    const steps = Math.max(2, Math.floor(len / 2.2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.45, 0.32), fenceMat);
      post.position.set(x1 + dx * t, 0.72, z1 + dz * t);
      post.castShadow = true;
      scene.add(post);
    }
  };
  addFenceLine(-21, -20, 21, -20);
  addFenceLine(-21, -20, -21, 24);
  addFenceLine(21, -20, 21, 24);
  addFenceLine(-21, 24, -4, 24);
  addFenceLine(4, 24, 21, 24);

  // --- 15-SECOND REWIND ENTRANCE ARCHWAY (SOUTH) ---
  const archGroup = new THREE.Group();
  archGroup.position.set(0, 0, 24);
  const pillarMat = makeStudMaterial(0x1e293b, 1, 3);
  const pL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 5.2, 0.9), pillarMat);
  pL.position.set(-4.2, 2.6, 0);
  pL.castShadow = true;
  const pR = pL.clone();
  pR.position.x = 4.2;
  const beam = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.9, 0.6), makeStudMaterial(0x0f172a, 4, 1));
  beam.position.set(0, 5.2, 0);
  beam.castShadow = true;
  const signPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(8.8, 1.65),
    new THREE.MeshBasicMaterial({
      map: makeSignTexture('THE DUMB ZONE', 'CONTENT-FARMVILLE • DUMBZONE.COM', '#0f172a', '#ffffff', '#46e878')
    })
  );
  signPlane.position.set(0, 5.2, 0.32);
  const signBack = signPlane.clone();
  signBack.rotation.y = Math.PI;
  signBack.position.z = -0.32;
  archGroup.add(pL, pR, beam, signPlane, signBack);
  scene.add(archGroup);

  // --- DISTANT BLOCKY DALLAS SKYLINE + ICONIC REUNION TOWER! ---
  const skyline = new THREE.Group();
  const bldgColors = [0x64748b, 0x475569, 0x94a3b8, 0x334155];
  const towers = [
    [-38, 18, -56, 7, 18, 7],
    [-26, 26, -62, 8, 26, 8],
    [-12, 16, -58, 9, 16, 7],
    [14, 24, -60, 8, 24, 8],
    [28, 30, -64, 7, 30, 7], // Bank of America green outline vibe!
    [40, 17, -56, 8, 17, 7]
  ];
  towers.forEach(([x, h, z, w, hh, d], i) => {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(w, hh, d),
      new THREE.MeshStandardMaterial({ color: bldgColors[i % bldgColors.length], roughness: 0.9 })
    );
    m.position.set(x, h / 2 - 1, z);
    skyline.add(m);
    if (i === 4) {
      // Green neon Dallas BofA Plaza outline!
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.4, hh + 0.4, 0.5),
        new THREE.MeshBasicMaterial({ color: 0x22c55e })
      );
      strip.position.set(x, h / 2 - 1, z + d / 2);
      skyline.add(strip);
    }
  });
  // Blocky Reunion Tower!
  const reunionShaft = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 28, 2.6),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 })
  );
  reunionShaft.position.set(1, 13, -60);
  const reunionBall = new THREE.Mesh(
    new THREE.IcosahedronGeometry(5.2, 1),
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.45,
      flatShading: true
    })
  );
  reunionBall.position.set(1, 29, -60);
  skyline.add(reunionShaft, reunionBall);
  scene.add(skyline);
  world.reunionBall = reunionBall;

  // --- BLOCKY ROBLOX TREES & FLUFFY BLOCKY CLOUDS ---
  const addRobloxTree = (x, z, s = 1) => {
    const t = new THREE.Group();
    t.position.set(x, 0, z);
    t.scale.setScalar(s);
    const trunk = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.6, 1.1), makeStudMaterial(0x78350f, 1, 3));
    trunk.position.y = 1.8;
    trunk.castShadow = true;
    const leaves1 = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.6, 4.2), makeStudMaterial(0x2d9a3e, 3, 2));
    leaves1.position.y = 4.5;
    leaves1.castShadow = true;
    const leaves2 = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.8, 2.8), makeStudMaterial(0x38b34a, 2, 2));
    leaves2.position.y = 6.5;
    leaves2.castShadow = true;
    t.add(trunk, leaves1, leaves2);
    scene.add(t);
  };
  [
    [-26, -15, 1.1], [-28, 2, 1.2], [-25, 18, 1.0],
    [26, -14, 1.15], [28, 6, 1.25], [25, 19, 1.0],
    [-16, -26, 1.2], [16, -26, 1.1]
  ].forEach(([x, z, s]) => addRobloxTree(x, z, s));

  // Clean sculpted flat-bottom Pixar sky clouds (exact Image 1 style!)
  [
    [-24, 24, -18, 1.5],
    [20, 27, -25, 1.7],
    [-10, 26, 22, 1.3],
    [28, 23, 14, 1.4]
  ].forEach(([x, y, z, s]) => {
    const cg = createPixarCloud(s);
    cg.position.set(x, y, z);
    scene.add(cg);
  });

  // --- NORTH STUDIO: HIGH ATOP DAN'S GARAGE (UPGRADES INTO DRAGON DEN!) ---
  const garageGroup = new THREE.Group();
  garageGroup.position.set(0, 0, -14.8);

  const floorSlab = new THREE.Mesh(new THREE.BoxGeometry(12, 0.3, 7), makeStudMaterial(0x94a3b8, 6, 3));
  floorSlab.position.y = 0.15;
  floorSlab.receiveShadow = true;
  garageGroup.add(floorSlab);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(12, 5.2, 0.6), makeStudMaterial(0xe2e8f0, 6, 3));
  backWall.position.set(0, 2.75, -3.2);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.6, 5.2, 6.6), makeStudMaterial(0xe2e8f0, 3, 3));
  sideL.position.set(-5.7, 2.75, 0);
  sideL.castShadow = true;
  const sideR = sideL.clone();
  sideR.position.x = 5.7;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(13, 0.7, 8), makeStudMaterial(0x475569, 6, 4));
  roof.position.set(0, 5.65, 0);
  roof.castShadow = true;
  garageGroup.add(backWall, sideL, sideR, roof);

  // Garage banner sign (swaps when Dragon Den is unlocked!)
  const studioSignMat = new THREE.MeshBasicMaterial({
    map: makeSignTexture("HIGH ATOP DAN'S GARAGE", 'LIVE TO TAPE • NO PUPPET PRODUCTIONS', '#1e293b', '#ffffff', '#63c7ff')
  });
  const studioSign = new THREE.Mesh(new THREE.PlaneGeometry(10.6, 1.9), studioSignMat);
  studioSign.position.set(0, 6.75, 3.6);
  const studioSignBacking = new THREE.Mesh(new THREE.BoxGeometry(11.0, 2.1, 0.35), makeStudMaterial(0x0f172a, 5, 1));
  studioSignBacking.position.set(0, 6.75, 3.4);
  garageGroup.add(studioSignBacking, studioSign);

  // Folding Podcast Table + Mics + Blake's Audio Mixer Console
  const table = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.25, 1.8), makeStudMaterial(0xf1f5f9, 3, 1));
  table.position.set(0, 1.25, -0.4);
  table.castShadow = true;
  const tLegL = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.2, 1.4), makeStudMaterial(0x334155, 1, 1));
  tLegL.position.set(-2.5, 0.6, -0.4);
  const tLegR = tLegL.clone();
  tLegR.position.x = 2.5;
  garageGroup.add(table, tLegL, tLegR);

  // 3 Podcast Mics
  for (const mx of [-1.7, 0, 1.7]) {
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.75, 0.12), makeStudMaterial(0x0f172a, 1, 1));
    stand.position.set(mx, 1.72, -0.1);
    const mic = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.38, 0.24), makeStudMaterial(0x1e293b, 1, 1));
    mic.position.set(mx, 2.1, 0.02);
    garageGroup.add(stand, mic);
  }

  // Blake's Audio Mixer Console (Interactive during Levels Event!)
  const mixer = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.3, 1.1), makeStudMaterial(0x0f172a, 1, 1));
  mixer.position.set(-3.9, 1.35, 1.2);
  const mixerStand = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 0.9), makeStudMaterial(0x334155, 1, 1));
  mixerStand.position.set(-3.9, 0.6, 1.2);
  const mixerLightMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x22c55e,
    emissiveIntensity: 0.9
  });
  const mixerLight = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.18, 0.28), mixerLightMat);
  mixerLight.position.set(-3.9, 1.56, 1.2);
  garageGroup.add(mixerStand, mixer, mixerLight);
  world.mixerLight = mixerLight;
  world.mixerPos = new THREE.Vector3(-3.9, 0, -13.4);

  // Dragon Den Upgrade Shell (hidden until bought!)
  const dragonExtras = new THREE.Group();
  dragonExtras.visible = false;
  const neonTrimL = new THREE.Mesh(
    new THREE.BoxGeometry(0.35, 5.2, 0.35),
    new THREE.MeshBasicMaterial({ color: 0xfacc15 })
  );
  neonTrimL.position.set(-5.95, 2.75, 3.4);
  const neonTrimR = neonTrimL.clone();
  neonTrimR.position.x = 5.95;
  const denCarpet = new THREE.Mesh(
    new THREE.BoxGeometry(10.8, 0.1, 5.8),
    makeStudMaterial(0x991b1b, 6, 3)
  );
  denCarpet.position.set(0, 0.34, 0);
  // Extra torn-up Dragon Den carpet souvenir square outside! ("Can I still get carpet from the den?")
  const carpetLabel = createNameplate('🟥 Ripped Dragon Den Carpet (2× Cash!)', '#fde047');
  carpetLabel.position.set(0, 3.5, 4.1);
  dragonExtras.add(neonTrimL, neonTrimR, denCarpet, carpetLabel);
  garageGroup.add(dragonExtras);

  scene.add(garageGroup);
  world.buildings.garage = {
    group: garageGroup,
    backWall,
    sideL,
    sideR,
    roof,
    studioSignMat,
    dragonExtras
  };
  world.colliders.push({ minX: -6.3, maxX: 6.3, minZ: -18.5, maxZ: -14.8 });
  world.mailDeskPos = new THREE.Vector3(-2.4, 0, -11.4);
  world.sponsorDeskPos = new THREE.Vector3(2.4, 0, -11.4);

  // --- RIP BODHI MEMORIAL BENCH (Sweet yard detail!) ---
  const benchGroup = new THREE.Group();
  benchGroup.position.set(14.5, 0, -14.5);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.25, 1.1), makeStudMaterial(0x92400e, 2, 1));
  seat.position.y = 0.8;
  const backB = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 0.22), makeStudMaterial(0x78350f, 2, 1));
  backB.position.set(0, 1.35, -0.45);
  const bLegL = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.8, 0.9), makeStudMaterial(0x1f2937, 1, 1));
  bLegL.position.set(-1.3, 0.4, 0);
  const bLegR = bLegL.clone();
  bLegR.position.x = 1.3;
  const bodhiSign = createNameplate('🐾 RIP Bodhi • Hates Evil Cat!', '#fef08a');
  bodhiSign.position.set(0, 3.35, 0);
  benchGroup.add(seat, backB, bLegL, bLegR, bodhiSign);
  scene.add(benchGroup);

  // Sweet Glowing Ghost Bodhi hovering above his bench — goes ballistic when Evil Cat appears!
  const ghostBodhi = createGhostBodhi();
  ghostBodhi.root.position.set(14.5, 1.45, -14.1);
  ghostBodhi.root.rotation.y = -0.6;
  scene.add(ghostBodhi.root);
  world.ghostBodhi = ghostBodhi;

  // --- EAST: DEEZ PICKS ARENA & COTTON BOWL CREDENTIAL DENIED BOOTH ---
  const picksBooth = new THREE.Group();
  picksBooth.position.set(16.0, 0, -2.5);
  picksBooth.rotation.y = -Math.PI / 2;
  const pBase = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.3, 3.2), makeStudMaterial(0x1e293b, 3, 2));
  pBase.position.y = 0.15;
  const pBack = new THREE.Mesh(new THREE.BoxGeometry(6.2, 4.0, 0.45), makeStudMaterial(0x0f172a, 3, 2));
  pBack.position.set(0, 2.1, -1.35);
  const pBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 2.1),
    new THREE.MeshBasicMaterial({
      map: makeSignTexture('🎲 DEEZ PICKS ARENA', 'TRIPLE PLAY • EARRING WATCH', '#1e1b4b', '#ffe066', '#f97316')
    })
  );
  pBoard.position.set(0, 2.75, -1.1);
  const deniedSign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 1.05),
    new THREE.MeshBasicMaterial({
      map: makeSignTexture('COTTON BOWL CREDENTIAL', '❌ OFFICIALLY DENIED ❌', '#450a0a', '#ffffff', '#ef4444')
    })
  );
  deniedSign.position.set(0, 1.05, -1.1);
  picksBooth.add(pBase, pBack, pBoard, deniedSign);
  scene.add(picksBooth);
  world.picksPos = new THREE.Vector3(13.8, 0, -2.5);
  world.colliders.push({ minX: 14.5, maxX: 18.2, minZ: -5.8, maxZ: 0.8 });

  // --- UNLOCKABLE SPONSOR HOUSE BUILDINGS (WEST & EAST, HIDDEN UNTIL PURCHASED) ---
  // 1. Zoli's / Cane Rosso Wood-Fired Pizza Stand
  const zolis = new THREE.Group();
  zolis.position.set(-16.8, 0, 3.0);
  zolis.rotation.y = Math.PI / 2;
  const zCounter = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.4, 2.4), makeStudMaterial(0xb91c1c, 3, 1));
  zCounter.position.y = 0.7;
  zCounter.castShadow = true;
  const zAwning = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.55, 3.2), makeStudMaterial(0xfef2f2, 3, 2));
  zAwning.position.set(0, 3.45, 0.2);
  const zPostL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.4, 0.3), makeStudMaterial(0x78350f, 1, 2));
  zPostL.position.set(-2.4, 1.7, 1.0);
  const zPostR = zPostL.clone();
  zPostR.position.x = 2.4;
  const zSign = new THREE.Mesh(
    new THREE.PlaneGeometry(5.0, 1.3),
    new THREE.MeshBasicMaterial({
      map: makeSignTexture("ZOLI'S / CANE ROSSO", 'PILF CATERING WOOD OVEN (+$12/s)', '#7f1d1d', '#ffffff', '#fde047')
    })
  );
  zSign.position.set(0, 4.35, 1.2);
  // Giant rotating blocky pizza slice!
  const pizzaSlice = new THREE.Group();
  pizzaSlice.position.set(0, 5.7, 0);
  const crust = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.3, 0.35), makeStudMaterial(0xd97706, 1, 1));
  crust.position.z = -0.7;
  const cheese = new THREE.Mesh(new THREE.ConeGeometry(1.05, 1.8, 3), makeStudMaterial(0xfacc15, 1, 1));
  cheese.rotation.x = Math.PI / 2;
  pizzaSlice.add(crust, cheese);
  zolis.add(zCounter, zAwning, zPostL, zPostR, zSign, pizzaSlice);
  zolis.visible = false;
  scene.add(zolis);
  world.buildings.zolis_stand = zolis;
  world.zolisPos = new THREE.Vector3(-14.2, 0, 3.0);
  world.pizzaSign = pizzaSlice;

  // 2. Qualis Roofing Drone Pad + Animated Flying Drone!
  const qualisPad = new THREE.Group();
  qualisPad.position.set(-16.8, 0, -3.5);
  const qBase = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.3, 0.3, 12), makeStudMaterial(0x0284c7, 2, 2));
  qBase.position.y = 0.15;
  const qLabel = createNameplate('🛸 Qualis Roofing Drone Pad', '#38bdf8');
  qLabel.position.set(0, 2.1, 0);
  qualisPad.add(qBase, qLabel);
  qualisPad.visible = false;
  scene.add(qualisPad);
  world.buildings.qualis_drone = qualisPad;

  const drone = new THREE.Group();
  const dBody = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.38, 1.2), makeStudMaterial(0x0ea5e9, 1, 1));
  const dArm1 = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.12, 0.2), makeStudMaterial(0x0f172a, 1, 1));
  const dArm2 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 2.5), makeStudMaterial(0x0f172a, 1, 1));
  drone.add(dBody, dArm1, dArm2);
  drone.rotors = [];
  for (const [rx, rz] of [[-1.15, 0], [1.15, 0], [0, -1.15], [0, 1.15]]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.06, 0.14), makeStudMaterial(0xfacc15, 1, 1, { flat: true }));
    r.position.set(rx, 0.24, rz);
    drone.add(r);
    drone.rotors.push(r);
  }
  drone.position.set(-16.8, 6.2, -3.5);
  drone.visible = false;
  scene.add(drone);
  world.drone = drone;

  // 3. $690 Sit-In VIP Chair Porch (East)
  const sitInGroup = new THREE.Group();
  sitInGroup.position.set(14.8, 0, 5.0);
  const rug = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.08, 4.2), makeStudMaterial(0xf59e0b, 2, 2));
  rug.position.y = 0.04;
  const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.28, 1.4), makeStudMaterial(0x1e3a8a, 1, 1));
  chairSeat.position.y = 0.85;
  const chairBack = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 0.26), makeStudMaterial(0x1e3a8a, 1, 1));
  chairBack.position.set(0, 1.55, -0.58);
  const sitLabel = createNameplate('🪑 $690 Sit-In Chair', '#fde047');
  sitLabel.position.set(0, 3.1, 0);
  sitInGroup.add(rug, chairSeat, chairBack, sitLabel);
  sitInGroup.visible = false;
  scene.add(sitInGroup);
  world.buildings.sitin_chair = sitInGroup;

  // 4. FairLease Big Red Bow Car (West-South)
  const carGroup = new THREE.Group();
  carGroup.position.set(-16.2, 0, 9.5);
  carGroup.rotation.y = Math.PI / 4;
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 5.2), makeStudMaterial(0xef4444, 2, 3));
  chassis.position.y = 0.85;
  chassis.castShadow = true;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.85, 2.5), makeStudMaterial(0x93c5fd, 1, 1));
  cabin.position.set(0, 1.65, -0.2);
  // GIANT BIG RED BOW ON TOP! ("If you lease in December, DZ provides a nice big red bow!")
  const bowMat = makeStudMaterial(0xdc2626, 1, 1, { emissive: 0x991b1b, emissiveIntensity: 0.35 });
  const bowL = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.16, 8, 14), bowMat);
  bowL.position.set(-0.55, 2.45, -0.2);
  bowL.rotation.y = 0.4;
  const bowR = bowL.clone();
  bowR.position.x = 0.55;
  bowR.rotation.y = -0.4;
  const bowKnot = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), bowMat);
  bowKnot.position.set(0, 2.35, -0.2);
  for (const [wx, wz] of [[-1.3, 1.5], [1.3, 1.5], [-1.3, -1.5], [1.3, -1.5]]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.35, 12), makeStudMaterial(0x111827, 1, 1, { flat: true }));
    w.rotation.z = Math.PI / 2;
    w.position.set(wx, 0.5, wz);
    carGroup.add(w);
  }
  const carLabel = createNameplate('🎀 FairLease Big Red Bow (+$30/s)', '#fca5a5');
  carLabel.position.set(0, 3.6, 0);
  carGroup.add(chassis, cabin, bowL, bowR, bowKnot, carLabel);
  carGroup.visible = false;
  scene.add(carGroup);
  world.buildings.fairlease_bow = carGroup;

  // 5. Earlybird THC Weed Vending Machine (East-South!)
  const ebGroup = new THREE.Group();
  ebGroup.position.set(17.2, 0, 12.5);
  ebGroup.rotation.y = -Math.PI / 2;
  const ebBody = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 4.4, 2.0),
    makeStudMaterial(0x065f46, 2, 3, { emissive: 0x064e3b, emissiveIntensity: 0.35 })
  );
  ebBody.position.y = 2.2;
  ebBody.castShadow = true;
  const ebGlass = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 2.3, 0.25),
    new THREE.MeshPhysicalMaterial({
      color: 0xa7f3d0,
      emissive: 0x10b981,
      emissiveIntensity: 0.45,
      roughness: 0.1,
      clearcoat: 1.0
    })
  );
  ebGlass.position.set(0, 2.45, 0.95);
  // Colorful glowing THC gummy jars behind the vending glass
  const jarColors = [0x4ade80, 0xfacc15, 0xf472b6, 0x38bdf8, 0xa3e635, 0xfb923c];
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const jc = jarColors[row * 3 + col];
      const jar = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.52, 0.3),
        new THREE.MeshStandardMaterial({ color: jc, emissive: jc, emissiveIntensity: 0.5 })
      );
      jar.position.set(-0.75 + col * 0.75, 1.95 + row * 0.9, 1.02);
      ebGroup.add(jar);
    }
  }
  const ebSlot = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.65, 0.3), makeStudMaterial(0x0f172a, 1, 1, { flat: true }));
  ebSlot.position.set(0, 0.68, 0.95);
  const ebSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.5, 1.05),
    new THREE.MeshBasicMaterial({
      map: makeSignTexture('🌿 EARLYBIRD THC', '2.5MG REAL THC • +$15/s', '#052e16', '#fde047', '#4ade80')
    })
  );
  ebSign.position.set(0, 4.95, 0.95);
  // Spinning neon blocky cannabis leaf emblem on top!
  const ebLeaf = new THREE.Group();
  ebLeaf.position.set(0, 6.25, 0);
  const leafGlowMat = new THREE.MeshStandardMaterial({
    color: 0x4ade80,
    emissive: 0x22c55e,
    emissiveIntensity: 0.85
  });
  [-0.95, -0.48, 0, 0.48, 0.95].forEach((ang, idx) => {
    const h = [0.75, 1.05, 1.3, 1.05, 0.75][idx];
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.24, h, 0.14), leafGlowMat);
    b.position.set(Math.sin(ang) * h * 0.42, Math.cos(ang) * h * 0.45, 0);
    b.rotation.z = -ang;
    ebLeaf.add(b);
  });
  ebGroup.add(ebBody, ebGlass, ebSlot, ebSign, ebLeaf);
  ebGroup.visible = false;
  scene.add(ebGroup);
  world.buildings.earlybird_dispensary = ebGroup;
  world.earlybirdPos = new THREE.Vector3(14.6, 0, 12.5);
  world.earlybirdSign = ebLeaf;

  // --- 12 CONTENT FARM PLOTS (3 rows × 4 cols) ---
  const dryDirt = makeStudMaterial(0x7c4a24, 2, 2, { roughness: 0.92 });
  const wetDirt = makeStudMaterial(0x4a2911, 2, 2, { roughness: 0.65 });
  const lockedDirt = makeStudMaterial(0x64748b, 2, 2, { roughness: 0.85 });
  const borderMat = makeStudMaterial(0x92400e, 2, 1);

  const colXs = [-6.6, -2.2, 2.2, 6.6];
  const rowZs = [5.6, 1.3, -3.0]; // Row 0 is front-most right in front of spawn!

  let plotIndex = 0;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      const unlocked = r === 0; // Front row of 4 unlocked from start!
      const pg = new THREE.Group();
      pg.position.set(colXs[c], 0, rowZs[r]);

      const frame = new THREE.Mesh(new RoundedBoxGeometry(3.46, 0.36, 3.46, 4, 0.12), makeVinylMat(0x9a5219));
      frame.position.y = 0.18;
      frame.receiveShadow = true;
      frame.castShadow = true;
      pg.add(frame);

      const soil = new THREE.Mesh(new RoundedBoxGeometry(2.96, 0.39, 2.96, 3, 0.08), unlocked ? dryDirt : lockedDirt);
      soil.position.y = 0.21;
      soil.receiveShadow = true;
      pg.add(soil);

      // Floating growth bar sprite above plot (bigger, bolder text!)
      const barCanvas = document.createElement('canvas');
      barCanvas.width = 256;
      barCanvas.height = 60;
      const barCtx = barCanvas.getContext('2d');
      const barTex = new THREE.CanvasTexture(barCanvas);
      const barSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: barTex, transparent: true }));
      barSprite.scale.set(2.9, 0.7, 1);
      barSprite.position.set(0, 2.95, 0);
      barSprite.visible = false;
      pg.add(barSprite);

      // Cease & Desist red legal paper mesh (hidden unless The Cloud drops it!)
      const cdPaper = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 0.12, 1.8),
        makeStudMaterial(0xef4444, 1, 1, { emissive: 0xdc2626, emissiveIntensity: 0.5 })
      );
      cdPaper.position.set(0, 0.55, 0);
      cdPaper.rotation.y = 0.25;
      cdPaper.visible = false;
      pg.add(cdPaper);

      scene.add(pg);

      const plot = {
        index: plotIndex++,
        row: r,
        col: c,
        group: pg,
        soil,
        dryDirt,
        wetDirt,
        lockedDirt,
        cdPaper,
        pos: new THREE.Vector3(colXs[c], 0, rowZs[r]),
        unlocked,
        crop: null,
        cropMesh: null,
        progress: 0,
        watered: false,
        ready: false,
        blockedByCloud: false,
        cloudTimer: 0,
        barSprite,
        updateBar(label, pct, fill = '#46e878') {
          barCtx.clearRect(0, 0, 256, 60);
          barCtx.fillStyle = 'rgba(15, 23, 42, 0.9)';
          barCtx.beginPath();
          barCtx.roundRect(4, 4, 248, 52, 12);
          barCtx.fill();
          barCtx.fillStyle = fill;
          barCtx.beginPath();
          barCtx.roundRect(10, 36, Math.max(10, 236 * Math.min(1, pct)), 14, 6);
          barCtx.fill();
          barCtx.fillStyle = '#ffffff';
          barCtx.font = '900 21px Nunito, sans-serif';
          barCtx.textAlign = 'center';
          barCtx.fillText(label, 128, 25, 236);
          barTex.needsUpdate = true;
          barSprite.visible = true;
        }
      };

      // Tag soil & frame for raycast clicking
      soil.userData.plot = plot;
      frame.userData.plot = plot;
      cdPaper.userData.plot = plot;

      world.plots.push(plot);
    }
  }

  // --- UPGRADE REGISTRY (Clean yard! Buy any upgrade from the Side Menu; keep Dragon Den pad as centerpiece landmark!) ---
  for (const up of UPGRADES) {
    const padGroup = new THREE.Group();
    padGroup.position.set(up.pos[0], 0, up.pos[2]);

    const plate = new THREE.Mesh(
      new RoundedBoxGeometry(2.85, 0.26, 2.85, 4, 0.09),
      makeVinylMat(up.color, { emissive: up.color, emissiveIntensity: 0.28, roughness: 0.28, clearcoat: 0.55 })
    );
    plate.position.y = 0.14;
    plate.castShadow = true;
    plate.receiveShadow = true;

    const rim = new THREE.Mesh(
      new RoundedBoxGeometry(3.2, 0.16, 3.2, 4, 0.07),
      makeVinylMat(0x1e2533)
    );
    rim.position.y = 0.08;

    const billboard = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: makeSignTexture(up.label, `$${up.cost} • ${up.sub}`, '#0f172a', '#ffffff', '#46e878'),
        transparent: true
      })
    );
    billboard.scale.set(2.9, 1.05, 1);
    billboard.position.set(0, 1.65, 0);

    padGroup.add(rim, plate, billboard);
    // Only show THE DRAGON DEN landmark pad in 3D so the yard stays wide open & clutter-free!
    padGroup.visible = up.id === 'dragon_den';
    scene.add(padGroup);

    plate.userData.upgradeId = up.id;

    world.pads.set(up.id, {
      ...up,
      group: padGroup,
      plate,
      billboard,
      posVec: new THREE.Vector3(up.pos[0], 0, up.pos[2]),
      bought: false
    });
  }

  // --- SHOW CAST NPCS (ROUNDED EXTRA-SHINY ROBLOX CARICATURES!) ---
  // Dan McDowell (Dark cap, rectangular glasses, salt-and-pepper beard, black DUMB ZONE tee!)
  const dan = createRobloxAvatar({
    name: 'DanMcDowell',
    skin: 0xffd1ae,
    shirt: 0x111827,
    pants: 0x334155,
    shirtText: 'DUMB\nZONE',
    shirtAccent: '#fde047',
    face: 'dan',
    hat: 'cap',
    hatColor: 0x1e3a8a,
    nameColor: '#93c5fd'
  });
  dan.root.position.set(-2.4, 0, -11.4);
  scene.add(dan.root);
  world.npcs.dan = { avatar: dan, home: new THREE.Vector3(-2.4, 0, -11.4), target: new THREE.Vector3(-2.4, 0, -11.4), wait: 2 };

  // Jake Kemp (Taller, clean dark fade hair, crisp white NO PUPPET tee + Blue ACL Knee Brace!)
  const jake = createRobloxAvatar({
    name: 'JakeKemp_ACL',
    skin: 0xffcfa8,
    shirt: 0xf8fafc,
    pants: 0x334155,
    shirtText: 'NO\nPUPPET',
    shirtAccent: '#0f172a',
    face: 'jake',
    hat: 'jakeHair',
    hatColor: 0x261a12,
    aclBrace: true,
    scale: 1.07,
    nameColor: '#6ef79a'
  });
  jake.root.position.set(2.4, 0, -11.4);
  scene.add(jake.root);
  world.npcs.jake = { avatar: jake, home: new THREE.Vector3(2.4, 0, -11.4), target: new THREE.Vector3(2.4, 0, -11.4), wait: 3 };

  // Blake Jones (Iconic thick brown mustache, black cap + studio headphones & boom mic!)
  const blake = createRobloxAvatar({
    name: 'BlakeLevels',
    skin: 0xffd2b0,
    shirt: 0x065f46,
    pants: 0x1e293b,
    shirtText: 'LEVELS',
    shirtAccent: '#ffffff',
    face: 'blake',
    hat: 'capHeadphones',
    hatColor: 0x111827,
    nameColor: '#5eead4'
  });
  blake.root.position.set(-4.8, 0, -12.6);
  scene.add(blake.root);
  world.npcs.blake = { avatar: blake, home: new THREE.Vector3(-4.8, 0, -12.6), hired: false };

  // TC Fleming (Wavy light-brown hair, wire glasses, wider caricature build, IJB / Treats!)
  const tc = createRobloxAvatar({
    name: 'TCFleming',
    skin: 0xffd2b0,
    shirt: 0x64748b,
    pants: 0x1e293b,
    shirtText: 'IJB\nTREATS',
    shirtAccent: '#fde047',
    face: 'tc',
    hat: 'tcHair',
    hatColor: 0x8b623e,
    nameColor: '#fbbf24'
  });
  tc.root.position.set(5.6, 0, -11.4);
  tc.root.scale.set(1.12, 1.0, 1.08);
  scene.add(tc.root);
  world.npcs.tc = { avatar: tc, home: new THREE.Vector3(5.6, 0, -11.4), target: new THREE.Vector3(5.6, 0, -11.4), wait: 3.5 };

  // Clayton ("Foodie CK" — dark beard, stylish glasses, Discord/Reddit front lines!)
  const clayton = createRobloxAvatar({
    name: 'Clayton_FoodieCK',
    skin: 0xffcfa8,
    shirt: 0x334155,
    pants: 0x1e293b,
    shirtText: 'FOODIE\nCK',
    shirtAccent: '#fde047',
    face: 'clayton',
    hat: 'claytonHair',
    hatColor: 0x231811,
    nameColor: '#7dd3fc'
  });
  clayton.root.position.set(-8.4, 0, -11.8);
  clayton.root.rotation.y = 0.4;
  scene.add(clayton.root);
  world.npcs.clayton = { avatar: clayton };

  // Julie Dobbs (Flowing golden-blonde waves + shiny black leather zip-up jacket!)
  const julie = createRobloxAvatar({
    name: 'JulieDobbs',
    skin: 0xffd2b2,
    shirt: 0x111827,
    pants: 0x1e293b,
    shirtText: 'JULIE\nDOBBS',
    shirtAccent: '#f9a8d4',
    face: 'julie',
    hat: 'julieHair',
    hatColor: 0xf3d37a,
    scale: 0.98,
    nameColor: '#f9a8d4'
  });
  julie.root.position.set(-10.8, 0, 5.4);
  julie.root.rotation.y = Math.PI / 2;
  scene.add(julie.root);
  world.npcs.julie = { avatar: julie };

  // Intern Henry (Shaggy brown hair, wide-eyed young intern — STILL nowhere near a mic!)
  const henry = createRobloxAvatar({
    name: 'InternHenry (No Mic)',
    skin: 0xffd5b5,
    shirt: 0x7c3aed,
    pants: 0x334155,
    shirtText: 'INTERN',
    shirtAccent: '#fde047',
    face: 'henry',
    hat: 'henryHair',
    hatColor: 0x6b4226,
    scale: 0.94,
    nameColor: '#d8b4fe'
  });
  henry.root.position.set(9.4, 0, -12.4);
  scene.add(henry.root);
  world.npcs.henry = { avatar: henry, home: new THREE.Vector3(9.4, 0, -12.4), target: new THREE.Vector3(9.4, 0, -12.4), hired: false, wait: 1 };

  // Mike Sirois ("Sea Cow" — tan cap w/ shades on brim, ginger beard — SHOWS UP LATE!!)
  const sirois = createRobloxAvatar({
    name: 'MikeSirois (LATE!)',
    skin: 0xffcfa8,
    shirt: 0xb45309,
    pants: 0x1e293b,
    shirtText: 'SEA\nCOW',
    shirtAccent: '#fef08a',
    face: 'sirois',
    hat: 'capShades',
    hatColor: 0x78350f,
    nameColor: '#fde047'
  });
  sirois.root.position.set(1.5, 0, 26.5);
  sirois.root.visible = false; // He's late to the show as usual!
  scene.add(sirois.root);

  const siroisLateSign = createNameplate('🕒 Waiting on Mike Sirois (Late Again)...', '#fde047', 'rgba(15, 23, 42, 0.85)');
  siroisLateSign.scale.set(4.6, 0.72, 1);
  siroisLateSign.position.set(12.8, 2.2, -4.5);
  scene.add(siroisLateSign);

  world.npcs.sirois = {
    avatar: sirois,
    lateSign: siroisLateSign,
    home: new THREE.Vector3(12.8, 0, -4.5),
    exitPos: new THREE.Vector3(1.5, 0, 25.5),
    stage: 'absent', // 'absent' | 'runningLate' | 'hangingOut' | 'sneakingOut'
    timer: 26.0
  };

  // Kip the Vinyl-Toy Dog! (Throttled: roams calmly most of the time, occasional cheeky -$4 ankle lick!)
  const kip = createRobloxDog('Kip');
  kip.root.position.set(6.5, 0, 11.5);
  scene.add(kip.root);
  world.npcs.kip = {
    dog: kip,
    target: new THREE.Vector3(-4.0, 0, 11.0),
    wait: 2.5,
    lickCooldown: 6.5,
    calmTimer: 18.0
  };

  // 🚜 HOLLY MCDOWELL ON HER JOHN DEERE RIDING LAWN MOWER!!
  const mower = createRidingMower();
  // Patrols a fun figure-8 / perimeter mowing track across the front lawn & farm aisle!
  const mowerWaypoints = [
    new THREE.Vector3(-10.5, 0, 12.2),
    new THREE.Vector3(10.5, 0, 12.2),
    new THREE.Vector3(10.5, 0, 8.2),
    new THREE.Vector3(-10.5, 0, 8.2),
    new THREE.Vector3(-10.5, 0, -6.6),
    new THREE.Vector3(10.5, 0, -6.6),
    new THREE.Vector3(10.5, 0, 12.2)
  ];
  mower.root.position.copy(mowerWaypoints[0]);
  scene.add(mower.root);
  world.mower = {
    mesh: mower,
    waypoints: mowerWaypoints,
    wpIndex: 1,
    speed: 6.4,
    quoteTimer: 6.0,
    clippingTimer: 0
  };

  // --- 🥛🚚 SARAH HEPOLA'S MILK TRUCK (Rolls up alongside the front yard from time to time!) ---
  const milkTruck = createMilkTruck();
  milkTruck.root.position.set(12.2, 0, 26.0);
  milkTruck.root.rotation.y = Math.PI + 0.35;
  milkTruck.root.visible = false;
  scene.add(milkTruck.root);
  world.milkTruck = {
    mesh: milkTruck,
    stage: 'away', // 'away' | 'arriving' | 'parked' | 'leaving'
    timer: 20.0,
    claimed: false,
    parkPos: new THREE.Vector3(12.2, 0, 5.2),
    exitPos: new THREE.Vector3(12.2, 0, 27.0)
  };

  // --- EVIL PUFFY ROUNDED "CUMULUS" STORM BOSS (HURLS 3D LIGHTNING BOLTS!) ---
  const theCloud = createCumulusCloud({ scale: 1.38, showPlate: true });
  theCloud.position.set(0, 28, -40);
  theCloud.visible = false;
  scene.add(theCloud);
  world.theCloud = theCloud;

  // --- ✨ BOUNCING 3D GOLDEN GUIDE WAYPOINT ARROW + GROUND RING ---
  const guideGroup = new THREE.Group();
  const arrowMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.35,
    metalness: 0.55,
    roughness: 0.2
  });
  const arrowBody = new THREE.Group();
  const headCone = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.05, 16), arrowMat);
  headCone.rotation.x = Math.PI;
  headCone.position.y = 0.55;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.95, 14), arrowMat);
  shaft.position.y = 1.45;
  arrowBody.add(headCone, shaft);
  arrowBody.position.y = 3.2;

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.75, 0.11, 10, 28),
    new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.85 })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.24;

  guideGroup.add(arrowBody, ring);
  guideGroup.visible = false;
  scene.add(guideGroup);
  world.guideArrow = { group: guideGroup, arrowBody, ring };

  return world;
}
