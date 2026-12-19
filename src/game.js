import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  CODEX_ENTRIES,
  CROPS,
  EVIL_CAT_QUOTES,
  GUMMY_THOUGHTS,
  LEVELS,
  MOWER_QUOTES,
  NPC_BANTER,
  SIROIS_LATE_QUOTES,
  SPONSOR_DEALS,
  VIEWER_MAIL_EMAILS
} from './lore.js';
import {
  createCropMesh,
  createEvilCat,
  createLightningBolt,
  createRobloxAvatar,
  makeSignTexture,
  makeStudMaterial
} from './roblox.js';
import { buildWorld } from './world.js';
import { sfx } from './audio.js';
import { createSplashHeroScene } from './splashArt.js';

const SAVE_KEY = 'dumbzone_farmville_save_v1';

export class ContentFarmvilleGame {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 220);

    // ✨ Real-time PBR Studio Reflections IN-GAME (satin Pixar/Roblox vinyl-toy shading!)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.52;
    pmrem.dispose();

    this.world = buildWorld(this.scene);

    // Launch live extra-shiny 3D PBR App Store Hero Diorama on splash canvas!
    this.splashHero = createSplashHeroScene(document.getElementById('splash-art'));

    // --- PLAYER AVATAR (Iconic Image 1 Vinyl-Toy Hero Look!) ---
    this.player = createRobloxAvatar({
      name: 'DF_You',
      skin: 0xf7c991,
      shirt: 0x1589d6,
      pants: 0x242933,
      shirtText: 'DZ\nFARM',
      shirtAccent: '#fef08a',
      face: 'happy',
      hat: 'spikyHero',
      hatColor: 0x6e4422,
      nameColor: '#6ef79a'
    });
    this.player.root.position.set(0, 0, 9.2);
    this.player.root.rotation.y = Math.PI;
    this.scene.add(this.player.root);

    this.playerVelY = 0;
    this.knockVel = new THREE.Vector3();
    this.onGround = true;
    this.facingYaw = Math.PI;
    this.speedBoostTimer = 0;
    this.gummyTimer = 0;
    this.earlybirdCooldown = 0;
    this.invulnTimer = 0;
    this.vaultCooldown = 0;
    this.zolisHealCooldown = 0;
    this.trailHistory = [];
    this.rewinding = false;
    this.rewindSteps = 0;

    // --- CAMERA ORBIT ---
    this.camYaw = 0;
    this.camPitch = 0.52;
    this.camDist = window.innerWidth < 720 ? 18.5 : 14.5;
    if (window.innerWidth < 720) {
      this.camera.fov = 68;
      this.camera.updateProjectionMatrix();
    }
    this.draggingCam = false;
    this.lastMouse = { x: 0, y: 0 };

    // --- MOBILE TOUCH STATE ---
    this.isTouchDevice =
      'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth <= 860;
    this.mobileControlsVisible = this.isTouchDevice;
    this.joyVec = { x: 0, y: 0 }; // x = right, y = forward (-1..1)
    this.joyTouchId = null;
    this.camTouchId = null;
    this.camTouchStart = { x: 0, y: 0, moved: false };
    this.pinchDist = null;

    // --- GAME STATE ---
    this.started = false;
    this.isDead = false;
    this.hearts = 3;
    this.maxHearts = 3;
    this.cash = 69;
    this.subs = 100;
    this.subPrice = 6.9;
    this.harvestMult = 1.0;
    this.growSpeedMult = 1.0;
    this.walkBonusMult = 1.0;
    this.passivePerSec = 0;
    this.selectedCropIdx = 0;
    this.hasEarring = false;
    this.isPodcastGod = false;
    this.currentLevel = 1;
    this.totalHarvests = 0;
    this.upgradesBought = 0;
    this.dragonDenBuilt = false;

    this.passiveAccum = 0;
    this.banterTimer = 14.0;
    this.eventTimer = 55;
    this.sitInTimer = 20;
    this.droneWaterTimer = 2.5;
    this.cloudRaidActive = false;
    this.cloudRetreatTimer = 0;
    this.cumulusStrikeTimer = 2.2;
    this.lightningBolts = [];
    this.levelsAlert = false;
    this.levelsTimer = 0;
    this.redditTroll = null;
    this.trollDrainTimer = 4.0;
    this.evilCat = null;
    this.catDrainTimer = 4.5;
    this.sitInVisitor = null;
    this.padCooldown = 0;

    this.particles = [];
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();

    this.keys = {};
    this.activePrompt = null;
    this.wager = 50;

    // --- VIEWER MAIL INBOX, SPONSOR PITCHES & GUIDED ONBOARDING ---
    this.unreadMail = 1;
    this.mailTimer = 20.0;
    this.mailIdx = 0;
    this.sponsorCooldowns = {};
    this.tutorial = {
      harvested: false,
      planted: false,
      mailed: false,
      pitched: false
    };
    this.guideClickAction = null;

    // --- AUTONOMOUS DEMO / AUTO-PLAY BOT ---
    this.autoPlay = false;
    this.autoActionCooldown = 0;
    this.autoBizCooldown = 3.2;
    this.autoPatrolIdx = 0;
    this.autoStatus = 'Running the Content Farm...';
    this.autoSaveTimer = 4.0;
    this.disablePersistence = false;
    this.restoredSave = false;

    // Cache DOM refs
    this.ui = {
      startOverlay: document.getElementById('start-overlay'),
      damageFlash: document.getElementById('damage-flash'),
      gummyVignette: document.getElementById('gummy-vignette'),
      hudTopStack: document.getElementById('hud-top-stack'),
      autoBanner: document.getElementById('auto-banner'),
      autoStatus: document.getElementById('auto-status'),
      autoBtn: document.getElementById('btn-autoplay'),
      autoBtnMain: document.getElementById('auto-btn-main'),
      sideMenu: document.getElementById('side-menu'),
      menuToggle: document.getElementById('btn-menu-toggle'),
      lvlBadge: document.getElementById('lvl-badge'),
      lvlTitle: document.getElementById('lvl-title'),
      lvlGoalText: document.getElementById('lvl-goal-text'),
      lvlFill: document.getElementById('lvl-fill'),
      guidePill: document.getElementById('guide-pill'),
      guideText: document.getElementById('guide-text'),
      mailBadge: document.getElementById('mail-badge'),
      sponsorBadge: document.getElementById('sponsor-badge'),
      upgradeBadge: document.getElementById('upgrade-badge'),
      upgradeModal: document.getElementById('upgrade-modal'),
      upgradeList: document.getElementById('upgrade-list'),
      mailModal: document.getElementById('mail-modal'),
      mailBodyWrap: document.getElementById('mail-body-wrap'),
      mailResult: document.getElementById('mail-result'),
      sponsorModal: document.getElementById('sponsor-modal'),
      sponsorList: document.getElementById('sponsor-list'),
      sponsorResult: document.getElementById('sponsor-result'),
      hotbar: document.getElementById('hotbar'),
      mobileControls: document.getElementById('mobile-controls'),
      mobileActLabel: document.getElementById('mobile-act-label'),
      prompt: document.getElementById('proximity-prompt'),
      ppAction: document.getElementById('pp-action'),
      ppSub: document.getElementById('pp-sub'),
      eventBanner: document.getElementById('event-banner'),
      eventIcon: document.getElementById('event-icon'),
      eventText: document.getElementById('event-text'),
      hudHearts: document.getElementById('hud-hearts'),
      hudCash: document.getElementById('hud-cash'),
      hudSubs: document.getElementById('hud-subs'),
      hudPassiveWrap: document.getElementById('hud-passive-wrap'),
      hudPassive: document.getElementById('hud-passive'),
      hudGummy: document.getElementById('hud-gummy-badge'),
      hudEarring: document.getElementById('hud-earring-badge'),
      toasts: document.getElementById('toast-container'),
      deathModal: document.getElementById('death-modal'),
      deathReason: document.getElementById('death-reason'),
      deathBill: document.getElementById('death-bill'),
      godModal: document.getElementById('god-modal'),
      picksModal: document.getElementById('picks-modal'),
      picksResult: document.getElementById('picks-result'),
      codexModal: document.getElementById('codex-modal'),
      codexContent: document.getElementById('codex-content'),
      helpModal: document.getElementById('help-modal')
    };

    this.setupUI();
    this.setupInputs();
    this.setupMobileControls();
    this.updateHUD();
    this.updateMailSponsorBadges();
    this.updateLevelBar();
    this.updateLeaderboard();

    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this.loop();
  }

  setupUI() {
    // Build bottom Roblox seed hotbar
    this.ui.hotbar.innerHTML = '';
    CROPS.forEach((crop, idx) => {
      const btn = document.createElement('button');
      btn.className = `hotbar-slot${idx === 0 ? ' active' : ''}`;
      btn.innerHTML = `
        <span class="slot-num">${crop.key}</span>
        <span class="slot-icon">${crop.icon}</span>
        <span class="slot-name">${crop.name}</span>
        <span class="slot-cost">$${crop.cost}→$${crop.reward}</span>
      `;
      btn.title = crop.tagline;
      btn.addEventListener('click', () => this.selectCrop(idx));
      this.ui.hotbar.appendChild(btn);
    });

    // Populate Lore Codex
    this.ui.codexContent.innerHTML = CODEX_ENTRIES.map(
      (e) => `
      <div class="codex-item">
        <h4>${e.title}</h4>
        <p>${e.body}</p>
        <span class="codex-stat">${e.stat}</span>
      </div>
    `
    ).join('');

    // Start button (Promoted App Store shiny PLAY CTA)
    const startGame = () => {
      if (this.started) return;
      sfx.init();
      sfx.buy();
      this.started = true;
      if (this.splashHero) {
        this.splashHero.destroy();
        this.splashHero = null;
      }
      this.ui.startOverlay.classList.add('hidden');
      this.ui.hudTopStack.classList.remove('hidden');
      this.ui.sideMenu.classList.remove('hidden');
      this.ui.menuToggle.classList.remove('hidden');
      this.ui.hotbar.classList.remove('hidden');

      if (this.isTouchDevice) {
        this.ui.mobileControls.classList.remove('hidden');
      }

      if (this.restoredSave) {
        this.toast(`💾 Welcome back! Lv.${this.currentLevel} progress restored.`, 'gold');
        this.world.npcs.dan.avatar.say('Welcome back live-to-tape! Ready to roll!', 4.5);
      } else {
        this.world.npcs.dan.avatar.say('Welcome, Dumb Fucks! Follow the gold arrow!', 4.5);
      }
    };
    document.getElementById('play-btn').addEventListener('click', startGame);
    const demoBtn = document.getElementById('demo-btn');
    if (demoBtn) {
      demoBtn.addEventListener('click', () => {
        startGame();
        this.setAutoPlay(true);
      });
    }
    const splashHelp = document.getElementById('splash-help-btn');
    if (splashHelp) {
      splashHelp.addEventListener('click', () => this.ui.helpModal.classList.remove('hidden'));
    }

    // Respawn after hitting 0 Hearts
    document.getElementById('respawn-btn').addEventListener('click', () => {
      this.respawnPlayer();
    });

    // Continue in God Mode
    document.getElementById('god-continue-btn').addEventListener('click', () => {
      this.ui.godModal.classList.add('hidden');
    });

    // Tappable proximity prompt!
    this.ui.prompt.addEventListener('click', () => this.triggerProximityAction());

    // Optional URL preview flags for testing
    const params = new URLSearchParams(window.location.search);
    this.disablePersistence =
      params.get('demo') === '1' ||
      params.get('showcase') === '1' ||
      params.get('cast') === '1' ||
      params.get('milk') === '1';

    // Restore saved farm or pre-plant center starter plots right in front of spawn!
    if (!this.disablePersistence && this.loadGame()) {
      this.restoredSave = true;
    } else {
      this.seedStarterPlot(1, 0, true);
      this.seedStarterPlot(2, 1, false);
    }

    window.addEventListener('beforeunload', () => this.saveGame());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.saveGame();
    });

    // Simple Side Menu buttons
    this.ui.menuToggle.addEventListener('click', () => {
      this.ui.sideMenu.classList.toggle('hidden');
    });
    document.getElementById('btn-touch-toggle').addEventListener('click', () => {
      this.mobileControlsVisible = !this.mobileControlsVisible;
      this.ui.mobileControls.classList.toggle('hidden', !this.mobileControlsVisible);
    });
    document.getElementById('btn-codex').addEventListener('click', () => {
      this.ui.codexModal.classList.remove('hidden');
    });
    document.getElementById('btn-help').addEventListener('click', () => {
      this.ui.helpModal.classList.remove('hidden');
    });
    const resetBtn = document.getElementById('btn-reset-save');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => this.resetSave());
    }
    document.getElementById('btn-mail').addEventListener('click', () => {
      this.openMailModal();
    });
    document.getElementById('btn-sponsors').addEventListener('click', () => {
      this.openSponsorModal();
    });
    document.getElementById('btn-upgrades').addEventListener('click', () => {
      this.openUpgradeModal();
    });
    document.getElementById('btn-picks').addEventListener('click', () => {
      this.openPicksModal();
    });
    this.ui.autoBtn.addEventListener('click', () => {
      this.setAutoPlay(!this.autoPlay);
    });
    document.getElementById('btn-take-control').addEventListener('click', () => {
      this.setAutoPlay(false, true);
    });
    this.ui.guidePill.addEventListener('click', () => {
      if (this.guideClickAction) this.guideClickAction();
    });
    document.getElementById('btn-rewind').addEventListener('click', () => {
      this.triggerRewind();
    });
    document.getElementById('btn-mute').addEventListener('click', (e) => {
      const m = sfx.toggleMute();
      e.currentTarget.textContent = m ? '🔇' : '🔊';
    });

    // Modal close buttons
    document.querySelectorAll('.modal-close').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById(btn.dataset.close).classList.add('hidden');
      });
    });

    // Deez Picks Modal wagers & team buttons
    document.querySelectorAll('.wager-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.wager-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.wager = Number(btn.dataset.wager);
      });
    });
    document.querySelectorAll('.team-card').forEach((btn) => {
      btn.addEventListener('click', () => this.resolveDeezPicks(btn.dataset.team));
    });

    if (params.get('demo') === '1') {
      startGame();
      this.setAutoPlay(true);
    }
    if (params.get('autostart') === '1') {
      startGame();
      if (params.get('mobile') === '1') {
        this.mobileControlsVisible = true;
        this.ui.mobileControls.classList.remove('hidden');
      }
      if (params.get('showcase') === '1') {
        this.cash = 1850;
        this.seedStarterPlot(2, 5, true);
        this.seedStarterPlot(3, 4, true);
        this.setEarringCurse(true);
        this.world.mower.mesh.root.position.set(3.2, 0, 11.4);
        this.world.mower.mesh.say('Beep beep!! Riding my JOHN DEERE!!', 8);
        this.world.npcs.kip.dog.root.position.set(-2.6, 0, 10.0);
        this.world.npcs.kip.dog.say('*LICK* *LICK* 👅 -$4!', 8);
        this.spawnEvilCat(new THREE.Vector3(-4.2, 0, 6.2));
        this.world.theCloud.visible = true;
        this.world.theCloud.position.set(0, 9.2, 0.5);
        this.cloudRaidActive = true;
        this.hurlCumulusLightning(new THREE.Vector3(2.2, 0.2, 5.6));
        this.updateHUD();
        this.updateLevelBar();
      }
      if (params.get('cast') === '1') {
        // Bring all cast caricatures close to camera for a crisp lineup inspection!
        this.player.root.position.set(0, 0, -5.0);
        this.camYaw = 0;
        this.camPitch = 0.22;
        this.camDist = 11.5;
        this.world.npcs.dan.avatar.root.position.set(-4.8, 0, -9.2);
        this.world.npcs.jake.avatar.root.position.set(-2.4, 0, -9.2);
        this.world.npcs.tc.avatar.root.position.set(0, 0, -9.2);
        this.world.npcs.blake.avatar.root.position.set(2.4, 0, -9.2);
        this.world.npcs.julie.avatar.root.position.set(4.8, 0, -9.2);
        this.world.npcs.julie.avatar.root.rotation.y = 0;
        this.world.npcs.clayton.avatar.root.position.set(-3.6, 0, -6.8);
        this.world.npcs.clayton.avatar.root.rotation.y = 0;
        this.world.npcs.henry.avatar.root.position.set(3.6, 0, -6.8);
        this.world.npcs.sirois.avatar.root.visible = true;
        this.world.npcs.sirois.avatar.root.position.set(1.2, 0, -6.8);
        this.world.npcs.sirois.stage = 'hangingOut';
        this.spawnEvilCat(new THREE.Vector3(-1.2, 0, -6.8));
      }
      if (params.get('open') === 'mail') {
        this.openMailModal();
      } else if (params.get('open') === 'sponsor') {
        this.openSponsorModal();
      } else if (params.get('open') === 'upgrades') {
        this.openUpgradeModal();
      }
      if (params.get('milk') === '1') {
        const mt = this.world.milkTruck;
        mt.stage = 'parked';
        mt.timer = 20;
        mt.mesh.root.visible = true;
        mt.mesh.root.position.copy(mt.parkPos);
        mt.mesh.say('🥛 Sarah Hepola Milk Truck! Press E for +$60 & Full ❤️!', 8);
      }
    }
  }

  setupInputs() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.fov = window.innerWidth < 720 ? 68 : 58;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.ui.upgradeModal.classList.add('hidden');
        this.ui.mailModal.classList.add('hidden');
        this.ui.sponsorModal.classList.add('hidden');
        this.ui.picksModal.classList.add('hidden');
        this.ui.codexModal.classList.add('hidden');
        this.ui.helpModal.classList.add('hidden');
        return;
      }

      this.keys[e.code] = true;

      if (!this.started || this.isDead) return;

      if (e.code === 'Space') {
        this.doJump();
      }
      if (e.code === 'KeyE') {
        this.triggerProximityAction();
      }
      if (e.code === 'KeyM') {
        this.openMailModal();
      }
      if (e.code === 'KeyP') {
        this.openSponsorModal();
      }
      if (e.code === 'KeyU') {
        this.openUpgradeModal();
      }
      if (e.code === 'KeyR') {
        this.triggerRewind();
      }
      if (e.key >= '1' && e.key <= '7') {
        this.selectCrop(Number(e.key) - 1);
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    // Desktop mouse orbit & left-click interact
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    this.canvas.addEventListener('mousedown', (e) => {
      if (!this.started || this.isDead) return;
      if (e.button === 2) {
        this.draggingCam = true;
        this.lastMouse = { x: e.clientX, y: e.clientY };
      } else if (e.button === 0) {
        this.handleWorldClick(e.clientX, e.clientY);
      }
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.draggingCam) return;
      const dx = e.clientX - this.lastMouse.x;
      const dy = e.clientY - this.lastMouse.y;
      this.lastMouse = { x: e.clientX, y: e.clientY };
      this.camYaw -= dx * 0.007;
      this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.005, 0.2, 1.15);
    });

    window.addEventListener('mouseup', () => {
      this.draggingCam = false;
    });

    this.canvas.addEventListener('wheel', (e) => {
      this.camDist = THREE.MathUtils.clamp(this.camDist + e.deltaY * 0.01, 7.5, 25);
    });
  }

  setupMobileControls() {
    const zone = document.getElementById('joystick-zone');
    const knob = document.getElementById('joystick-knob');
    const maxR = 44;

    const updateStick = (clientX, clientY) => {
      const rect = zone.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      this.joyVec.x = dx / maxR;
      this.joyVec.y = -dy / maxR; // up on screen = forward (+1)
    };

    const resetStick = () => {
      this.joyTouchId = null;
      this.joyVec.x = 0;
      this.joyVec.y = 0;
      knob.style.transform = 'translate(0px, 0px)';
    };

    zone.addEventListener(
      'touchstart',
      (e) => {
        e.preventDefault();
        const t = e.changedTouches[0];
        this.joyTouchId = t.identifier;
        updateStick(t.clientX, t.clientY);
      },
      { passive: false }
    );
    zone.addEventListener(
      'touchmove',
      (e) => {
        e.preventDefault();
        for (const t of e.changedTouches) {
          if (t.identifier === this.joyTouchId) {
            updateStick(t.clientX, t.clientY);
          }
        }
      },
      { passive: false }
    );
    zone.addEventListener('touchend', (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.joyTouchId) resetStick();
      }
    });
    zone.addEventListener('touchcancel', resetStick);

    // Jump & Action circle buttons
    const jumpBtn = document.getElementById('mobile-jump-btn');
    const actBtn = document.getElementById('mobile-act-btn');

    jumpBtn.addEventListener(
      'touchstart',
      (e) => {
        e.preventDefault();
        this.doJump();
      },
      { passive: false }
    );
    jumpBtn.addEventListener('click', () => this.doJump());

    actBtn.addEventListener(
      'touchstart',
      (e) => {
        e.preventDefault();
        this.triggerProximityAction();
      },
      { passive: false }
    );
    actBtn.addEventListener('click', () => this.triggerProximityAction());

    // 1-Finger Canvas Swipe to Orbit Camera, Tap to Interact, 2-Finger Pinch to Zoom!
    this.canvas.addEventListener(
      'touchstart',
      (e) => {
        if (!this.started || this.isDead) return;
        if (e.touches.length === 2) {
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          this.pinchDist = Math.hypot(dx, dy);
          this.camTouchId = null;
          return;
        }
        const t = e.changedTouches[0];
        this.camTouchId = t.identifier;
        this.camTouchStart = { x: t.clientX, y: t.clientY, moved: false };
        this.lastMouse = { x: t.clientX, y: t.clientY };
      },
      { passive: true }
    );

    this.canvas.addEventListener(
      'touchmove',
      (e) => {
        if (!this.started || this.isDead) return;
        if (e.touches.length === 2 && this.pinchDist !== null) {
          e.preventDefault();
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          const d = Math.hypot(dx, dy);
          this.camDist = THREE.MathUtils.clamp(this.camDist - (d - this.pinchDist) * 0.04, 7.5, 25);
          this.pinchDist = d;
          return;
        }
        for (const t of e.changedTouches) {
          if (t.identifier === this.camTouchId) {
            const dx = t.clientX - this.lastMouse.x;
            const dy = t.clientY - this.lastMouse.y;
            this.lastMouse = { x: t.clientX, y: t.clientY };
            if (Math.hypot(t.clientX - this.camTouchStart.x, t.clientY - this.camTouchStart.y) > 10) {
              this.camTouchStart.moved = true;
            }
            this.camYaw -= dx * 0.008;
            this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.006, 0.22, 1.15);
          }
        }
      },
      { passive: false }
    );

    this.canvas.addEventListener('touchend', (e) => {
      if (e.touches.length < 2) this.pinchDist = null;
      for (const t of e.changedTouches) {
        if (t.identifier === this.camTouchId) {
          if (!this.camTouchStart.moved) {
            this.handleWorldClick(t.clientX, t.clientY);
          }
          this.camTouchId = null;
        }
      }
    });
  }

  doJump() {
    if (this.onGround && !this.isDead) {
      this.playerVelY = 11.4;
      this.onGround = false;
      sfx.jump();
    }
  }

  selectCrop(idx) {
    this.selectedCropIdx = idx;
    const slots = this.ui.hotbar.querySelectorAll('.hotbar-slot');
    slots.forEach((s, i) => s.classList.toggle('active', i === idx));
  }

  addChat() {
    // Kept calm & clutter-free — speech bubbles + brief toasts show key moments!
  }

  toast(msg, style = '') {
    const el = document.createElement('div');
    el.className = `toast ${style}`;
    el.textContent = msg;
    this.ui.toasts.appendChild(el);
    while (this.ui.toasts.children.length > 2) {
      this.ui.toasts.firstChild.remove();
    }
    setTimeout(() => el.remove(), 2900);
  }

  updateHUD() {
    const full = '❤️'.repeat(Math.max(0, this.hearts));
    const empty = '🖤'.repeat(Math.max(0, this.maxHearts - this.hearts));
    this.ui.hudHearts.textContent = full + empty;
    this.ui.hudCash.textContent = `$${Math.floor(this.cash).toLocaleString()}`;
    this.ui.hudSubs.textContent = Math.floor(this.subs).toLocaleString();
    this.ui.hudPassive.textContent = `$${Math.round(this.passivePerSec)}/s`;
    if (this.ui.hudPassiveWrap) {
      this.ui.hudPassiveWrap.classList.toggle('hidden', this.passivePerSec <= 0);
    }
    this.ui.hudGummy.classList.toggle('hidden', this.gummyTimer <= 0);
    this.ui.hudEarring.classList.toggle('hidden', !this.hasEarring);
    this.updateMailSponsorBadges();
  }

  activateGummyMode(seconds = 12, source = 'Earlybird 2.5mg THC') {
    this.gummyTimer = Math.max(this.gummyTimer, seconds);
    this.ui.gummyVignette.classList.add('active');
    sfx.gummy();
    this.spawnParticles(this.player.root.position, 0x4ade80, 16);
    this.spawnParticles(this.player.root.position, 0xfde047, 10);
    const thought = GUMMY_THOUGHTS[Math.floor(Math.random() * GUMMY_THOUGHTS.length)];
    this.player.say(`🌿 ${thought}`, 4.6, '#052e16', '#86efac');
    this.addChat('EarlybirdTHC', thought, '#86efac');
    if (this.hearts < this.maxHearts) {
      this.healHeart(source);
    }
    this.toast(`🌿 GUMMY MODE (${seconds}s)! Holly’s John Deere slowed 35% & edge taken off!`, 'gold');
    this.updateHUD();
  }

  // --- LEVEL UP & PODCAST GOD TRACKER ---
  checkLevelUp() {
    while (this.currentLevel < LEVELS.length) {
      const next = LEVELS[this.currentLevel]; // 0-indexed, so currentLevel points to next tier
      const metSubs = this.subs >= next.subsReq;
      const metHarvests = this.totalHarvests >= next.harvestsReq;
      const metUpgrades = this.upgradesBought >= next.upgradesReq;
      const metDen = !next.needsDragonDen || this.dragonDenBuilt;

      if (metSubs && metHarvests && metUpgrades && metDen) {
        this.currentLevel = next.level;
        this.hearts = this.maxHearts; // Full heal on level up!
        this.cash += next.bonusCash;

        if (next.level === 2) this.harvestMult *= 1.15;
        if (next.level === 3) this.growSpeedMult += 0.2;
        if (next.level === 4) this.walkBonusMult += 0.15;

        this.spawnParticles(this.player.root.position, 0xfde047, 26);
        this.spawnParticles(this.player.root.position, 0x46e878, 18);

        if (next.level === 5) {
          // ⚡ ASCEND TO PODCAST GOD!!
          this.isPodcastGod = true;
          this.harvestMult = Math.max(this.harvestMult, 3.0);
          this.player.setPodcastGod(true);
          if (this.world.reunionBall) {
            this.world.reunionBall.material.emissive.setHex(0xfde047);
            this.world.reunionBall.material.emissiveIntensity = 1.4;
          }
          sfx.podcastGod();
          this.world.npcs.dan.avatar.say('ALL HAIL THE PODCAST GOD!!', 6.5);
          this.world.npcs.jake.avatar.say('WE ARE NOT WORTHY!! NO PUPPET!!', 6.5);
          this.addChat('System', '⚡ LEVEL 5 ACHIEVED: DF_You HAS ASCENDED TO PODCAST GOD!! 👑', '#fde047', true);
          this.ui.godModal.classList.remove('hidden');
        } else {
          sfx.levelUp();
          this.toast(`⭐ LEVEL UP! ${next.badge} LV.${next.level} ${next.title} (+$${next.bonusCash} & Full ❤️!)`, 'gold');
          this.addChat('System', `LEVEL UP! You are now Lv.${next.level} ${next.title} (${next.perk})!`, '#fde047', true);
          this.player.say(`⭐ LV.${next.level} ${next.title.toUpperCase()}!!`, 4.0, '#fef08a', '#1c1300');
        }
      } else {
        break;
      }
    }
    this.updateLevelBar();
    this.updateHUD();
  }

  updateLevelBar() {
    const cur = LEVELS[this.currentLevel - 1];
    this.ui.lvlBadge.textContent = `${cur.badge} LV.${cur.level}`;
    this.ui.lvlTitle.textContent = cur.title;

    if (this.currentLevel >= LEVELS.length) {
      this.ui.lvlGoalText.textContent = '👑 MAX RANK — PODCAST GOD! (3× Cash & John Deere Proof!)';
      this.ui.lvlFill.style.width = '100%';
      return;
    }

    const next = LEVELS[this.currentLevel];
    const parts = [];
    parts.push(`${Math.min(Math.floor(this.subs), next.subsReq)}/${next.subsReq} Subs`);
    if (next.harvestsReq > 0) parts.push(`${Math.min(this.totalHarvests, next.harvestsReq)}/${next.harvestsReq} Crops`);
    if (next.upgradesReq > 0) parts.push(`${Math.min(this.upgradesBought, next.upgradesReq)}/${next.upgradesReq} Upgrades`);
    if (next.needsDragonDen && !this.dragonDenBuilt) parts.push('Build Dragon Den');

    this.ui.lvlGoalText.textContent = `Lv.${next.level}: ${parts.join(' • ')}`;

    // Overall progress %
    const pctParts = [Math.min(1, this.subs / Math.max(1, next.subsReq))];
    if (next.harvestsReq > 0) pctParts.push(Math.min(1, this.totalHarvests / next.harvestsReq));
    if (next.upgradesReq > 0) pctParts.push(Math.min(1, this.upgradesBought / next.upgradesReq));
    if (next.needsDragonDen) pctParts.push(this.dragonDenBuilt ? 1 : 0);
    const avg = pctParts.reduce((a, b) => a + b, 0) / pctParts.length;
    this.ui.lvlFill.style.width = `${Math.max(5, Math.round(avg * 100))}%`;
  }

  // --- DAMAGE, LOSING MONEY, HEALING & DEATH/RESPAWN ---
  hurtPlayer(reason, cashPenalty = 0, knockDir = null, playMowerSound = false) {
    if (this.isDead || this.invulnTimer > 0) return;

    this.hearts = Math.max(0, this.hearts - 1);
    const lost = Math.min(Math.floor(this.cash), cashPenalty);
    this.cash = Math.max(0, this.cash - lost);
    this.invulnTimer = 2.4;

    if (playMowerSound) sfx.mowerHit();
    else sfx.oof();

    // Red damage vignette flash
    this.ui.damageFlash.classList.add('active');
    setTimeout(() => this.ui.damageFlash.classList.remove('active'), 260);

    // Blocky knockback pop!
    if (knockDir) {
      this.knockVel.copy(knockDir).multiplyScalar(14);
      this.playerVelY = 7.5;
      this.onGround = false;
    }

    this.spawnParticles(this.player.root.position, 0xef4444, 16);
    this.player.say(`OOF!! -1 ❤️${lost > 0 ? ` -$${lost}` : ''}`, 2.8, '#fee2e2', '#991b1b');
    this.toast(`💥 ${reason} (-1 ❤️${lost > 0 ? `, -$${lost}` : ''})`, 'warn');
    this.addChat('System', `OOF! ${reason}`, '#f87171', true);
    this.updateHUD();

    if (this.hearts <= 0) {
      this.triggerDeath(reason);
    }
  }

  triggerDeath(reason) {
    this.isDead = true;
    const bill = Math.round(this.cash * 0.15);
    this.cash = Math.max(20, this.cash - bill);
    this.player.body.rotation.x = Math.PI / 2;
    this.player.body.position.y = 0.5;
    sfx.death();
    this.spawnParticles(this.player.root.position, 0xef4444, 28);
    this.ui.deathReason.textContent = reason;
    this.ui.deathBill.textContent = `Legal & Mower Repair Bill (15%): -$${bill}`;
    this.ui.deathModal.classList.remove('hidden');
    this.updateHUD();
    if (this.autoPlay) {
      setTimeout(() => {
        if (this.isDead && this.autoPlay) this.respawnPlayer();
      }, 2400);
    }
  }

  respawnPlayer() {
    this.isDead = false;
    this.hearts = this.maxHearts;
    this.invulnTimer = 3.0;
    this.player.body.rotation.x = 0;
    this.player.body.position.y = 0;
    this.player.root.position.set(0, 0, 9.2);
    this.knockVel.set(0, 0, 0);
    this.ui.deathModal.classList.add('hidden');
    sfx.heal();
    this.player.say('Back live-to-tape! No puppet!', 3.2);
    this.updateHUD();
    this.saveGame();
  }

  // --- LOCALSTORAGE SAVE / RESTORE ---
  applyUpgradeVisuals(up) {
    up.bought = true;
    up.group.visible = false;
    if (up.id === 'plots_row2') {
      this.world.plots
        .filter((p) => p.row === 1)
        .forEach((p) => {
          p.unlocked = true;
          if (!p.crop) p.soil.material = p.dryDirt;
        });
    } else if (up.id === 'plots_row3') {
      this.world.plots
        .filter((p) => p.row === 2)
        .forEach((p) => {
          p.unlocked = true;
          if (!p.crop) p.soil.material = p.dryDirt;
        });
    } else if (up.id === 'hire_blake') {
      this.world.npcs.blake.hired = true;
    } else if (up.id === 'hire_henry') {
      this.world.npcs.henry.hired = true;
    } else if (up.id === 'qualis_drone') {
      this.world.buildings.qualis_drone.visible = true;
      this.world.drone.visible = true;
    } else if (up.id === 'earlybird_dispensary') {
      this.world.buildings.earlybird_dispensary.visible = true;
    } else if (up.id === 'zolis_stand') {
      this.world.buildings.zolis_stand.visible = true;
    } else if (up.id === 'sitin_chair') {
      this.world.buildings.sitin_chair.visible = true;
    } else if (up.id === 'dragon_den') {
      const g = this.world.buildings.garage;
      g.dragonExtras.visible = true;
      g.backWall.material = makeStudMaterial(0x1e293b, 6, 3);
      g.sideL.material = makeStudMaterial(0x1e293b, 3, 3);
      g.sideR.material = makeStudMaterial(0x1e293b, 3, 3);
      g.roof.material = makeStudMaterial(0x0f172a, 6, 4);
      g.studioSignMat.map = makeSignTexture(
        '🐉 THE DRAGON DEN STUDIO',
        'GAMEDAY TRT & PEPTIDES • 2× HARVESTS!',
        '#0f172a',
        '#fde047',
        '#f59e0b'
      );
      g.studioSignMat.needsUpdate = true;
    } else if (up.id === 'fairlease_bow') {
      this.world.buildings.fairlease_bow.visible = true;
    }
  }

  saveGame() {
    if (this.disablePersistence || !this.started) return;
    try {
      const boughtUpgradeIds = [];
      for (const up of this.world.pads.values()) {
        if (up.bought) boughtUpgradeIds.push(up.id);
      }
      const plots = this.world.plots.map((p) => ({
        unlocked: p.unlocked,
        cropId: p.crop ? p.crop.id : null,
        progress: p.progress,
        ready: p.ready,
        watered: p.watered
      }));
      const payload = {
        v: 1,
        cash: Math.max(0, Number(this.cash) || 0),
        subs: Math.max(0, Number(this.subs) || 0),
        hearts: Math.max(1, Math.min(this.maxHearts, this.hearts || this.maxHearts)),
        subPrice: this.subPrice,
        harvestMult: this.harvestMult,
        growSpeedMult: this.growSpeedMult,
        walkBonusMult: this.walkBonusMult,
        passivePerSec: this.passivePerSec,
        selectedCropIdx: this.selectedCropIdx,
        hasEarring: this.hasEarring,
        isPodcastGod: this.isPodcastGod,
        currentLevel: this.currentLevel,
        totalHarvests: this.totalHarvests,
        upgradesBought: this.upgradesBought,
        dragonDenBuilt: this.dragonDenBuilt,
        mailIdx: this.mailIdx,
        unreadMail: this.unreadMail,
        tutorial: this.tutorial,
        boughtUpgradeIds,
        plots
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota / private-mode errors
    }
  }

  loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const data = JSON.parse(raw);
      if (!data || data.v !== 1 || typeof data.cash !== 'number') return false;

      this.cash = Math.max(0, data.cash);
      this.subs = Math.max(0, Number(data.subs) || 100);
      this.hearts = Math.max(1, Math.min(this.maxHearts, Number(data.hearts) || this.maxHearts));
      this.subPrice = Number(data.subPrice) || 6.9;
      this.harvestMult = Number(data.harvestMult) || 1.0;
      this.growSpeedMult = Number(data.growSpeedMult) || 1.0;
      this.walkBonusMult = Number(data.walkBonusMult) || 1.0;
      this.passivePerSec = Number(data.passivePerSec) || 0;
      this.selectedCropIdx = Math.max(0, Math.min(CROPS.length - 1, Number(data.selectedCropIdx) || 0));
      this.hasEarring = Boolean(data.hasEarring);
      this.isPodcastGod = Boolean(data.isPodcastGod);
      this.currentLevel = Math.max(1, Math.min(LEVELS.length, Number(data.currentLevel) || 1));
      this.totalHarvests = Math.max(0, Number(data.totalHarvests) || 0);
      this.upgradesBought = Math.max(0, Number(data.upgradesBought) || 0);
      this.dragonDenBuilt = Boolean(data.dragonDenBuilt);
      this.mailIdx = Math.max(0, Number(data.mailIdx) || 0);
      this.unreadMail = Math.max(0, Math.min(5, Number(data.unreadMail) || 0));
      if (data.tutorial && typeof data.tutorial === 'object') {
        this.tutorial = {
          harvested: Boolean(data.tutorial.harvested),
          planted: Boolean(data.tutorial.planted),
          mailed: Boolean(data.tutorial.mailed),
          pitched: Boolean(data.tutorial.pitched)
        };
      }

      if (Array.isArray(data.boughtUpgradeIds)) {
        for (const id of data.boughtUpgradeIds) {
          const up = this.world.pads.get(id);
          if (up) this.applyUpgradeVisuals(up);
        }
      }

      if (Array.isArray(data.plots)) {
        data.plots.forEach((sp, idx) => {
          const plot = this.world.plots[idx];
          if (!plot || !sp) return;
          if (sp.unlocked) {
            plot.unlocked = true;
            plot.soil.material = sp.watered ? plot.wetDirt : plot.dryDirt;
          }
          if (sp.cropId) {
            const crop = CROPS.find((c) => c.id === sp.cropId);
            if (crop) {
              plot.crop = crop;
              plot.progress = Math.max(0, Math.min(crop.growTime, Number(sp.progress) || 0));
              plot.ready = Boolean(sp.ready) || plot.progress >= crop.growTime;
              plot.watered = Boolean(sp.watered);
              plot.soil.material = plot.watered ? plot.wetDirt : plot.dryDirt;
              const mesh = createCropMesh(crop.id);
              const pct = Math.min(1, plot.progress / crop.growTime);
              mesh.position.set(0, 0.35, 0);
              mesh.scale.setScalar(plot.ready ? 1.05 : 0.24 + pct * 0.82);
              plot.group.add(mesh);
              plot.cropMesh = mesh;
              if (plot.ready) {
                plot.updateBar(`✨ ${crop.name} READY!`, 1, '#facc15');
              }
            }
          }
        });
      }

      this.selectCrop(this.selectedCropIdx);
      if (this.hasEarring) this.player.setEarring(true);
      if (this.isPodcastGod) {
        this.player.setPodcastGod(true);
        if (this.world.reunionBall) {
          this.world.reunionBall.material.emissive.setHex(0xfde047);
          this.world.reunionBall.material.emissiveIntensity = 1.4;
        }
      }
      return true;
    } catch {
      return false;
    }
  }

  resetSave() {
    if (!window.confirm('Reset your Dumb Zone farm back to Lv.1 Garage Rookie?')) return;
    this.disablePersistence = true;
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      // Ignore
    }
    window.location.reload();
  }

  healHeart(sourceMsg) {
    if (this.hearts < this.maxHearts) {
      this.hearts++;
      sfx.heal();
      this.spawnParticles(this.player.root.position, 0xef4444, 10);
      this.toast(`❤️ +1 Heart Restored (${sourceMsg})!`, 'gold');
      this.updateHUD();
    }
  }

  updateLeaderboard() {
    // Removed cluttered leaderboard overlay for clean open viewport
  }

  spawnParticles(pos, colorHex, count = 12) {
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    const geo = new THREE.BoxGeometry(0.24, 0.24, 0.24);
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(pos.x, pos.y + 0.8, pos.z);
      this.scene.add(m);
      this.particles.push({
        mesh: m,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 6.5,
          3.5 + Math.random() * 5.0,
          (Math.random() - 0.5) * 6.5
        ),
        life: 0.75 + Math.random() * 0.4
      });
    }
  }

  seedStarterPlot(plotIdx, cropIdx, readyNow = false) {
    const plot = this.world.plots[plotIdx];
    const crop = CROPS[cropIdx];
    if (!plot || !crop || plot.crop) return;
    plot.unlocked = true;
    plot.crop = crop;
    plot.progress = readyNow ? crop.growTime : crop.growTime * 0.45;
    plot.ready = readyNow;
    plot.watered = !readyNow;
    plot.soil.material = plot.watered ? plot.wetDirt : plot.dryDirt;
    const mesh = createCropMesh(crop.id);
    mesh.position.set(0, 0.35, 0);
    mesh.scale.setScalar(readyNow ? 1.05 : 0.62);
    plot.group.add(mesh);
    plot.cropMesh = mesh;
    if (readyNow) {
      plot.updateBar(`✨ ${crop.name} READY!`, 1, '#facc15');
    }
  }

  // --- PLOT INTERACTION ---
  interactWithPlot(plot) {
    if (!plot.unlocked) {
      this.toast('Step on a green "More Plots" Tycoon Pad to unlock this row!', 'warn');
      sfx.oof();
      return;
    }

    // 1. Clear The Cloud's Cease & Desist!
    if (plot.blockedByCloud) {
      plot.blockedByCloud = false;
      plot.cloudTimer = 0;
      plot.cdPaper.visible = false;
      this.cash += 110;
      this.subs += 35;
      sfx.gavel();
      this.spawnParticles(plot.pos, 0xef4444, 18);
      this.spawnParticles(plot.pos, 0x46e878, 12);
      this.toast('⚖️ FUCK YOUR TRO — DENIED! +$110 & +35 Subs!', 'gold');
      this.player.say('FUCK YOUR TRO!! NO PUPPET!', 3.2, '#fef08a', '#111827');
      this.addChat('JudgeScholer', 'TRO DENIED! Cumulus Cease & Desist smashed on the farm!', '#ffe066');
      if (!this.world.plots.some((p) => p.blockedByCloud)) {
        this.cloudRaidActive = false;
        this.cloudRetreatTimer = 2.0;
        if (!this.levelsAlert && !this.redditTroll && !this.evilCat) {
          this.ui.eventBanner.classList.add('hidden');
        }
        // Mike Sirois shows up LATE right after Cumulus leaves!
        if (this.world.npcs.sirois.stage === 'absent') {
          this.triggerSiroisLateArrival('I’m here!! Did Cumulus already leave?! I totally had your back!');
        }
      }
      this.checkLevelUp();
      this.updateLeaderboard();
      return;
    }

    // 2. Harvest ready crop
    if (plot.crop && plot.ready) {
      this.harvestPlot(plot);
      return;
    }

    // 3. Water / Live-to-Tape produce growing crop
    if (plot.crop && !plot.ready) {
      if (!plot.watered) {
        plot.watered = true;
        plot.soil.material = plot.wetDirt;
        sfx.water();
        this.spawnParticles(plot.pos, 0x38bdf8, 12);
        this.toast(`💧 Live-to-Tape Boost! ${plot.crop.name} grows 40% faster!`);
      } else {
        this.toast(`${plot.crop.name} is already producing live-to-tape!`);
      }
      return;
    }

    // 4. Plant currently selected seed
    const crop = CROPS[this.selectedCropIdx];
    if (this.cash < crop.cost) {
      this.toast(`Need $${crop.cost} to plant ${crop.name}!`, 'warn');
      sfx.oof();
      return;
    }

    this.cash -= crop.cost;
    this.tutorial.planted = true;
    plot.crop = crop;
    plot.progress = 0;
    plot.watered = false;
    plot.ready = false;
    plot.soil.material = plot.dryDirt;

    const mesh = createCropMesh(crop.id);
    mesh.position.set(0, 0.35, 0);
    mesh.scale.setScalar(0.22);
    plot.group.add(mesh);
    plot.cropMesh = mesh;

    sfx.plant();
    this.spawnParticles(plot.pos, crop.color, 10);
    this.updateHUD();
  }

  harvestPlot(plot, byHenry = false) {
    const crop = plot.crop;
    if (!crop) return;

    let payout = crop.reward;
    let isBust = false;

    if (crop.risky) {
      if (Math.random() < 0.35) {
        isBust = true;
        payout = crop.bustReward;
        this.setEarringCurse(true);
      } else if (this.hasEarring) {
        this.setEarringCurse(false);
        this.toast('🎉 Triple Play WIN! Earring Curse REMOVED!', 'gold');
      }
    }

    const totalCash = Math.round(payout * this.harvestMult);
    const subGain = Math.round(crop.subs * (this.subPrice > 7 ? 1.35 : 1));
    this.cash += totalCash;
    this.subs += subGain;
    this.totalHarvests++;
    if (!byHenry) this.tutorial.harvested = true;

    if (plot.cropMesh) {
      plot.group.remove(plot.cropMesh);
      plot.cropMesh = null;
    }
    plot.crop = null;
    plot.progress = 0;
    plot.ready = false;
    plot.watered = false;
    plot.soil.material = plot.dryDirt;
    plot.barSprite.visible = false;

    if (isBust) {
      sfx.earringCurse();
      this.spawnParticles(plot.pos, 0xffd700, 18);
      const q = crop.bustQuotes[Math.floor(Math.random() * crop.bustQuotes.length)];
      this.toast(`💍 DEEZ PICKS BUST! +$${totalCash} + EARRING CURSE!`, 'warn');
      this.addChat('DeezPicks', q, '#f97316');
      this.player.say('NOOO! NOT THE EARRING!!', 3.6, '#fee2e2', '#991b1b');
    } else {
      sfx.harvest();
      this.spawnParticles(plot.pos, 0x46e878, 14);
      this.spawnParticles(plot.pos, 0xfde047, 8);
      const q = crop.harvestQuotes[Math.floor(Math.random() * crop.harvestQuotes.length)];
      const prefix = byHenry ? 'Intern Henry harvested' : 'Harvested';
      this.toast(`${crop.icon} ${prefix} ${crop.name}: +$${totalCash} & +${subGain} Subs!`);
      this.addChat(byHenry ? 'InternHenry' : 'NoPuppet', q, byHenry ? '#d8b4fe' : '#6ef79a');
      if (crop.gummy) {
        this.activateGummyMode(12, 'Earlybird 2.5mg THC Crop');
      }
    }

    this.checkLevelUp();
    this.updateLeaderboard();
    this.saveGame();
  }

  setEarringCurse(on) {
    this.hasEarring = on;
    this.player.setEarring(on);
    this.updateHUD();
  }

  // --- TYCOON STEP-PAD UPGRADES ---
  buyUpgrade(up) {
    if (up.bought) return;
    if (this.cash < up.cost) {
      if (this.padCooldown <= 0) {
        this.toast(`Need $${up.cost} for ${up.label} (have $${Math.floor(this.cash)})`, 'warn');
        this.padCooldown = 2.0;
      }
      return;
    }

    this.cash -= up.cost;
    up.bought = true;
    up.group.visible = false;
    this.upgradesBought++;
    sfx.buy();
    this.spawnParticles(up.posVec, 0x46e878, 22);
    this.spawnParticles(up.posVec, 0xfde047, 14);

    if (up.id === 'plots_row2') {
      this.world.plots.filter((p) => p.row === 1).forEach((p) => {
        p.unlocked = true;
        p.soil.material = p.dryDirt;
        this.spawnParticles(p.pos, 0x46e878, 10);
      });
      this.toast('🌱 Middle Row Unlocked! 4 new Content Plots ready!', 'gold');
    } else if (up.id === 'plots_row3') {
      this.world.plots.filter((p) => p.row === 2).forEach((p) => {
        p.unlocked = true;
        p.soil.material = p.dryDirt;
        this.spawnParticles(p.pos, 0x46e878, 10);
      });
      this.toast('🌱 Full 12-Plot Content Farm Unlocked!', 'gold');
    } else if (up.id === 'hire_blake') {
      this.world.npcs.blake.hired = true;
      this.growSpeedMult += 0.25;
      this.world.npcs.blake.avatar.say('Levels locked in! +25% growth speed!', 4.5);
      this.addChat('BlakeLevels', 'Officially on payroll! Auto-fixing audio levels & boosting crops +25%!', '#5eead4');
      this.toast('🎧 Blake Hired! Auto-Levels + 25% Faster Crops!', 'gold');
    } else if (up.id === 'hire_henry') {
      this.world.npcs.henry.hired = true;
      this.world.npcs.henry.avatar.say('I will harvest plots! (Still nowhere near a mic!)', 4.5);
      this.addChat('InternHenry', 'Intern Henry is here as well — auto-harvesting ripe plots!', '#d8b4fe');
      this.toast('🧑 Intern Henry Hired! Auto-harvests ripe content!', 'gold');
    } else if (up.id === 'qualis_drone') {
      this.world.buildings.qualis_drone.visible = true;
      this.world.drone.visible = true;
      this.addChat('DanMcDowell', 'Qualis Roofing — they have DRONES! Auto-watering the Content Farm!', '#93c5fd');
      this.toast('🛸 Qualis Roofing Drone Launched! Auto-waters crops!', 'gold');
    } else if (up.id === 'earlybird_dispensary') {
      this.world.buildings.earlybird_dispensary.visible = true;
      this.passivePerSec += 15;
      this.addChat(
        'DanMcDowell',
        'Earlybird THC Weed Vending Machine is open! 2.5 mills of real THC — if you get drug tested at work, quit that fucking job!',
        '#86efac'
      );
      this.toast('🌿 Earlybird THC Machine Open! +$15/s + Walk Up to Pop Gummies!', 'gold');
    } else if (up.id === 'zolis_stand') {
      this.world.buildings.zolis_stand.visible = true;
      this.passivePerSec += 12;
      this.addChat('DanMcDowell', 'Pilf Catering & Zoli’s wood-fired oven is live! +$12/sec & grab slices to heal ❤️!', '#fca5a5');
      this.toast("🍕 Zoli's / Cane Rosso Open! +$12/s + Free Heal Slices!", 'gold');
    } else if (up.id === 'sitin_chair') {
      this.world.buildings.sitin_chair.visible = true;
      this.sitInTimer = 4;
      this.addChat('JakeKemp_ACL', '$690 Sit-In Chair is open! Come hang out in the garage!', '#6ef79a');
      this.toast('🪑 $690 Sit-In Chair Unlocked! VIP DFs incoming!', 'gold');
    } else if (up.id === 'dragon_den') {
      this.dragonDenBuilt = true;
      const g = this.world.buildings.garage;
      g.dragonExtras.visible = true;
      g.backWall.material = makeStudMaterial(0x1e293b, 6, 3);
      g.sideL.material = makeStudMaterial(0x1e293b, 3, 3);
      g.sideR.material = makeStudMaterial(0x1e293b, 3, 3);
      g.roof.material = makeStudMaterial(0x0f172a, 6, 4);
      g.studioSignMat.map = makeSignTexture(
        '🐉 THE DRAGON DEN STUDIO',
        'GAMEDAY TRT & PEPTIDES • 2× HARVESTS!',
        '#0f172a',
        '#fde047',
        '#f59e0b'
      );
      g.studioSignMat.needsUpdate = true;
      this.harvestMult *= 2.0;
      this.subs += 450;
      this.world.npcs.dan.avatar.say('Welcome to THE DRAGON DEN! TRT, peptides & 2× cash!', 5.0);
      this.addChat('System', '🐉 UPGRADED TO THE DRAGON DEN (Gameday TRT & Peptides)! All harvests 2×!', '#ffe066', true);
      this.toast('🐉 THE DRAGON DEN BUILT! 2× HARVEST CASH!', 'gold');
    } else if (up.id === 'price_hike') {
      this.subPrice = 9.6;
      this.harvestMult *= 1.4;
      this.passivePerSec = Math.round(this.passivePerSec * 1.4);
      this.addChat('DanMcDowell', 'Subs moving from $6.90 to $9.60. Thanks a lot, Bin Laden! (+40% income)', '#93c5fd');
      this.toast('📈 Sub Price $6.90 → $9.60! +40% All Income!', 'gold');
    } else if (up.id === 'fairlease_bow') {
      this.world.buildings.fairlease_bow.visible = true;
      this.passivePerSec += 30;
      this.addChat('DanMcDowell', 'FairLease.org with the BIG RED BOW! +$30/sec & faster walk speed!', '#fca5a5');
      this.toast('🎀 FairLease Big Red Bow Unlocked! +$30/sec!', 'gold');
    }

    this.checkLevelUp();
    this.updateLeaderboard();
    this.saveGame();
  }

  // --- ⚡ CUMULUS LIGHTNING BOLT STRIKE ---
  hurlCumulusLightning(targetPos, canHurtPlayer = false) {
    const startPos = this.world.theCloud.position.clone();
    startPos.y -= 1.6;
    const endPos = new THREE.Vector3(targetPos.x, 0.2, targetPos.z);
    const bolt = createLightningBolt(startPos, endPos);
    this.scene.add(bolt);
    this.lightningBolts.push({ mesh: bolt, life: 0.42 });
    sfx.lightning();
    this.spawnParticles(endPos, 0xfacc15, 16);
    this.spawnParticles(endPos, 0x38bdf8, 10);

    if (canHurtPlayer && !this.isDead && !this.isPodcastGod) {
      const pPos = this.player.root.position;
      if (Math.hypot(pPos.x - endPos.x, pPos.z - endPos.z) < 2.2) {
        this.hurtPlayer('Zapped by a CUMULUS Lightning Bolt!! ⚡', 30);
      }
    }
  }

  // --- 😼 SPAWN EVIL CARICATURE CAT (BODHI HATES HIM!!) ---
  spawnEvilCat(customPos = null) {
    if (this.evilCat) return;
    const cat = createEvilCat();
    const start = customPos || new THREE.Vector3(Math.random() < 0.5 ? -10 : 10, 0, 12.2);
    cat.root.position.copy(start);
    this.scene.add(cat.root);
    const q = EVIL_CAT_QUOTES[Math.floor(Math.random() * EVIL_CAT_QUOTES.length)];
    cat.say(q, 5.2);
    this.evilCat = {
      cat,
      pos: cat.root.position,
      target: new THREE.Vector3((Math.random() - 0.5) * 14, 0, -2 + Math.random() * 10),
      quoteTimer: 6.5
    };
    this.catDrainTimer = 4.5;
    sfx.alarm();
    this.showEventBanner('😼', 'EVIL CAT SNEAKED ONTO THE YARD! Ghost Bodhi is FURIOUS — press E/Tap to boot Cat (+$95)!');
    this.addChat('EvilCat', q, '#fda4af');
    if (this.world.ghostBodhi) {
      this.world.ghostBodhi.say('GRRR!! WOOF!! BODHI HATES CAT!! GET HIM!! 🐾', 6.0);
    }
    this.addChat('GhostBodhi', 'WOOF!! GRRR!! Get that corporate Cat off Dan’s yard!!', '#7dd3fc');
  }

  // --- 🕒 MIKE SIROIS SHOWS UP LATE! ---
  triggerSiroisLateArrival(customLine = null) {
    const s = this.world.npcs.sirois;
    if (!s || s.stage === 'runningLate' || s.stage === 'hangingOut') return;
    s.stage = 'runningLate';
    s.avatar.root.visible = true;
    s.avatar.root.position.set(1.5, 0, 23.5);
    if (s.lateSign) s.lateSign.visible = false;
    const line = customLine || SIROIS_LATE_QUOTES[Math.floor(Math.random() * SIROIS_LATE_QUOTES.length)];
    s.avatar.say(line, 5.5, '#fef9c3', '#422006');
    this.addChat('MikeSirois_SeaCow', line, '#fde047');
    this.addChat('DanMcDowell', 'Oh look, Sirois finally showed up late as usual.', '#93c5fd');
  }

  // --- LIVE CHAOTIC EVENTS ---
  triggerRandomEvent() {
    const roll = Math.random();
    const plantedPlots = this.world.plots.filter((p) => p.unlocked && p.crop && !p.blockedByCloud);

    if (roll < 0.36 && !this.cloudRaidActive && plantedPlots.length > 0) {
      // ⚡ CUMULUS LIGHTNING & C&D RAID (with 18s wither countdown!)
      this.cloudRaidActive = true;
      this.cumulusStrikeTimer = 3.6;
      this.world.theCloud.visible = true;
      this.world.theCloud.position.set(0, 11.5, -14);
      const targets = plantedPlots.sort(() => Math.random() - 0.5).slice(0, Math.min(2, plantedPlots.length));
      targets.forEach((p, idx) => {
        p.blockedByCloud = true;
        p.cloudTimer = 18.0;
        p.cdPaper.visible = true;
        setTimeout(() => {
          if (this.cloudRaidActive) this.hurlCumulusLightning(p.pos, false);
        }, idx * 240);
      });
      this.showEventBanner('⚡', 'CUMULUS IS HURLING LIGHTNING & C&D PAPERS (18s)! Press E/Tap to slam TRO DENIED!');
      this.addChat('CUMULUS', '⚡ CEASE AND DESIST! 18 seconds before we fry your crops!', '#f87171');
      this.world.npcs.jake.avatar.say('CUMULUS IS HURLING LIGHTNING! Smash those fucking red C&D papers!', 4.8);
    } else if (roll < 0.62 && !this.evilCat) {
      // 😼 EVIL CARICATURE CAT VILLAIN (BODHI HATES HIM!)
      this.spawnEvilCat();
    } else if (roll < 0.82 && !this.levelsAlert) {
      // 🔊 AUDIO LEVELS CLIPPING (with 18s Dead Air countdown!)
      if (this.world.npcs.blake.hired) {
        this.world.npcs.blake.avatar.say('Caught a levels spike — handled it! (+$45)', 3.5);
        this.cash += 45;
        this.updateHUD();
      } else {
        this.levelsAlert = true;
        this.levelsTimer = 18.0;
        sfx.alarm();
        this.showEventBanner('🔊', 'AUDIO LEVELS CLIPPING (18s)! Run to Blake’s Mixer in the Garage before DEAD AIR!');
        this.world.npcs.blake.avatar.say('LEVELS!! FIX THE MIXER BEFORE DEAD AIR!!', 5.0, '#fee2e2', '#991b1b');
        this.addChat('BlakeLevels', 'Audio levels are peaking! Hit the mixer console!', '#f87171');
      }
    } else if (!this.redditTroll) {
      // 🐴 DONKEY OF THE DAY REDDIT TROLL (drains cash/subs every 4s!)
      const troll = createRobloxAvatar({
        name: '🐴 DonkeyOfTheDay [BANISH!]',
        skin: 0xfca5a5,
        shirt: 0xdc2626,
        pants: 0x111827,
        shirtText: 'REDDIT\nTROLL',
        shirtAccent: '#fef08a',
        face: 'angry',
        nameColor: '#f87171'
      });
      const side = Math.random() < 0.5 ? -10 : 10;
      troll.root.position.set(side, 0, 12.8);
      this.scene.add(troll.root);
      troll.say('Dunkin on Jake on Reddit! Draining your subs!', 6.0, '#fee2e2', '#991b1b');
      this.redditTroll = { avatar: troll, pos: troll.root.position };
      this.trollDrainTimer = 4.0;
      sfx.alarm();
      this.showEventBanner('🐴', 'REDDIT DONKEY DRAINING SUBS & CASH! Walk up & press E/Tap to banish (+$85)!');
      this.addChat('DonkeyOfTheDay', 'According to Reddit there are only 5 people in Discord!', '#f87171');
    }
  }

  showEventBanner(icon, text) {
    this.ui.eventIcon.textContent = icon;
    this.ui.eventText.textContent = text;
    this.ui.eventBanner.classList.remove('hidden');
  }

  // --- DEEZ PICKS MODAL ---
  openPicksModal() {
    this.ui.picksResult.classList.add('hidden');
    this.ui.picksModal.classList.remove('hidden');
  }

  resolveDeezPicks(teamId) {
    if (this.cash < this.wager) {
      this.toast(`Need $${this.wager} to place that Triple Play wager!`, 'warn');
      sfx.oof();
      return;
    }
    this.cash -= this.wager;

    const teams = {
      'dan-sirois': 'Dan & Mike Sirois',
      'jake-tc': 'Jake & TC Fleming',
      'blake-kt': 'Blake & Kevin "KT" Turner'
    };
    const win = Math.random() < 0.52;
    this.ui.picksResult.classList.remove('hidden', 'loss');

    if (win) {
      const payout = this.wager * 3;
      this.cash += payout;
      this.subs += 65;
      const cleared = this.hasEarring;
      this.setEarringCurse(false);
      sfx.harvest();
      this.spawnParticles(this.player.root.position, 0xfde047, 20);
      this.ui.picksResult.textContent = `🏆 TRIPLE PLAY CASHED! ${teams[teamId]} went 8-2! You won $${payout}${cleared ? ' & REMOVED THE EARRING!' : '!'}`;
      this.addChat('DeezPicks', `${teams[teamId]} nailed the Triple Play! DF_You wins $${payout}!`, '#46e878');
    } else {
      this.setEarringCurse(true);
      sfx.earringCurse();
      this.ui.picksResult.classList.add('loss');
      this.ui.picksResult.textContent = `💍 BRUTAL 1-AND-9 WEEKEND! ${teams[teamId]} tanked! You're stuck wearing the GIANT GOLD EARRING until you win!`;
      this.addChat('DeezPicks', `OOF! ${teams[teamId]} went 1-and-9! DF_You wears the earring until the Hall of Fame Game!`, '#f97316');
      this.player.say('NOT THE EARRING!!', 3.5, '#fef08a', '#991b1b');
    }

    this.checkLevelUp();
    this.updateLeaderboard();
  }

  // --- 📬 VIEWER MAIL INBOX (ANSWER EMAILS → BUILD SUBS!) ---
  openMailModal() {
    this.ui.mailResult.classList.add('hidden');
    this.renderMailModal();
    this.ui.mailModal.classList.remove('hidden');
  }

  renderMailModal() {
    const wrap = this.ui.mailBodyWrap;
    if (this.unreadMail <= 0) {
      wrap.innerHTML = `
        <div class="email-box" style="text-align:center;">
          <div class="email-subject">📭 Inbox Caught Up!</div>
          <p class="email-text">Next Dumb Fuck email arrives in <strong>${Math.max(1, Math.ceil(this.mailTimer))}s</strong>. Farm show bits or pitch Sponsors while you wait!</p>
        </div>
      `;
      return;
    }

    const email = VIEWER_MAIL_EMAILS[this.mailIdx % VIEWER_MAIL_EMAILS.length];
    wrap.innerHTML = `
      <div class="email-box">
        <div class="email-meta">FROM: ${email.from} • (${this.unreadMail} unread)</div>
        <div class="email-subject">${email.subject}</div>
        <p class="email-text">"${email.body}"</p>
      </div>
      <div class="mail-choices">
        ${email.choices
          .map(
            (c, i) => `
          <button class="mail-choice-btn" data-mail-choice="${i}">
            <span>${c.label}</span>
            <span class="mail-reward-tag">+${c.subs} Subs${c.cash ? ` • +$${c.cash}` : ''}</span>
          </button>`
          )
          .join('')}
      </div>
    `;

    wrap.querySelectorAll('[data-mail-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.mailChoice);
        this.answerViewerMail(email, email.choices[idx]);
      });
    });
  }

  answerViewerMail(email, choice) {
    if (!choice || this.unreadMail <= 0) return;
    this.unreadMail = Math.max(0, this.unreadMail - 1);
    this.mailIdx++;
    this.tutorial.mailed = true;

    const subGain = Math.round(choice.subs * (this.subPrice > 7 ? 1.35 : 1));
    const cashGain = choice.cash || 0;
    this.subs += subGain;
    this.cash += cashGain;

    sfx.harvest();
    this.spawnParticles(this.player.root.position, 0x38bdf8, 16);
    this.spawnParticles(this.player.root.position, 0xfde047, 10);

    if (choice.gummy) {
      this.activateGummyMode(10, 'Viewer Mail Gummy Thought');
    }

    this.ui.mailResult.textContent = `📬 ${choice.reply} (+${subGain} Subs${cashGain ? `, +$${cashGain}` : ''})`;
    this.ui.mailResult.classList.remove('hidden', 'loss');
    this.toast(`📬 Viewer Mail Answered! +${subGain} Subs${cashGain ? ` & +$${cashGain}` : ''}!`, 'gold');
    this.addChat('ViewerMail', `[${email.subject}] ${choice.reply}`, '#63c7ff');
    this.world.npcs.dan.avatar.say('Great Viewer Mail! Subs are climbing!', 3.8);

    this.checkLevelUp();
    this.updateLeaderboard();
    this.updateMailSponsorBadges();
    this.renderMailModal();
  }

  // --- 💼 SPONSOR PITCH DESK (REACH OUT TO ADVERTISERS → EARN CASH!) ---
  openSponsorModal() {
    this.ui.sponsorResult.classList.add('hidden');
    this.renderSponsorModal();
    this.ui.sponsorModal.classList.remove('hidden');
  }

  renderSponsorModal() {
    const list = this.ui.sponsorList;
    list.innerHTML = SPONSOR_DEALS.map((deal) => {
      const unlocked = this.subs >= deal.subsReq;
      const cd = Math.ceil(this.sponsorCooldowns[deal.id] || 0);
      const ready = unlocked && cd <= 0;
      return `
        <div class="sponsor-card ${unlocked ? 'unlocked' : 'locked'}">
          <div class="sponsor-top">
            <span class="sponsor-name">${deal.icon} ${deal.name}</span>
            <span class="mail-reward-tag">${
              !unlocked ? `🔒 ${deal.subsReq} Subs` : cd > 0 ? `⏳ ${cd}s` : '✅ READY'
            }</span>
          </div>
          <div class="sponsor-tag">${deal.tagline}</div>
          ${deal.pitches
            .map(
              (p, pi) => `
            <button class="sponsor-pitch-btn" data-deal="${deal.id}" data-pitch="${pi}" ${ready ? '' : 'disabled'}>
              <span>${p.label}</span>
              <span style="color:#fef08a;white-space:nowrap;">+$${p.cash}</span>
            </button>`
            )
            .join('')}
        </div>
      `;
    }).join('');

    list.querySelectorAll('[data-deal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const deal = SPONSOR_DEALS.find((d) => d.id === btn.dataset.deal);
        const pitch = deal?.pitches[Number(btn.dataset.pitch)];
        if (deal && pitch) this.pitchSponsor(deal, pitch);
      });
    });
  }

  pitchSponsor(deal, pitch) {
    if (this.subs < deal.subsReq || (this.sponsorCooldowns[deal.id] || 0) > 0) return;
    this.sponsorCooldowns[deal.id] = deal.cooldown;
    this.tutorial.pitched = true;

    const cashGain = Math.round(pitch.cash * (this.subPrice > 7 ? 1.4 : 1));
    const subGain = pitch.subs || 0;
    this.cash += cashGain;
    this.subs += subGain;

    sfx.buy();
    this.spawnParticles(this.player.root.position, 0x46e878, 18);
    this.spawnParticles(this.player.root.position, 0xfde047, 14);

    if (pitch.heal) this.healHeart(deal.name);
    if (pitch.gummy) this.activateGummyMode(12, deal.name);
    if (pitch.speed) this.speedBoostTimer = 10;

    this.ui.sponsorResult.textContent = `💼 ${pitch.result} (+$${cashGain}${subGain ? `, +${subGain} Subs` : ''})`;
    this.ui.sponsorResult.classList.remove('hidden', 'loss');
    this.toast(`💼 ${deal.name} Deal Closed! +$${cashGain} Cash!`, 'gold');
    this.addChat('SponsorSales', `${deal.icon} ${deal.name}: ${pitch.result}`, '#46e878');
    this.world.npcs.jake.avatar.say(`${deal.name} check cleared! +$${cashGain}!`, 4.0);

    this.checkLevelUp();
    this.updateLeaderboard();
    this.updateMailSponsorBadges();
    this.renderSponsorModal();
  }

  hasReadySponsor() {
    return SPONSOR_DEALS.some((d) => this.subs >= d.subsReq && (this.sponsorCooldowns[d.id] || 0) <= 0);
  }

  // --- 🛒 SIMPLE UPGRADE SHOP MODAL (BUY CREW & BUILDINGS IN ONE CLICK!) ---
  openUpgradeModal() {
    this.renderUpgradeModal();
    this.ui.upgradeModal.classList.remove('hidden');
  }

  renderUpgradeModal() {
    if (!this.ui.upgradeList) return;
    const items = [...this.world.pads.values()].sort((a, b) => a.cost - b.cost);
    this.ui.upgradeList.innerHTML = items
      .map((up) => {
        const canAfford = !up.bought && this.cash >= up.cost;
        return `
          <div class="sponsor-card ${up.bought ? 'locked' : canAfford ? 'unlocked' : ''}">
            <div class="sponsor-top">
              <span class="sponsor-name">${up.label}</span>
              <span class="mail-reward-tag">${up.bought ? '✅ OWNED' : `$${up.cost.toLocaleString()}`}</span>
            </div>
            <div class="sponsor-tag">${up.sub}</div>
            <button class="sponsor-pitch-btn" data-buy-up="${up.id}" ${canAfford ? '' : 'disabled'}>
              <span>${up.bought ? 'Built in Yard!' : canAfford ? 'Buy & Build Now!' : `Need $${up.cost}`}</span>
              <span style="color:#fef08a;">${up.bought ? '✓' : `$${up.cost}`}</span>
            </button>
          </div>
        `;
      })
      .join('');

    this.ui.upgradeList.querySelectorAll('[data-buy-up]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const up = this.world.pads.get(btn.dataset.buyUp);
        if (up && !up.bought) {
          this.buyUpgrade(up);
          this.renderUpgradeModal();
        }
      });
    });
  }

  updateMailSponsorBadges() {
    if (this.ui.mailBadge) {
      this.ui.mailBadge.textContent = String(this.unreadMail);
      this.ui.mailBadge.classList.toggle('hidden', this.unreadMail <= 0);
    }
    if (this.ui.sponsorBadge) {
      const anyReady = this.hasReadySponsor();
      this.ui.sponsorBadge.classList.toggle('hidden', !anyReady);
    }
    if (this.ui.upgradeBadge) {
      const affordableCount = [...this.world.pads.values()].filter((u) => !u.bought && this.cash >= u.cost).length;
      this.ui.upgradeBadge.textContent = String(affordableCount);
      this.ui.upgradeBadge.classList.toggle('hidden', affordableCount <= 0);
    }
  }

  // --- ✨ LIVE 3D GOLDEN GUIDE ARROW + 1-LINE "DO THIS NOW" STEP TRACKER ---
  updateGuide(dt) {
    const ga = this.world.guideArrow;
    if (!ga || !this.started || this.isDead) {
      if (ga) ga.group.visible = false;
      this.ui.guidePill.classList.add('hidden');
      return;
    }

    let targetPos = null;
    let text = '';
    let clickFn = null;

    // 1. Active Emergency Threats First!
    const blockedPlot = this.world.plots.find((p) => p.blockedByCloud);
    if (blockedPlot) {
      targetPos = blockedPlot.pos;
      text = '⚡ URGENT: Run to the glowing arrow & press E to slam TRO DENIED on Cumulus!';
    } else if (this.evilCat) {
      targetPos = this.evilCat.pos;
      text = '😼 URGENT: Run up to Evil Cat & press E to boot him off Dan’s yard (+$95)!';
    } else if (this.levelsAlert) {
      targetPos = this.world.mixerPos;
      text = '🔊 URGENT: Rush to Blake’s Mixer & press E before Dead Air!';
    } else if (this.redditTroll) {
      targetPos = this.redditTroll.pos;
      text = '🐴 URGENT: Walk up to the Reddit Donkey & press E to banish him (+$85)!';
    }
    // 2. Step-by-Step 5-Move Onboarding (Short, calm, crystal clear!)
    else if (!this.tutorial.harvested) {
      const readyPlot = this.world.plots.find((p) => p.unlocked && p.crop && p.ready) || this.world.plots[1];
      targetPos = readyPlot.pos;
      text = '👉 Step 1: Click or press E on the glowing plot to Harvest!';
    } else if (!this.tutorial.planted) {
      const emptyPlot = this.world.plots.find((p) => p.unlocked && !p.crop) || this.world.plots[1];
      targetPos = emptyPlot.pos;
      text = '👉 Step 2: Click or press E on empty dirt to Plant a bit!';
    } else if (!this.tutorial.mailed) {
      targetPos = null;
      text = '👉 Step 3: Click "📬 Answer Emails" below to earn Subs!';
      clickFn = () => this.openMailModal();
    } else if (!this.tutorial.pitched) {
      targetPos = null;
      text = '👉 Step 4: Click "💼 Pitch Sponsors" below to earn Cash!';
      clickFn = () => this.openSponsorModal();
    } else if (this.upgradesBought === 0) {
      targetPos = null;
      text = '👉 Step 5: Click "🛒 Upgrades" below to expand the show!';
      clickFn = () => this.openUpgradeModal();
    }
    // 3. Smart Dynamic Guide After Onboarding!
    else {
      const mt = this.world.milkTruck;
      const dragonPad = this.world.pads.get('dragon_den');
      const affordablePad = [...this.world.pads.values()]
        .filter((u) => !u.bought && this.cash >= u.cost)
        .sort((a, b) => a.cost - b.cost)[0];
      const readyPlot = this.world.plots.find((p) => p.unlocked && p.crop && p.ready);
      const emptyPlot = this.world.plots.find((p) => p.unlocked && !p.crop);

      if (mt && mt.stage === 'parked' && !mt.claimed) {
        targetPos = mt.mesh.root.position;
        text = '🥛 Sarah Hepola’s Milk Truck is here! Press E (+$60 & Heal!)';
      } else if (dragonPad && !dragonPad.bought && this.cash >= dragonPad.cost) {
        targetPos = dragonPad.posVec;
        text = '🐉 Build THE DRAGON DEN ($900) for 2× Cash!';
        clickFn = () => this.openUpgradeModal();
      } else if (this.unreadMail > 0) {
        targetPos = null;
        text = `📬 ${this.unreadMail} Unread Email! Click to Answer (+Subs)`;
        clickFn = () => this.openMailModal();
      } else if (this.hasReadySponsor()) {
        targetPos = null;
        text = '💼 Sponsor Ready! Click to Pitch (+Cash)';
        clickFn = () => this.openSponsorModal();
      } else if (affordablePad) {
        targetPos = null;
        text = `🛒 Upgrade Ready: ${affordablePad.label} ($${affordablePad.cost})`;
        clickFn = () => this.openUpgradeModal();
      } else if (readyPlot) {
        targetPos = readyPlot.pos;
        text = `✨ Harvest Ready ${readyPlot.crop.name}!`;
      } else if (emptyPlot) {
        targetPos = emptyPlot.pos;
        text = '🌱 Plant more Show Bits in empty dirt!';
      }
    }

    this.guideClickAction = clickFn;
    if (text) {
      this.ui.guideText.textContent = text;
      this.ui.guidePill.classList.remove('hidden');
    }
    if (targetPos) {
      ga.group.visible = true;
      ga.group.position.set(targetPos.x, 0, targetPos.z);
      ga.arrowBody.position.y = 2.65 + Math.sin(this.elapsed * 5.5) * 0.36;
      ga.arrowBody.rotation.y = this.elapsed * 2.2;
      const pulse = 0.92 + Math.sin(this.elapsed * 5.0) * 0.14;
      ga.ring.scale.set(pulse, pulse, 1);
    } else {
      ga.group.visible = false;
    }
  }

  // --- AUTONOMOUS DEMO / AUTO-PLAY MODE ---
  setAutoPlay(on, byUserTakeover = false) {
    this.autoPlay = on;
    this.ui.autoBanner.classList.toggle('hidden', !on);
    if (this.ui.autoBtn) this.ui.autoBtn.classList.toggle('active', on);
    if (this.ui.autoBtnMain) {
      this.ui.autoBtnMain.textContent = on ? 'AUTO DEMO: ON' : 'AUTO DEMO: OFF';
    }
    if (on) {
      this.autoBizCooldown = 2.0;
      this.autoActionCooldown = 0.25;
      // Close modals so the viewer watches the live 3D yard unobstructed
      this.ui.mailModal.classList.add('hidden');
      this.ui.sponsorModal.classList.add('hidden');
      this.ui.upgradeModal.classList.add('hidden');
      this.ui.picksModal.classList.add('hidden');
      this.toast('AUTO DEMO ON! Press WASD anytime to take control!', 'gold');
    } else if (byUserTakeover) {
      this.toast('🎮 You’re in control now!', 'gold');
    }
  }

  computeAutoPlay(dt) {
    if (this.autoActionCooldown > 0) this.autoActionCooldown -= dt;
    if (this.autoBizCooldown > 0) this.autoBizCooldown -= dt;

    const pPos = this.player.root.position;

    // 1. Smart Reflex: Stunt-Jump cleanly over Holly's John Deere when she approaches!
    if (this.world.mower && this.onGround) {
      const mPos = this.world.mower.mesh.root.position;
      const dMower = Math.hypot(pPos.x - mPos.x, pPos.z - mPos.z);
      if (dMower < 4.35 && dMower > 1.35) {
        this.doJump();
        this.autoStatus = '🤸 Vaulting over Holly’s John Deere (+$25)!';
      }
    }

    // 2. Autonomous Business Steps (Viewer Mail, Sponsor Pitches & Upgrades — cleanly paced!)
    if (this.autoBizCooldown <= 0) {
      if (this.unreadMail > 0) {
        const email = VIEWER_MAIL_EMAILS[this.mailIdx % VIEWER_MAIL_EMAILS.length];
        const bestChoice = [...email.choices].sort((a, b) => b.subs - a.subs)[0];
        this.answerViewerMail(email, bestChoice);
        this.ui.mailModal.classList.add('hidden');
        this.autoStatus = `📬 Answered Email: "${email.subject}" (+Subs!)`;
        this.autoBizCooldown = 5.5;
      } else if (this.hasReadySponsor()) {
        const readyDeals = SPONSOR_DEALS.filter(
          (d) => this.subs >= d.subsReq && (this.sponsorCooldowns[d.id] || 0) <= 0
        ).sort((a, b) => b.subsReq - a.subsReq);
        const deal = readyDeals[0];
        if (deal) {
          this.pitchSponsor(deal, deal.pitches[0]);
          this.ui.sponsorModal.classList.add('hidden');
          this.autoStatus = `💼 Pitched ${deal.name} (+Cash!)`;
          this.autoBizCooldown = 5.5;
        }
      } else {
        const affordable = [...this.world.pads.values()]
          .filter((u) => !u.bought && this.cash >= u.cost)
          .sort((a, b) => a.cost - b.cost)[0];
        if (affordable) {
          this.buyUpgrade(affordable);
          this.autoStatus = `🛒 Bought Upgrade: ${affordable.label}!`;
          this.autoBizCooldown = 4.5;
        }
      }
    }

    // 3. Pick Best Physical 3D Yard Target!
    let targetPos = null;
    let interactDist = 2.4;
    let onArrive = null;

    const blockedPlot = this.world.plots.find((p) => p.blockedByCloud);
    const mt = this.world.milkTruck;
    const readyPlot = this.world.plots.find((p) => p.unlocked && p.crop && p.ready);
    const dryPlot = this.world.plots.find((p) => p.unlocked && p.crop && !p.ready && !p.watered);
    const emptyPlot = this.world.plots.find((p) => p.unlocked && !p.crop);

    if (blockedPlot) {
      targetPos = blockedPlot.pos;
      this.autoStatus = '⚡ Smashing Cumulus Cease & Desist (+$110)!';
      onArrive = () => this.interactWithPlot(blockedPlot);
    } else if (this.evilCat) {
      targetPos = this.evilCat.pos;
      interactDist = 3.4;
      this.autoStatus = '😼 Chasing Evil Cat off Dan’s yard (+$95)!';
      onArrive = () => this.triggerProximityAction();
    } else if (this.levelsAlert) {
      targetPos = this.world.mixerPos;
      interactDist = 3.8;
      this.autoStatus = '🔊 Fixing Blake’s Audio Mixer before Dead Air!';
      onArrive = () => this.triggerProximityAction();
    } else if (this.redditTroll) {
      targetPos = this.redditTroll.pos;
      interactDist = 3.5;
      this.autoStatus = '🐴 Banishing Reddit Donkey (+$85)!';
      onArrive = () => this.triggerProximityAction();
    } else if (mt && mt.stage === 'parked' && !mt.claimed) {
      targetPos = mt.mesh.root.position;
      interactDist = 4.4;
      this.autoStatus = '🥛 Grabbing Fresh Milk from Sarah Hepola (+$60)!';
      onArrive = () => this.triggerProximityAction();
    } else if (readyPlot) {
      targetPos = readyPlot.pos;
      this.autoStatus = `✨ Harvesting ${readyPlot.crop.name} (+Cash & Subs)!`;
      onArrive = () => this.interactWithPlot(readyPlot);
    } else if (dryPlot) {
      targetPos = dryPlot.pos;
      this.autoStatus = `💧 Watering ${dryPlot.crop.name} (+40% faster)!`;
      onArrive = () => this.interactWithPlot(dryPlot);
    } else if (emptyPlot && this.cash >= 10) {
      // Pick the highest-tier crop we can comfortably afford
      let bestIdx = 0;
      for (let i = CROPS.length - 1; i >= 0; i--) {
        if (this.cash >= CROPS[i].cost * 1.15 || (i === 0 && this.cash >= CROPS[i].cost)) {
          bestIdx = i;
          break;
        }
      }
      this.selectCrop(bestIdx);
      targetPos = emptyPlot.pos;
      this.autoStatus = `🌱 Planting ${CROPS[bestIdx].name} ($${CROPS[bestIdx].cost})!`;
      onArrive = () => this.interactWithPlot(emptyPlot);
    } else if (this.hearts < this.maxHearts) {
      targetPos = this.world.npcs.kip.dog.root.position;
      interactDist = 2.8;
      this.autoStatus = '🐕 Petting Kip to heal +1 ❤️!';
      onArrive = () => this.triggerProximityAction();
    } else {
      // Leisurely patrol across the front farm aisle waiting for crops to finish
      const patrol = [
        new THREE.Vector3(-4.5, 0, 8.8),
        new THREE.Vector3(4.5, 0, 8.8),
        new THREE.Vector3(0, 0, 3.5)
      ];
      targetPos = patrol[this.autoPatrolIdx % patrol.length];
      interactDist = 1.1;
      onArrive = () => {
        this.autoPatrolIdx++;
      };
    }

    if (this.ui.autoStatus) {
      this.ui.autoStatus.textContent = `AUTO DEMO: ${this.autoStatus}`;
    }

    if (!targetPos) return { vx: 0, vz: 0, speed: 0 };

    const dx = targetPos.x - pPos.x;
    const dz = targetPos.z - pPos.z;
    const dist = Math.hypot(dx, dz);

    if (dist <= interactDist) {
      if (onArrive && this.autoActionCooldown <= 0) {
        this.autoActionCooldown = 0.55;
        onArrive();
      }
      return { vx: 0, vz: 0, speed: 0 };
    }

    const bonus =
      this.walkBonusMult *
      (this.speedBoostTimer > 0 ? 1.42 : 1.0) *
      (this.world.buildings.fairlease_bow.visible ? 1.15 : 1.0);
    const spd = 8.4 * bonus;
    return {
      vx: (dx / dist) * spd,
      vz: (dz / dist) * spd,
      speed: spd
    };
  }

  // --- 15-SECOND REWIND ---
  triggerRewind() {
    if (this.trailHistory.length < 10) {
      this.toast('Walk around first before hitting the 15-Second Rewind!');
      return;
    }
    this.rewinding = true;
    this.rewindSteps = Math.min(this.trailHistory.length, 65);
    sfx.rewind();
    this.player.say('⏪ 15-SECOND REWIND!! dumbzone.com!', 2.6, '#dbeafe', '#1e3a8a');
    this.toast('⏪ Rewinding... "If you forgot how to use the 15-second rewind!"');
  }

  // --- RAYCAST CLICK / TAP INTERACTION ---
  handleWorldClick(clientX, clientY) {
    this.pointer.x = (clientX / window.innerWidth) * 2 - 1;
    this.pointer.y = -(clientY / window.innerHeight) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);

    const hits = this.raycaster.intersectObjects(this.scene.children, true);
    for (const h of hits) {
      let obj = h.object;
      while (obj) {
        if (obj.userData && obj.userData.plot) {
          const plot = obj.userData.plot;
          if (this.player.root.position.distanceTo(plot.pos) < 13.5) {
            this.interactWithPlot(plot);
          } else {
            this.toast('Walk closer to that plot!');
          }
          return;
        }
        if (obj.userData && obj.userData.station === 'mail') {
          this.openMailModal();
          return;
        }
        if (obj.userData && obj.userData.station === 'sponsor') {
          this.openSponsorModal();
          return;
        }
        if (obj.userData && obj.userData.upgradeId) {
          const up = this.world.pads.get(obj.userData.upgradeId);
          if (up && !up.bought) {
            this.buyUpgrade(up);
            return;
          }
        }
        obj = obj.parent;
      }
    }

    if (this.activePrompt) {
      this.triggerProximityAction();
    }
  }

  // --- PROXIMITY PROMPT ---
  computeProximityPrompt() {
    const pPos = this.player.root.position;
    let best = null;
    let bestDist = Infinity;

    // 0. Evil Caricature Cat Villain (Bodhi Hates Him!)
    if (this.evilCat) {
      const d = pPos.distanceTo(this.evilCat.pos);
      if (d < 4.5 && d < bestDist) {
        bestDist = d;
        best = {
          short: 'BOOT 😼',
          action: '🥾 Boot Evil Cat Off the Yard!',
          sub: 'Bodhi hates him! (+$95, +30 Subs & +1 ❤️)',
          run: () => {
            this.scene.remove(this.evilCat.cat.root);
            this.spawnParticles(this.evilCat.pos, 0xef4444, 18);
            this.spawnParticles(this.evilCat.pos, 0x38bdf8, 12);
            this.evilCat = null;
            this.cash += 95;
            this.subs += 30;
            sfx.gavel();
            if (!this.cloudRaidActive && !this.levelsAlert && !this.redditTroll) {
              this.ui.eventBanner.classList.add('hidden');
            }
            if (this.world.ghostBodhi) {
              this.world.ghostBodhi.say('WOOF!! GOOD RIDDANCE CAT!! 🐾', 4.5);
            }
            this.healHeart('Ghost Bodhi approves!');
            this.toast('😼 Evil Cat booted off Dan’s yard! +$95 & +30 Subs!', 'gold');
            this.addChat('GhostBodhi', 'WOOF!! Bodhi sends tail wags from heaven! Evil Cat is GONE!', '#7dd3fc');
            this.checkLevelUp();
            this.updateLeaderboard();
          }
        };
      }
    }

    // 1. Reddit Troll
    if (this.redditTroll) {
      const d = pPos.distanceTo(this.redditTroll.pos);
      if (d < 4.6 && d < bestDist) {
        bestDist = d;
        best = {
          short: 'SHOO!',
          action: 'Banish Donkey of the Day!',
          sub: 'Stop sub drain (+$85 & +25 Subs)',
          run: () => {
            this.scene.remove(this.redditTroll.avatar.root);
            this.spawnParticles(this.redditTroll.pos, 0xef4444, 18);
            this.redditTroll = null;
            this.cash += 85;
            this.subs += 25;
            sfx.gavel();
            if (!this.cloudRaidActive && !this.levelsAlert) this.ui.eventBanner.classList.add('hidden');
            this.toast('🐴 Donkey of the Day banished! +$85!', 'gold');
            this.addChat('Clayton_FoodieCK', 'Sent the Donkey of the Day back to Reddit!', '#93c5fd');
            this.checkLevelUp();
            this.updateLeaderboard();
          }
        };
      }
    }

    // 2. Blake's Audio Mixer during Levels Alert
    if (this.levelsAlert) {
      const d = pPos.distanceTo(this.world.mixerPos);
      if (d < 5.0 && d < bestDist) {
        bestDist = d;
        best = {
          short: 'FIX!',
          action: 'Fix Audio Levels!',
          sub: 'Prevent Dead Air (+$65 & +20 Subs)',
          run: () => {
            this.levelsAlert = false;
            this.levelsTimer = 0;
            this.cash += 65;
            this.subs += 20;
            sfx.buy();
            this.spawnParticles(this.world.mixerPos, 0x46e878, 16);
            if (!this.cloudRaidActive && !this.redditTroll) this.ui.eventBanner.classList.add('hidden');
            this.world.npcs.blake.avatar.say('Back in the green! Thanks, DF!', 3.6);
            this.toast('🔊 Levels Fixed! +$65 & +20 Subs!', 'gold');
            this.checkLevelUp();
            this.updateLeaderboard();
          }
        };
      }
    }

    // 3. Zoli's Pizza Stand Free Heal Slice!
    if (this.world.buildings.zolis_stand.visible && this.hearts < this.maxHearts && this.zolisHealCooldown <= 0) {
      const dZ = pPos.distanceTo(this.world.zolisPos);
      if (dZ < 4.5 && dZ < bestDist) {
        bestDist = dZ;
        best = {
          short: 'HEAL',
          action: "Grab a Zoli's Pizza Slice 🍕",
          sub: 'Restore +1 Morale Heart ❤️',
          run: () => {
            this.zolisHealCooldown = 18;
            this.healHeart("Zoli's Wood-Fired Slice");
          }
        };
      }
    }

    // 3b. Earlybird THC Weed Vending Machine (Pop a 2.5mg Gummy!)
    if (
      this.world.buildings.earlybird_dispensary &&
      this.world.buildings.earlybird_dispensary.visible &&
      this.earlybirdCooldown <= 0
    ) {
      const dEb = pPos.distanceTo(this.world.earlybirdPos);
      if (dEb < 4.5 && dEb < bestDist) {
        bestDist = dEb;
        best = {
          short: 'THC 🌿',
          action: 'Pop a 2.5mg Earlybird THC Gummy 🌿',
          sub: 'Gummy Mode 12s • Heal +1 ❤️ • Slows Holly’s Deere!',
          run: () => {
            this.earlybirdCooldown = 25;
            this.activateGummyMode(12, 'Earlybird Weed Vending Machine');
          }
        };
      }
    }

    // 3c. 🥛🚚 Sarah Hepola's Milk Truck Delivery!
    const mt = this.world.milkTruck;
    if (mt && mt.stage === 'parked' && !mt.claimed) {
      const dMt = pPos.distanceTo(mt.mesh.root.position);
      if (dMt < 5.6 && dMt < bestDist) {
        bestDist = dMt;
        best = {
          short: 'MILK 🥛',
          action: 'Grab Fresh Milk from Sarah Hepola 🥛',
          sub: 'Free Delivery: +$60 Cash, +25 Subs & Full ❤️ Heal!',
          run: () => {
            mt.claimed = true;
            this.cash += 60;
            this.subs += 25;
            this.hearts = this.maxHearts;
            sfx.heal();
            this.spawnParticles(mt.mesh.root.position, 0x38bdf8, 18);
            this.spawnParticles(mt.mesh.root.position, 0xfde047, 12);
            mt.mesh.say('Enjoy the fresh milk, Dumb Fucks! See ya next route! 🥛', 4.5);
            this.toast('🥛 Sarah Hepola Milk Delivery! +$60, +25 Subs & Full ❤️!', 'gold');
            this.checkLevelUp();
          }
        };
      }
    }

    // 4. Pet Kip (calms his licking for 35s, heals +1 ❤️, gives 10s Zoomies!)
    const dKip = pPos.distanceTo(this.world.npcs.kip.dog.root.position);
    if (dKip < 3.5 && dKip < bestDist) {
      bestDist = dKip;
      best = {
        short: 'PET 🐕',
        action: 'Pet Kip (Chill Him Out!)',
        sub: 'Calms Kip 35s • Heal +1 ❤️ • Zoomies!',
        run: () => {
          const kip = this.world.npcs.kip;
          kip.calmTimer = 35.0;
          kip.target.set((Math.random() - 0.5) * 18, 0, -6 + Math.random() * 14);
          this.speedBoostTimer = 10;
          sfx.harvest();
          this.spawnParticles(kip.dog.root.position, 0xfde047, 12);
          kip.dog.say('Woof!! Happy boy! (Chillin for 35s!)', 3.5);
          if (this.hearts < this.maxHearts) {
            this.healHeart('Petted Kip');
          } else {
            this.toast('🐕 Calmed Kip for 35s + Zoomies Speed Boost!', 'gold');
          }
        }
      };
    }

    // 5. Deez Picks Arena Booth
    const dPicks = pPos.distanceTo(this.world.picksPos);
    if (dPicks < 4.4 && dPicks < bestDist) {
      bestDist = dPicks;
      best = {
        short: 'PICKS',
        action: 'Play Deez Picks Triple Play 🎲',
        sub: 'Win 3× cash or wear the Punishment Earring!',
        run: () => this.openPicksModal()
      };
    }

    // 6. Farm Plots
    for (const plot of this.world.plots) {
      const d = pPos.distanceTo(plot.pos);
      if (d < 3.2 && d < bestDist) {
        bestDist = d;
        const selected = CROPS[this.selectedCropIdx];
        if (!plot.unlocked) {
          best = {
            short: 'LOCKED',
            action: 'Locked Content Plot',
            sub: 'Step on a green "More Plots" pad to unlock',
            run: () => this.interactWithPlot(plot)
          };
        } else if (plot.blockedByCloud) {
          best = {
            short: 'SLAM!',
            action: '⚖️ Slam TRO DENIED!',
            sub: 'Clear Cease & Desist (+$110 & Save Crop)',
            run: () => this.interactWithPlot(plot)
          };
        } else if (plot.crop && plot.ready) {
          best = {
            short: 'HARVEST',
            action: `Harvest ${plot.crop.icon} ${plot.crop.name}!`,
            sub: `Collect +$${Math.round(plot.crop.reward * this.harvestMult)}`,
            run: () => this.interactWithPlot(plot)
          };
        } else if (plot.crop && !plot.watered) {
          best = {
            short: 'WATER',
            action: `💧 Water ${plot.crop.name}`,
            sub: '+40% Live-to-Tape Growth Speed',
            run: () => this.interactWithPlot(plot)
          };
        } else if (!plot.crop) {
          best = {
            short: 'PLANT',
            action: `Plant ${selected.icon} ${selected.name}`,
            sub: `Cost: $${selected.cost} • Harvest: $${Math.round(selected.reward * this.harvestMult)}`,
            run: () => this.interactWithPlot(plot)
          };
        }
      }
    }

    this.activePrompt = best;
    if (best) {
      this.ui.ppAction.textContent = best.action;
      this.ui.ppSub.textContent = best.sub;
      this.ui.prompt.classList.remove('hidden');
      this.ui.mobileActLabel.textContent = best.short || 'ACT';
    } else {
      this.ui.prompt.classList.add('hidden');
      this.ui.mobileActLabel.textContent = 'ACT';
    }
  }

  triggerProximityAction() {
    if (this.activePrompt && this.activePrompt.run && !this.isDead) {
      this.activePrompt.run();
    }
  }

  // --- MAIN LOOP ---
  loop() {
    requestAnimationFrame(() => this.loop());
    const dt = Math.min(0.05, this.clock.getDelta());
    this.elapsed += dt;

    if (this.padCooldown > 0) this.padCooldown -= dt;
    if (this.speedBoostTimer > 0) this.speedBoostTimer -= dt;
    if (this.earlybirdCooldown > 0) this.earlybirdCooldown -= dt;
    if (this.gummyTimer > 0) {
      this.gummyTimer -= dt;
      if (this.gummyTimer <= 0) {
        this.gummyTimer = 0;
        this.ui.gummyVignette.classList.remove('active');
        this.updateHUD();
      }
    }
    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.vaultCooldown > 0) this.vaultCooldown -= dt;
    if (this.zolisHealCooldown > 0) this.zolisHealCooldown -= dt;

    if (this.started && !this.disablePersistence) {
      this.autoSaveTimer -= dt;
      if (this.autoSaveTimer <= 0) {
        this.autoSaveTimer = 4.0;
        this.saveGame();
      }
    }

    // Blink avatar slightly while invulnerable after taking a hit
    this.player.body.visible = this.invulnTimer <= 0 || Math.floor(this.elapsed * 16) % 2 === 0;

    // 1. Player Movement (Keyboard WASD + Mobile Virtual Thumbstick!)
    let moveSpeed = 0;
    if (this.started && !this.isDead) {
      if (this.rewinding && this.rewindSteps > 0 && this.trailHistory.length > 0) {
        const pt = this.trailHistory.pop();
        this.player.root.position.copy(pt);
        this.rewindSteps--;
        if (Math.random() < 0.4) this.spawnParticles(pt, 0x38bdf8, 2);
        if (this.rewindSteps <= 0 || this.trailHistory.length === 0) {
          this.rewinding = false;
        }
        moveSpeed = 6;
      } else {
        let forward = this.joyVec.y;
        let right = this.joyVec.x;
        if (this.keys['KeyW'] || this.keys['ArrowUp']) forward += 1;
        if (this.keys['KeyS'] || this.keys['ArrowDown']) forward -= 1;
        if (this.keys['KeyD'] || this.keys['ArrowRight']) right += 1;
        if (this.keys['KeyA'] || this.keys['ArrowLeft']) right -= 1;

        const mag = Math.hypot(forward, right);
        let vx = this.knockVel.x;
        let vz = this.knockVel.z;
        this.knockVel.multiplyScalar(Math.pow(0.05, dt));

        // Pressing any movement key or thumbstick immediately takes over from Auto-Play!
        if (mag > 0.08 && this.autoPlay) {
          this.setAutoPlay(false, true);
        }

        if (mag > 0.08) {
          const clampMag = Math.min(1, mag);
          const fn = (forward / mag) * clampMag;
          const rn = (right / mag) * clampMag;
          const baseSpd = this.keys['ShiftLeft'] || this.keys['ShiftRight'] ? 12.2 : 9.0;
          const bonus =
            this.walkBonusMult *
            (this.speedBoostTimer > 0 ? 1.42 : 1.0) *
            (this.world.buildings.fairlease_bow.visible ? 1.15 : 1.0);
          const spd = baseSpd * bonus;

          const sin = Math.sin(this.camYaw);
          const cos = Math.cos(this.camYaw);
          vx += (-sin * fn + cos * rn) * spd;
          vz += (-cos * fn - sin * rn) * spd;

          const targetYaw = Math.atan2(vx, vz);
          let diff = targetYaw - this.facingYaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          this.facingYaw += diff * Math.min(1, dt * 14);
          this.player.root.rotation.y = this.facingYaw;
          moveSpeed = spd * clampMag;

          this.trailHistory.push(this.player.root.position.clone());
          if (this.trailHistory.length > 260) this.trailHistory.shift();
        } else if (this.autoPlay) {
          const auto = this.computeAutoPlay(dt);
          vx += auto.vx;
          vz += auto.vz;
          if (auto.speed > 0.1) {
            const targetYaw = Math.atan2(auto.vx, auto.vz);
            let diff = targetYaw - this.facingYaw;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            this.facingYaw += diff * Math.min(1, dt * 14);
            this.player.root.rotation.y = this.facingYaw;
            moveSpeed = auto.speed;
          }
        }

        if (Math.hypot(vx, vz) > 0.05) {
          const nextX = THREE.MathUtils.clamp(this.player.root.position.x + vx * dt, -19.8, 19.8);
          const nextZ = THREE.MathUtils.clamp(this.player.root.position.z + vz * dt, -18.5, 22.8);
          let blocked = false;
          for (const c of this.world.colliders) {
            if (nextX > c.minX && nextX < c.maxX && nextZ > c.minZ && nextZ < c.maxZ) {
              blocked = true;
              break;
            }
          }
          if (!blocked) {
            this.player.root.position.x = nextX;
            this.player.root.position.z = nextZ;
          }
        }
      }

      // Gravity & Jump
      if (!this.onGround || this.playerVelY > 0) {
        this.player.root.position.y += this.playerVelY * dt;
        this.playerVelY -= 28 * dt;
        if (this.player.root.position.y <= 0) {
          this.player.root.position.y = 0;
          this.playerVelY = 0;
          this.onGround = true;
        }
      }

      // Step-on visible landmark Pad check (Dragon Den)
      for (const up of this.world.pads.values()) {
        if (!up.bought && up.group.visible && this.player.root.position.distanceTo(up.posVec) < 1.85) {
          this.buyUpgrade(up);
        }
      }

      this.computeProximityPrompt();
    }

    if (!this.isDead) {
      this.player.animate(dt, moveSpeed, this.elapsed, !this.onGround);
    }

    // 2. Grow Content Crops & Tick Cease & Desist Timers
    for (const plot of this.world.plots) {
      if (!plot.crop) continue;
      if (plot.blockedByCloud) {
        plot.cloudTimer -= dt;
        plot.updateBar(`☁️ C&D! ${Math.max(0, Math.ceil(plot.cloudTimer))}s`, Math.max(0, plot.cloudTimer / 18), '#ef4444');
        plot.cdPaper.position.y = 0.65 + Math.sin(this.elapsed * 8) * 0.1;

        if (plot.cloudTimer <= 0) {
          // C&D EXPIRED — Crop destroyed + Legal Fine + -1 Heart!
          plot.blockedByCloud = false;
          plot.cdPaper.visible = false;
          if (plot.cropMesh) {
            plot.group.remove(plot.cropMesh);
            plot.cropMesh = null;
          }
          plot.crop = null;
          plot.progress = 0;
          plot.ready = false;
          plot.barSprite.visible = false;
          if (!this.world.plots.some((p) => p.blockedByCloud)) {
            this.cloudRaidActive = false;
            this.cloudRetreatTimer = 2.0;
            if (!this.levelsAlert && !this.redditTroll && !this.evilCat) {
              this.ui.eventBanner.classList.add('hidden');
            }
          }
          this.hurtPlayer("The Cloud's Cease & Desist destroyed your crop!", 60);
        }
        continue;
      }

      if (!plot.ready) {
        const rate = this.growSpeedMult * (plot.watered ? 1.4 : 1.0);
        plot.progress += dt * rate;
        const pct = Math.min(1, plot.progress / plot.crop.growTime);
        if (plot.cropMesh) {
          const s = 0.24 + pct * 0.82;
          plot.cropMesh.scale.setScalar(s);
          plot.cropMesh.rotation.y = this.elapsed * (0.4 + pct * 0.6);
        }
        if (pct >= 1) {
          plot.ready = true;
          plot.updateBar(`✨ ${plot.crop.name} READY!`, 1, '#facc15');
          this.spawnParticles(plot.pos, 0xfde047, 6);
        } else {
          const secs = Math.ceil((plot.crop.growTime - plot.progress) / rate);
          plot.updateBar(`${plot.crop.icon} ${secs}s${plot.watered ? ' 💧' : ''}`, pct, plot.watered ? '#38bdf8' : '#46e878');
        }
      } else if (plot.cropMesh) {
        plot.cropMesh.position.y = 0.42 + Math.sin(this.elapsed * 5 + plot.index) * 0.12;
        plot.cropMesh.rotation.y += dt * 1.4;
      }
    }

    // 3. Tick Dead Air Levels Countdown & Reddit Troll Drain
    if (this.started && !this.isDead) {
      if (this.levelsAlert) {
        this.levelsTimer -= dt;
        if (this.levelsTimer <= 0) {
          this.levelsAlert = false;
          this.subs = Math.max(0, this.subs - 35);
          if (!this.cloudRaidActive && !this.redditTroll) this.ui.eventBanner.classList.add('hidden');
          this.hurtPlayer('DEAD AIR! Levels clipped out (-35 Subs)!', 25);
          this.updateLeaderboard();
        }
      }

      if (this.redditTroll) {
        this.trollDrainTimer -= dt;
        if (this.trollDrainTimer <= 0) {
          this.trollDrainTimer = 4.0;
          const drained = Math.min(Math.floor(this.cash), 12);
          this.cash -= drained;
          this.subs = Math.max(0, this.subs - 6);
          this.toast(`🐴 Reddit Donkey siphoned -$${drained} & -6 Subs! Go banish them!`, 'warn');
          this.updateHUD();
          this.updateLeaderboard();
        }
      }

      if (this.evilCat) {
        this.catDrainTimer -= dt;
        if (this.catDrainTimer <= 0) {
          this.catDrainTimer = 4.5;
          const drained = Math.min(Math.floor(this.cash), 15);
          this.cash -= drained;
          this.subs = Math.max(0, this.subs - 8);
          this.toast(`😼 Evil Cat clawed -$${drained} & -8 Subs! Bodhi wants him GONE!`, 'warn');
          this.updateHUD();
          this.updateLeaderboard();
        }
      }
    }

    // 4. Passive Sponsor Income + Viewer Mail & Sponsor Pitch Cooldowns
    if (this.started && !this.isDead) {
      // Tick incoming Viewer Mail emails
      if (this.unreadMail < 3) {
        this.mailTimer -= dt;
        if (this.mailTimer <= 0) {
          this.mailTimer = 22.0;
          this.unreadMail++;
          this.updateMailSponsorBadges();
          this.toast('📬 New Viewer Mail arrived! Press M or click Mail for Subs!', 'gold');
        }
      }

      // Tick Sponsor Pitch cooldowns
      let sponsorChanged = false;
      for (const id of Object.keys(this.sponsorCooldowns)) {
        if (this.sponsorCooldowns[id] > 0) {
          this.sponsorCooldowns[id] = Math.max(0, this.sponsorCooldowns[id] - dt);
          if (this.sponsorCooldowns[id] === 0) sponsorChanged = true;
        }
      }
      if (sponsorChanged) {
        this.updateMailSponsorBadges();
        if (!this.ui.sponsorModal.classList.contains('hidden')) this.renderSponsorModal();
      }
    }

    this.updateGuide(dt);

    if (this.started && !this.isDead && this.passivePerSec > 0) {
      this.passiveAccum += this.passivePerSec * dt;
      if (this.passiveAccum >= 1) {
        const gain = Math.floor(this.passiveAccum);
        this.passiveAccum -= gain;
        this.cash += gain;
        this.subs += gain * 0.12;
        this.checkLevelUp();
      }
    }

    // 5. Update Holly McDowell on her John Deere & Sarah Hepola's Milk Truck!
    this.updateMower(dt);
    this.updateMilkTruck(dt);

    // 6. Animate Show NPCs & Kip the Licker
    this.updateNPCs(dt);

    // 7. World Props (Pizza Sign, Earlybird Leaf, Qualis Drone, Mixer Light, The Cloud)
    if (this.world.pizzaSign && this.world.buildings.zolis_stand.visible) {
      this.world.pizzaSign.rotation.y += dt * 1.8;
    }
    if (this.world.earlybirdSign && this.world.buildings.earlybird_dispensary.visible) {
      this.world.earlybirdSign.rotation.y += dt * 1.6;
    }

    if (this.world.drone && this.world.drone.visible) {
      const ang = this.elapsed * 0.85;
      this.world.drone.position.set(
        Math.cos(ang) * 7.2,
        5.8 + Math.sin(this.elapsed * 3) * 0.35,
        1.3 + Math.sin(ang) * 5.2
      );
      this.world.drone.rotation.y = -ang;
      this.world.drone.rotors.forEach((r) => (r.rotation.y += dt * 28));

      this.droneWaterTimer -= dt;
      if (this.droneWaterTimer <= 0) {
        this.droneWaterTimer = 2.6;
        const dryPlot = this.world.plots.find((p) => p.crop && !p.ready && !p.watered && !p.blockedByCloud);
        if (dryPlot) {
          dryPlot.watered = true;
          dryPlot.soil.material = dryPlot.wetDirt;
          this.spawnParticles(dryPlot.pos, 0x38bdf8, 10);
        }
      }
    }

    if (this.world.mixerLight) {
      const mat = this.world.mixerLight.material;
      if (this.levelsAlert) {
        const red = Math.sin(this.elapsed * 16) > 0;
        mat.color.setHex(red ? 0xef4444 : 0x7f1d1d);
        mat.emissive.setHex(red ? 0xef4444 : 0x450a0a);
      } else {
        mat.color.setHex(0x22c55e);
        mat.emissive.setHex(0x22c55e);
      }
    }

    if (this.cloudRaidActive) {
      this.world.theCloud.position.lerp(new THREE.Vector3(Math.sin(this.elapsed * 0.8) * 5.2, 9.6, 1.2), dt * 2.2);
      this.world.theCloud.lookAt(this.camera.position.x, 9.6, this.camera.position.z);

      // ⚡ Cumulus periodically hurls jagged 3D lightning bolts down onto the yard!
      if (this.started && !this.isDead) {
        this.cumulusStrikeTimer -= dt;
        if (this.cumulusStrikeTimer <= 0) {
          this.cumulusStrikeTimer = 3.8 + Math.random() * 1.4;
          const pPos = this.player.root.position;
          const strikeTarget = new THREE.Vector3(
            THREE.MathUtils.clamp(pPos.x + (Math.random() - 0.5) * 6.5, -9, 9),
            0.2,
            THREE.MathUtils.clamp(pPos.z + (Math.random() - 0.5) * 6.5, -5, 9)
          );
          this.hurlCumulusLightning(strikeTarget, true);
        }
      }
    } else if (this.cloudRetreatTimer > 0) {
      this.cloudRetreatTimer -= dt;
      this.world.theCloud.position.y += dt * 14;
      if (this.cloudRetreatTimer <= 0) this.world.theCloud.visible = false;
    }

    // Update & fade Cumulus 3D Lightning Bolts
    for (let i = this.lightningBolts.length - 1; i >= 0; i--) {
      const b = this.lightningBolts[i];
      b.life -= dt;
      b.mesh.scale.x = 0.75 + Math.random() * 0.55;
      b.mesh.scale.z = 0.75 + Math.random() * 0.55;
      if (b.life <= 0) {
        this.scene.remove(b.mesh);
        this.lightningBolts.splice(i, 1);
      }
    }

    // 8. Calm Periodic Banter, Live Events, and $690 Sit-In Visitors
    if (this.started && !this.isDead) {
      this.banterTimer -= dt;
      if (this.banterTimer <= 0) {
        this.banterTimer = 18 + Math.random() * 10;
        const pool = ['dan', 'jake', 'blake', 'henry', 'tc', 'clayton', 'julie'];
        if (this.world.npcs.sirois.stage === 'hangingOut') pool.push('sirois');
        const who = pool[Math.floor(Math.random() * pool.length)];
        const lines = NPC_BANTER[who];
        if (lines && this.world.npcs[who]) {
          const line = lines[Math.floor(Math.random() * lines.length)];
          this.world.npcs[who].avatar.say(line, 4.2);
        }
      }

      this.eventTimer -= dt;
      if (this.eventTimer <= 0) {
        this.eventTimer = 55 + Math.random() * 20;
        this.triggerRandomEvent();
      }

      if (this.world.buildings.sitin_chair.visible) {
        this.sitInTimer -= dt;
        if (this.sitInTimer <= 0 && !this.sitInVisitor) {
          this.sitInTimer = 26;
          this.spawnSitInVisitor();
        }
      }
    }

    // 9. Update Stud Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.vel.y -= 15 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += dt * 6;
      p.mesh.rotation.y += dt * 5;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        this.particles.splice(i, 1);
      }
    }

    // 10. Smooth Third-Person Roblox Camera Follow
    const target = this.player.root.position;
    const camX = target.x + Math.sin(this.camYaw) * Math.cos(this.camPitch) * this.camDist;
    const camY = target.y + 2.2 + Math.sin(this.camPitch) * this.camDist;
    const camZ = target.z + Math.cos(this.camYaw) * Math.cos(this.camPitch) * this.camDist;
    this.camera.position.lerp(new THREE.Vector3(camX, camY, camZ), Math.min(1, dt * 10));
    this.camera.lookAt(target.x, target.y + 1.85, target.z);

    this.renderer.render(this.scene, this.camera);
  }

  // --- 🥛🚚 SARAH HEPOLA'S MILK TRUCK CAMEO ---
  updateMilkTruck(dt) {
    const mt = this.world.milkTruck;
    if (!mt || !this.started) return;

    if (mt.stage === 'away') {
      mt.timer -= dt;
      if (mt.timer <= 0) {
        mt.stage = 'arriving';
        mt.claimed = false;
        mt.mesh.root.visible = true;
        mt.mesh.root.position.set(12.2, 0, 26.0);
        mt.mesh.root.rotation.y = Math.PI + 0.35;
        sfx.milkHorn();
        mt.mesh.say('🥛 Honk honk! Sarah Hepola’s Milk Truck pulling up!', 4.5);
        this.toast('🥛 Sarah Hepola’s Milk Truck arrived! Walk to the driveway & press E (+$60 & Heal)!', 'gold');
      }
    } else if (mt.stage === 'arriving') {
      const d = mt.mesh.root.position.distanceTo(mt.parkPos);
      if (d > 0.35) {
        const dir = mt.parkPos.clone().sub(mt.mesh.root.position).normalize();
        mt.mesh.root.position.addScaledVector(dir, dt * 6.5);
        mt.mesh.animate(dt, 6.5, this.elapsed);
      } else {
        mt.stage = 'parked';
        mt.timer = 20.0;
        mt.mesh.say('Fresh milk delivery! Press E for +$60 & Full ❤️!', 5.0);
      }
    } else if (mt.stage === 'parked') {
      mt.mesh.animate(dt, 0, this.elapsed);
      mt.timer -= dt;
      if (mt.timer <= 0 || (mt.claimed && mt.timer < 16.5)) {
        mt.stage = 'leaving';
        mt.mesh.root.rotation.y = 0; // Turn south back down the driveway
        mt.mesh.say('Gotta finish the milk route! Bye guys! 🥛', 3.5);
      }
    } else if (mt.stage === 'leaving') {
      const d = mt.mesh.root.position.distanceTo(mt.exitPos);
      if (d > 0.5) {
        const dir = mt.exitPos.clone().sub(mt.mesh.root.position).normalize();
        mt.mesh.root.position.addScaledVector(dir, dt * 7.0);
        mt.mesh.animate(dt, 7.0, this.elapsed);
      } else {
        mt.stage = 'away';
        mt.timer = 50 + Math.random() * 20;
        mt.mesh.root.visible = false;
      }
    }
  }

  // --- 🚜 HOLLY MCDOWELL ON HER JOHN DEERE RIDING LAWN MOWER ---
  updateMower(dt) {
    const m = this.world.mower;
    if (!m) return;
    const pos = m.mesh.root.position;
    const wp = m.waypoints[m.wpIndex];
    const toWp = wp.clone().sub(pos);
    const dist = toWp.length();
    const effectiveSpeed = this.gummyTimer > 0 ? m.speed * 0.65 : m.speed;

    if (dist < 0.6) {
      m.wpIndex = (m.wpIndex + 1) % m.waypoints.length;
    } else {
      toWp.normalize();
      pos.addScaledVector(toWp, dt * effectiveSpeed);
      const targetYaw = Math.atan2(toWp.x, toWp.z);
      let diff = targetYaw - m.mesh.root.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      m.mesh.root.rotation.y += diff * Math.min(1, dt * 8);
    }

    m.mesh.animate(dt, effectiveSpeed, this.elapsed);

    // Spray green grass clippings behind the deck!
    m.clippingTimer -= dt;
    if (m.clippingTimer <= 0) {
      m.clippingTimer = 0.22;
      this.spawnParticles(new THREE.Vector3(pos.x, -0.35, pos.z), 0x4ade80, 1);
    }

    // Periodic funny Holly banter
    if (this.started) {
      m.quoteTimer -= dt;
      if (m.quoteTimer <= 0) {
        m.quoteTimer = 8.5 + Math.random() * 5;
        const q = MOWER_QUOTES[Math.floor(Math.random() * MOWER_QUOTES.length)];
        m.mesh.say(q, 3.8);
      }

      // Collision / Stunt Vault check with Player!
      if (!this.isDead) {
        const pPos = this.player.root.position;
        const dx = pPos.x - pos.x;
        const dz = pPos.z - pos.z;
        const dXZ = Math.hypot(dx, dz);
        if (dXZ < 2.15) {
          if (pPos.y >= 1.1) {
            // Player cleanly JUMPED OVER HOLLY'S JOHN DEERE!
            if (this.vaultCooldown <= 0) {
              this.vaultCooldown = 1.6;
              this.cash += 25;
              this.subs += 10;
              sfx.vault();
              this.spawnParticles(pPos, 0xfde047, 14);
              this.toast('🤸 JOHN DEERE MOWER VAULT!! +$25 & +10 Subs!', 'gold');
              this.player.say('MOWER VAULT!! +$25!', 2.2, '#fef08a', '#1c1300');
              this.checkLevelUp();
              this.updateLeaderboard();
            }
          } else if (!this.isPodcastGod && this.invulnTimer <= 0) {
            const knock = new THREE.Vector3(dx, 0, dz).normalize();
            if (knock.lengthSq() < 0.01) knock.set(0, 0, 1);
            m.mesh.say('OUT OF MY MOWING LANE, DUMB FUCK!! 🚜', 3.2);
            this.hurtPlayer('Run over by Holly McDowell on her JOHN DEERE!', 45, knock, true);
          }
        }
      }
    }
  }

  spawnSitInVisitor() {
    const names = ['DF_BigJohn', 'DF_RowdyRowlett', 'DF_PlanoP1', 'DF_ZolisFan'];
    const nm = names[Math.floor(Math.random() * names.length)];
    const vis = createRobloxAvatar({
      name: `🪑 ${nm}`,
      skin: 0xf5cd30,
      shirt: 0x0ea5e9,
      pants: 0x1e293b,
      shirtText: '$690\nSIT-IN',
      shirtAccent: '#fde047',
      face: 'happy',
      nameColor: '#fde047'
    });
    vis.root.position.set(1.5, 0, 22.0);
    this.scene.add(vis.root);
    vis.say('Paid $690 for a Sit-In!!', 4.5, '#fef9c3', '#422006');
    this.sitInVisitor = {
      avatar: vis,
      stage: 'walkIn',
      wait: 6.0,
      chairPos: new THREE.Vector3(14.8, 0, 6.2),
      exitPos: new THREE.Vector3(1.5, 0, 23.2)
    };
  }

  updateNPCs(dt) {
    // Dan, Jake & TC studio pacing
    for (const key of ['dan', 'jake', 'tc']) {
      const npc = this.world.npcs[key];
      if (!npc) continue;
      npc.wait -= dt;
      const dist = npc.avatar.root.position.distanceTo(npc.target);
      if (dist > 0.2) {
        const dir = npc.target.clone().sub(npc.avatar.root.position).normalize();
        npc.avatar.root.position.addScaledVector(dir, dt * 2.2);
        npc.avatar.root.rotation.y = Math.atan2(dir.x, dir.z);
        npc.avatar.animate(dt, 2.2, this.elapsed);
      } else {
        npc.avatar.animate(dt, 0, this.elapsed);
        if (npc.wait <= 0) {
          npc.wait = 4 + Math.random() * 5;
          npc.target.set(npc.home.x + (Math.random() - 0.5) * 3.0, 0, npc.home.z + (Math.random() - 0.5) * 1.8);
        }
      }
    }

    this.world.npcs.blake.avatar.animate(dt, 0, this.elapsed);
    if (this.world.npcs.clayton) this.world.npcs.clayton.avatar.animate(dt, 0, this.elapsed);
    if (this.world.npcs.julie) this.world.npcs.julie.avatar.animate(dt, 0, this.elapsed);

    // 👼 Ghost Bodhi hovering over his bench — goes ballistic when Evil Cat is around!
    if (this.world.ghostBodhi) {
      this.world.ghostBodhi.animate(dt, this.elapsed, Boolean(this.evilCat));
    }

    // 😼 Evil Cat prowling villain animation!
    if (this.evilCat) {
      const ec = this.evilCat;
      const dCat = ec.pos.distanceTo(ec.target);
      if (dCat > 0.5) {
        const dir = ec.target.clone().sub(ec.pos).normalize();
        ec.pos.addScaledVector(dir, dt * 3.4);
        ec.cat.root.rotation.y = Math.atan2(dir.x, dir.z);
        ec.cat.animate(dt, true, this.elapsed);
      } else {
        ec.cat.animate(dt, false, this.elapsed);
        ec.target.set((Math.random() - 0.5) * 16, 0, -4 + Math.random() * 14);
      }
      ec.quoteTimer -= dt;
      if (ec.quoteTimer <= 0) {
        ec.quoteTimer = 6.5;
        ec.cat.say(EVIL_CAT_QUOTES[Math.floor(Math.random() * EVIL_CAT_QUOTES.length)], 4.0);
      }
    }

    // 🕒 MIKE SIROIS — ALWAYS SHOWS UP LATE!!
    const sirois = this.world.npcs.sirois;
    if (sirois && this.started) {
      if (sirois.stage === 'absent') {
        sirois.timer -= dt;
        if (sirois.timer <= 0) {
          this.triggerSiroisLateArrival();
        }
      } else if (sirois.stage === 'runningLate') {
        const d = sirois.avatar.root.position.distanceTo(sirois.home);
        if (d > 0.45) {
          const dir = sirois.home.clone().sub(sirois.avatar.root.position).normalize();
          sirois.avatar.root.position.addScaledVector(dir, dt * 6.5);
          sirois.avatar.root.rotation.y = Math.atan2(dir.x, dir.z);
          sirois.avatar.animate(dt, 6.5, this.elapsed);
        } else {
          sirois.stage = 'hangingOut';
          sirois.timer = 46;
          sirois.avatar.root.rotation.y = -Math.PI / 2;
          this.cash += 75;
          this.subs += 20;
          sfx.buy();
          this.spawnParticles(sirois.home, 0xfde047, 14);
          this.toast('🕒 Mike Sirois finally showed up LATE! +$75 Fun Bonus!', 'gold');
          this.checkLevelUp();
          this.updateLeaderboard();
        }
      } else if (sirois.stage === 'hangingOut') {
        sirois.avatar.animate(dt, 0, this.elapsed);
        sirois.timer -= dt;
        if (sirois.timer <= 0) {
          sirois.stage = 'sneakingOut';
          sirois.avatar.say('Brb grabbing a drink — definitely won’t be late!', 4.0);
        }
      } else if (sirois.stage === 'sneakingOut') {
        const d = sirois.avatar.root.position.distanceTo(sirois.exitPos);
        if (d > 0.6) {
          const dir = sirois.exitPos.clone().sub(sirois.avatar.root.position).normalize();
          sirois.avatar.root.position.addScaledVector(dir, dt * 5.0);
          sirois.avatar.root.rotation.y = Math.atan2(dir.x, dir.z);
          sirois.avatar.animate(dt, 5.0, this.elapsed);
        } else {
          sirois.stage = 'absent';
          sirois.timer = 38;
          sirois.avatar.root.visible = false;
          if (sirois.lateSign) sirois.lateSign.visible = true;
        }
      }
    }

    // Intern Henry (roams & auto-harvests ripe crops when hired!)
    const henry = this.world.npcs.henry;
    if (henry.hired) {
      const ripe = this.world.plots.find((p) => p.crop && p.ready && !p.blockedByCloud);
      if (ripe) {
        henry.target.copy(ripe.pos);
        const dist = henry.avatar.root.position.distanceTo(henry.target);
        if (dist > 1.2) {
          const dir = henry.target.clone().sub(henry.avatar.root.position).normalize();
          henry.avatar.root.position.addScaledVector(dir, dt * 5.2);
          henry.avatar.root.rotation.y = Math.atan2(dir.x, dir.z);
          henry.avatar.animate(dt, 5.2, this.elapsed);
        } else {
          this.harvestPlot(ripe, true);
        }
      } else {
        henry.avatar.animate(dt, 0, this.elapsed);
      }
    } else {
      henry.avatar.animate(dt, 0, this.elapsed);
    }

    // 🐕 KIP (THROTTLED): Mostly roams calmly sniffing the yard, only occasionally trots over for ONE -$4 lick!
    const kip = this.world.npcs.kip;
    const kPos = kip.dog.root.position;
    let kipLicking = false;

    if (kip.calmTimer > 0) {
      // Calm happy roaming around Dan's yard!
      kip.calmTimer -= dt;
      kip.wait -= dt;
      const kd = kPos.distanceTo(kip.target);
      if (kd > 0.5) {
        const dir = kip.target.clone().sub(kPos).normalize();
        kPos.addScaledVector(dir, dt * 2.5);
        kip.dog.root.rotation.y = Math.atan2(dir.x, dir.z);
        kip.dog.animate(dt, true, this.elapsed, false);
      } else {
        kip.dog.animate(dt, false, this.elapsed, false);
        if (kip.wait <= 0) {
          kip.wait = 3.5 + Math.random() * 4.0;
          kip.target.set((Math.random() - 0.5) * 20, 0, -4 + Math.random() * 16);
        }
      }
    } else if (this.started && !this.isDead) {
      // Occasional slow trot over to say hi & sneak ONE cheeky lick!
      const pPos = this.player.root.position;
      const toPlayer = new THREE.Vector3(pPos.x - kPos.x, 0, pPos.z - kPos.z);
      const distP = toPlayer.length();

      if (distP > 1.75) {
        toPlayer.normalize();
        kPos.addScaledVector(toPlayer, dt * 2.55);
        kip.dog.root.rotation.y = Math.atan2(toPlayer.x, toPlayer.z);
        kip.dog.animate(dt, true, this.elapsed, distP < 2.8);
      } else {
        kipLicking = true;
        kip.dog.root.rotation.y = Math.atan2(toPlayer.x, toPlayer.z);
        kip.dog.animate(dt, false, this.elapsed, true);
      }

      if (distP < 2.25) {
        kip.lickCooldown -= dt;
        if (kip.lickCooldown <= 0) {
          kip.lickCooldown = 7.5;
          const loss = Math.min(Math.floor(this.cash), 4);
          if (loss > 0) {
            this.cash -= loss;
            this.updateHUD();
            sfx.tone(420, 0.08, 'sine', 0.06, 0, 620);
            this.spawnParticles(kPos, 0xf472b6, 5);
            kip.dog.say('*LICK!* 👅 -$4! (Hehe)', 2.4);
            this.toast(`🐕 Kip snuck an ankle lick (-$${loss}) and trotted off!`, 'warn');
          } else {
            kip.dog.say('*LICK!* 👅', 2.0);
          }
          // Immediately wander off calmly for 18–26s instead of gluing to the player!
          kip.calmTimer = 18 + Math.random() * 8;
          kip.target.set((Math.random() - 0.5) * 20, 0, -4 + Math.random() * 16);
        }
      }
    } else {
      kip.dog.animate(dt, false, this.elapsed, kipLicking);
    }

    // Reddit Troll taunt
    if (this.redditTroll) {
      this.redditTroll.avatar.animate(dt, 0, this.elapsed);
      this.redditTroll.avatar.root.lookAt(this.player.root.position.x, 0, this.player.root.position.z);
    }

    // $690 Sit-In Visitor lifecycle
    if (this.sitInVisitor) {
      const v = this.sitInVisitor;
      if (v.stage === 'walkIn') {
        const d = v.avatar.root.position.distanceTo(v.chairPos);
        if (d > 0.4) {
          const dir = v.chairPos.clone().sub(v.avatar.root.position).normalize();
          v.avatar.root.position.addScaledVector(dir, dt * 4.8);
          v.avatar.root.rotation.y = Math.atan2(dir.x, dir.z);
          v.avatar.animate(dt, 4.8, this.elapsed);
        } else {
          v.stage = 'sit';
          const payout = Math.round(690 * (this.subPrice > 7 ? 1.2 : 1));
          this.cash += payout;
          this.subs += 85;
          sfx.buy();
          this.spawnParticles(v.chairPos, 0xfde047, 20);
          v.avatar.say(`Great show guys! Here is $${payout}!`, 4.0, '#fef9c3', '#422006');
          this.toast(`🪑 VIP Sit-In arrived! +$${payout} & +85 Subs!`, 'gold');
          this.addChat('SitInVIP', `Paid $${payout} to sit in! Clear as a bell in Kazakhstan!`, '#fde047');
          this.checkLevelUp();
          this.updateLeaderboard();
        }
      } else if (v.stage === 'sit') {
        v.avatar.animate(dt, 0, this.elapsed);
        v.wait -= dt;
        if (v.wait <= 0) v.stage = 'walkOut';
      } else {
        const d = v.avatar.root.position.distanceTo(v.exitPos);
        if (d > 0.5) {
          const dir = v.exitPos.clone().sub(v.avatar.root.position).normalize();
          v.avatar.root.position.addScaledVector(dir, dt * 4.8);
          v.avatar.root.rotation.y = Math.atan2(dir.x, dir.z);
          v.avatar.animate(dt, 4.8, this.elapsed);
        } else {
          this.scene.remove(v.avatar.root);
          this.sitInVisitor = null;
        }
      }
    }
  }
}
