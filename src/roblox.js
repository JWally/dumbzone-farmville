import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const studCache = new Map();

/**
 * Buttery satin vinyl-toy PBR material matching high-end CGI Roblox/Lego renders:
 * clean saturated color + smooth specular roll-off across beveled edges (no harsh oily mirror glare).
 */
export function makeVinylMat(hexColor, opts = {}) {
  return new THREE.MeshPhysicalMaterial({
    color: hexColor,
    roughness: opts.roughness ?? 0.34,
    metalness: opts.metalness ?? 0.03,
    clearcoat: opts.clearcoat ?? 0.34,
    clearcoatRoughness: opts.clearcoatRoughness ?? 0.24,
    emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: opts.emissiveIntensity ?? 0.0,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1.0
  });
}

/**
 * Shared Extruded Beveled 3D C-Clamp Toy Hand Geometry (iconic premium Roblox/Lego CGI silhouette!).
 */
let cachedHandGeo = null;
function getCClampHandGeometry() {
  if (cachedHandGeo) return cachedHandGeo;
  const shape = new THREE.Shape();
  const rOut = 0.175;
  const rIn = 0.095;
  // C-claw opening facing forward/downward (-PI*0.35 to PI*1.35)
  const aStart = -Math.PI * 0.28;
  const aEnd = Math.PI * 1.28;
  shape.absarc(0, 0, rOut, aStart, aEnd, false);
  shape.absarc(0, 0, rIn, aEnd, aStart, true);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.035,
    bevelSegments: 3,
    curveSegments: 18
  });
  geo.center();
  // Rotate so the C-opening faces forward (+Z) and claw extends downward (-Y)
  geo.rotateY(Math.PI / 2);
  geo.rotateX(Math.PI * 0.42);
  geo.computeVertexNormals();
  cachedHandGeo = geo;
  return cachedHandGeo;
}

/**
 * Shared Sculpted Beveled Spiky Hair Lock Geometry (like Pixar/Blender Roblox key art!).
 */
function makeBeveledSpike(width = 0.26, height = 0.34, depth = 0.22) {
  const s = new THREE.Shape();
  s.moveTo(-width / 2, 0);
  s.quadraticCurveTo(-width * 0.28, height * 0.55, 0.06, height);
  s.quadraticCurveTo(width * 0.42, height * 0.5, width / 2, 0);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.038,
    bevelSegments: 3
  });
  g.center();
  g.computeVertexNormals();
  return g;
}

/**
 * Clean, subtle vinyl-toy Roblox stud tile material (no noisy dark outlines!).
 */
export function makeStudMaterial(hexColor, repeatX = 1, repeatY = 1, opts = {}) {
  const key = `${hexColor}_${repeatX}_${repeatY}_${opts.roughness ?? 0.4}_${opts.emissive ?? 0}_${opts.flat ? 1 : 0}`;
  if (studCache.has(key)) return studCache.get(key);

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const base = new THREE.Color(hexColor);
  const r = Math.round(base.r * 255);
  const g = Math.round(base.g * 255);
  const b = Math.round(base.b * 255);

  ctx.fillStyle = `rgb(${r},${g},${b})`;
  ctx.fillRect(0, 0, size, size);

  if (!opts.flat) {
    const positions = [
      [32, 32],
      [96, 32],
      [32, 96],
      [96, 96]
    ];
    for (const [cx, cy] of positions) {
      // soft ambient shadow drop
      ctx.beginPath();
      ctx.arc(cx + 2, cy + 3, 18, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.fill();

      // silky raised stud cap
      const grad = ctx.createRadialGradient(cx - 5, cy - 5, 2, cx, cy, 18);
      grad.addColorStop(0, `rgb(${Math.min(255, r + 24)},${Math.min(255, g + 24)},${Math.min(255, b + 24)})`);
      grad.addColorStop(1, `rgb(${Math.min(255, r + 4)},${Math.min(255, g + 4)},${Math.min(255, b + 4)})`);
      ctx.beginPath();
      ctx.arc(cx, cy, 17, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // crisp upper highlight crescent
      ctx.beginPath();
      ctx.arc(cx - 2, cy - 2, 13, Math.PI * 0.92, Math.PI * 1.88);
      ctx.strokeStyle = 'rgba(255,255,255,0.26)';
      ctx.lineWidth = 2.8;
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const mat = new THREE.MeshPhysicalMaterial({
    map: tex,
    roughness: opts.roughness ?? 0.4,
    metalness: opts.metalness ?? 0.03,
    clearcoat: opts.clearcoat ?? 0.28,
    clearcoatRoughness: 0.28,
    emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: opts.emissiveIntensity ?? 0.0
  });
  studCache.set(key, mat);
  return mat;
}

/**
 * Generates a crisp, clean Pixar-vector 512×512 transparent mouth/blush/stubble decal
 * paired with ACTUAL 3D sculpted glossy eyes, eyebrows, glasses, mustaches & beards!
 */
export function makeMouthDecal(style = 'happy') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const drawPixarOpenSmile = (yTop = 296, halfW = 112, depth = 98, withTeeth = false) => {
    const xL = 256 - halfW;
    const xR = 256 + halfW;
    ctx.fillStyle = '#231f20';
    ctx.beginPath();
    ctx.moveTo(xL, yTop);
    ctx.quadraticCurveTo(256, yTop + 20, xR, yTop);
    ctx.quadraticCurveTo(xR - 12, yTop + depth, 256, yTop + depth);
    ctx.quadraticCurveTo(xL + 12, yTop + depth, xL, yTop);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    ctx.clip();
    if (withTeeth) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(xL - 4, yTop - 4, halfW * 2 + 8, depth * 0.38);
    }
    // Cute coral-pink Pixar tongue!
    ctx.fillStyle = '#ea6c5d';
    ctx.beginPath();
    ctx.ellipse(256, yTop + depth + 2, halfW * 0.56, depth * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const drawBlush = (alpha = 0.25) => {
    ctx.fillStyle = `rgba(244, 114, 182, ${alpha})`;
    ctx.beginPath();
    ctx.ellipse(112, 286, 36, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(400, 286, 36, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  };

  if (style === 'crossed') {
    drawBlush(0.42);
    drawPixarOpenSmile(302, 128, 112, true);
  } else if (style === 'jake') {
    // Subtle clean 5-o'clock stubble shadow + big confident smile
    ctx.fillStyle = 'rgba(72, 48, 32, 0.22)';
    ctx.beginPath();
    ctx.roundRect(108, 290, 296, 152, 68);
    ctx.fill();
    drawPixarOpenSmile(304, 106, 86, true);
  } else if (style === 'dan' || style === 'sirois' || style === 'cat') {
    // Clean gleaming smile sitting cleanly inside the 3D sculpted beard!
    drawPixarOpenSmile(306, 94, 72, true);
  } else if (style === 'blake') {
    drawBlush(0.22);
    drawPixarOpenSmile(326, 84, 62, true);
  } else if (style === 'clayton') {
    // Amused half-smirk
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(192, 344);
    ctx.quadraticCurveTo(266, 376, 330, 326);
    ctx.stroke();
  } else if (style === 'tc') {
    drawBlush(0.24);
    drawPixarOpenSmile(314, 92, 68, true);
  } else if (style === 'julie') {
    drawBlush(0.32);
    drawPixarOpenSmile(302, 114, 82, true);
  } else if (style === 'henry') {
    drawBlush(0.38);
    // Slightly nervous cute crooked smile
    ctx.strokeStyle = '#231f20';
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(182, 334);
    ctx.quadraticCurveTo(258, 368, 334, 322);
    ctx.stroke();
  } else if (style === 'angry') {
    // Menacing open snarl
    ctx.fillStyle = '#231f20';
    ctx.beginPath();
    ctx.arc(256, 396, 82, Math.PI * 1.12, Math.PI * 1.88);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(198, 360, 116, 18);
  } else {
    // Classic clean Pixar happy open-mouth smile with pink tongue (just like Image 1!)
    drawBlush(0.22);
    drawPixarOpenSmile(296, 104, 94, false);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates a crisp transparent shirt graphic decal for the front of beveled vinyl torsos.
 */
function makeShirtDecal(label = '', accentHex = '#ffffff') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  if (label) {
    ctx.font = '900 44px Fredoka, Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const lines = label.split('\n');
    const startY = 136 - (lines.length - 1) * 26;
    lines.forEach((line, idx) => {
      ctx.lineWidth = 8;
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.strokeText(line, 128, startY + idx * 52, 215);
      ctx.fillStyle = accentHex;
      ctx.fillText(line, 128, startY + idx * 52, 215);
    });
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function makeSignTexture(title, subtitle = '', bg = '#1e293b', fg = '#ffffff', accent = '#46e878') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext('2d');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 12;
  ctx.strokeRect(8, 8, 496, 176);

  ctx.fillStyle = fg;
  ctx.font = '900 54px Fredoka, Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, subtitle ? 68 : 96, 476);

  if (subtitle) {
    ctx.fillStyle = accent;
    ctx.font = '900 34px Nunito, sans-serif';
    ctx.fillText(subtitle, 256, 136, 476);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSpeechBubble() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(3.8, 1.18, 1);
  sprite.visible = false;
  sprite.renderOrder = 999;

  function setText(text, bg = '#ffffff', fg = '#111827') {
    ctx.clearRect(0, 0, 512, 160);
    ctx.fillStyle = bg;
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 7;
    const x = 14, y = 10, w = 484, h = 118, r = 24;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(278, y + h);
    ctx.lineTo(256, y + h + 24);
    ctx.lineTo(234, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = fg;
    ctx.font = '900 32px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const words = text.split(' ');
    const lines = [];
    let cur = '';
    for (const word of words) {
      const test = cur ? `${cur} ${word}` : word;
      if (ctx.measureText(test).width > 446 && cur) {
        lines.push(cur);
        cur = word;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    const trimmed = lines.slice(0, 2);
    const baseY = 69 - (trimmed.length - 1) * 19;
    trimmed.forEach((line, i) => ctx.fillText(line, 256, baseY + i * 38, 458));
    tex.needsUpdate = true;
    sprite.visible = true;
  }

  return { sprite, setText };
}

export function createNameplate(name, color = '#ffffff', bg = 'rgba(15, 23, 42, 0.85)') {
  const canvas = document.createElement('canvas');
  canvas.width = 420;
  canvas.height = 76;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(10, 8, 400, 60, 18);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.font = '900 34px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name, 210, 39, 378);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  sp.scale.set(2.55, 0.46, 1);
  return sp;
}

/**
 * ✨ BUILDS A CHUNKY, BEVELED VINYL-TOY HEAD (EXACT [IMAGE 1] CGI QUALITY!)
 * Real 3D glossy eyes, 3D eyebrows, 3D glasses, 3D sculpted beards & mustaches + crisp Pixar mouth!
 */
function buildVinylHead(skinMat, faceStyle) {
  const headGroup = new THREE.Group();

  // Smooth rounded neck cylinder
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.26, 18), skinMat);
  neck.position.y = -0.44;
  headGroup.add(neck);

  // Iconic chunky pillow-block beveled Roblox/Toy head (0.94 × 0.88 × 0.84, radius 0.17!)
  const baseHead = new THREE.Mesh(new RoundedBoxGeometry(0.94, 0.88, 0.84, 5, 0.17), skinMat);
  baseHead.castShadow = true;
  baseHead.receiveShadow = true;
  headGroup.add(baseHead);

  // Front mouth/blush crisp vector decal hugging the flat front face
  const mouthPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.74, 0.72),
    new THREE.MeshBasicMaterial({
      map: makeMouthDecal(faceStyle),
      transparent: true,
      depthWrite: false
    })
  );
  mouthPlane.position.set(0, -0.02, 0.425);
  headGroup.add(mouthPlane);

  const glossyBlack = makeVinylMat(0x14171f, { roughness: 0.08, clearcoat: 1.0, clearcoatRoughness: 0.05 });
  const glossyWhite = makeVinylMat(0xffffff, { roughness: 0.1, clearcoat: 1.0 });

  // --- ACTUAL 3D SCULPTED EYES & EYEBROWS ---
  if (faceStyle === 'crossed') {
    // 🤪 HOLLY MCDOWELL: Big 3D glossy white eyeballs + 3D jet-black pupils CROSSED HARD INWARD!
    const browMat = makeVinylMat(0x784421, { roughness: 0.35 });
    for (const side of [-1, 1]) {
      const socket = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 14), glossyBlack);
      socket.scale.set(1.04, 1.08, 0.36);
      socket.position.set(side * 0.2, 0.12, 0.405);
      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 14), glossyWhite);
      sclera.scale.set(1.0, 1.04, 0.38);
      sclera.position.set(side * 0.2, 0.12, 0.415);
      // Pupils crossed inward toward nose!
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), glossyBlack);
      pupil.scale.set(1.0, 1.0, 0.45);
      pupil.position.set(side * 0.13, side < 0 ? 0.1 : 0.135, 0.456);
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), glossyWhite);
      glint.position.set(side * 0.145, (side < 0 ? 0.1 : 0.135) + 0.025, 0.484);

      const brow = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.048, 0.06, 2, 0.02), browMat);
      brow.position.set(side * 0.2, 0.3, 0.41);
      brow.rotation.z = -side * 0.18;
      headGroup.add(socket, sclera, pupil, glint, brow);
    }
  } else if (faceStyle === 'cat') {
    // 😼 EVIL CAT: Sly side-eyeing 3D blue-gray cat eyes + pink triangle nose + 3D whiskers!
    const irisMat = makeVinylMat(0x60a5fa, { roughness: 0.12, clearcoat: 1.0 });
    const browMat = makeVinylMat(0x1f2937, { roughness: 0.35 });
    for (const side of [-1, 1]) {
      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), glossyWhite);
      sclera.scale.set(1.15, 0.85, 0.36);
      sclera.position.set(side * 0.19, 0.12, 0.415);
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), irisMat);
      iris.scale.set(1, 1, 0.45);
      iris.position.set(side * 0.19 + 0.032, 0.12, 0.445);
      const slit = new THREE.Mesh(new RoundedBoxGeometry(0.034, 0.095, 0.04, 2, 0.015), glossyBlack);
      slit.position.set(side * 0.19 + 0.035, 0.12, 0.464);

      const brow = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.055, 0.06, 2, 0.02), browMat);
      brow.position.set(side * 0.19, 0.25, 0.42);
      brow.rotation.z = side < 0 ? -0.14 : 0.22;
      headGroup.add(sclera, iris, slit, brow);
    }
    // 3D pink triangular cat nose + glossy whiskers!
    const nose = new THREE.Mesh(
      new THREE.ConeGeometry(0.065, 0.075, 3),
      makeVinylMat(0xf472b6, { roughness: 0.2, clearcoat: 0.9 })
    );
    nose.rotation.x = Math.PI / 2;
    nose.rotation.z = Math.PI;
    nose.position.set(0, -0.01, 0.44);
    headGroup.add(nose);

    for (const side of [-1, 1]) {
      for (const wy of [-0.02, -0.08]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.008, 0.34, 6), glossyBlack);
        w.rotation.z = Math.PI / 2 + side * (wy === -0.02 ? -0.12 : 0.1);
        w.position.set(side * 0.38, wy, 0.4);
        headGroup.add(w);
      }
    }
  } else if (faceStyle === 'julie') {
    // 🎙️ JULIE DOBBS: Warm glossy blue-iris 3D eyes + friendly lashes!
    const irisMat = makeVinylMat(0x38bdf8, { roughness: 0.1, clearcoat: 1.0 });
    const browMat = makeVinylMat(0xb47b34, { roughness: 0.35 });
    for (const side of [-1, 1]) {
      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 12), glossyWhite);
      sclera.scale.set(1.12, 0.92, 0.36);
      sclera.position.set(side * 0.18, 0.11, 0.412);
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), irisMat);
      iris.scale.set(1, 1, 0.42);
      iris.position.set(side * 0.18, 0.11, 0.442);
      const pup = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), glossyBlack);
      pup.position.set(side * 0.18, 0.11, 0.456);
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 8), glossyWhite);
      glint.position.set(side * 0.18 - 0.018, 0.132, 0.472);
      const brow = new THREE.Mesh(new RoundedBoxGeometry(0.19, 0.04, 0.05, 2, 0.018), browMat);
      brow.position.set(side * 0.18, 0.25, 0.415);
      brow.rotation.z = -side * 0.1;
      headGroup.add(sclera, iris, pup, glint, brow);
    }
  } else {
    // ✨ ICONIC [IMAGE 1] SLEEK 3D GLOSSY PILL EYES + SCULPTED 3D EYEBROWS!
    const browColor =
      faceStyle === 'dan'
        ? 0x6b7280
        : faceStyle === 'sirois'
        ? 0xa14d1c
        : faceStyle === 'tc'
        ? 0x7c5434
        : 0x261a12;
    const browMat = makeVinylMat(browColor, { roughness: 0.38 });

    for (const side of [-1, 1]) {
      const eyeH = faceStyle === 'henry' && side < 0 ? 0.11 : 0.088;
      const eye = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, eyeH, 8, 12), glossyBlack);
      eye.scale.set(1.0, 1.0, 0.45);
      eye.position.set(side * 0.175, 0.11, 0.416);

      // Tiny bright glossy catchlight dot on each 3D eye!
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 8), glossyWhite);
      dot.position.set(side * 0.175 - 0.016, 0.15, 0.438);

      const brow = new THREE.Mesh(new RoundedBoxGeometry(0.19, 0.052, 0.055, 2, 0.02), browMat);
      brow.position.set(side * 0.175, 0.26, 0.416);
      if (faceStyle === 'angry') brow.rotation.z = side * 0.38;
      else if (faceStyle === 'henry') brow.rotation.z = side < 0 ? 0.12 : -0.18;
      else brow.rotation.z = -side * 0.08;

      headGroup.add(eye, dot, brow);
    }
  }

  // --- ACTUAL 3D SCULPTED BEARDS, MUSTACHES & GLASSES (ZERO FLAT BLOTCHES!) ---
  const add3DGlasses = (frameHex = 0x111827, rounded = false) => {
    const fMat = makeVinylMat(frameHex, { roughness: 0.18, clearcoat: 0.9 });
    const lMat = new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      transparent: true,
      opacity: 0.28,
      roughness: 0.05,
      clearcoat: 1.0
    });
    const g = new THREE.Group();
    g.position.set(0, 0.11, 0.445);
    for (const side of [-1, 1]) {
      if (rounded) {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.02, 8, 20), fMat);
        rim.position.set(side * 0.185, 0, 0);
        const lens = new THREE.Mesh(new THREE.CircleGeometry(0.128, 18), lMat);
        lens.position.set(side * 0.185, 0, -0.005);
        g.add(rim, lens);
      } else {
        const top = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.036, 0.04, 2, 0.01), fMat);
        top.position.set(side * 0.19, 0.095, 0);
        const bot = top.clone();
        bot.position.y = -0.095;
        const left = new THREE.Mesh(new RoundedBoxGeometry(0.036, 0.22, 0.04, 2, 0.01), fMat);
        left.position.set(side * 0.19 - 0.125, 0, 0);
        const right = left.clone();
        right.position.x = side * 0.19 + 0.125;
        const lens = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.18), lMat);
        lens.position.set(side * 0.19, 0, -0.005);
        g.add(top, bot, left, right, lens);
      }
      // Side temple arm wrapping around head
      const arm = new THREE.Mesh(new RoundedBoxGeometry(0.035, 0.038, 0.56, 2, 0.01), fMat);
      arm.position.set(side * 0.46, 0.02, -0.26);
      g.add(arm);
    }
    const bridge = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.032, 0.038, 2, 0.01), fMat);
    bridge.position.set(0, 0.02, 0);
    g.add(bridge);
    headGroup.add(g);
  };

  const add3DBeard = (mainHex, chinHex = null) => {
    const bMat = makeVinylMat(mainHex, { roughness: 0.48, clearcoat: 0.18 });
    // Sculpted lower chin/jaw beard wrap with center cutout for the smiling mouth!
    const chin = new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.22, 0.62, 4, 0.09), bMat);
    chin.position.set(0, -0.36, 0.16);
    const cheekL = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.34, 0.56, 3, 0.07), bMat);
    cheekL.position.set(-0.41, -0.18, 0.14);
    const cheekR = cheekL.clone();
    cheekR.position.x = 0.41;
    const stache = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.095, 0.12, 3, 0.04), bMat);
    stache.position.set(0, -0.03, 0.41);
    headGroup.add(chin, cheekL, cheekR, stache);

    if (chinHex) {
      // Iconic bright silver-white goatee/chin patch (Evil Cat & salt-and-pepper Dan!)
      const cMat = makeVinylMat(chinHex, { roughness: 0.46, clearcoat: 0.2 });
      const patch = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.16, 0.16, 3, 0.07), cMat);
      patch.position.set(0, -0.36, 0.42);
      headGroup.add(patch);
    }
  };

  if (faceStyle === 'dan') {
    add3DGlasses(0x111827, false);
    add3DBeard(0x6b7280, 0xcbd5e1);
  } else if (faceStyle === 'blake') {
    // 🎧 BLAKE JONES'S PROUD SCULPTED 3D HANDLEBAR MUSTACHE!
    const mMat = makeVinylMat(0x5c3518, { roughness: 0.42, clearcoat: 0.24 });
    const mL = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.2, 8, 12), mMat);
    mL.position.set(-0.13, -0.04, 0.435);
    mL.rotation.z = Math.PI / 2 - 0.24;
    const mR = mL.clone();
    mR.position.x = 0.13;
    mR.rotation.z = Math.PI / 2 + 0.24;
    headGroup.add(mL, mR);
  } else if (faceStyle === 'sirois') {
    add3DBeard(0xb45309, 0xd97706);
  } else if (faceStyle === 'clayton') {
    add3DGlasses(0x1e293b, true);
    add3DBeard(0x3b2618);
  } else if (faceStyle === 'tc') {
    add3DGlasses(0x475569, true);
    const gMat = makeVinylMat(0x8b623e, { roughness: 0.48, clearcoat: 0.18 });
    const goatee = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.12, 0.12, 3, 0.05), gMat);
    goatee.position.set(0, -0.36, 0.4);
    headGroup.add(goatee);
  } else if (faceStyle === 'cat') {
    // Evil Cat's exact salt-and-pepper beard + prominent bright silver-white chin patch from Image 1!
    add3DBeard(0x334155, 0xe2e8f0);
  }

  return headGroup;
}

/**
 * ✨ PREMIUM [IMAGE 1] VINYL-TOY ROBLOX CHARACTER FACTORY!
 * Chunky beveled pillow head, sculpted beveled spiky hair, 3D C-clamp hands, cuffed sleeves, 3D eyes/glasses/beards!
 */
export function createRobloxAvatar({
  name = 'DF_Farmer',
  skin = 0xf7c991,
  shirt = 0x1589d6,
  pants = 0x242933,
  shirtText = 'NO\nPUPPET',
  shirtAccent = '#ffffff',
  face = 'happy',
  hat = 'spikyHero',
  hatColor = 0x6e4422,
  aclBrace = false,
  scale = 1.0,
  nameColor = '#ffffff',
  hideUI = false
} = {}) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const body = new THREE.Group();
  root.add(body);

  const skinMat = makeVinylMat(skin, { roughness: 0.34, clearcoat: 0.32 });
  const pantsMat = makeVinylMat(pants, { roughness: 0.38, clearcoat: 0.25 });
  const shirtMat = makeVinylMat(shirt, { roughness: 0.34, clearcoat: 0.36 });
  const shoeMat = makeVinylMat(0x1f242e, { roughness: 0.32, clearcoat: 0.42 });

  // --- CHUNKY BEVELED LEGS (pivot at hip y = 1.0) ---
  const buildLeg = (sideX, withBrace) => {
    const pivot = new THREE.Group();
    pivot.position.set(sideX, 1.0, 0);

    const leg = new THREE.Mesh(new RoundedBoxGeometry(0.49, 0.96, 0.56, 4, 0.11), pantsMat);
    leg.position.y = -0.46;
    leg.castShadow = true;
    leg.receiveShadow = true;
    pivot.add(leg);

    // Subtle beveled boot/foot step at bottom
    const foot = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.22, 0.64, 3, 0.08), shoeMat);
    foot.position.set(0, -0.89, 0.04);
    foot.castShadow = true;
    pivot.add(foot);

    // Jake's legendary Dec 16, 2026 ACL Surgery Knee Brace!
    if (withBrace) {
      const braceMat = makeVinylMat(0x0ea5e9, { roughness: 0.24, clearcoat: 0.65 });
      const strapMat = makeVinylMat(0x0f172a, { roughness: 0.38 });
      const brace = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.34, 0.62, 4, 0.08), braceMat);
      brace.position.y = -0.44;
      const strap1 = new THREE.Mesh(new RoundedBoxGeometry(0.6, 0.08, 0.66, 2, 0.03), strapMat);
      strap1.position.y = -0.32;
      const strap2 = new THREE.Mesh(new RoundedBoxGeometry(0.6, 0.08, 0.66, 2, 0.03), strapMat);
      strap2.position.y = -0.56;
      pivot.add(brace, strap1, strap2);
    }
    return pivot;
  };

  const leftLegPivot = buildLeg(-0.27, false);
  const rightLegPivot = buildLeg(0.27, aclBrace);
  body.add(leftLegPivot, rightLegPivot);

  // --- CHUNKY BEVELED TORSO + 3D RAISED COLLAR RING + FRONT EMBLEM ---
  const torso = new THREE.Mesh(new RoundedBoxGeometry(1.08, 1.12, 0.62, 5, 0.14), shirtMat);
  torso.position.y = 1.56;
  torso.castShadow = true;
  torso.receiveShadow = true;
  body.add(torso);

  // 3D raised T-shirt collar ring around the neck (signature detail from Image 1!)
  const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.06, 10, 22), shirtMat);
  collarRing.rotation.x = Math.PI / 2;
  collarRing.position.y = 2.1;
  body.add(collarRing);

  // Subtle waistline belt block connecting torso & legs cleanly
  const belt = new THREE.Mesh(new RoundedBoxGeometry(1.04, 0.18, 0.58, 3, 0.06), pantsMat);
  belt.position.y = 1.02;
  body.add(belt);

  if (shirtText) {
    const decalPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.84, 0.88),
      new THREE.MeshBasicMaterial({
        map: makeShirtDecal(shirtText, shirtAccent),
        transparent: true,
        depthWrite: false
      })
    );
    decalPlane.position.set(0, 1.56, 0.316);
    body.add(decalPlane);
  }

  // --- CHUNKY CUFFED SLEEVES + BEVELED FOREARMS + ICONIC 3D C-CLAMP HANDS!! ---
  const handGeo = getCClampHandGeometry();
  const buildArm = (sideX) => {
    const pivot = new THREE.Group();
    pivot.position.set(sideX, 1.98, 0);

    // Chunky beveled short sleeve cuff (wider than forearm for crisp Image 1 shadow step!)
    const sleeve = new THREE.Mesh(new RoundedBoxGeometry(0.49, 0.48, 0.52, 4, 0.11), shirtMat);
    sleeve.position.y = -0.14;
    sleeve.castShadow = true;
    pivot.add(sleeve);

    // Chunky beveled forearm
    const forearm = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.52, 0.4, 4, 0.09), skinMat);
    forearm.position.y = -0.52;
    forearm.castShadow = true;
    pivot.add(forearm);

    // Iconic beveled 3D C-Clamp Toy Hand!
    const hand = new THREE.Mesh(handGeo, skinMat);
    hand.position.set(0, -0.86, 0.05);
    hand.castShadow = true;
    pivot.add(hand);

    return pivot;
  };

  const leftArmPivot = buildArm(-0.78);
  const rightArmPivot = buildArm(0.78);
  body.add(leftArmPivot, rightArmPivot);

  // --- CHUNKY BEVELED PIXAR/ROBLOX HEAD (y = 2.66) ---
  const headGroup = buildVinylHead(skinMat, face);
  headGroup.position.y = 2.66;

  // --- SCULPTED BEVELED 3D HAIR & CAPS (MATCHING [IMAGE 1]!) ---
  const hatMat = makeVinylMat(hatColor, { roughness: 0.36, clearcoat: 0.28 });

  const addBaseballCap = (backwards = false, withShades = false) => {
    const cap = new THREE.Group();
    const dome = new THREE.Mesh(new RoundedBoxGeometry(0.98, 0.42, 0.9, 5, 0.18), hatMat);
    dome.position.set(0, 0.36, 0);
    dome.castShadow = true;
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), hatMat);
    btn.position.y = 0.59;
    const brim = new THREE.Mesh(new RoundedBoxGeometry(0.88, 0.085, 0.48, 3, 0.04), hatMat);
    brim.position.set(0, 0.24, backwards ? -0.52 : 0.52);
    brim.rotation.x = backwards ? -0.07 : 0.07;
    brim.castShadow = true;
    cap.add(dome, btn, brim);

    if (withShades) {
      // Mike Sirois's sunglasses perched right on top of his cap brim!
      const shadeMat = makeVinylMat(0x0f172a, { roughness: 0.08, clearcoat: 1.0, metalness: 0.25 });
      const lensL = new THREE.Mesh(new RoundedBoxGeometry(0.26, 0.14, 0.09, 3, 0.04), shadeMat);
      lensL.position.set(-0.18, 0.39, 0.46);
      lensL.rotation.x = -0.35;
      const lensR = lensL.clone();
      lensR.position.x = 0.18;
      const bridge = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.045, 0.06, 2, 0.015), shadeMat);
      bridge.position.set(0, 0.41, 0.46);
      cap.add(lensL, lensR, bridge);
    }
    headGroup.add(cap);
  };

  const addHeadphones = () => {
    const hpMat = makeVinylMat(0x161a23, { roughness: 0.22, clearcoat: 0.85 });
    const padMat = makeVinylMat(0x334155, { roughness: 0.55 });
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.06, 10, 24, Math.PI), hpMat);
    band.position.y = 0.14;
    const cupL = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.16, 18), hpMat);
    cupL.rotation.z = Math.PI / 2;
    cupL.position.set(-0.55, 0.04, 0);
    const padL = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 8, 16), padMat);
    padL.rotation.y = Math.PI / 2;
    padL.position.set(-0.48, 0.04, 0);
    const cupR = cupL.clone();
    cupR.position.x = 0.55;
    const padR = padL.clone();
    padR.position.x = 0.48;
    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.46, 8), hpMat);
    boom.position.set(-0.38, -0.15, 0.3);
    boom.rotation.set(1.1, 0, -0.6);
    const foam = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), padMat);
    foam.position.set(-0.16, -0.24, 0.48);
    headGroup.add(band, cupL, padL, cupR, padR, boom, foam);
  };

  const addSculptedHairShell = (sideLength = 0.52, spiky = true) => {
    const hg = new THREE.Group();
    // Form-fitting smooth beveled hair cap hugging top, back & temples (exact Image 1 silhouette!)
    const crown = new THREE.Mesh(new RoundedBoxGeometry(1.04, 0.34, 0.94, 4, 0.14), hatMat);
    crown.position.set(0, 0.4, -0.02);
    crown.castShadow = true;
    const back = new THREE.Mesh(new RoundedBoxGeometry(1.02, 0.68, 0.3, 4, 0.11), hatMat);
    back.position.set(0, 0.12, -0.35);
    back.castShadow = true;
    const sideL = new THREE.Mesh(new RoundedBoxGeometry(0.16, sideLength, 0.64, 3, 0.06), hatMat);
    sideL.position.set(-0.48, 0.2 - (sideLength - 0.5) * 0.45, -0.04);
    const sideR = sideL.clone();
    sideR.position.x = 0.48;
    hg.add(crown, back, sideL, sideR);

    if (spiky) {
      // Sculpted beveled spiky top locks sweeping cleanly up & right (straight from Image 1!)
      const spikeGeo1 = makeBeveledSpike(0.32, 0.38, 0.26);
      const spikeGeo2 = makeBeveledSpike(0.26, 0.32, 0.22);
      const specs = [
        [-0.24, 0.6, 0.14, 0.22, -0.1, spikeGeo2],
        [0.02, 0.64, 0.16, -0.08, 0, spikeGeo1],
        [0.28, 0.58, 0.1, -0.36, 0.08, spikeGeo2],
        [-0.12, 0.58, -0.18, 0.14, 0.2, spikeGeo2],
        [0.18, 0.58, -0.18, -0.22, 0.2, spikeGeo2]
      ];
      for (const [x, y, z, rz, rx, geo] of specs) {
        const sp = new THREE.Mesh(geo, hatMat);
        sp.position.set(x, y, z);
        sp.rotation.set(rx, 0, rz);
        sp.castShadow = true;
        hg.add(sp);
      }
      // Subtle angled V-bangs framing the forehead just like Image 1!
      const bangL = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.14, 0.18, 3, 0.05), hatMat);
      bangL.position.set(-0.22, 0.36, 0.4);
      bangL.rotation.z = 0.16;
      const bangR = new THREE.Mesh(new RoundedBoxGeometry(0.48, 0.14, 0.18, 3, 0.05), hatMat);
      bangR.position.set(0.22, 0.36, 0.4);
      bangR.rotation.z = -0.18;
      hg.add(bangL, bangR);
    }
    headGroup.add(hg);
  };

  if (hat === 'cap') {
    addBaseballCap(false, false);
  } else if (hat === 'backwardsCap') {
    addBaseballCap(true, false);
  } else if (hat === 'capShades') {
    addBaseballCap(false, true);
  } else if (hat === 'capHeadphones') {
    addBaseballCap(false, false);
    addHeadphones();
  } else if (hat === 'headphones') {
    addHeadphones();
  } else if (hat === 'spikyHero' || hat === 'jakeHair') {
    addSculptedHairShell(hat === 'jakeHair' ? 0.38 : 0.5, true);
  } else if (hat === 'henryHair') {
    addSculptedHairShell(0.56, true);
  } else if (hat === 'tcHair' || hat === 'claytonHair' || hat === 'hair') {
    addSculptedHairShell(0.46, false);
    const wave = new THREE.Mesh(new RoundedBoxGeometry(0.84, 0.22, 0.42, 4, 0.1), hatMat);
    wave.position.set(0.06, 0.46, 0.26);
    wave.rotation.z = -0.08;
    headGroup.add(wave);
  } else if (hat === 'julieHair') {
    // Julie Dobbs: Smooth sculpted flowing wavy golden-blonde hair curtains!
    addSculptedHairShell(0.76, false);
    const drapeR = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.96, 0.42, 4, 0.13), hatMat);
    drapeR.position.set(0.48, -0.34, 0.12);
    drapeR.rotation.z = 0.08;
    const drapeL = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.72, 0.36, 4, 0.11), hatMat);
    drapeL.position.set(-0.48, -0.22, -0.06);
    drapeL.rotation.z = -0.06;
    const drapeBack = new THREE.Mesh(new RoundedBoxGeometry(1.04, 0.88, 0.32, 4, 0.14), hatMat);
    drapeBack.position.set(0, -0.32, -0.36);
    headGroup.add(drapeR, drapeL, drapeBack);
  }

  // GIANT GOLD DEEZ PICKS PUNISHMENT EARRING (hidden until cursed!)
  const earringGroup = new THREE.Group();
  earringGroup.position.set(0.52, -0.08, 0.06);
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xffd700,
    metalness: 0.9,
    roughness: 0.16,
    clearcoat: 1.0,
    emissive: 0xaa6600,
    emissiveIntensity: 0.3
  });
  const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 12, 24), goldMat);
  hoop.position.y = -0.22;
  const gem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.11),
    makeVinylMat(0x38bdf8, { emissive: 0x0284c7, emissiveIntensity: 0.65, clearcoat: 1.0, roughness: 0.1 })
  );
  gem.position.y = -0.45;
  earringGroup.add(hoop, gem);
  earringGroup.visible = false;
  headGroup.add(earringGroup);

  // ⚡ PODCAST GOD METALLIC GOLDEN CROWN + GLOWING HALO (unlocked at Level 5!)
  const godGroup = new THREE.Group();
  const crownBand = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.42, 0.24, 18), goldMat);
  crownBand.position.y = 0.68;
  godGroup.add(crownBand);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.32, 8), goldMat);
    spike.position.set(Math.cos(a) * 0.38, 0.9, Math.sin(a) * 0.38);
    godGroup.add(spike);
  }
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.66, 0.068, 12, 28),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 1.75 })
  );
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 1.28;
  godGroup.add(halo);
  godGroup.visible = false;
  headGroup.add(godGroup);

  body.add(headGroup);

  // Nameplate & Speech Bubble
  const nameplate = createNameplate(name, nameColor);
  nameplate.position.set(0, 3.88, 0);
  if (!hideUI) root.add(nameplate);

  const bubble = createSpeechBubble();
  bubble.sprite.position.set(0, 5.1, 0);
  if (!hideUI) root.add(bubble.sprite);

  let bubbleTimer = 0;

  return {
    root,
    body,
    headGroup,
    leftLegPivot,
    rightLegPivot,
    leftArmPivot,
    rightArmPivot,
    earringGroup,
    godGroup,
    say(text, duration = 4.2, bg = '#ffffff', fg = '#111827') {
      bubble.setText(text, bg, fg);
      bubbleTimer = duration;
    },
    setEarring(on) {
      earringGroup.visible = on;
    },
    setPodcastGod(on) {
      godGroup.visible = on;
    },
    animate(dt, speed, time, isJumping = false) {
      if (bubbleTimer > 0) {
        bubbleTimer -= dt;
        if (bubbleTimer <= 0) bubble.sprite.visible = false;
      }
      if (earringGroup.visible) {
        earringGroup.rotation.z = Math.sin(time * 7) * 0.25;
      }
      if (godGroup.visible) {
        halo.position.y = 1.28 + Math.sin(time * 4) * 0.1;
        halo.rotation.z = time * 1.5;
      }
      if (isJumping) {
        // Dynamic Image 1 hero leap pose!
        leftArmPivot.rotation.x = -1.9;
        rightArmPivot.rotation.x = -1.2;
        leftLegPivot.rotation.x = -0.85;
        rightLegPivot.rotation.x = 0.65;
      } else if (speed > 0.25) {
        const swing = Math.sin(time * 11) * 0.85;
        leftLegPivot.rotation.x = swing;
        rightLegPivot.rotation.x = -swing;
        leftArmPivot.rotation.x = -swing * 0.85;
        rightArmPivot.rotation.x = swing * 0.85;
        body.position.y = Math.abs(Math.sin(time * 11)) * 0.08;
      } else {
        leftLegPivot.rotation.x *= 0.82;
        rightLegPivot.rotation.x *= 0.82;
        leftArmPivot.rotation.x *= 0.82;
        rightArmPivot.rotation.x *= 0.82;
        body.position.y = Math.sin(time * 2.5) * 0.025;
      }
    }
  };
}

/**
 * 🐕 CHUNKY VINYL-TOY ROBLOX DOG (Kip!)
 */
export function createRobloxDog(name = 'Kip', { hideUI = false } = {}) {
  const root = new THREE.Group();
  const fur = makeVinylMat(0xd49454, { roughness: 0.36 });
  const dark = makeVinylMat(0x472d18, { roughness: 0.34 });
  const collar = makeVinylMat(0xef4444, { roughness: 0.26 });
  const noseMat = makeVinylMat(0x111827, { roughness: 0.1, clearcoat: 1.0 });

  const body = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.56, 1.3, 4, 0.17), fur);
  body.position.y = 0.64;
  body.castShadow = true;
  root.add(body);

  const head = new THREE.Mesh(new RoundedBoxGeometry(0.66, 0.62, 0.64, 4, 0.18), fur);
  head.position.set(0, 0.98, 0.72);
  head.castShadow = true;
  root.add(head);

  const eyeBlack = makeVinylMat(0x111827, { roughness: 0.08, clearcoat: 1.0 });
  const eyeWhite = makeVinylMat(0xffffff, { roughness: 0.1, clearcoat: 1.0 });
  for (const ex of [-0.15, 0.15]) {
    const ep = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.06, 8, 10), eyeBlack);
    ep.scale.set(1, 1, 0.5);
    ep.position.set(ex, 1.06, 1.03);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), eyeWhite);
    gl.position.set(ex - 0.015, 1.09, 1.055);
    root.add(ep, gl);
  }

  const snout = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.26, 0.32, 3, 0.1), fur);
  snout.position.set(0, 0.86, 1.06);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), noseMat);
  nose.position.set(0, 0.93, 1.21);
  root.add(snout, nose);

  const tongue = new THREE.Mesh(
    new RoundedBoxGeometry(0.16, 0.08, 0.36, 3, 0.04),
    makeVinylMat(0xf472b6, { roughness: 0.2, clearcoat: 0.8 })
  );
  tongue.position.set(0, 0.74, 1.23);
  tongue.rotation.x = 0.25;
  root.add(tongue);

  const earL = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.34, 0.26, 3, 0.08), dark);
  earL.position.set(-0.36, 0.98, 0.66);
  earL.rotation.z = 0.18;
  const earR = earL.clone();
  earR.position.x = 0.36;
  earR.rotation.z = -0.18;
  root.add(earL, earR);

  const col = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.075, 10, 18), collar);
  col.position.set(0, 0.8, 0.44);
  col.rotation.x = Math.PI / 2 - 0.35;
  root.add(col);

  const tail = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.14, 0.56, 3, 0.06), fur);
  tail.position.set(0, 0.92, -0.78);
  tail.rotation.x = 0.55;
  root.add(tail);

  const legs = [];
  const legPos = [
    [-0.24, 0.24, 0.42],
    [0.24, 0.24, 0.42],
    [-0.24, 0.24, -0.42],
    [0.24, 0.24, -0.42]
  ];
  for (const [x, y, z] of legPos) {
    const l = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.5, 0.22, 3, 0.08), fur);
    l.position.set(x, y, z);
    l.castShadow = true;
    root.add(l);
    legs.push(l);
  }

  const plate = createNameplate(`🐕 ${name} (Licks -$4!)`, '#fde047');
  plate.position.set(0, 2.02, 0);
  if (!hideUI) root.add(plate);

  const bubble = createSpeechBubble();
  bubble.sprite.position.set(0, 3.02, 0);
  if (!hideUI) root.add(bubble.sprite);
  let bubbleTimer = 0;

  return {
    root,
    say(txt, dur = 3.2) {
      bubble.setText(txt, '#fef9c3', '#422006');
      bubbleTimer = dur;
    },
    animate(dt, moving, t, licking = false) {
      tail.rotation.y = Math.sin(t * 16) * 0.55;
      tongue.position.z = licking ? 1.28 + Math.abs(Math.sin(t * 22)) * 0.2 : 1.15;
      tongue.scale.z = licking ? 1.45 : 0.8;
      if (moving) {
        legs[0].rotation.x = Math.sin(t * 14) * 0.5;
        legs[3].rotation.x = Math.sin(t * 14) * 0.5;
        legs[1].rotation.x = -Math.sin(t * 14) * 0.5;
        legs[2].rotation.x = -Math.sin(t * 14) * 0.5;
      }
      if (bubbleTimer > 0) {
        bubbleTimer -= dt;
        if (bubbleTimer <= 0) bubble.sprite.visible = false;
      }
    }
  };
}

/**
 * 😼 EVIL CARICATURE "CAT" VILLAIN (Bodhi Hates Him!!) — Chunky Vinyl-Toy CGI Quality!
 * Modeled from your Jeff Catlin photo: spiky beveled salt-and-pepper hair, pointy cat ears,
 * 3D silver-chinned beard, sly side-eyeing blue cat eyes, dark corporate zip-up jacket & swishing tail!
 */
export function createEvilCat({ hideUI = false } = {}) {
  const root = new THREE.Group();

  const skinMat = makeVinylMat(0xf5c8a6);
  const jacketMat = makeVinylMat(0x222936, { roughness: 0.3, clearcoat: 0.42 });
  const grayTeeMat = makeVinylMat(0x64748b);
  const furMat = makeVinylMat(0x334155);
  const hairDark = makeVinylMat(0x1f2530);
  const hairGray = makeVinylMat(0x94a3b8);
  const pinkEar = makeVinylMat(0xf472b6);

  // Prowling beveled cat body wearing dark corporate zip-up jacket
  const body = new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.64, 1.42, 4, 0.18), jacketMat);
  body.position.y = 0.68;
  body.castShadow = true;
  root.add(body);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.095, 10, 18), jacketMat);
  collar.position.set(0, 0.94, 0.54);
  collar.rotation.x = Math.PI / 2 - 0.35;
  const teeStripe = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.44, 0.1, 2, 0.03), grayTeeMat);
  teeStripe.position.set(0, 0.72, 0.72);
  root.add(collar, teeStripe);

  // Chunky beveled Vinyl-Toy head with 3D Cat likeness!
  const head = buildVinylHead(skinMat, 'cat');
  head.position.set(0, 1.38, 0.76);

  // Sculpted beveled spiky dark salt-and-pepper hair right on top!
  const crown = new THREE.Mesh(new RoundedBoxGeometry(0.96, 0.24, 0.86, 4, 0.11), hairDark);
  crown.position.set(0, 0.42, -0.02);
  head.add(crown);
  const spikeGeo = makeBeveledSpike(0.22, 0.28, 0.18);
  [
    [-0.18, 0.54, 0.1, 0.18, hairDark],
    [0.02, 0.58, 0.12, -0.04, hairDark],
    [0.2, 0.54, 0.08, -0.22, hairGray],
    [-0.08, 0.54, -0.14, 0.1, hairGray]
  ].forEach(([x, y, z, rz, mat]) => {
    const sp = new THREE.Mesh(spikeGeo, mat);
    sp.position.set(x, y, z);
    sp.rotation.z = rz;
    head.add(sp);
  });
  // Graying temple sideburns!
  const templeL = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.38, 0.46, 3, 0.06), hairGray);
  templeL.position.set(-0.46, 0.14, -0.04);
  const templeR = templeL.clone();
  templeR.position.x = 0.46;
  const hairBack = new THREE.Mesh(new RoundedBoxGeometry(0.96, 0.52, 0.28, 4, 0.1), hairDark);
  hairBack.position.set(0, 0.14, -0.34);
  head.add(templeL, templeR, hairBack);

  // Pointy beveled villainous cat ears!
  for (const side of [-1, 1]) {
    const earG = new THREE.Group();
    earG.position.set(side * 0.4, 0.52, -0.02);
    earG.rotation.z = -side * 0.34;
    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.4, 6), furMat);
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 6), pinkEar);
    inner.position.set(0, -0.02, 0.07);
    earG.add(outer, inner);
    head.add(earG);
  }
  root.add(head);

  // Swishing curved villain cat tail!
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.85, -0.7);
  const tail1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.54, 6, 10), furMat);
  tail1.position.set(0, 0.26, -0.18);
  tail1.rotation.x = -0.55;
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 10), hairGray);
  tailTip.position.set(0, 0.58, -0.38);
  tailPivot.add(tail1, tailTip);
  root.add(tailPivot);

  const legs = [];
  const legPos = [
    [-0.26, 0.25, 0.48],
    [0.26, 0.25, 0.48],
    [-0.26, 0.25, -0.48],
    [0.26, 0.25, -0.48]
  ];
  for (const [x, y, z] of legPos) {
    const l = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.52, 0.24, 3, 0.08), furMat);
    l.position.set(x, y, z);
    l.castShadow = true;
    root.add(l);
    legs.push(l);
  }

  const plate = createNameplate('😼 EVIL CAT [BOOT HIM!]', '#fda4af', 'rgba(127, 29, 29, 0.94)');
  plate.scale.set(4.1, 0.72, 1);
  plate.position.set(0, 2.7, 0);
  if (!hideUI) root.add(plate);

  const bubble = createSpeechBubble();
  bubble.sprite.position.set(0, 3.8, 0);
  if (!hideUI) root.add(bubble.sprite);
  let bubbleTimer = 0;

  return {
    root,
    say(txt, dur = 3.8) {
      bubble.setText(txt, '#fee2e2', '#991b1b');
      bubbleTimer = dur;
    },
    animate(dt, moving, t) {
      tailPivot.rotation.z = Math.sin(t * 9) * 0.48;
      head.rotation.z = Math.sin(t * 4) * 0.06;
      if (moving) {
        legs[0].rotation.x = Math.sin(t * 14) * 0.55;
        legs[3].rotation.x = Math.sin(t * 14) * 0.55;
        legs[1].rotation.x = -Math.sin(t * 14) * 0.55;
        legs[2].rotation.x = -Math.sin(t * 14) * 0.55;
      }
      if (bubbleTimer > 0) {
        bubbleTimer -= dt;
        if (bubbleTimer <= 0) bubble.sprite.visible = false;
      }
    }
  };
}

/**
 * 👼 SWEET GLOWING GHOST BODHI hovering over his memorial bench — BARKS ANGRILY AT EVIL CAT!!
 */
export function createGhostBodhi() {
  const root = new THREE.Group();
  const ghostMat = makeVinylMat(0xe0f2fe, {
    emissive: 0x38bdf8,
    emissiveIntensity: 0.7,
    transparent: true,
    opacity: 0.82,
    roughness: 0.2
  });
  const body = new THREE.Mesh(new RoundedBoxGeometry(0.64, 0.46, 1.0, 4, 0.16), ghostMat);
  body.position.y = 0.5;
  const head = new THREE.Mesh(new RoundedBoxGeometry(0.54, 0.5, 0.52, 4, 0.16), ghostMat);
  head.position.set(0, 0.8, 0.55);
  const earL = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.26, 0.2, 3, 0.06), ghostMat);
  earL.position.set(-0.3, 0.82, 0.5);
  const earR = earL.clone();
  earR.position.x = 0.3;
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.34, 0.048, 8, 20),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 1.85 })
  );
  halo.rotation.x = Math.PI / 2;
  halo.position.set(0, 1.28, 0.52);
  root.add(body, head, earL, earR, halo);

  const bubble = createSpeechBubble();
  bubble.sprite.position.set(0, 2.25, 0);
  root.add(bubble.sprite);
  let bubbleTimer = 0;

  return {
    root,
    say(txt, dur = 3.5) {
      bubble.setText(txt, '#e0f2fe', '#0c4a6e');
      bubbleTimer = dur;
    },
    animate(dt, t, madAtCat = false) {
      root.position.y = 1.45 + Math.sin(t * (madAtCat ? 14 : 3.2)) * (madAtCat ? 0.22 : 0.14);
      halo.rotation.z = t * 1.6;
      if (bubbleTimer > 0) {
        bubbleTimer -= dt;
        if (bubbleTimer <= 0) bubble.sprite.visible = false;
      }
    }
  };
}

/**
 * 🚜 HOLLY MCDOWELL ON HER CHUNKY VINYL-TOY JOHN DEERE RIDING LAWN MOWER!!
 * Sculpted satin green & yellow John Deere + Holly with 3D CROSSED EYES, beaming smile & C-clamp hands!
 */
export function createRidingMower({ hideUI = false } = {}) {
  const root = new THREE.Group();

  const jdGreen = makeVinylMat(0x168a38, { roughness: 0.24, clearcoat: 0.72, clearcoatRoughness: 0.14 });
  const jdYellow = makeVinylMat(0xfacc15, { roughness: 0.26, clearcoat: 0.65, clearcoatRoughness: 0.16 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.9, roughness: 0.14 });
  const dark = makeVinylMat(0x1c212b, { roughness: 0.42, clearcoat: 0.22 });

  const chassis = new THREE.Mesh(new RoundedBoxGeometry(1.86, 0.76, 3.08, 4, 0.18), jdGreen);
  chassis.position.set(0, 0.82, 0);
  chassis.castShadow = true;
  root.add(chassis);

  const hood = new THREE.Mesh(new RoundedBoxGeometry(1.4, 0.72, 1.58, 5, 0.22), jdGreen);
  hood.position.set(0, 1.36, 0.72);
  hood.castShadow = true;
  root.add(hood);

  const stripeL = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.16, 1.52, 2, 0.03), jdYellow);
  stripeL.position.set(-0.7, 1.36, 0.72);
  const stripeR = stripeL.clone();
  stripeR.position.x = 0.7;
  root.add(stripeL, stripeR);

  const grille = new THREE.Mesh(new RoundedBoxGeometry(1.04, 0.5, 0.14, 3, 0.05), dark);
  grille.position.set(0, 1.22, 1.49);
  const bumper = new THREE.Mesh(new RoundedBoxGeometry(1.76, 0.18, 0.24, 3, 0.08), chrome);
  bumper.position.set(0, 0.68, 1.57);
  root.add(grille, bumper);

  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.9, 12), chrome);
  exhaust.position.set(-0.62, 1.9, 1.04);
  const exhaustTip = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.08, 0.2, 12), chrome);
  exhaustTip.position.set(-0.62, 2.38, 1.04);
  root.add(exhaust, exhaustTip);

  const plaqueTex = makeSignTexture('JOHN DEERE', 'HOLLY MCDOWELL', '#14532d', '#fde047', '#facc15');
  const plaqueMat = new THREE.MeshBasicMaterial({ map: plaqueTex });
  const pLeft = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.52), plaqueMat);
  pLeft.rotation.y = -Math.PI / 2;
  pLeft.position.set(-0.94, 0.86, 0.15);
  const pRight = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.52), plaqueMat);
  pRight.rotation.y = Math.PI / 2;
  pRight.position.set(0.94, 0.86, 0.15);
  root.add(pLeft, pRight);

  const frontBadge = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 0.3),
    new THREE.MeshBasicMaterial({
      map: makeSignTexture('JOHN DEERE', '', '#14532d', '#facc15', '#facc15')
    })
  );
  frontBadge.position.set(0, 1.55, 1.52);
  root.add(frontBadge);

  const deck = new THREE.Mesh(new RoundedBoxGeometry(2.56, 0.34, 1.42, 4, 0.12), jdYellow);
  deck.position.set(0, 0.35, 0.1);
  deck.castShadow = true;
  root.add(deck);

  const blade = new THREE.Mesh(new RoundedBoxGeometry(2.15, 0.08, 0.26, 2, 0.03), chrome);
  blade.position.set(0, 0.18, 0.1);
  root.add(blade);

  const headMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfde047,
    emissiveIntensity: 1.5
  });
  for (const hx of [-0.46, 0.46]) {
    const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 16), chrome);
    bezel.rotation.x = Math.PI / 2;
    bezel.position.set(hx, 1.44, 1.49);
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.145, 14, 12), headMat);
    lens.scale.set(1, 1, 0.55);
    lens.position.set(hx, 1.44, 1.54);
    root.add(bezel, lens);
  }

  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.74, 10), chrome);
  col.position.set(0, 1.58, 0.1);
  col.rotation.x = -0.35;
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.065, 12, 22), dark);
  wheel.position.set(0, 1.94, -0.05);
  wheel.rotation.x = Math.PI / 2 - 0.35;
  root.add(col, wheel);

  const seatBack = new THREE.Mesh(new RoundedBoxGeometry(1.04, 0.84, 0.28, 4, 0.12), jdYellow);
  seatBack.position.set(0, 1.56, -1.08);
  const seatBase = new THREE.Mesh(new RoundedBoxGeometry(1.04, 0.22, 0.88, 4, 0.09), jdYellow);
  seatBase.position.set(0, 1.18, -0.72);
  root.add(seatBack, seatBase);

  const wheels = [];
  const wheelSpecs = [
    [-0.99, 0.44, 1.08, 0.44, 0.35],
    [0.99, 0.44, 1.08, 0.44, 0.35],
    [-1.09, 0.6, -0.94, 0.6, 0.48],
    [1.09, 0.6, -0.94, 0.6, 0.48]
  ];
  for (const [wx, wy, wz, rad, w] of wheelSpecs) {
    const wg = new THREE.Group();
    wg.position.set(wx, wy, wz);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, w, 20), dark);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    const sidewall = new THREE.Mesh(new THREE.TorusGeometry(rad * 0.85, w * 0.22, 8, 20), dark);
    sidewall.rotation.y = Math.PI / 2;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.56, rad * 0.56, w + 0.05, 16), jdYellow);
    hub.rotation.z = Math.PI / 2;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.22, rad * 0.22, w + 0.09, 12), jdGreen);
    cap.rotation.z = Math.PI / 2;
    wg.add(tire, sidewall, hub, cap);
    root.add(wg);
    wheels.push(wg);
  }

  // --- VINYL-TOY HOLLY MCDOWELL WITH 3D CROSSED EYES + C-CLAMP HANDS ON THE WHEEL! ---
  const driver = new THREE.Group();
  driver.position.set(0, 1.24, -0.6);
  const skinMat = makeVinylMat(0xf7c9a0);
  const shirtMat = makeVinylMat(0xec4899);
  const hairMat = makeVinylMat(0xebb320);

  const dTorso = new THREE.Mesh(new RoundedBoxGeometry(0.96, 0.96, 0.54, 4, 0.13), shirtMat);
  dTorso.position.y = 0.52;
  dTorso.castShadow = true;

  const handGeo = getCClampHandGeometry();
  for (const side of [-1, 1]) {
    const armG = new THREE.Group();
    armG.position.set(side * 0.58, 0.82, 0.1);
    armG.rotation.x = -1.18;
    const sl = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.34, 0.38, 3, 0.08), shirtMat);
    sl.position.y = -0.1;
    const fa = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.44, 0.3, 3, 0.08), skinMat);
    fa.position.y = -0.38;
    const ha = new THREE.Mesh(handGeo, skinMat);
    ha.scale.setScalar(0.85);
    ha.position.set(0, -0.64, 0.04);
    armG.add(sl, fa, ha);
    driver.add(armG);
  }

  // Chunky beveled Vinyl-Toy head with 3D CROSSED EYES & beaming smile!
  const dHead = buildVinylHead(skinMat, 'crossed');
  dHead.position.y = 1.54;

  // Sculpted flowing blonde hair curtains + jaunty tilted sun-hat!
  const hBack = new THREE.Mesh(new RoundedBoxGeometry(1.04, 0.78, 0.3, 4, 0.12), hairMat);
  hBack.position.set(0, -0.16, -0.36);
  const hL = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.72, 0.38, 4, 0.1), hairMat);
  hL.position.set(-0.48, -0.14, -0.08);
  const hR = hL.clone();
  hR.position.x = 0.48;
  dHead.add(hBack, hL, hR);

  const hatGroup = new THREE.Group();
  hatGroup.position.set(0, 0.46, -0.1);
  hatGroup.rotation.x = -0.28;
  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.86, 0.09, 24), jdYellow);
  const hatCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    jdYellow
  );
  const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.08, 18), jdGreen);
  hatBand.position.y = 0.06;
  hatGroup.add(hatBrim, hatCrown, hatBand);
  dHead.add(hatGroup);

  driver.add(dTorso, dHead);
  root.add(driver);

  const plate = createNameplate('🚜 Holly • JOHN DEERE [DODGE!]', '#fef08a', 'rgba(20, 83, 45, 0.94)');
  plate.scale.set(4.5, 0.75, 1);
  plate.position.set(0, 4.0, 0);
  if (!hideUI) root.add(plate);

  const bubble = createSpeechBubble();
  bubble.sprite.position.set(0, 5.3, 0);
  if (!hideUI) root.add(bubble.sprite);
  let bubbleTimer = 0;

  return {
    root,
    driver,
    dHead,
    say(txt, dur = 3.6) {
      bubble.setText(txt, '#fef9c3', '#14532d');
      bubbleTimer = dur;
    },
    animate(dt, speed, t) {
      blade.rotation.y += dt * 32;
      wheels.forEach((w) => (w.rotation.x += dt * speed * 1.4));
      driver.position.y = 1.24 + Math.sin(t * 18) * 0.03;
      if (bubbleTimer > 0) {
        bubbleTimer -= dt;
        if (bubbleTimer <= 0) bubble.sprite.visible = false;
      }
    }
  };
}

/**
 * ☁️ CLEAN SCULPTED FLAT-BOTTOM PIXAR CLOUD (just like Image 1!)
 */
export function createPixarCloud(scale = 1.0) {
  const g = new THREE.Group();
  g.scale.setScalar(scale);
  const mat = makeVinylMat(0xf8fafc, { roughness: 0.45, clearcoat: 0.22 });
  const base = new THREE.Mesh(new RoundedBoxGeometry(4.8, 1.15, 1.6, 4, 0.5), mat);
  base.position.y = 0.0;
  const p1 = new THREE.Mesh(new RoundedBoxGeometry(2.2, 1.85, 1.5, 4, 0.7), mat);
  p1.position.set(-0.6, 0.72, 0);
  const p2 = new THREE.Mesh(new RoundedBoxGeometry(1.7, 1.45, 1.45, 4, 0.6), mat);
  p2.position.set(0.85, 0.52, 0.02);
  g.add(base, p1, p2);
  return g;
}

/**
 * ⚡ EVIL SCULPTED "CUMULUS" STORM CLOUD BOSS (Flat-bottomed storm-billow CGI + glowing red eyes!)
 */
export function createCumulusCloud({ scale = 1.0, showPlate = true } = {}) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const stormMat = makeVinylMat(0x2f3b52, {
    roughness: 0.34,
    clearcoat: 0.45,
    emissive: 0x1e1b4b,
    emissiveIntensity: 0.35
  });

  const puffs = [
    [0, 0.1, 0, 2.3],
    [-2.0, -0.25, 0.2, 1.75],
    [2.0, -0.2, 0.15, 1.7],
    [-1.1, 1.15, -0.1, 1.55],
    [1.1, 1.05, 0.0, 1.5],
    [0.0, 1.55, -0.15, 1.45],
    [-3.1, -0.5, -0.1, 1.25],
    [3.1, -0.45, -0.1, 1.25],
    [-0.9, -0.65, 0.85, 1.3],
    [0.9, -0.65, 0.85, 1.3],
    [0, -0.45, -1.0, 1.65]
  ];
  puffs.forEach(([x, y, z, r]) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), stormMat);
    s.position.set(x, y, z);
    s.scale.set(1.12, 0.86, 0.92);
    s.castShadow = true;
    root.add(s);
  });

  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0xff4d4f,
    emissive: 0xef4444,
    emissiveIntensity: 2.5
  });
  const browMat = makeVinylMat(0x0f172a);

  const eyeL = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.42, 0.25, 3, 0.09), eyeMat);
  eyeL.position.set(-0.98, 0.28, 2.02);
  eyeL.rotation.z = -0.24;
  const eyeR = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.42, 0.25, 3, 0.09), eyeMat);
  eyeR.position.set(0.98, 0.28, 2.02);
  eyeR.rotation.z = 0.24;

  const browL = new THREE.Mesh(new RoundedBoxGeometry(1.18, 0.24, 0.3, 3, 0.08), browMat);
  browL.position.set(-0.98, 0.62, 2.12);
  browL.rotation.z = -0.28;
  const browR = new THREE.Mesh(new RoundedBoxGeometry(1.18, 0.24, 0.3, 3, 0.08), browMat);
  browR.position.set(0.98, 0.62, 2.12);
  browR.rotation.z = 0.28;

  const mouth = new THREE.Mesh(
    new THREE.TorusGeometry(0.75, 0.12, 8, 18, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 2.2 })
  );
  mouth.position.set(0, -0.72, 1.98);
  root.add(eyeL, eyeR, browL, browR, mouth);

  if (showPlate) {
    const plate = createNameplate('⚡ CUMULUS • EVIL STORM ⚡', '#fde047', 'rgba(127, 29, 29, 0.94)');
    plate.scale.set(5.4, 0.95, 1);
    plate.position.set(0, 3.1, 0);
    root.add(plate);
  }

  return root;
}

/**
 * ⚡ Jagged 3D Lightning Bolt hurled from Cumulus down onto a target!
 */
export function createLightningBolt(startPos, endPos) {
  const group = new THREE.Group();
  const boltMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfacc15,
    emissiveIntensity: 3.2
  });
  const glowMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.45
  });

  const segments = 7;
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const frac = i / segments;
    const p = new THREE.Vector3().lerpVectors(startPos, endPos, frac);
    if (i > 0 && i < segments) {
      p.x += (Math.random() - 0.5) * 1.45;
      p.z += (Math.random() - 0.5) * 1.45;
    }
    pts.push(p);
  }

  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < segments; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);

    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, len, 8), boltMat);
    core.position.copy(mid);
    core.quaternion.setFromUnitVectors(up, dir.clone().normalize());
    group.add(core);

    const halo = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.25, len, 8), glowMat);
    halo.position.copy(mid);
    halo.quaternion.copy(core.quaternion);
    group.add(halo);
  }

  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.14, 8, 20), boltMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(endPos.x, 0.18, endPos.z);
  group.add(ring);

  return group;
}

/**
 * Custom Chunky Vinyl-Toy Beveled 3D Models for Each Dumb Zone Content Crop!
 */
export function createCropMesh(cropId) {
  const g = new THREE.Group();

  if (cropId === 'viewermail') {
    const post = new THREE.Mesh(new RoundedBoxGeometry(0.24, 1.2, 0.24, 3, 0.06), makeVinylMat(0x8a4b1f));
    post.position.y = 0.6;
    const box = new THREE.Mesh(new RoundedBoxGeometry(0.88, 0.66, 1.2, 4, 0.18), makeVinylMat(0x227ae6));
    box.position.y = 1.38;
    const flag = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.48, 0.24, 2, 0.03), makeVinylMat(0xf04826));
    flag.position.set(0.49, 1.56, 0.1);
    const letter = new THREE.Mesh(new RoundedBoxGeometry(0.58, 0.36, 0.09, 2, 0.03), makeVinylMat(0xffffff));
    letter.position.set(0, 1.74, 0.35);
    letter.rotation.set(-0.3, 0.2, 0.15);
    g.add(post, box, flag, letter);
  } else if (cropId === 'beeftuesday') {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.9, 10), makeVinylMat(0x22a84a));
    stem.position.y = 0.45;
    g.add(stem);
    const pepMat = makeVinylMat(0xf04826, { emissive: 0x991b1b, emissiveIntensity: 0.22 });
    [
      [-0.42, 0.95, 0.2, 0.3],
      [0.42, 1.05, -0.15, -0.35],
      [0, 1.28, 0.18, 0.1]
    ].forEach(([x, y, z, rz]) => {
      const pep = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.48, 8, 12), pepMat);
      pep.position.set(x, y, z);
      pep.rotation.z = rz;
      g.add(pep);
    });
  } else if (cropId === 'cowboys') {
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 1.5, 10), makeVinylMat(0x2fb344));
    stalk.position.y = 0.75;
    const leafL = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.16, 0.28, 3, 0.06), makeVinylMat(0x1e8e3e));
    leafL.position.set(-0.4, 0.7, 0);
    leafL.rotation.z = 0.4;
    const leafR = leafL.clone();
    leafR.position.x = 0.4;
    leafR.rotation.z = -0.4;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 14), makeVinylMat(0x9a4b16));
    ball.scale.set(0.78, 1.25, 0.78);
    ball.position.y = 1.65;
    const laces = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.42, 0.72, 2, 0.04), makeVinylMat(0xffffff));
    laces.position.y = 1.65;
    g.add(stalk, leafL, leafR, ball, laces);
  } else if (cropId === 'deezpicks') {
    const pump = new THREE.Mesh(new THREE.SphereGeometry(0.68, 18, 14), makeVinylMat(0xf97316));
    pump.scale.set(1.12, 0.88, 1.12);
    pump.position.y = 0.6;
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.2, 20), makeVinylMat(0x1c212b));
    stripe.position.y = 0.6;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.36, 10), makeVinylMat(0x15803d));
    stem.position.y = 1.28;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.08, 10, 20),
      makeVinylMat(0xffd700, { metalness: 0.88, roughness: 0.18 })
    );
    ring.position.set(0.72, 0.85, 0);
    g.add(pump, stripe, stem, ring);
  } else if (cropId === 'aubrey') {
    const yellow = makeVinylMat(0xfacc15, { metalness: 0.25, emissive: 0x854d0e, emissiveIntensity: 0.2 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.86, 12), yellow);
    base.position.y = 0.43;
    const bar = new THREE.Mesh(new RoundedBoxGeometry(1.48, 0.2, 0.2, 3, 0.08), yellow);
    bar.position.y = 0.88;
    const upL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.38, 12), yellow);
    upL.position.set(-0.66, 1.56, 0);
    const upR = upL.clone();
    upR.position.x = 0.66;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), makeVinylMat(0x9a4b16));
    ball.scale.set(0.78, 1.25, 0.78);
    ball.position.set(0, 1.65, 0);
    g.add(base, bar, upL, upR, ball);
  } else if (cropId === 'earlybird') {
    const jarMat = makeVinylMat(0x066e4f, { roughness: 0.16, clearcoat: 0.85, emissive: 0x059669, emissiveIntensity: 0.3 });
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.54, 1.04, 18), jarMat);
    jar.position.y = 0.54;
    const lid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56, 0.56, 0.2, 18),
      makeVinylMat(0xfacc15, { metalness: 0.65, roughness: 0.2 })
    );
    lid.position.y = 1.1;
    const label = new THREE.Mesh(
      new THREE.PlaneGeometry(0.85, 0.42),
      new THREE.MeshBasicMaterial({
        map: makeSignTexture('EARLYBIRD', '2.5MG REAL THC', '#064e3b', '#fef08a', '#4ade80')
      })
    );
    label.position.set(0, 0.56, 0.59);
    g.add(jar, lid, label);

    const leafMat = makeVinylMat(0x22c55e, { emissive: 0x15803d, emissiveIntensity: 0.42 });
    const leafGroup = new THREE.Group();
    leafGroup.position.set(0, 1.48, 0);
    const angles = [-0.95, -0.48, 0, 0.48, 0.95];
    const heights = [0.58, 0.82, 1.02, 0.82, 0.58];
    angles.forEach((ang, idx) => {
      const blade = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, heights[idx] * 0.65, 6, 10), leafMat);
      blade.position.set(Math.sin(ang) * heights[idx] * 0.42, Math.cos(ang) * heights[idx] * 0.45, 0);
      blade.rotation.z = -ang;
      leafGroup.add(blade);
    });
    g.add(leafGroup);

    [0x4ade80, 0xfacc15, 0xf472b6, 0x38bdf8].forEach((col, i) => {
      const gm = new THREE.Mesh(
        new RoundedBoxGeometry(0.26, 0.26, 0.26, 3, 0.08),
        makeVinylMat(col, { emissive: col, emissiveIntensity: 0.32, clearcoat: 0.85 })
      );
      const a = (i / 4) * Math.PI * 2;
      gm.position.set(Math.cos(a) * 0.72, 1.18 + (i % 2) * 0.22, Math.sin(a) * 0.72);
      gm.rotation.set(0.5, a, 0.4);
      g.add(gm);
    });
  } else {
    const gold = makeVinylMat(0xfbbf24, { metalness: 0.58, roughness: 0.2, emissive: 0xb45309, emissiveIntensity: 0.3 });
    const tape = new THREE.Mesh(new RoundedBoxGeometry(1.48, 0.98, 0.48, 4, 0.12), gold);
    tape.position.y = 0.72;
    const label = new THREE.Mesh(new RoundedBoxGeometry(1.18, 0.42, 0.52, 3, 0.06), makeVinylMat(0x7c3aed));
    label.position.y = 0.84;
    const reelL = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.54, 16), makeVinylMat(0x111827));
    reelL.rotation.x = Math.PI / 2;
    reelL.position.set(-0.34, 0.76, 0);
    const reelR = reelL.clone();
    reelR.position.x = 0.34;
    g.add(tape, label, reelL, reelR);
  }

  g.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
  return g;
}

/**
 * 🥛🚚 SARAH HEPOLA'S RETRO VINYL-TOY MILK TRUCK!
 * Rolls up the driveway from time to time delivering fresh milk (+$60, +25 Subs & Full ❤️ Heal!)
 */
export function createMilkTruck() {
  const root = new THREE.Group();

  const cream = makeVinylMat(0xfefce8, { roughness: 0.24, clearcoat: 0.72 });
  const skyBlue = makeVinylMat(0x38bdf8, { roughness: 0.26, clearcoat: 0.65 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.9, roughness: 0.14 });
  const dark = makeVinylMat(0x1c212b, { roughness: 0.42 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.42,
    roughness: 0.08,
    clearcoat: 1.0
  });

  // Chunky retro van cargo box + front nose cab
  const cargo = new THREE.Mesh(new RoundedBoxGeometry(2.5, 2.35, 3.2, 4, 0.22), cream);
  cargo.position.set(0, 1.85, -0.75);
  cargo.castShadow = true;
  root.add(cargo);

  // Sky-blue racing belly band around truck
  const band = new THREE.Mesh(new RoundedBoxGeometry(2.56, 0.56, 3.26, 3, 0.1), skyBlue);
  band.position.set(0, 1.15, -0.75);
  root.add(band);

  // Front open-side driver cab + hood
  const hood = new THREE.Mesh(new RoundedBoxGeometry(2.2, 1.05, 1.55, 4, 0.18), cream);
  hood.position.set(0, 1.2, 1.55);
  hood.castShadow = true;
  const cabRoof = new THREE.Mesh(new RoundedBoxGeometry(2.36, 0.22, 1.4, 3, 0.08), skyBlue);
  cabRoof.position.set(0, 2.95, 1.15);
  const windshield = new THREE.Mesh(new RoundedBoxGeometry(2.1, 1.05, 0.12, 2, 0.04), glass);
  windshield.position.set(0, 2.25, 1.72);
  windshield.rotation.x = -0.14;
  const bumper = new THREE.Mesh(new RoundedBoxGeometry(2.4, 0.22, 0.26, 3, 0.08), chrome);
  bumper.position.set(0, 0.72, 2.38);
  root.add(hood, cabRoof, windshield, bumper);

  // Headlights
  const headMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfde047, emissiveIntensity: 1.4 });
  for (const hx of [-0.72, 0.72]) {
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), headMat);
    hl.scale.set(1, 1, 0.5);
    hl.position.set(hx, 1.22, 2.34);
    root.add(hl);
  }

  // Side "SARAH HEPOLA MILK TRUCK" signs!
  const signTex = makeSignTexture('🥛 SARAH HEPOLA', 'MILK TRUCK • PRESS E!', '#0c4a6e', '#fef08a', '#38bdf8');
  const signMat = new THREE.MeshBasicMaterial({ map: signTex });
  const sL = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.92), signMat);
  sL.rotation.y = -Math.PI / 2;
  sL.position.set(-1.27, 2.05, -0.75);
  const sR = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.92), signMat);
  sR.rotation.y = Math.PI / 2;
  sR.position.set(1.27, 2.05, -0.75);
  root.add(sL, sR);

  // Giant 3D Glossy Rooftop Milk Bottle Mascot!
  const bottlePts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.42, 0),
    new THREE.Vector2(0.45, 0.78),
    new THREE.Vector2(0.24, 1.15),
    new THREE.Vector2(0.22, 1.42),
    new THREE.Vector2(0.26, 1.48),
    new THREE.Vector2(0, 1.48)
  ];
  const bottle = new THREE.Mesh(new THREE.LatheGeometry(bottlePts, 20), cream);
  bottle.position.set(0, 3.02, -0.75);
  bottle.castShadow = true;
  const bottleCap = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.16, 16), skyBlue);
  bottleCap.position.set(0, 4.5, -0.75);
  root.add(bottle, bottleCap);

  // 4 Glossy Retro Wheels
  const wheels = [];
  for (const [wx, wz] of [[-1.28, 1.45], [1.28, 1.45], [-1.28, -1.4], [1.28, -1.4]]) {
    const wg = new THREE.Group();
    wg.position.set(wx, 0.52, wz);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.34, 18), dark);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.38, 14), chrome);
    hub.rotation.z = Math.PI / 2;
    wg.add(tire, hub);
    root.add(wg);
    wheels.push(wg);
  }

  // Sarah Hepola waving from the driver cab (warm auburn waves + happy vinyl-toy face!)
  const sarah = new THREE.Group();
  sarah.position.set(-0.42, 1.38, 0.95);
  const sSkin = makeVinylMat(0xf7c9a6);
  const sHair = makeVinylMat(0x9a3412);
  const sShirt = makeVinylMat(0x0284c7);
  const sTorso = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.72, 0.44, 3, 0.1), sShirt);
  sTorso.position.y = 0.4;
  const sHead = buildVinylHead(sSkin, 'julie');
  sHead.scale.setScalar(0.82);
  sHead.position.y = 1.15;
  const hairBack = new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.74, 0.32, 4, 0.12), sHair);
  hairBack.position.set(0, -0.08, -0.34);
  const hairL = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.72, 0.38, 3, 0.1), sHair);
  hairL.position.set(-0.44, -0.08, -0.04);
  const hairR = hairL.clone();
  hairR.position.x = 0.44;
  sHead.add(hairBack, hairL, hairR);
  sarah.add(sTorso, sHead);
  root.add(sarah);

  const plate = createNameplate('🥛 Sarah Hepola • Milk Truck [PRESS E]', '#fef08a', 'rgba(12, 74, 110, 0.94)');
  plate.scale.set(3.8, 0.62, 1);
  plate.position.set(0, 5.15, -0.3);
  root.add(plate);

  const bubble = createSpeechBubble();
  bubble.sprite.position.set(0, 6.2, -0.3);
  root.add(bubble.sprite);
  let bubbleTimer = 0;

  return {
    root,
    say(txt, dur = 4.2) {
      bubble.setText(txt, '#e0f2fe', '#0c4a6e');
      bubbleTimer = dur;
    },
    animate(dt, speed, t) {
      wheels.forEach((w) => (w.rotation.x += dt * speed * 1.4));
      bottle.rotation.y = t * 1.2;
      if (bubbleTimer > 0) {
        bubbleTimer -= dt;
        if (bubbleTimer <= 0) bubble.sprite.visible = false;
      }
    }
  };
}
