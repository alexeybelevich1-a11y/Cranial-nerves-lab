// Lifelike 3D Human Cranial Nerve, Ocular Motility, Cover-Uncover & HINTS Engine (Three.js)
// Uses anatomically sculpted human head mesh + 41 ARKit facial muscle blendshapes (window.HUMAN_HEAD_ASSET).
// Coordinate convention: Patient faces +Z toward examiner.
// Patient's RIGHT (OD) = -X (screen left). Patient's LEFT (OS) = +X (screen right).

window.CNScene3D = (function () {
  class SimulatorScene {
    constructor(container, onTelemetry) {
      this.container = container;
      this.onTelemetry = onTelemetry || function () {};
      this.clock = new THREE.Clock();

      this.pathology = {};
      this.activeTool = 'finger'; // 'finger' | 'penlight' | 'occluder' | 'orbit'
      this.activeCamPreset = 'front';
      this.xrayMode = false;
      this.liftRightLid = false;
      this.liftLeftLid = false;
      this.showDermatomes = false;

      this.targetGaze = { x: 0, y: 0, convergence: 0 };
      this.autoHActive = false;
      this.autoHT = 0;

      // Penlight state
      this.penlightOn = false;
      this.penlightSide = null;
      this.penlightOffset = new THREE.Vector2(0, 0);
      this.swingActive = false;
      this.swingTimer = 0;

      // 3D Spielmann Ophthalmic Occluder & Alternate Cover
      this.occludedSide = null;
      this.altCoverActive = false;
      this.altCoverTimer = 0;
      this.occluderWorldPos = new THREE.Vector3(0, 0.34, 1.35);

      // Myasthenia Gravis fatigability & Cogan Lid Twitch
      this.upgazeFatigueAmount = 0;
      this.wasEccentricVertical = false;
      this.coganTwitchTimer = 0;
      this.sustainedUpgazeDemo = false;
      this.sustainedUpgazeTimer = 0;

      // Head Impulse Test (VOR)
      this.hitAnim = { active: false, side: null, t: 0, brokenVOR: false, lastResult: null };
      this._hitHeadYawDeg = 0;

      // 512 Hz Tuning Fork, Reflex Hammer, Gag Swab, Smell, Dix-Hallpike, Swallow, Saccades
      this.forkAnim = { active: false, t: 0 };
      this.cornealAnim = { active: false, side: 'right', t: 0, blinked: false };
      this.smellAnim = { active: false, t: 0 };
      this.jawJerkAnim = { active: false, t: 0 };
      this.dixHallpikeAnim = { active: false, side: 'right', t: 0 };
      this.gagAnim = { active: false, side: 'right', t: 0 };
      this.swallowAnim = { active: false, t: 0 };
      this.saccadeActive = false;
      this.saccadeTimer = 0;

      // Pupils (mm)
      this.pupilRightMm = 3.5;
      this.pupilLeftMm = 3.5;

      // Head pose
      this.headTiltDeg = 0;
      this.targetHeadTiltDeg = 0;
      this.headYawDeg = 0;
      this.targetHeadYawDeg = 0;
      this.headPitchDeg = 0;
      this.targetHeadPitchDeg = 0;

      // Facial / Oral / Neck maneuver targets
      this.maneuver = {
        raiseBrows: 0,
        squeezeEyes: 0,
        smile: 0,
        cheekPuff: 0,
        jawClench: 0,
        jawOpen: 0,
        sayAhh: 0,
        tongueOut: 0,
        tonguePushSide: null, // 'right' | 'left' | null
        shrug: 0,
        blinkRight: 0,
        blinkLeft: 0
      };
      this.autoBlinkTimer = 2.8;

      // Smoothed blendshape weights dictionary
      this.weights = {};
      this._prevWeightHash = -999;

      // Camera spherical orbit
      this.camSpherical = { theta: 0, phi: Math.PI / 2 - 0.03, radius: 4.55 };
      this.camTarget = new THREE.Vector3(0, 0.14, 0);
      this.desiredCam = {
        theta: 0,
        phi: Math.PI / 2 - 0.03,
        radius: 4.55,
        target: new THREE.Vector3(0, 0.14, 0)
      };

      this.isPointerDown = false;
      this.isRightDrag = false;
      this.lastPointer = { x: 0, y: 0 };

      this.eomActivity = {
        right: { LR: 0, MR: 0, SR: 0, IR: 0, SO: 0, IO: 0 },
        left: { LR: 0, MR: 0, SR: 0, IR: 0, SO: 0, IO: 0 }
      };
      this.eyeAngles = {
        right: { yaw: 0, pitch: 0, roll: 0 },
        left: { yaw: 0, pitch: 0, roll: 0 }
      };
      this.alignment = {
        rightErrYaw: 0, rightErrPitch: 0, rightErrRoll: 0,
        leftErrYaw: 0, leftErrPitch: 0, leftErrRoll: 0
      };

      this._tmpEyeWorldR = new THREE.Vector3();
      this._tmpEyeWorldL = new THREE.Vector3();
      this._tmpHeadWorld = new THREE.Vector3();

      this._initRenderer();
      this._initLights();
      this._buildPatient();
      this._buildTools();
      this._bindEvents();
      this._animate();
    }

    _initRenderer() {
      const w = this.container.clientWidth || 800;
      const h = this.container.clientHeight || 600;

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x0b1220);
      this.scene.fog = new THREE.FogExp2(0x0b1220, 0.035);

      this.camera = new THREE.PerspectiveCamera(31, w / h, 0.1, 60);
      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
      this.renderer.setSize(w, h);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.outputEncoding = THREE.sRGBEncoding;
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.06;

      this.container.innerHTML = '';
      this.container.appendChild(this.renderer.domElement);
    }

    _initLights() {
      const hemi = new THREE.HemisphereLight(0xf1f5f9, 0x1e293b, 0.72);
      this.scene.add(hemi);

      const key = new THREE.DirectionalLight(0xfff8f1, 0.96);
      key.position.set(2.2, 3.1, 4.8);
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      this.scene.add(key);

      const fill = new THREE.DirectionalLight(0xcbd5e1, 0.38);
      fill.position.set(-2.8, 1.0, 3.4);
      this.scene.add(fill);

      const rim = new THREE.DirectionalLight(0x38bdf8, 0.36);
      rim.position.set(0, 2.4, -3.6);
      this.scene.add(rim);

      // Penlight spotlight (positioned dynamically at the front LED bulb of the penlight!)
      this.penSpot = new THREE.SpotLight(0xfffbeb, 0, 5.0, Math.PI / 10, 0.5, 1.4);
      this.penSpot.position.set(0, 0.45, 1.8);
      this.penSpotTarget = new THREE.Object3D();
      this.penSpotTarget.position.set(0, 0.45, 0.3);
      this.scene.add(this.penSpot);
      this.scene.add(this.penSpotTarget);
      this.penSpot.target = this.penSpotTarget;

      // Dedicated bright penlight-style oropharynx illumination when jaw opens
      this.oralLight = new THREE.SpotLight(0xfff5f5, 0, 3.2, Math.PI / 5, 0.45, 1.2);
      this.oralLight.position.set(0, -0.34, 1.55);
      this.oralLightTarget = new THREE.Object3D();
      this.oralLightTarget.position.set(0, -0.44, 0.35);
      this.scene.add(this.oralLight);
      this.scene.add(this.oralLightTarget);
      this.oralLight.target = this.oralLightTarget;
    }

    _createIrisTexture() {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 512;
      const ctx = c.getContext('2d');
      const cx = 256, cy = 256, r = 248;

      const bg = ctx.createRadialGradient(cx, cy, 36, cx, cy, r);
      bg.addColorStop(0.0, '#1e3a5f');
      bg.addColorStop(0.28, '#2563eb');
      bg.addColorStop(0.58, '#3b82f6');
      bg.addColorStop(0.82, '#1e40af');
      bg.addColorStop(0.93, '#0f172a');
      bg.addColorStop(1.0, '#05080f');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 512, 512);

      for (let i = 0; i < 280; i++) {
        const a = (i / 280) * Math.PI * 2;
        const len = 92 + Math.random() * 140;
        ctx.strokeStyle = i % 3 === 0 ? 'rgba(186,230,253,0.34)' : 'rgba(15,23,42,0.28)';
        ctx.lineWidth = 1 + Math.random() * 1.5;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 42, cy + Math.sin(a) * 42);
        ctx.lineTo(cx + Math.cos(a + (Math.random() - 0.5) * 0.04) * (42 + len), cy + Math.sin(a + (Math.random() - 0.5) * 0.04) * (42 + len));
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(217, 169, 98, 0.34)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(cx, cy, 104, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(7, 11, 20, 0.78)';
      ctx.lineWidth = 20;
      ctx.beginPath();
      ctx.arc(cx, cy, 240, 0, Math.PI * 2);
      ctx.stroke();

      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.needsUpdate = true;
      return tex;
    }

    _createScleraTexture() {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#f5f7fa';
      ctx.fillRect(0, 0, 512, 256);

      const grad = ctx.createLinearGradient(0, 0, 512, 0);
      grad.addColorStop(0, 'rgba(235,165,165,0.24)');
      grad.addColorStop(0.5, 'rgba(255,255,255,0)');
      grad.addColorStop(1, 'rgba(235,165,165,0.24)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 256);

      ctx.strokeStyle = 'rgba(210, 85, 85, 0.13)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 28; i++) {
        ctx.beginPath();
        let x = Math.random() * 512;
        let y = 30 + Math.random() * 196;
        ctx.moveTo(x, y);
        for (let s = 0; s < 4; s++) {
          x += (Math.random() - 0.5) * 28;
          y += (Math.random() - 0.5) * 16;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.needsUpdate = true;
      return tex;
    }

    _createSkinTexture() {
      const W = 512, H = 512;
      const c = document.createElement('canvas');
      c.width = W; c.height = H;
      const ctx = c.getContext('2d');

      // Base warm dermatological skin tone
      ctx.fillStyle = '#e8b89a';
      ctx.fillRect(0, 0, W, H);

      // Mandibular teeth UV strip on left (u < 0.144) & right strip (u > 0.818): warm tooth enamel ivory
      ctx.fillStyle = '#f7f1e6';
      ctx.fillRect(0, 0, Math.round(0.144 * W), H);
      ctx.fillRect(Math.round(0.818 * W), 0, Math.round(0.182 * W), H);

      // Inner oral cavity UV region: deep pharyngeal maroon-shadow
      ctx.fillStyle = '#2d0b11';
      ctx.beginPath();
      ctx.ellipse(0.295 * W, 0.36 * H, 0.148 * W, 0.185 * H, -0.15, 0, Math.PI * 2);
      ctx.fill();

      // Subtle vascular cheek & nasal tip warmth
      const addGlow = (ux, vy, rx, ry, rgba) => {
        ctx.save();
        ctx.translate(ux * W, vy * H);
        ctx.scale(rx * W, ry * H);
        const g = ctx.createRadialGradient(0, 0, 0.1, 0, 0, 1.0);
        g.addColorStop(0, rgba);
        g.addColorStop(1, 'rgba(232,184,154,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      };
      addGlow(0.365, 0.735, 0.095, 0.068, 'rgba(222, 134, 122, 0.34)');
      addGlow(0.635, 0.735, 0.095, 0.068, 'rgba(222, 134, 122, 0.34)');
      addGlow(0.500, 0.738, 0.052, 0.042, 'rgba(220, 130, 118, 0.30)');

      // Natural soft rosy lip vermilion at (u=0.500, v=0.824)
      addGlow(0.500, 0.824, 0.064, 0.033, 'rgba(192, 98, 100, 0.85)');
      addGlow(0.500, 0.824, 0.048, 0.021, 'rgba(178, 84, 88, 0.55)');

      // Soft feathered natural espresso eyebrows along sculpted brow ridges (v ~ 0.578)
      const drawBrow = (dirSign) => {
        ctx.save();
        ctx.strokeStyle = 'rgba(64, 45, 35, 0.76)';
        ctx.lineCap = 'round';
        for (let s = -4; s <= 4; s++) {
          ctx.lineWidth = 3.2 - Math.abs(s) * 0.45;
          const yOff = s * 0.9;
          ctx.beginPath();
          ctx.moveTo((0.500 + dirSign * 0.036) * W, 0.583 * H + yOff);
          ctx.quadraticCurveTo(
            (0.500 + dirSign * 0.098) * W, 0.569 * H + yOff,
            (0.500 + dirSign * 0.158) * W, 0.585 * H + yOff
          );
          ctx.stroke();
        }
        ctx.restore();
      };
      drawBrow(-1);
      drawBrow(1);

      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.needsUpdate = true;
      return tex;
    }

    _buildPatient() {
      const ASSET = window.HUMAN_HEAD_ASSET;
      this.patientRoot = new THREE.Group();
      this.scene.add(this.patientRoot);
      this.skinMaterials = [];

      const skinTex = this._createSkinTexture();
      this.skinTex = skinTex;

      this.headMat = new THREE.MeshStandardMaterial({
        map: skinTex,
        vertexColors: true,
        color: 0xffffff,
        roughness: 0.52,
        metalness: 0.02,
        transparent: true,
        opacity: 1.0
      });
      this.skinMaterials.push(this.headMat);

      this.neckSkinMat = new THREE.MeshStandardMaterial({
        color: 0xdfb092,
        roughness: 0.56,
        metalness: 0.02,
        transparent: true,
        opacity: 1.0
      });
      this.skinMaterials.push(this.neckSkinMat);

      const scrubMat = new THREE.MeshStandardMaterial({
        color: 0x1d3b5c,
        roughness: 0.78,
        metalness: 0.04,
        transparent: true,
        opacity: 1.0
      });
      this.skinMaterials.push(scrubMat);

      // === TORSO & SHOULDERS (CN XI Trapezius Shrug) ===
      this.torsoGroup = new THREE.Group();
      this.torsoGroup.position.set(0, -1.78, -0.34);
      this.patientRoot.add(this.torsoGroup);

      const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.90, 1.08, 1.35, 32), scrubMat);
      chest.scale.set(1.38, 1.0, 0.62);
      chest.position.y = -0.36;
      this.torsoGroup.add(chest);

      // V-neck collar detail
      const collar = new THREE.Mesh(
        new THREE.TorusGeometry(0.46, 0.035, 10, 28),
        new THREE.MeshStandardMaterial({ color: 0x152c47, roughness: 0.8, transparent: true, opacity: 1 })
      );
      this.skinMaterials.push(collar.material);
      collar.rotation.x = Math.PI / 2 + 0.12;
      collar.position.set(0, 0.28, 0.08);
      this.torsoGroup.add(collar);

      this.rightShoulder = new THREE.Group();
      this.rightShoulder.position.set(-1.12, 0.14, 0.02);
      const rShMesh = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 20), scrubMat);
      rShMesh.scale.set(1.25, 0.74, 0.88);
      this.rightShoulder.add(rShMesh);
      this.rightTrapMat = new THREE.MeshStandardMaterial({ color: 0xd9aa8c, roughness: 0.58, transparent: true, opacity: 1 });
      this.skinMaterials.push(this.rightTrapMat);
      const rTrap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.26, 0.68, 16), this.rightTrapMat);
      rTrap.position.set(0.44, 0.16, -0.02);
      rTrap.rotation.z = -0.92;
      this.rightShoulder.add(rTrap);
      this.torsoGroup.add(this.rightShoulder);

      this.leftShoulder = new THREE.Group();
      this.leftShoulder.position.set(1.12, 0.14, 0.02);
      const lShMesh = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 20), scrubMat);
      lShMesh.scale.set(1.25, 0.74, 0.88);
      this.leftShoulder.add(lShMesh);
      this.leftTrapMat = new THREE.MeshStandardMaterial({ color: 0xd9aa8c, roughness: 0.58, transparent: true, opacity: 1 });
      this.skinMaterials.push(this.leftTrapMat);
      const lTrap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.26, 0.68, 16), this.leftTrapMat);
      lTrap.position.set(-0.44, 0.16, -0.02);
      lTrap.rotation.z = 0.92;
      this.leftShoulder.add(lTrap);
      this.torsoGroup.add(this.leftShoulder);

      // === ANATOMICAL NECK, LARYNX (SWALLOW) & SCM MUSCLES (CN XI) ===
      const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.50, 1.05, 32), this.neckSkinMat);
      neckMesh.position.set(0, -1.05, -0.32);
      this.patientRoot.add(neckMesh);

      this.larynxMesh = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), this.neckSkinMat);
      this.larynxMesh.scale.set(1.15, 0.85, 0.72);
      this.larynxMesh.position.set(0, -1.12, 0.11);
      this.patientRoot.add(this.larynxMesh);

      this.rightSCMMat = new THREE.MeshStandardMaterial({ color: 0xd6a687, roughness: 0.52, transparent: true, opacity: 1 });
      this.leftSCMMat = new THREE.MeshStandardMaterial({ color: 0xd6a687, roughness: 0.52, transparent: true, opacity: 1 });
      this.skinMaterials.push(this.rightSCMMat, this.leftSCMMat);

      this.rightSCM = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.072, 0.94, 14), this.rightSCMMat);
      this.rightSCM.position.set(-0.25, -1.04, -0.06);
      this.rightSCM.rotation.set(0.34, 0, -0.32);
      this.patientRoot.add(this.rightSCM);

      this.leftSCM = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.072, 0.94, 14), this.leftSCMMat);
      this.leftSCM.position.set(0.25, -1.04, -0.06);
      this.leftSCM.rotation.set(0.34, 0, 0.32);
      this.patientRoot.add(this.leftSCM);

      // === HEAD PIVOT GROUP (Sculpted Human Head + Blendshapes + Eyes + Oral Rig) ===
      this.headGroup = new THREE.Group();
      this.headGroup.position.set(0, 0.16, 0.18);
      this.patientRoot.add(this.headGroup);

      // Decode pure-numeric sculpted human head mesh + subsurface-scattered baked AO vertex colors
      const invScale = 1 / ASSET.posScale;
      const invUV = 1 / ASSET.uvScale;
      const headPosQ = ASSET.head.pos;
      const headUVQ = ASSET.head.uv;
      const headAO = ASSET.head.ao;
      const headInd = new Uint16Array(ASSET.head.ind);
      const vCount = ASSET.head.vCount;

      this.baseHeadPos = new Float32Array(vCount * 3);
      const workHeadPos = new Float32Array(vCount * 3);
      const headUV = new Float32Array(vCount * 2);
      const headColors = new Float32Array(vCount * 3);

      for (let i = 0; i < vCount * 3; i++) {
        const val = headPosQ[i] * invScale;
        this.baseHeadPos[i] = val;
        workHeadPos[i] = val;
      }
      for (let i = 0; i < vCount; i++) {
        const u = headUVQ[i * 2] * invUV;
        const v = headUVQ[i * 2 + 1] * invUV;
        headUV[i * 2] = u;
        headUV[i * 2 + 1] = v;

        const lum = headAO[i];
        if (u < 0.144) {
          // Lower teeth inside headGeo: clean shaded enamel
          const tf = THREE.MathUtils.clamp(lum / 218, 0.35, 1.06);
          headColors[i * 3] = tf;
          headColors[i * 3 + 1] = tf;
          headColors[i * 3 + 2] = tf;
        } else {
          // Subsurface-scattered skin AO (keeps nostrils, ears, philtrum & sockets warm & natural)
          const ao = THREE.MathUtils.clamp(lum / 168, 0.25, 1.16);
          headColors[i * 3] = Math.min(1.12, Math.pow(ao, 0.84));
          headColors[i * 3 + 1] = Math.min(1.10, Math.pow(ao, 0.98));
          headColors[i * 3 + 2] = Math.min(1.08, Math.pow(ao, 1.08));
        }
      }

      this.headGeo = new THREE.BufferGeometry();
      this.headGeo.setAttribute('position', new THREE.BufferAttribute(workHeadPos, 3));
      this.headGeo.setAttribute('uv', new THREE.BufferAttribute(headUV, 2));
      this.headGeo.setAttribute('color', new THREE.BufferAttribute(headColors, 3));
      this.headGeo.setIndex(new THREE.BufferAttribute(headInd, 1));
      this.headGeo.computeVertexNormals();

      this.headMesh = new THREE.Mesh(this.headGeo, this.headMat);
      this.headMesh.castShadow = true;
      this.headMesh.receiveShadow = true;
      this.headGroup.add(this.headMesh);

      // Decode sparse morph targets into fast typed Int16Arrays
      this.morphTargets = {};
      Object.keys(ASSET.morphs).forEach((name) => {
        this.morphTargets[name] = new Int16Array(ASSET.morphs[name]);
        this.weights[name] = 0;
      });
      this._invMorphScale = invScale;

      // Decode static sculpted maxillary (upper) dental arch
      const tPosQ = ASSET.teeth.pos;
      const tAO = ASSET.teeth.ao;
      const tInd = new Uint16Array(ASSET.teeth.ind);
      const tCount = ASSET.teeth.vCount;

      const workTeethPos = new Float32Array(tCount * 3);
      const teethColors = new Float32Array(tCount * 3);
      for (let i = 0; i < tCount * 3; i++) {
        workTeethPos[i] = tPosQ[i] * invScale;
      }
      for (let i = 0; i < tCount; i++) {
        const tf = THREE.MathUtils.clamp(tAO[i] / 218, 0.38, 1.05);
        teethColors[i * 3] = 0.97 * tf;
        teethColors[i * 3 + 1] = 0.95 * tf;
        teethColors[i * 3 + 2] = 0.90 * tf;
      }
      this.teethGeo = new THREE.BufferGeometry();
      this.teethGeo.setAttribute('position', new THREE.BufferAttribute(workTeethPos, 3));
      this.teethGeo.setAttribute('color', new THREE.BufferAttribute(teethColors, 3));
      this.teethGeo.setIndex(new THREE.BufferAttribute(tInd, 1));
      this.teethGeo.computeVertexNormals();

      this.teethMat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.22,
        metalness: 0.02,
        transparent: true,
        opacity: 1.0
      });
      this.skinMaterials.push(this.teethMat);
      this.teethMesh = new THREE.Mesh(this.teethGeo, this.teethMat);
      this.headGroup.add(this.teethMesh);

      // Subtle dynamic forehead wrinkle creases (fade in on brow raise!)
      this.rightWrinkles = this._createForeheadWrinkles(-1);
      this.leftWrinkles = this._createForeheadWrinkles(1);
      this.headGroup.add(this.rightWrinkles, this.leftWrinkles);

      // === EXACT SOCKET EYEBALLS, DYNAMIC PUPILS & 12 ORBITAL MUSCLES ===
      this.irisTex = this._createIrisTexture();
      this.scleraTex = this._createScleraTexture();

      const od = ASSET.eyeRightOD;
      const os = ASSET.eyeLeftOS;
      // Seat eyeballs cleanly behind the palpebral eyelid arc so ptosis, blinking & lid closure sweep in front of the cornea!
      const eyeR = ASSET.eyeRadius * 0.78;
      this.eyes = {
        right: this._buildEyeUnit('right', od[0], od[1], od[2] - 0.012, eyeR),
        left: this._buildEyeUnit('left', os[0], os[1], os[2] - 0.012, eyeR)
      };

      // === ILLUMINATED OROPHARYNX: SOFT PALATE, UVULA (IX/X) & TONGUE (XII) ===
      this._buildOropharynx();
      this._buildDermatomeMarkers();
    }

    _createForeheadWrinkles(sideSign) {
      const group = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({ color: 0x6b3e26, transparent: true, opacity: 0 });
      const rows = [
        { y: 0.62, z0: 0.588, z1: 0.542, z2: 0.448 },
        { y: 0.69, z0: 0.578, z1: 0.526, z2: 0.410 },
        { y: 0.76, z0: 0.562, z1: 0.502, z2: 0.348 }
      ];
      rows.forEach((r) => {
        const pts = [
          new THREE.Vector3(sideSign * 0.06, r.y, r.z0),
          new THREE.Vector3(sideSign * 0.25, r.y + 0.016, r.z1),
          new THREE.Vector3(sideSign * 0.44, r.y - 0.010, r.z2)
        ];
        const curve = new THREE.CatmullRomCurve3(pts);
        group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.0068, 6, false), mat));
      });
      group.userData.mat = mat;
      return group;
    }

    _buildEyeUnit(side, x, y, z, R) {
      const sideSign = side === 'left' ? 1 : -1;
      const socket = new THREE.Group();
      socket.position.set(x, y, z);
      this.headGroup.add(socket);

      const globeGroup = new THREE.Group();
      socket.add(globeGroup);

      const scleraGeo = new THREE.SphereGeometry(R, 36, 28);
      const sPos = scleraGeo.attributes.position;
      for (let i = 0; i < sPos.count; i++) {
        const sz = sPos.getZ(i);
        if (sz > R * 0.88) sPos.setZ(i, R * 0.88);
      }
      scleraGeo.computeVertexNormals();
      const scleraMat = new THREE.MeshStandardMaterial({
        map: this.scleraTex,
        roughness: 0.14,
        metalness: 0.02
      });
      globeGroup.add(new THREE.Mesh(scleraGeo, scleraMat));

      const iris = new THREE.Mesh(
        new THREE.CircleGeometry(R * 0.54, 40),
        new THREE.MeshStandardMaterial({ map: this.irisTex, roughness: 0.22, metalness: 0.04 })
      );
      iris.position.z = R * 0.888;
      globeGroup.add(iris);

      const pupil = new THREE.Mesh(
        new THREE.CircleGeometry(R * 0.225, 32),
        new THREE.MeshBasicMaterial({ color: 0x040609 })
      );
      pupil.position.z = R * 0.896;
      globeGroup.add(pupil);

      const cornea = new THREE.Mesh(
        new THREE.SphereGeometry(R * 0.66, 24, 16, 0, Math.PI * 2, 0, 0.80),
        new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          roughness: 0.03,
          metalness: 0.0,
          transparent: true,
          opacity: 0.20,
          clearcoat: 1.0,
          clearcoatRoughness: 0.02
        })
      );
      cornea.rotation.x = Math.PI / 2;
      cornea.position.z = R * 0.42;
      globeGroup.add(cornea);

      const torsionTick = new THREE.Mesh(
        new THREE.BoxGeometry(0.013, 0.050, 0.008),
        new THREE.MeshBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0 })
      );
      torsionTick.position.set(0, R * 0.41, R * 0.906);
      globeGroup.add(torsionTick);

      // === 3D ORBITAL EXTRAOCULAR MUSCLES + TROCHLEA + OPTIC CHIASM (X-Ray Layer) ===
      const orbitGroup = new THREE.Group();
      orbitGroup.visible = false;
      socket.add(orbitGroup);

      const rimRing = new THREE.Mesh(
        new THREE.TorusGeometry(R * 1.28, 0.007, 10, 36),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 })
      );
      rimRing.position.z = 0.05;
      orbitGroup.add(rimRing);

      const apex = new THREE.Vector3(-sideSign * 0.08, 0.01, -0.68);
      const apexMesh = new THREE.Mesh(
        new THREE.TorusGeometry(0.048, 0.010, 10, 20),
        new THREE.MeshStandardMaterial({ color: 0xcbd5e1, emissive: 0x334155, roughness: 0.4 })
      );
      apexMesh.position.copy(apex);
      orbitGroup.add(apexMesh);

      const opticCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-sideSign * 0.02, 0, -R),
        new THREE.Vector3(-sideSign * 0.05, 0.01, -0.45),
        apex,
        new THREE.Vector3(-sideSign * Math.abs(x), 0.01, -0.96)
      ]);
      const opticMat = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0x713f12,
        emissiveIntensity: 0.35,
        roughness: 0.4
      });
      orbitGroup.add(new THREE.Mesh(new THREE.TubeGeometry(opticCurve, 20, 0.024, 10, false), opticMat));

      const trochleaPos = new THREE.Vector3(-sideSign * 0.20, 0.21, 0.11);
      const trochleaMesh = new THREE.Mesh(
        new THREE.TorusGeometry(0.026, 0.008, 8, 16),
        new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0x9d174d, emissiveIntensity: 0.65 })
      );
      trochleaMesh.position.copy(trochleaPos);
      trochleaMesh.rotation.y = sideSign * 0.6;
      orbitGroup.add(trochleaMesh);

      const ioOrigin = new THREE.Vector3(-sideSign * 0.19, -0.20, 0.09);
      const insertions = {
        LR: new THREE.Vector3(sideSign * R * 0.98, 0, R * 0.24),
        MR: new THREE.Vector3(-sideSign * R * 0.98, 0, R * 0.26),
        SR: new THREE.Vector3(0, R * 0.98, R * 0.24),
        IR: new THREE.Vector3(0, -R * 0.98, R * 0.24),
        SO: new THREE.Vector3(sideSign * R * 0.42, R * 0.90, -R * 0.26),
        IO: new THREE.Vector3(sideSign * R * 0.58, -R * 0.72, -R * 0.36)
      };

      const muscleSpecs = {
        LR: { origin: apex, color: 0x38bdf8 },
        MR: { origin: apex, color: 0x22d3ee },
        SR: { origin: apex, color: 0x34d399 },
        IR: { origin: apex, color: 0xfbbf24 },
        SO: { origin: apex, via: trochleaPos, color: 0xf472b6 },
        IO: { origin: ioOrigin, color: 0xa78bfa }
      };

      const muscles = {};
      Object.keys(muscleSpecs).forEach((code) => {
        const spec = muscleSpecs[code];
        const mat = new THREE.MeshStandardMaterial({
          color: spec.color,
          emissive: spec.color,
          emissiveIntensity: 0.22,
          roughness: 0.38,
          metalness: 0.08
        });
        const seg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.022, 1, 10), mat);
        orbitGroup.add(seg1);
        let seg2 = null;
        if (spec.via) {
          seg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 1, 10), mat);
          orbitGroup.add(seg2);
        }
        muscles[code] = {
          code,
          mat,
          baseColor: new THREE.Color(spec.color),
          origin: spec.origin.clone(),
          via: spec.via ? spec.via.clone() : null,
          insertionLocal: insertions[code].clone(),
          seg1,
          seg2
        };
      });

      return {
        side,
        sideSign,
        socket,
        globeGroup,
        pupil,
        cornea,
        torsionTick,
        orbitGroup,
        opticMat,
        muscles
      };
    }

    _buildOropharynx() {
      // Exact open-mouth aperture in headGroup space when jawOpen=1.05:
      // Upper central incisors bottom edge: y = -0.459 (z = 0.529)
      // Lower central incisors top edge:    y = -0.754 (z = 0.33)
      // Oral window X: [-0.185 .. +0.185], Z: posterior wall at 0.285, tonsils at 0.32, soft palate & uvula at 0.365!
      this.oralInterior = new THREE.Group();
      this.oralInterior.visible = false;
      this.headGroup.add(this.oralInterior);

      // Procedural vascularized mucosal textures for posterior pharynx, soft palate, and tongue
      const pharCanvas = document.createElement('canvas');
      pharCanvas.width = 256; pharCanvas.height = 256;
      const pctx = pharCanvas.getContext('2d');
      const pgrad = pctx.createRadialGradient(128, 128, 18, 128, 128, 128);
      pgrad.addColorStop(0, '#881d2c');
      pgrad.addColorStop(0.68, '#5c111c');
      pgrad.addColorStop(1, '#2b060c');
      pctx.fillStyle = pgrad;
      pctx.fillRect(0, 0, 256, 256);
      pctx.strokeStyle = 'rgba(244, 114, 130, 0.16)';
      pctx.lineWidth = 1.4;
      for (let i = 0; i < 22; i++) {
        pctx.beginPath();
        const x = 30 + Math.random() * 196;
        pctx.moveTo(x, 20 + Math.random() * 60);
        pctx.quadraticCurveTo(x + (Math.random() - 0.5) * 18, 128, x + (Math.random() - 0.5) * 14, 230);
        pctx.stroke();
      }
      const pharTex = new THREE.CanvasTexture(pharCanvas);
      pharTex.encoding = THREE.sRGBEncoding;

      // 1) Posterior Pharyngeal Wall
      const throatWall = new THREE.Mesh(
        new THREE.CircleGeometry(0.22, 32),
        new THREE.MeshStandardMaterial({ map: pharTex, roughness: 0.30, metalness: 0.02 })
      );
      throatWall.position.set(0, -0.59, 0.285);
      this.oralInterior.add(throatWall);

      // 2) Bilateral Palatine Tonsils & Posterior Palatopharyngeal Pillars
      const tonsilMat = new THREE.MeshStandardMaterial({
        color: 0xd95b70,
        emissive: 0x3b0a14,
        emissiveIntensity: 0.22,
        roughness: 0.36
      });
      const tonsilGeo = new THREE.SphereGeometry(0.034, 14, 12);
      tonsilGeo.scale(0.72, 1.45, 0.65);
      this.tonsilRight = new THREE.Mesh(tonsilGeo, tonsilMat);
      this.tonsilRight.position.set(-0.145, -0.60, 0.322);
      this.tonsilLeft = new THREE.Mesh(tonsilGeo, tonsilMat);
      this.tonsilLeft.position.set(0.145, -0.60, 0.322);
      this.oralInterior.add(this.tonsilRight, this.tonsilLeft);

      // 3) Continuous Deformable Soft Palate Velum Curtain Mesh + Mucosal Arch Rim
      const palCanvas = document.createElement('canvas');
      palCanvas.width = 256; palCanvas.height = 128;
      const vctx = palCanvas.getContext('2d');
      const vgrad = vctx.createLinearGradient(0, 0, 0, 128);
      vgrad.addColorStop(0, '#d95d70');
      vgrad.addColorStop(0.65, '#ef798a');
      vgrad.addColorStop(1, '#f68d9c');
      vctx.fillStyle = vgrad;
      vctx.fillRect(0, 0, 256, 128);
      // Median palatal raphe line
      vctx.strokeStyle = 'rgba(255, 228, 232, 0.38)';
      vctx.lineWidth = 3;
      vctx.beginPath(); vctx.moveTo(128, 0); vctx.lineTo(128, 128); vctx.stroke();
      const palTex = new THREE.CanvasTexture(palCanvas);
      palTex.encoding = THREE.sRGBEncoding;

      this.palateMat = new THREE.MeshPhysicalMaterial({
        map: palTex,
        roughness: 0.24,
        metalness: 0.01,
        clearcoat: 0.55,
        clearcoatRoughness: 0.18,
        side: THREE.DoubleSide
      });

      this._palCols = 36;
      this._palRows = 12;
      this.palateCurtainGeo = new THREE.PlaneGeometry(0.37, 0.22, this._palCols, this._palRows);
      this.palateCurtainMesh = new THREE.Mesh(this.palateCurtainGeo, this.palateMat);
      this.oralInterior.add(this.palateCurtainMesh);

      // Rounded glistening anterior faucial arch rim along the free lower margin of the soft palate
      this._archPtsR = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
      this._archPtsL = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
      this._archCurveR = new THREE.CatmullRomCurve3(this._archPtsR);
      this._archCurveL = new THREE.CatmullRomCurve3(this._archPtsL);
      this._updatePalateGeometry(-0.542, -0.542, 0, true);

      // 4) Sculpted Pendulous Fleshy Uvula (hangs from exact midline raphe of soft palate!)
      this.uvulaPivot = new THREE.Group();
      this.uvulaPivot.position.set(0, -0.548, 0.368);
      const uvulaMat = new THREE.MeshPhysicalMaterial({
        color: 0xf47c8e,
        emissive: 0x59101e,
        emissiveIntensity: 0.24,
        roughness: 0.22,
        clearcoat: 0.65,
        clearcoatRoughness: 0.15
      });
      const uvulaGeo = new THREE.SphereGeometry(0.022, 18, 16);
      const uPos = uvulaGeo.attributes.position;
      for (let i = 0; i < uPos.count; i++) {
        let ux = uPos.getX(i), uy = uPos.getY(i), uz = uPos.getZ(i);
        // Stretch into natural teardrop/conical uvula hanging from y=0 down to y=-0.088
        const normY = (uy / 0.022); // -1..+1
        const widthScale = 0.88 + 0.20 * (1 - normY) * 0.5;
        ux *= widthScale;
        uz *= 0.82;
        uy = (normY - 0.92) * 0.044;
        uPos.setXYZ(i, ux, uy, uz);
      }
      uvulaGeo.computeVertexNormals();
      this.uvulaDrop = new THREE.Mesh(uvulaGeo, uvulaMat);
      this.oralInterior.add(this.uvulaPivot);
      this.uvulaPivot.add(this.uvulaDrop);

      // 5) Sculpted 3D Tongue on Mouth Floor (depresses during "Ahh", protrudes & deviates in CN XII!)
      const tngCanvas = document.createElement('canvas');
      tngCanvas.width = 256; tngCanvas.height = 256;
      const tctx = tngCanvas.getContext('2d');
      tctx.fillStyle = '#dc6475';
      tctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 600; i++) {
        tctx.fillStyle = i % 2 === 0 ? 'rgba(252, 185, 196, 0.22)' : 'rgba(159, 42, 62, 0.18)';
        tctx.fillRect(Math.random() * 256, Math.random() * 256, 2.5, 2.5);
      }
      tctx.strokeStyle = 'rgba(136, 30, 49, 0.55)';
      tctx.lineWidth = 5;
      tctx.beginPath(); tctx.moveTo(128, 25); tctx.lineTo(128, 240); tctx.stroke();
      const tngTex = new THREE.CanvasTexture(tngCanvas);
      tngTex.encoding = THREE.sRGBEncoding;

      this.tonguePivot = new THREE.Group();
      this.tonguePivot.position.set(0, -0.71, 0.28);
      const tongueMat = new THREE.MeshPhysicalMaterial({
        map: tngTex,
        roughness: 0.34,
        clearcoat: 0.35,
        clearcoatRoughness: 0.28
      });
      const tongueGeo = new THREE.SphereGeometry(0.132, 28, 20);
      tongueGeo.scale(1.06, 0.34, 1.85);
      this.tongueGeo = tongueGeo;
      this.baseTonguePos = new Float32Array(tongueGeo.attributes.position.array);
      this.tongueMesh = new THREE.Mesh(tongueGeo, tongueMat);
      this.tongueMesh.position.set(0, 0, 0.06);
      this.tonguePivot.add(this.tongueMesh);
      this.oralInterior.add(this.tonguePivot);

      this._curArchR = -0.542;
      this._curArchL = -0.542;
      this._curRapheShift = 0;
    }

    // Evaluates the lower arched free border of the soft palate at horizontal coord x in [-0.185, +0.185]
    _evalPalateBorderY(x, archY_R, archY_L, rapheShiftX) {
      // Shift midline raphe toward intact side in CN X palsy
      const shiftedX = x - rapheShiftX * (1 - Math.min(1, Math.abs(x) / 0.175));
      const pillarBaseY = -0.685;
      if (shiftedX < 0) {
        // Patient's RIGHT faucial arch (-X, screen left)
        const t = THREE.MathUtils.clamp(-shiftedX / 0.175, 0, 1);
        const dome = Math.sin(Math.pow(t, 0.72) * Math.PI);
        const notch = Math.exp(-Math.pow(shiftedX / 0.028, 2)) * 0.024;
        return THREE.MathUtils.lerp(archY_R - 0.012, pillarBaseY, Math.pow(t, 2.3)) + dome * 0.026 - notch;
      } else {
        // Patient's LEFT faucial arch (+X, screen right)
        const t = THREE.MathUtils.clamp(shiftedX / 0.175, 0, 1);
        const dome = Math.sin(Math.pow(t, 0.72) * Math.PI);
        const notch = Math.exp(-Math.pow(shiftedX / 0.028, 2)) * 0.024;
        return THREE.MathUtils.lerp(archY_L - 0.012, pillarBaseY, Math.pow(t, 2.3)) + dome * 0.026 - notch;
      }
    }

    _updatePalateGeometry(archY_R, archY_L, rapheShiftX, initMeshes = false) {
      const cols = this._palCols;
      const rows = this._palRows;
      const posAttr = this.palateCurtainGeo.attributes.position;
      const topRoofY = -0.405; // Tucked cleanly behind upper teeth above incisor line (-0.459)

      let idx = 0;
      for (let r = 0; r <= rows; r++) {
        const vFrac = r / rows; // 0 = top hard-palate attachment, 1 = lower arched free margin
        for (let c = 0; c <= cols; c++) {
          const uFrac = c / cols;
          const x = (uFrac - 0.5) * 0.37;
          const bottomY = this._evalPalateBorderY(x, archY_R, archY_L, rapheShiftX);
          const y = THREE.MathUtils.lerp(topRoofY, bottomY, vFrac);
          // Vault curves gently forward at the top behind upper incisors and slightly deeper at the pillars
          const z = 0.395 - vFrac * 0.030 - Math.pow(Math.abs(x) / 0.185, 2) * 0.028;
          posAttr.setXYZ(idx, x, y, z);
          idx++;
        }
      }
      posAttr.needsUpdate = true;
      this.palateCurtainGeo.computeVertexNormals();

      // Update rounded glistening anterior faucial pillar rims
      const xsR = [-0.172, -0.115, -0.055, rapheShiftX - 0.014];
      const xsL = [rapheShiftX + 0.014, 0.055, 0.115, 0.172];
      for (let i = 0; i < 4; i++) {
        const xr = xsR[i], xl = xsL[i];
        this._archPtsR[i].set(xr, this._evalPalateBorderY(xr, archY_R, archY_L, rapheShiftX), 0.368 - Math.pow(Math.abs(xr) / 0.185, 2) * 0.025);
        this._archPtsL[i].set(xl, this._evalPalateBorderY(xl, archY_R, archY_L, rapheShiftX), 0.368 - Math.pow(Math.abs(xl) / 0.185, 2) * 0.025);
      }

      if (initMeshes) {
        this.palateRimR = new THREE.Mesh(new THREE.TubeGeometry(this._archCurveR, 16, 0.011, 8, false), this.palateMat);
        this.palateRimL = new THREE.Mesh(new THREE.TubeGeometry(this._archCurveL, 16, 0.011, 8, false), this.palateMat);
        this.oralInterior.add(this.palateRimR, this.palateRimL);
      } else {
        this._updateRimTube(this.palateRimR, this._archCurveR, 16, 8, 0.011);
        this._updateRimTube(this.palateRimL, this._archCurveL, 16, 8, 0.011);
      }
    }

    _updateRimTube(mesh, curve, tubSegs, radSegs, radius) {
      const frames = curve.computeFrenetFrames(tubSegs, false);
      const posAttr = mesh.geometry.attributes.position;
      const normAttr = mesh.geometry.attributes.normal;
      const P = new THREE.Vector3(), N = new THREE.Vector3();
      let idx = 0;
      for (let i = 0; i <= tubSegs; i++) {
        curve.getPointAt(i / tubSegs, P);
        const normal = frames.normals[i], binormal = frames.binormals[i];
        for (let j = 0; j <= radSegs; j++) {
          const v = (j / radSegs) * Math.PI * 2;
          const sin = Math.sin(v), cos = -Math.cos(v);
          N.set(cos * normal.x + sin * binormal.x, cos * normal.y + sin * binormal.y, cos * normal.z + sin * binormal.z).normalize();
          posAttr.setXYZ(idx, P.x + radius * N.x, P.y + radius * N.y, P.z + radius * N.z);
          normAttr.setXYZ(idx, N.x, N.y, N.z);
          idx++;
        }
      }
      posAttr.needsUpdate = true;
      normAttr.needsUpdate = true;
    }

    _buildDermatomeMarkers() {
      this.dermatomeGroup = new THREE.Group();
      this.dermatomeGroup.visible = false;
      this.headGroup.add(this.dermatomeGroup);

      const zones = [
        { id: 'V1_R', pos: [-0.30, 0.66, 0.62], color: 0x38bdf8 },
        { id: 'V1_L', pos: [0.30, 0.66, 0.62], color: 0x38bdf8 },
        { id: 'V2_R', pos: [-0.42, -0.04, 0.64], color: 0x34d399 },
        { id: 'V2_L', pos: [0.42, -0.04, 0.64], color: 0x34d399 },
        { id: 'V3_R', pos: [-0.34, -0.56, 0.60], color: 0xfbbf24 },
        { id: 'V3_L', pos: [0.34, -0.56, 0.60], color: 0xfbbf24 }
      ];

      zones.forEach((z) => {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.052, 0.078, 24),
          new THREE.MeshBasicMaterial({ color: z.color, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
        );
        ring.position.set(z.pos[0], z.pos[1], z.pos[2]);
        ring.lookAt(z.pos[0] * 2.2, z.pos[1] * 1.3, z.pos[2] + 1.5);
        this.dermatomeGroup.add(ring);
      });
    }

    _buildTools() {
      // 1) Examiner Fixation Target
      this.fingerGroup = new THREE.Group();
      const rod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.013, 0.018, 0.56, 14),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.5, roughness: 0.3 })
      );
      rod.position.y = -0.30;
      const tip = new THREE.Mesh(
        new THREE.SphereGeometry(0.044, 20, 16),
        new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.45, roughness: 0.2 })
      );
      const halo = new THREE.Mesh(
        new THREE.RingGeometry(0.058, 0.070, 24),
        new THREE.MeshBasicMaterial({ color: 0xfca5a5, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
      );
      this.fingerGroup.add(rod, tip, halo);
      this.fingerGroup.position.set(0, 0.42, 2.25);
      this.scene.add(this.fingerGroup);

      // 2) Medical Penlight (FIXED ORIENTATION: Object3D.lookAt points LOCAL +Z toward the eye!)
      // Handle extends BACKWARD along -Z; LED bulb sits at z = 0; Light beam spreads FORWARD along +Z!
      this.penlightGroup = new THREE.Group();
      const barrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.026, 0.030, 0.62, 20),
        new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.78, roughness: 0.24 })
      );
      barrel.rotation.x = Math.PI / 2;
      barrel.position.z = -0.32; // Extends from z=-0.01 backward to z=-0.63 (away from eye!)

      const bezel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.031, 0.027, 0.05, 20),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.88, roughness: 0.18 })
      );
      bezel.rotation.x = Math.PI / 2;
      bezel.position.z = -0.01;

      const clip = new THREE.Mesh(
        new THREE.BoxGeometry(0.008, 0.012, 0.24),
        new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.2 })
      );
      clip.position.set(0, 0.033, -0.42);

      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.024, 16, 12),
        new THREE.MeshBasicMaterial({ color: 0xfef9c3 })
      );
      bulb.position.z = 0.015; // Front emitter tip facing +Z!

      // ConeGeometry(radius, height): apex is at local +Y (+height/2), wide base is at -Y (-height/2).
      // Rotating around X by -PI/2 maps +Y (apex) -> -Z, and -Y (wide base) -> +Z!
      // Shifting z by +height/2 puts the narrow apex at z = 0.015 (on the bulb!) and wide beam at z = +0.98 (on the eye!).
      const coneH = 0.96;
      const beamCone = new THREE.Mesh(
        new THREE.ConeGeometry(0.20, coneH, 28, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0xfef08a,
          transparent: true,
          opacity: 0.15,
          side: THREE.DoubleSide,
          depthWrite: false
        })
      );
      beamCone.rotation.x = -Math.PI / 2;
      beamCone.position.z = 0.015 + coneH * 0.5;
      this.penlightBeam = beamCone;

      this.penlightGroup.add(barrel, bezel, clip, bulb, beamCone);
      this.penlightGroup.visible = false;
      this.scene.add(this.penlightGroup);

      // 3) 3D Spielmann Translucent Ophthalmic Occluder Paddle
      this.occluderGroup = new THREE.Group();
      const occDisc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.23, 0.23, 0.014, 32),
        new THREE.MeshPhysicalMaterial({
          color: 0x0f172a,
          roughness: 0.22,
          metalness: 0.05,
          transparent: true,
          opacity: 0.76
        })
      );
      occDisc.rotation.x = Math.PI / 2;
      const occRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.23, 0.011, 10, 32),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35, metalness: 0.3 })
      );
      const occHandle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.016, 0.022, 0.58, 12),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.2 })
      );
      occHandle.position.y = -0.48;
      this.occluderGroup.add(occDisc, occRim, occHandle);
      this.occluderGroup.visible = false;
      this.scene.add(this.occluderGroup);

      // 4) Cotton Wisp (Corneal Reflex)
      this.cottonGroup = new THREE.Group();
      const stick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.008, 0.48, 8),
        new THREE.MeshStandardMaterial({ color: 0xd6b588 })
      );
      stick.rotation.z = Math.PI / 2;
      stick.position.x = 0.24;
      const wisp = new THREE.Mesh(
        new THREE.SphereGeometry(0.032, 12, 10),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 })
      );
      wisp.scale.set(1.4, 0.7, 0.7);
      this.cottonGroup.add(stick, wisp);
      this.cottonGroup.visible = false;
      this.scene.add(this.cottonGroup);

      // 5) 512 Hz Clinical Tuning Fork
      this.forkGroup = new THREE.Group();
      const alloyMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.88, roughness: 0.16 });
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.22, 12), alloyMat);
      stem.position.y = -0.14;
      const baseFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.025, 14), alloyMat);
      baseFoot.position.y = -0.25;
      const bridgeBar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.022), alloyMat);
      bridgeBar.position.y = -0.02;
      this.forkTineL = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.30, 10), alloyMat);
      this.forkTineL.position.set(-0.045, 0.14, 0);
      this.forkTineR = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.30, 10), alloyMat);
      this.forkTineR.position.set(0.045, 0.14, 0);
      const waveRing = new THREE.Mesh(
        new THREE.RingGeometry(0.08, 0.10, 24),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
      );
      waveRing.position.y = 0.22;
      this.forkWaveRing = waveRing;
      this.forkGroup.add(stem, baseFoot, bridgeBar, this.forkTineL, this.forkTineR, waveRing);
      this.forkGroup.visible = false;
      this.headGroup.add(this.forkGroup);

      // 6) Taylor Reflex Hammer (CN V3 Jaw Jerk Reflex)
      this.hammerGroup = new THREE.Group();
      const hHandle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.011, 0.014, 0.52, 12),
        alloyMat
      );
      hHandle.position.y = -0.26;
      const hHead = new THREE.Mesh(
        new THREE.ConeGeometry(0.065, 0.16, 4),
        new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.45 })
      );
      hHead.rotation.z = Math.PI / 2;
      hHead.position.set(0.06, 0, 0);
      this.hammerGroup.add(hHandle, hHead);
      this.hammerGroup.visible = false;
      this.headGroup.add(this.hammerGroup);

      // 7) Posterior Pharyngeal Applicator Swab (CN IX / X Gag Reflex)
      this.gagSwabGroup = new THREE.Group();
      const swabStick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.008, 0.65, 10),
        new THREE.MeshStandardMaterial({ color: 0xd6b588 })
      );
      swabStick.rotation.x = Math.PI / 2;
      swabStick.position.z = 0.32;
      const swabTip = new THREE.Mesh(
        new THREE.SphereGeometry(0.022, 12, 10),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 })
      );
      this.gagSwabGroup.add(swabStick, swabTip);
      this.gagSwabGroup.visible = false;
      this.headGroup.add(this.gagSwabGroup);
    }

    _bindEvents() {
      const dom = this.renderer.domElement;

      const getNormCoords = (e) => {
        const rect = dom.getBoundingClientRect();
        const cx = e.touches ? e.touches[0].clientX : e.clientX;
        const cy = e.touches ? e.touches[0].clientY : e.clientY;
        const nx = ((cx - rect.left) / rect.width) * 2 - 1;
        const ny = -(((cy - rect.top) / rect.height) * 2 - 1);
        return { cx, cy, nx, ny };
      };

      const onDown = (e) => {
        this.isPointerDown = true;
        this.isRightDrag = e.button === 2 || e.shiftKey || this.activeTool === 'orbit';
        const p = getNormCoords(e);
        this.lastPointer = { x: p.cx, y: p.cy };
        if (!this.isRightDrag) this._applyToolPointer(p.nx, p.ny, true);
      };

      const onMove = (e) => {
        const p = getNormCoords(e);
        if (!this.isPointerDown) return;
        if (this.isRightDrag) {
          const dx = p.cx - this.lastPointer.x;
          const dy = p.cy - this.lastPointer.y;
          this.desiredCam.theta -= dx * 0.007;
          this.desiredCam.phi = THREE.MathUtils.clamp(this.desiredCam.phi - dy * 0.007, 0.55, 2.35);
        } else {
          this._applyToolPointer(p.nx, p.ny, false);
        }
        this.lastPointer = { x: p.cx, y: p.cy };
      };

      const onUp = () => {
        this.isPointerDown = false;
        this.isRightDrag = false;
      };

      dom.addEventListener('mousedown', onDown);
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
      dom.addEventListener('contextmenu', (e) => e.preventDefault());

      dom.addEventListener('touchstart', (e) => { e.preventDefault(); onDown(e); }, { passive: false });
      dom.addEventListener('touchmove', (e) => { e.preventDefault(); onMove(e); }, { passive: false });
      window.addEventListener('touchend', onUp);

      dom.addEventListener('wheel', (e) => {
        e.preventDefault();
        this.desiredCam.radius = THREE.MathUtils.clamp(this.desiredCam.radius + e.deltaY * 0.0025, 1.85, 6.8);
      }, { passive: false });

      window.addEventListener('resize', () => this.resize());
    }

    _applyToolPointer(nx, ny, isClick) {
      if (this.activeTool === 'finger') {
        this.autoHActive = false;
        this.sustainedUpgazeDemo = false;
        this.targetGaze.x = THREE.MathUtils.clamp(nx * 1.35, -1, 1);
        this.targetGaze.y = THREE.MathUtils.clamp(ny * 1.35, -1, 1);
        this.targetGaze.convergence = 0;
      } else if (this.activeTool === 'penlight') {
        this.swingActive = false;
        this.penlightOn = true;
        if (nx < -0.06) this.penlightSide = 'right';
        else if (nx > 0.06) this.penlightSide = 'left';
        else this.penlightSide = null;
        this.penlightOffset.set(THREE.MathUtils.clamp(nx * 0.9, -0.7, 0.7), THREE.MathUtils.clamp(ny * 0.5, -0.35, 0.45));
      } else if (this.activeTool === 'occluder') {
        this.altCoverActive = false;
        const picked = nx < -0.06 ? 'right' : (nx > 0.06 ? 'left' : null);
        if (isClick && picked && this.occludedSide === picked) {
          this.occludedSide = null;
        } else {
          this.occludedSide = picked;
        }
      }
    }

    resize() {
      const w = this.container.clientWidth || 800;
      const h = this.container.clientHeight || 600;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    }

    // === PUBLIC CONTROLS API ===
    setPathology(pathologyState) {
      this.pathology = Object.assign({}, pathologyState || {});
      this.targetHeadTiltDeg = this.pathology.defaultHeadTilt || 0;
      this.liftRightLid = false;
      this.liftLeftLid = false;
      this.occludedSide = null;
      this.altCoverActive = false;
      this.upgazeFatigueAmount = 0;
      this.coganTwitchTimer = 0;
      this.sustainedUpgazeDemo = false;
      this.hitAnim.active = false;
      this.resetManeuvers();
    }

    setTool(tool) {
      this.activeTool = tool;
      this.fingerGroup.visible = (tool === 'finger' || tool === 'occluder');
      this.penlightGroup.visible = (tool === 'penlight');
      if (tool !== 'penlight') {
        this.penlightOn = false;
        this.penlightSide = null;
        this.swingActive = false;
      } else {
        this.penlightOn = true;
        if (!this.penlightSide) this.penlightSide = 'right';
      }
      if (tool !== 'occluder') {
        this.altCoverActive = false;
        this.occludedSide = null;
        this.occluderGroup.visible = false;
      } else if (!this.occludedSide) {
        this.occludedSide = 'right';
      }
    }

    setOccludedEye(side) {
      this.setTool('occluder');
      this.altCoverActive = false;
      this.occludedSide = side;
    }

    startAlternateCover() {
      if (this.altCoverActive) {
        this.stopAlternateCover();
        return false;
      }
      this.setCameraPreset('eyes');
      this.setTool('occluder');
      this.altCoverActive = true;
      this.altCoverTimer = 0;
      this.occludedSide = 'right';
      return true;
    }

    stopAlternateCover() {
      this.altCoverActive = false;
      this.occludedSide = null;
      this.occluderGroup.visible = false;
    }

    startSustainedUpgazeTest() {
      this.setCameraPreset('eyes');
      this.setTool('finger');
      this.autoHActive = false;
      this.sustainedUpgazeDemo = true;
      this.sustainedUpgazeTimer = 0;
      this.upgazeFatigueAmount = 0;
      this.targetGaze = { x: 0, y: 0.92, convergence: 0 };
    }

    triggerHeadImpulse(side) {
      this.setCameraPreset('eyes');
      this.setTool('finger');
      this.autoHActive = false;
      this.sustainedUpgazeDemo = false;
      this.targetGaze = { x: 0, y: 0, convergence: 0 };

      const p = this.pathology;
      const isBrokenVOR = (side === 'right' && p.rightVestibularNeuritis) ||
                          (side === 'left' && p.leftVestibularNeuritis);

      this.hitAnim = {
        active: true,
        side,
        t: 0,
        brokenVOR: !!isBrokenVOR,
        lastResult: isBrokenVOR ? `positive_${side}` : `normal_${side}`
      };
      return isBrokenVOR;
    }

    triggerTuningFork() {
      this.setCameraPreset('front');
      this.forkAnim = { active: true, t: 0 };
    }

    setXRay(enabled) {
      this.xrayMode = !!enabled;
      this.eyes.right.orbitGroup.visible = this.xrayMode;
      this.eyes.left.orbitGroup.visible = this.xrayMode;
      this.eyes.right.torsionTick.material.opacity = this.xrayMode ? 0.95 : 0;
      this.eyes.left.torsionTick.material.opacity = this.xrayMode ? 0.95 : 0;
      this.headMat.map = this.xrayMode ? null : this.skinTex;
      this.headMat.color.setHex(this.xrayMode ? 0x93c5fd : 0xffffff);
      this.headMat.needsUpdate = true;
    }

    setLiftLid(side, lift) {
      if (side === 'right') this.liftRightLid = !!lift;
      if (side === 'left') this.liftLeftLid = !!lift;
    }

    setHeadTilt(deg) {
      this.targetHeadTiltDeg = THREE.MathUtils.clamp(deg, -28, 28);
    }

    setShowDermatomes(show) {
      this.showDermatomes = !!show;
      this.dermatomeGroup.visible = this.showDermatomes;
    }

    setGaze(x, y, convergence = 0) {
      this.autoHActive = false;
      this.sustainedUpgazeDemo = false;
      if (this.pathology.myastheniaGravis && Math.abs(y) < 0.15 && Math.abs(this.targetGaze.y) > 0.55) {
        this.coganTwitchTimer = 0.55;
      }
      this.targetGaze = { x, y, convergence };
      if (this.activeTool !== 'finger' && this.activeTool !== 'occluder') this.setTool('finger');
    }

    startAutoHTest() {
      this.setTool('finger');
      this.autoHActive = true;
      this.sustainedUpgazeDemo = false;
      this.autoHT = 0;
      this.targetGaze.convergence = 0;
    }

    stopAutoHTest() {
      this.autoHActive = false;
    }

    triggerConvergence() {
      this.setTool('finger');
      this.autoHActive = false;
      this.sustainedUpgazeDemo = false;
      this.targetGaze = { x: 0, y: -0.06, convergence: 1.0 };
    }

    startSwingingFlashlight() {
      this.setTool('penlight');
      this.setCameraPreset('eyes');
      this.penlightOn = true;
      this.swingActive = true;
      this.swingTimer = 0;
    }

    setCameraPreset(preset) {
      this.activeCamPreset = preset;
      if (preset === 'front') {
        this.desiredCam = { theta: 0, phi: Math.PI / 2 - 0.03, radius: 4.55, target: new THREE.Vector3(0, 0.14, 0) };
      } else if (preset === 'eyes') {
        this.desiredCam = { theta: 0, phi: Math.PI / 2 - 0.02, radius: 2.32, target: new THREE.Vector3(0, 0.41, 0.42) };
      } else if (preset === 'xray') {
        this.setXRay(true);
        this.desiredCam = { theta: 0.36, phi: Math.PI / 2 - 0.20, radius: 2.75, target: new THREE.Vector3(0, 0.40, 0.12) };
      } else if (preset === 'mouth') {
        // Angle slightly upward (+4.2 deg) directly into the wide-open oral cavity under the upper incisor tips!
        this.desiredCam = { theta: 0, phi: Math.PI / 2 + 0.072, radius: 1.74, target: new THREE.Vector3(0, -0.43, 0.52) };
      } else if (preset === 'neck') {
        this.desiredCam = { theta: 0, phi: Math.PI / 2 + 0.05, radius: 4.95, target: new THREE.Vector3(0, -0.58, -0.10) };
      }
      if (preset !== 'mouth' && this.maneuver.tongueOut === 0 && this.maneuver.sayAhh <= 0.26) {
        this.maneuver.jawOpen = 0;
        this.maneuver.sayAhh = 0;
      }
    }

    resetManeuvers() {
      if (this._ahhDelayTimer) { clearTimeout(this._ahhDelayTimer); this._ahhDelayTimer = null; }
      this.maneuver.raiseBrows = 0;
      this.maneuver.squeezeEyes = 0;
      this.maneuver.smile = 0;
      this.maneuver.cheekPuff = 0;
      this.maneuver.jawClench = 0;
      this.maneuver.jawOpen = 0;
      this.maneuver.sayAhh = 0;
      this.maneuver.tongueOut = 0;
      this.maneuver.tonguePushSide = null;
      this.maneuver.shrug = 0;
      this.targetHeadYawDeg = 0;
      this.targetHeadPitchDeg = 0;
      this.saccadeActive = false;
      this.cottonGroup.visible = false;
      this.cornealAnim.active = false;
      this.forkGroup.visible = false;
      this.forkAnim.active = false;
      this.hammerGroup.visible = false;
      this.jawJerkAnim.active = false;
      this.gagSwabGroup.visible = false;
      this.gagAnim.active = false;
      this.smellAnim.active = false;
      this.dixHallpikeAnim.active = false;
      this.swallowAnim.active = false;
    }

    startSaccadesTest() {
      this.setCameraPreset('eyes');
      this.setTool('finger');
      this.autoHActive = false;
      this.sustainedUpgazeDemo = false;
      this.saccadeActive = !this.saccadeActive;
      this.saccadeTimer = 0;
      return this.saccadeActive;
    }

    triggerManeuver(name) {
      this.resetManeuvers();
      if (name === 'smell') {
        this.setCameraPreset('front');
        this.smellAnim = { active: true, t: 0 };
      } else if (name === 'raise_brows') {
        this.setCameraPreset('front');
        this.maneuver.raiseBrows = 1;
      } else if (name === 'close_eyes') {
        this.setCameraPreset('eyes');
        this.maneuver.squeezeEyes = 1;
      } else if (name === 'puff_cheeks') {
        this.setCameraPreset('front');
        this.maneuver.cheekPuff = 1;
      } else if (name === 'smile_test') {
        this.setCameraPreset('front');
        this.maneuver.smile = 1;
      } else if (name === 'jaw_clench') {
        this.setCameraPreset('front');
        this.maneuver.jawClench = 1;
      } else if (name === 'jaw_jerk') {
        this.setCameraPreset('front');
        this.jawJerkAnim = { active: true, t: 0 };
      } else if (name === 'jaw_open') {
        this.setCameraPreset('mouth');
        this.maneuver.jawOpen = 1.02;
      } else if (name === 'say_ahh') {
        this.setCameraPreset('mouth');
        this.maneuver.jawOpen = 1.08;
        if ((this.weights.jawOpen || 0) < 0.5) {
          this.maneuver.sayAhh = 0;
          if (this._ahhDelayTimer) clearTimeout(this._ahhDelayTimer);
          this._ahhDelayTimer = setTimeout(() => { this.maneuver.sayAhh = 1; }, 220);
        } else {
          this.maneuver.sayAhh = 1;
        }
      } else if (name === 'gag_right' || name === 'gag_left') {
        this.setCameraPreset('mouth');
        this.maneuver.jawOpen = 1.08;
        this.gagAnim = { active: true, side: name === 'gag_right' ? 'right' : 'left', t: 0 };
      } else if (name === 'swallow') {
        this.setCameraPreset('neck');
        this.swallowAnim = { active: true, t: 0 };
      } else if (name === 'dix_right' || name === 'dix_left') {
        this.setCameraPreset('eyes');
        this.dixHallpikeAnim = { active: true, side: name === 'dix_right' ? 'right' : 'left', t: 0 };
      } else if (name === 'tongue_out') {
        this.setCameraPreset('mouth');
        this.maneuver.jawOpen = 1.02;
        this.maneuver.tongueOut = 1;
      } else if (name === 'tongue_push_right' || name === 'tongue_push_left') {
        this.setCameraPreset('front');
        this.maneuver.tonguePushSide = name === 'tongue_push_right' ? 'right' : 'left';
      } else if (name === 'head_turn_left') {
        this.setCameraPreset('neck');
        this.targetHeadYawDeg = this.pathology.rightCN11 ? 9 : 34;
      } else if (name === 'head_turn_right') {
        this.setCameraPreset('neck');
        this.targetHeadYawDeg = this.pathology.leftCN11 ? -9 : -34;
      } else if (name === 'shrug_shoulders') {
        this.setCameraPreset('neck');
        this.maneuver.shrug = 1;
      } else if (name === 'corneal_right' || name === 'corneal_left') {
        this.setCameraPreset('eyes');
        const side = name === 'corneal_right' ? 'right' : 'left';
        this.cornealAnim = { active: true, side, t: 0, blinked: false };
        this.cottonGroup.visible = true;
      }
    }

    _jerkWave(elapsed, freqHz, fastDirSign) {
      const phase = (elapsed * freqHz) % 1.0;
      const split = 0.80;
      return phase < split
        ? (0.5 - phase / split) * fastDirSign
        : (-0.5 + (phase - split) / (1.0 - split)) * fastDirSign;
    }

    // === BIOMECHANICAL OCULAR MOTOR, NYSTAGMUS, VOR & COVER-UNCOVER SOLVER ===
    _solveEyePhysics(dt, elapsed) {
      const p = this.pathology;

      if (this.saccadeActive) {
        this.saccadeTimer += dt;
        const targets = [[-0.95, 0], [0.95, 0], [0, 0.85], [0, -0.85]];
        const idx = Math.floor(this.saccadeTimer / 1.05) % targets.length;
        this.targetGaze.x = targets[idx][0];
        this.targetGaze.y = targets[idx][1];
        this.targetGaze.convergence = 0;
      }

      if (this.autoHActive) {
        this.autoHT += dt * 0.42;
        const waypoints = [
          [0, 0],
          [-1, 0], [-1, 0.92], [-1, -0.92], [-1, 0],
          [0, 0],
          [1, 0], [1, 0.92], [1, -0.92], [1, 0],
          [0, 0]
        ];
        const totalSegs = waypoints.length - 1;
        const posT = (this.autoHT % totalSegs);
        const idx = Math.floor(posT);
        const frac = posT - idx;
        const smooth = frac * frac * (3 - 2 * frac);
        const a = waypoints[idx];
        const b = waypoints[idx + 1];
        this.targetGaze.x = THREE.MathUtils.lerp(a[0], b[0], smooth);
        this.targetGaze.y = THREE.MathUtils.lerp(a[1], b[1], smooth);
      }

      if (this.sustainedUpgazeDemo) {
        this.sustainedUpgazeTimer += dt;
        if (this.sustainedUpgazeTimer < 4.2) {
          this.targetGaze.x = 0;
          this.targetGaze.y = 0.92;
        } else {
          this.sustainedUpgazeDemo = false;
          this.targetGaze.y = 0;
          if (p.myastheniaGravis) this.coganTwitchTimer = 0.60;
        }
      }

      if (p.myastheniaGravis) {
        if (this.targetGaze.y > 0.55) {
          this.upgazeFatigueAmount = Math.min(1.0, this.upgazeFatigueAmount + dt * 0.28);
          this.wasEccentricVertical = true;
        } else {
          if (this.wasEccentricVertical && Math.abs(this.targetGaze.y) < 0.2) {
            this.coganTwitchTimer = Math.max(this.coganTwitchTimer, 0.55);
            this.wasEccentricVertical = false;
          }
          this.upgazeFatigueAmount = Math.max(0, this.upgazeFatigueAmount - dt * 0.35);
        }
      } else {
        this.upgazeFatigueAmount = 0;
      }
      if (this.coganTwitchTimer > 0) this.coganTwitchTimer = Math.max(0, this.coganTwitchTimer - dt);

      if (this.altCoverActive) {
        this.altCoverTimer += dt;
        this.occludedSide = (this.altCoverTimer % 2.6) < 1.3 ? 'right' : 'left';
      }

      // Head Impulse Test kinematics
      let hitHeadYawDeg = 0;
      let vorLagRad = 0;
      if (this.hitAnim.active) {
        this.hitAnim.t += dt;
        const dirSign = this.hitAnim.side === 'left' ? 1 : -1;
        const peakDeg = 19 * dirSign;
        const t = this.hitAnim.t;
        if (t < 0.11) {
          const u = t / 0.11;
          hitHeadYawDeg = peakDeg * (1 - Math.pow(1 - u, 3));
          if (this.hitAnim.brokenVOR) vorLagRad = THREE.MathUtils.degToRad(hitHeadYawDeg * 0.75);
        } else if (t < 0.62) {
          hitHeadYawDeg = peakDeg;
          if (this.hitAnim.brokenVOR) {
            if (t < 0.24) vorLagRad = THREE.MathUtils.degToRad(peakDeg * 0.75);
            else if (t < 0.32) vorLagRad = THREE.MathUtils.degToRad(peakDeg * 0.75 * (1 - (t - 0.24) / 0.08));
          }
        } else if (t < 1.05) {
          const r = (t - 0.62) / 0.43;
          hitHeadYawDeg = peakDeg * (1 - r * r * (3 - 2 * r));
        } else {
          this.hitAnim.active = false;
        }
      }
      this._hitHeadYawDeg = hitHeadYawDeg;

      const tiltRad = THREE.MathUtils.degToRad(this.headTiltDeg);
      const cosT = Math.cos(-tiltRad);
      const sinT = Math.sin(-tiltRad);
      const worldGx = this.targetGaze.x;
      const worldGy = this.targetGaze.y;
      const gx = worldGx * cosT - worldGy * sinT;
      const gy = worldGx * sinT + worldGy * cosT;
      const conv = this.targetGaze.convergence;

      const activeHeadYawRad = THREE.MathUtils.degToRad(this.hitAnim.active ? hitHeadYawDeg : 0);
      const vorCompYaw = -activeHeadYawRad + vorLagRad;

      const maxYaw = 0.54;
      const maxPitch = 0.40;

      const idealRYaw = gx * maxYaw + conv * 0.35 + vorCompYaw;
      const idealLYaw = gx * maxYaw - conv * 0.35 + vorCompYaw;
      const idealRPitch = -gy * maxPitch;
      const idealLPitch = -gy * maxPitch;
      const idealRRoll = -tiltRad * 0.18;
      const idealLRoll = -tiltRad * 0.18;

      let rYaw = idealRYaw, lYaw = idealLYaw;
      let rPitch = idealRPitch, lPitch = idealLPitch;
      let rRoll = idealRRoll, lRoll = idealLRoll;

      let tropiaEye = null, tropiaDYaw = 0, tropiaDPitch = 0;

      if (p.rightCN3) {
        rYaw = Math.min(rYaw, -0.34);
        rPitch = Math.max(rPitch, 0.14);
        rRoll = -0.16;
        tropiaEye = 'right'; tropiaDYaw = rYaw - idealRYaw; tropiaDPitch = rPitch - idealRPitch;
      }
      if (p.leftCN3) {
        lYaw = Math.max(lYaw, 0.34);
        lPitch = Math.max(lPitch, 0.14);
        lRoll = 0.16;
        tropiaEye = 'left'; tropiaDYaw = lYaw - idealLYaw; tropiaDPitch = lPitch - idealLPitch;
      }
      if (p.rightCN4) {
        const adductFactor = THREE.MathUtils.clamp((gx + 0.35) / 1.35, 0, 1);
        const downFactor = THREE.MathUtils.clamp((-gy + 0.3) / 1.3, 0, 1);
        const rightTiltFactor = THREE.MathUtils.clamp((this.headTiltDeg + 14) / 36, 0, 1.35);
        const hypertropia = 0.065 + 0.14 * adductFactor * downFactor + 0.12 * rightTiltFactor;
        if (gx > 0 && gy < 0) rPitch = Math.min(rPitch, 0.02);
        rPitch -= hypertropia;
        rRoll += 0.19;
        tropiaEye = 'right'; tropiaDPitch = -hypertropia;
      }
      if (p.leftCN4) {
        const adductFactor = THREE.MathUtils.clamp((-gx + 0.35) / 1.35, 0, 1);
        const downFactor = THREE.MathUtils.clamp((-gy + 0.3) / 1.3, 0, 1);
        const leftTiltFactor = THREE.MathUtils.clamp((-this.headTiltDeg + 14) / 36, 0, 1.35);
        const hypertropia = 0.065 + 0.14 * adductFactor * downFactor + 0.12 * leftTiltFactor;
        if (gx < 0 && gy < 0) lPitch = Math.min(lPitch, 0.02);
        lPitch -= hypertropia;
        lRoll -= 0.19;
        tropiaEye = 'left'; tropiaDPitch = -hypertropia;
      }
      if (p.leftCN6) {
        lYaw = Math.min(lYaw, -0.02);
        if (gx <= 0.15) lYaw -= 0.19;
        tropiaEye = 'left'; tropiaDYaw = lYaw - idealLYaw;
      }
      if (p.rightCN6) {
        rYaw = Math.max(rYaw, 0.02);
        if (gx >= -0.15) rYaw += 0.19;
        tropiaEye = 'right'; tropiaDYaw = rYaw - idealRYaw;
      }
      if (p.leftINO && conv < 0.3 && gx < -0.05) {
        lYaw = Math.max(lYaw, -0.03);
        rYaw += this._jerkWave(elapsed, 4.2, -1) * 0.095 * Math.min(1, Math.abs(gx) * 1.4);
      }
      if (p.rightINO && conv < 0.3 && gx > 0.05) {
        rYaw = Math.min(rYaw, 0.03);
        lYaw += this._jerkWave(elapsed, 4.2, 1) * 0.095 * Math.min(1, Math.abs(gx) * 1.4);
      }
      if (p.leftOneAndHalf && conv < 0.3) {
        if (gx > 0) { rYaw = Math.min(rYaw, 0.02); lYaw = Math.min(lYaw, 0.02); }
        else if (gx < -0.05) {
          lYaw = Math.max(lYaw, -0.02);
          rYaw += this._jerkWave(elapsed, 4.2, -1) * 0.10 * Math.min(1, Math.abs(gx) * 1.4);
        }
      }
      if (p.rightOneAndHalf && conv < 0.3) {
        if (gx < 0) { rYaw = Math.max(rYaw, -0.02); lYaw = Math.max(lYaw, -0.02); }
        else if (gx > 0.05) {
          rYaw = Math.min(rYaw, 0.02);
          lYaw += this._jerkWave(elapsed, 4.2, 1) * 0.10 * Math.min(1, Math.abs(gx) * 1.4);
        }
      }
      if (p.rightSkew) {
        rPitch -= 0.145; rRoll -= 0.10;
        tropiaEye = 'right'; tropiaDPitch = -0.145;
      }
      if (p.leftSkew) {
        lPitch -= 0.145; lRoll += 0.10;
        tropiaEye = 'left'; tropiaDPitch = -0.145;
      }
      if (p.myastheniaGravis && this.upgazeFatigueAmount > 0.1) {
        rPitch += this.upgazeFatigueAmount * 0.14;
        lPitch += this.upgazeFatigueAmount * 0.07;
      }
      if (p.rightVestibularNeuritis) {
        const nyst = this._jerkWave(elapsed, 3.8, 1) * 0.11 * THREE.MathUtils.clamp(0.48 + gx * 0.45, 0.16, 1.0);
        rYaw += nyst; lYaw += nyst;
      }
      if (p.leftVestibularNeuritis) {
        const nyst = this._jerkWave(elapsed, 3.8, -1) * 0.11 * THREE.MathUtils.clamp(0.48 - gx * 0.45, 0.16, 1.0);
        rYaw += nyst; lYaw += nyst;
      }
      if (p.centralNystagmus) {
        if (gx < -0.22) {
          const nyst = this._jerkWave(elapsed, 3.6, -1) * 0.105 * Math.min(1, Math.abs(gx));
          rYaw += nyst; lYaw += nyst;
        } else if (gx > 0.22) {
          const nyst = this._jerkWave(elapsed, 3.6, 1) * 0.105 * Math.min(1, Math.abs(gx));
          rYaw += nyst; lYaw += nyst;
        }
      }

      // Bell's Phenomenon during LMN CN VII forced eye closure (eyeball rolls upward behind lagophthalmic lid!)
      if (this.maneuver.squeezeEyes > 0.1) {
        if (p.rightCN7_LMN) rPitch = -0.34;
        if (p.leftCN7_LMN) lPitch = -0.34;
      }

      // Dix-Hallpike BPPV: ~1.6s latency -> transient burst of upbeating-torsional nystagmus!
      if (this.dixHallpikeAnim.active) {
        const dtDH = this.dixHallpikeAnim.t;
        const matchBPPV = (this.dixHallpikeAnim.side === 'right' && p.rightBPPV) ||
                          (this.dixHallpikeAnim.side === 'left' && p.leftBPPV);
        if (matchBPPV && dtDH > 1.6 && dtDH < 6.5) {
          const env = Math.sin(((dtDH - 1.6) / 4.9) * Math.PI);
          const upBeat = this._jerkWave(elapsed, 3.8, -1) * 0.11 * env; // -pitch = UPWARD beat
          const torSign = this.dixHallpikeAnim.side === 'right' ? 1 : -1;
          const torBeat = this._jerkWave(elapsed, 3.8, torSign) * 0.24 * env;
          rPitch += upBeat; lPitch += upBeat;
          rRoll += torBeat; lRoll += torBeat;
        }
      }

      // Cover-Uncover & Alternate Cover Refixation (Hering's Law)
      if (this.occludedSide && tropiaEye && this.occludedSide !== tropiaEye) {
        if (tropiaEye === 'right') {
          const canReachYaw = p.rightCN3 ? Math.min(idealRYaw, -0.20) : (p.rightCN6 ? Math.max(idealRYaw, 0.0) : idealRYaw);
          const canReachPitch = p.rightCN3 ? Math.max(idealRPitch, 0.08) : idealRPitch;
          const shiftYaw = canReachYaw - rYaw, shiftPitch = canReachPitch - rPitch;
          rYaw += shiftYaw; rPitch += shiftPitch;
          lYaw += shiftYaw - tropiaDYaw * 0.35; lPitch += shiftPitch - tropiaDPitch * 0.35;
        } else {
          const canReachYaw = p.leftCN3 ? Math.max(idealLYaw, 0.20) : (p.leftCN6 ? Math.min(idealLYaw, 0.0) : idealLYaw);
          const canReachPitch = p.leftCN3 ? Math.max(idealLPitch, 0.08) : idealLPitch;
          const shiftYaw = canReachYaw - lYaw, shiftPitch = canReachPitch - lPitch;
          lYaw += shiftYaw; lPitch += shiftPitch;
          rYaw += shiftYaw - tropiaDYaw * 0.35; rPitch += shiftPitch - tropiaDPitch * 0.35;
        }
      }

      const lerpF = Math.min(1, dt * (this.hitAnim.active ? 26 : 12));
      this.eyeAngles.right.yaw = THREE.MathUtils.lerp(this.eyeAngles.right.yaw, rYaw, lerpF);
      this.eyeAngles.right.pitch = THREE.MathUtils.lerp(this.eyeAngles.right.pitch, rPitch, lerpF);
      this.eyeAngles.right.roll = THREE.MathUtils.lerp(this.eyeAngles.right.roll, rRoll, lerpF);

      this.eyeAngles.left.yaw = THREE.MathUtils.lerp(this.eyeAngles.left.yaw, lYaw, lerpF);
      this.eyeAngles.left.pitch = THREE.MathUtils.lerp(this.eyeAngles.left.pitch, lPitch, lerpF);
      this.eyeAngles.left.roll = THREE.MathUtils.lerp(this.eyeAngles.left.roll, lRoll, lerpF);

      this.eyes.right.globeGroup.rotation.set(this.eyeAngles.right.pitch, this.eyeAngles.right.yaw, this.eyeAngles.right.roll, 'YXZ');
      this.eyes.left.globeGroup.rotation.set(this.eyeAngles.left.pitch, this.eyeAngles.left.yaw, this.eyeAngles.left.roll, 'YXZ');

      this.alignment.rightErrYaw = this.eyeAngles.right.yaw - idealRYaw;
      this.alignment.rightErrPitch = this.eyeAngles.right.pitch - idealRPitch;
      this.alignment.rightErrRoll = this.eyeAngles.right.roll - idealRRoll;
      this.alignment.leftErrYaw = this.eyeAngles.left.yaw - idealLYaw;
      this.alignment.leftErrPitch = this.eyeAngles.left.pitch - idealLPitch;
      this.alignment.leftErrRoll = this.eyeAngles.left.roll - idealLRoll;

      this._computeMuscleActivities(gx, gy, conv);
      if (this.xrayMode) this._updateOrbitalMuscles3D(elapsed);

      const zDist = THREE.MathUtils.lerp(2.25, 1.15, conv);
      this.fingerGroup.position.lerp(new THREE.Vector3(worldGx * 1.25, 0.42 + worldGy * 0.75, zDist), Math.min(1, dt * 14));

      if (this.activeTool === 'occluder' && this.occludedSide) {
        this.occluderGroup.visible = true;
        this.eyes[this.occludedSide].socket.getWorldPosition(this._tmpHeadWorld);
        this._tmpHeadWorld.z += 0.42;
        this.occluderWorldPos.lerp(this._tmpHeadWorld, Math.min(1, dt * 16));
        this.occluderGroup.position.copy(this.occluderWorldPos);
        this.occluderGroup.rotation.z = THREE.MathUtils.degToRad(this.headTiltDeg * 0.5);
      } else {
        this.occluderGroup.visible = false;
      }
    }

    _computeMuscleActivities(gx, gy, conv) {
      const calcForEye = (side) => {
        const isRight = side === 'right';
        const abduct = isRight ? Math.max(0, -gx) : Math.max(0, gx);
        const adduct = isRight ? Math.max(0, gx) + conv : Math.max(0, -gx) + conv;
        const elev = Math.max(0, gy);
        const depr = Math.max(0, -gy);
        const abWeight = THREE.MathUtils.clamp(0.55 + (abduct - adduct) * 0.45, 0.15, 1.0);
        const adWeight = THREE.MathUtils.clamp(0.55 + (adduct - abduct) * 0.45, 0.15, 1.0);
        return {
          LR: THREE.MathUtils.clamp(0.15 + abduct * 0.85, 0, 1),
          MR: THREE.MathUtils.clamp(0.15 + adduct * 0.85, 0, 1),
          SR: THREE.MathUtils.clamp(0.1 + elev * abWeight * 0.95, 0, 1),
          IR: THREE.MathUtils.clamp(0.1 + depr * abWeight * 0.95, 0, 1),
          SO: THREE.MathUtils.clamp(0.1 + depr * adWeight * 0.95, 0, 1),
          IO: THREE.MathUtils.clamp(0.1 + elev * adWeight * 0.95, 0, 1)
        };
      };
      this.eomActivity.right = calcForEye('right');
      this.eomActivity.left = calcForEye('left');
    }

    _isMusclePalsied(side, code) {
      const p = this.pathology;
      const conv = this.targetGaze.convergence;
      const gx = this.targetGaze.x;
      if (side === 'right') {
        if (p.rightCN3 && (code === 'MR' || code === 'SR' || code === 'IR' || code === 'IO')) return true;
        if (p.rightCN4 && code === 'SO') return true;
        if (p.rightCN6 && code === 'LR') return true;
        if (p.rightINO && code === 'MR' && conv < 0.3 && gx > 0.1) return true;
        if (p.rightOneAndHalf && conv < 0.3 && ((code === 'LR' && gx < -0.1) || (code === 'MR' && gx > 0.1))) return true;
        if (p.leftOneAndHalf && conv < 0.3 && code === 'MR' && gx > 0.1) return true;
      } else {
        if (p.leftCN3 && (code === 'MR' || code === 'SR' || code === 'IR' || code === 'IO')) return true;
        if (p.leftCN4 && code === 'SO') return true;
        if (p.leftCN6 && code === 'LR') return true;
        if (p.leftINO && code === 'MR' && conv < 0.3 && gx < -0.1) return true;
        if (p.leftOneAndHalf && conv < 0.3 && ((code === 'LR' && gx > 0.1) || (code === 'MR' && gx < -0.1))) return true;
        if (p.rightOneAndHalf && conv < 0.3 && code === 'MR' && gx < -0.1) return true;
      }
      return false;
    }

    _alignCylinder(mesh, pA, pB, radiusScale) {
      const dir = new THREE.Vector3().subVectors(pB, pA);
      const len = dir.length();
      mesh.position.copy(pA).addScaledVector(dir, 0.5);
      mesh.scale.set(radiusScale, len, radiusScale);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    }

    _updateOrbitalMuscles3D(elapsed) {
      const redPulse = 0.55 + 0.45 * Math.sin(elapsed * 8);
      ['right', 'left'].forEach((side) => {
        const eye = this.eyes[side];
        const actMap = this.eomActivity[side];
        eye.globeGroup.updateMatrix();

        const isOpticLesion = (side === 'left' && this.pathology.leftRAPD) || (side === 'right' && this.pathology.rightRAPD);
        eye.opticMat.color.setHex(isOpticLesion ? 0xef4444 : 0xfef08a);
        eye.opticMat.emissive.setHex(isOpticLesion ? 0x991b1b : 0x713f12);
        eye.opticMat.emissiveIntensity = isOpticLesion ? (0.4 + 0.6 * redPulse) : 0.3;

        Object.keys(eye.muscles).forEach((code) => {
          const m = eye.muscles[code];
          const insInSocket = m.insertionLocal.clone().applyMatrix4(eye.globeGroup.matrix);
          const palsied = this._isMusclePalsied(side, code);
          const act = actMap[code];
          const thickness = palsied ? 0.72 : (0.85 + act * 0.62);
          if (m.via) {
            this._alignCylinder(m.seg1, m.origin, m.via, thickness);
            this._alignCylinder(m.seg2, m.via, insInSocket, thickness * 0.9);
          } else {
            this._alignCylinder(m.seg1, m.origin, insInSocket, thickness);
          }
          if (palsied) {
            m.mat.color.setHex(0xef4444);
            m.mat.emissive.setHex(0xdc2626);
            m.mat.emissiveIntensity = 0.4 + 0.7 * redPulse;
          } else {
            m.mat.color.copy(m.baseColor);
            m.mat.emissive.copy(m.baseColor);
            m.mat.emissiveIntensity = 0.12 + act * 0.85;
          }
        });
      });
    }

    // === PENLIGHT & PUPILLARY LIGHT REFLEX ===
    _solvePupils(dt) {
      const p = this.pathology;
      this.eyes.right.socket.getWorldPosition(this._tmpEyeWorldR);
      this.eyes.left.socket.getWorldPosition(this._tmpEyeWorldL);
      // Aim right at the anterior cornea surface (+0.18 in front of socket center)
      this._tmpEyeWorldR.z += 0.17;
      this._tmpEyeWorldL.z += 0.17;

      if (this.swingActive) {
        this.swingTimer += dt;
        this.penlightSide = (this.swingTimer % 4.2) < 2.1 ? 'right' : 'left';
      }

      if (this.activeTool === 'penlight' && this.penlightOn) {
        let aimTarget;
        if (this.penlightSide === 'right') aimTarget = this._tmpEyeWorldR;
        else if (this.penlightSide === 'left') aimTarget = this._tmpEyeWorldL;
        else aimTarget = new THREE.Vector3(this.penlightOffset.x, 0.42 + this.penlightOffset.y, 0.64);

        const desiredLightPos = new THREE.Vector3(aimTarget.x * 1.15, aimTarget.y - 0.04, 1.58);
        this.penlightGroup.position.lerp(desiredLightPos, Math.min(1, dt * 13));
        // Object3D.lookAt points local +Z directly at aimTarget (bulb & beamCone face +Z!)
        this.penlightGroup.lookAt(aimTarget);
        this.penSpot.position.copy(this.penlightGroup.position);
        this.penSpotTarget.position.copy(aimTarget);
        this.penSpot.intensity = 2.8;
        this.penlightBeam.visible = true;
      } else {
        this.penSpot.intensity = 0;
        this.penlightBeam.visible = false;
      }

      let afferentSignal = 0;
      if (this.activeTool === 'penlight' && this.penlightOn) {
        if (this.penlightSide === 'right') afferentSignal = p.rightRAPD ? 0.20 : 1.0;
        else if (this.penlightSide === 'left') afferentSignal = p.leftRAPD ? 0.20 : 1.0;
      }
      const nearMiosis = this.targetGaze.convergence * 0.75;

      let targetR = 3.8 - afferentSignal * 1.75 - nearMiosis;
      let targetL = 3.8 - afferentSignal * 1.75 - nearMiosis;

      if (p.rightPupilBlown) targetR = 6.6;
      if (p.leftPupilBlown) targetL = 6.6;
      if (p.rightHorner) targetR = Math.min(targetR, 2.1 - afferentSignal * 0.30);
      if (p.leftHorner) targetL = Math.min(targetL, 2.1 - afferentSignal * 0.30);

      const speed = dt * 5.4;
      this.pupilRightMm = THREE.MathUtils.lerp(this.pupilRightMm, targetR, Math.min(1, speed));
      this.pupilLeftMm = THREE.MathUtils.lerp(this.pupilLeftMm, targetL, Math.min(1, speed));

      const sR = THREE.MathUtils.clamp(this.pupilRightMm / 3.5, 0.48, 1.92);
      const sL = THREE.MathUtils.clamp(this.pupilLeftMm / 3.5, 0.48, 1.92);
      this.eyes.right.pupil.scale.set(sR, sR, 1);
      this.eyes.left.pupil.scale.set(sL, sL, 1);
    }

    // === 41-BLENDSHAPE FACIAL MUSCLE SOLVER, OROPHARYNX & NECK ===
    _solveFaceAndNeck(dt, elapsed) {
      const p = this.pathology;
      const m = this.maneuver;
      const lerpF = Math.min(1, dt * 9.0);

      // Head Orientation (Tilt, Yaw, Pitch — including Dix-Hallpike head-hanging & Smell head-shake!)
      let desiredPitchDeg = this.targetHeadPitchDeg;
      let desiredYawDeg = this.targetHeadYawDeg;
      let smellCloseEyes = 0, smellFlare = 0, smellConfused = 0;

      if (this.smellAnim.active) {
        this.smellAnim.t += dt;
        const st = this.smellAnim.t;
        const isAnosmic = !!(p.rightAnosmia || p.leftAnosmia);
        if (st < 1.3) {
          smellCloseEyes = 0.92;
          smellFlare = Math.sin((st / 1.3) * Math.PI) * 0.72;
          desiredPitchDeg = -5 * Math.sin((st / 1.3) * Math.PI);
        } else if (st < 2.8) {
          if (isAnosmic) {
            smellConfused = 0.85;
            desiredYawDeg = Math.sin((st - 1.3) * 9.5) * 14 * (1 - (st - 1.3) / 1.5);
          } else {
            desiredPitchDeg = Math.sin((st - 1.3) * 7.5) * 8 * (1 - (st - 1.3) / 1.5); // subtle affirmative nod
          }
        } else {
          this.smellAnim.active = false;
        }
      }

      if (this.dixHallpikeAnim.active) {
        this.dixHallpikeAnim.t += dt;
        const dtDH = this.dixHallpikeAnim.t;
        const sideSign = this.dixHallpikeAnim.side === 'left' ? 1 : -1;
        if (dtDH < 6.8) {
          desiredYawDeg = sideSign * 38;
          desiredPitchDeg = -24; // Head-hanging extension!
        } else {
          this.dixHallpikeAnim.active = false;
        }
      }

      this.headTiltDeg = THREE.MathUtils.lerp(this.headTiltDeg, this.targetHeadTiltDeg, lerpF);
      this.headYawDeg = this.hitAnim.active
        ? this._hitHeadYawDeg
        : THREE.MathUtils.lerp(this.headYawDeg, desiredYawDeg, lerpF);
      this.headPitchDeg = THREE.MathUtils.lerp(this.headPitchDeg, desiredPitchDeg, lerpF);
      this.headGroup.rotation.z = THREE.MathUtils.degToRad(this.headTiltDeg);
      this.headGroup.rotation.y = THREE.MathUtils.degToRad(this.headYawDeg);
      this.headGroup.rotation.x = THREE.MathUtils.degToRad(this.headPitchDeg);
      this.headGroup.updateMatrixWorld();

      // Taylor Reflex Hammer animation for CN V3 Jaw Jerk Reflex
      let jawJerkOpen = 0;
      if (this.jawJerkAnim.active) {
        this.jawJerkAnim.t += dt;
        const jt = this.jawJerkAnim.t;
        this.hammerGroup.visible = true;
        if (jt < 0.45) {
          jawJerkOpen = 0.28; // slightly parted mandible at rest
          this.hammerGroup.position.set(-0.22 + jt * 0.25, -0.78, 0.88 - jt * 0.35);
          this.hammerGroup.rotation.z = -0.35 + jt * 0.7;
        } else if (jt < 0.72) {
          // Strike chin -> minimal movement normally, brisk upward snap if hyperactiveJawJerk!
          const strike = Math.sin(((jt - 0.45) / 0.27) * Math.PI);
          this.hammerGroup.position.set(-0.08, -0.78, 0.72 - strike * 0.08);
          this.hammerGroup.rotation.z = 0.12 - strike * 0.35;
          jawJerkOpen = p.hyperactiveJawJerk ? Math.max(0, 0.28 - strike * 0.30) : (0.28 - strike * 0.04);
        } else if (jt < 1.35) {
          jawJerkOpen = p.hyperactiveJawJerk ? 0.0 : 0.24;
          this.hammerGroup.position.lerp(new THREE.Vector3(-0.35, -0.95, 1.05), Math.min(1, dt * 8));
        } else {
          this.jawJerkAnim.active = false;
          this.hammerGroup.visible = false;
        }
      }

      // Posterior Pharyngeal Applicator Swab for CN IX / X Gag Reflex
      let gagTrigger = 0;
      if (this.gagAnim.active) {
        this.gagAnim.t += dt;
        const gt = this.gagAnim.t;
        const gSign = this.gagAnim.side === 'left' ? 1 : -1;
        this.gagSwabGroup.visible = true;
        if (gt < 0.45) {
          this.gagSwabGroup.position.set(gSign * 0.11, -0.58, 0.82 - (gt / 0.45) * 0.46);
        } else if (gt < 1.35) {
          this.gagSwabGroup.position.set(gSign * 0.11, -0.58, 0.36);
          const affBlocked = (this.gagAnim.side === 'right' && p.rightCN9_aff) ||
                             (this.gagAnim.side === 'left' && p.leftCN9_aff);
          if (!affBlocked) gagTrigger = Math.sin(Math.min(1, (gt - 0.45) / 0.85) * Math.PI);
        } else if (gt < 1.85) {
          this.gagSwabGroup.position.z = THREE.MathUtils.lerp(this.gagSwabGroup.position.z, 0.92, Math.min(1, dt * 10));
        } else {
          this.gagAnim.active = false;
          this.gagSwabGroup.visible = false;
        }
      }

      // Swallow Laryngeal Elevation (CN IX/X)
      if (this.swallowAnim.active) {
        this.swallowAnim.t += dt;
        const swT = this.swallowAnim.t;
        if (swT < 1.5) {
          const lift = Math.sin((swT / 1.5) * Math.PI);
          this.larynxMesh.position.y = -1.12 + lift * 0.13;
          this.larynxMesh.position.z = 0.11 + lift * 0.035;
        } else {
          this.larynxMesh.position.set(0, -1.12, 0.11);
          this.swallowAnim.active = false;
        }
      } else {
        this.larynxMesh.position.y = THREE.MathUtils.lerp(this.larynxMesh.position.y, -1.12, lerpF);
      }

      // Corneal Cotton Wisp world-space tracking
      if (this.cornealAnim.active) {
        this.cornealAnim.t += dt;
        const side = this.cornealAnim.side;
        const sideSign = side === 'left' ? 1 : -1;
        this.eyes[side].socket.getWorldPosition(this._tmpHeadWorld);
        const approach = Math.sin(Math.min(1, this.cornealAnim.t / 0.65) * Math.PI);
        this.cottonGroup.position.set(
          this._tmpHeadWorld.x + sideSign * (0.30 - approach * 0.17),
          this._tmpHeadWorld.y - 0.02,
          this._tmpHeadWorld.z + 0.36 - approach * 0.17
        );
        if (this.cornealAnim.t > 0.28 && !this.cornealAnim.blinked) {
          this.cornealAnim.blinked = true;
          const afferentIntact = (side === 'right') ? !p.rightCN5_sensory : !p.leftCN5_sensory;
          if (afferentIntact) {
            if (!p.rightCN7_LMN) m.blinkRight = 1.0;
            if (!p.leftCN7_LMN) m.blinkLeft = 1.0;
          }
        }
        if (this.cornealAnim.t > 0.85) {
          this.cornealAnim.active = false;
          this.cottonGroup.visible = false;
        }
      }

      // 512 Hz Tuning Fork animation
      if (this.forkAnim.active) {
        this.forkAnim.t += dt;
        const ft = this.forkAnim.t;
        this.forkGroup.visible = true;
        const vib = Math.sin(elapsed * 65) * 0.004;
        this.forkTineL.position.x = -0.045 + vib;
        this.forkTineR.position.x = 0.045 - vib;
        this.forkWaveRing.scale.setScalar(0.9 + 0.25 * Math.sin(elapsed * 14));
        if (ft < 1.5) {
          this.forkGroup.position.lerp(new THREE.Vector3(0, 0.88, 0.86), Math.min(1, dt * 10));
          this.forkGroup.rotation.set(0.35, 0, 0);
        } else if (ft < 2.9) {
          this.forkGroup.position.lerp(new THREE.Vector3(-1.05, 0.14, -0.18), Math.min(1, dt * 10));
          this.forkGroup.rotation.set(0, 0, -1.25);
        } else if (ft < 4.3) {
          this.forkGroup.position.lerp(new THREE.Vector3(1.05, 0.14, -0.18), Math.min(1, dt * 10));
          this.forkGroup.rotation.set(0, 0, 1.25);
        } else {
          this.forkAnim.active = false;
          this.forkGroup.visible = false;
        }
      }

      // Spontaneous Blinking
      this.autoBlinkTimer -= dt;
      if (this.autoBlinkTimer <= 0) {
        this.autoBlinkTimer = 2.8 + Math.random() * 2.8;
        if (!p.rightCN7_LMN) m.blinkRight = 1.0;
        if (!p.leftCN7_LMN) m.blinkLeft = 1.0;
      }
      m.blinkRight = Math.max(0, m.blinkRight - dt * 5.8);
      m.blinkLeft = Math.max(0, m.blinkLeft - dt * 5.8);

      // Compute target ARKit blendshape weights (NOTE: _R = Patient's RIGHT [-X], _L = Patient's LEFT [+X]!)
      const tw = {};
      const setW = (k, val) => { tw[k] = THREE.MathUtils.clamp(val, 0, 1.85); };

      // 1) Eyelids: Ptosis, Blink, Squeeze (Lagophthalmos in LMN VII), Lift Lid, Cogan Twitch & Gaze Follow
      let ptosisR = p.rightPtosis || 0;
      let ptosisL = p.leftPtosis || 0;
      if (p.myastheniaGravis) {
        ptosisR = Math.min(0.92, ptosisR + this.upgazeFatigueAmount * 0.56);
        ptosisL = Math.min(0.92, ptosisL + this.upgazeFatigueAmount * 0.42);
      }

      let coganWide = 0;
      if (this.coganTwitchTimer > 0) {
        coganWide = Math.sin((this.coganTwitchTimer / 0.55) * Math.PI) * 0.85;
      }

      let closeR = Math.max(ptosisR * 1.12, m.blinkRight, smellCloseEyes);
      let closeL = Math.max(ptosisL * 1.12, m.blinkLeft, smellCloseEyes);
      if (this.liftRightLid) closeR = 0;
      if (this.liftLeftLid) closeL = 0;

      if (m.squeezeEyes > 0.1) {
        closeR = p.rightCN7_LMN ? 0.14 : (p.rightCN7_mild ? 0.72 : 1.12);
        closeL = p.leftCN7_LMN ? 0.14 : (p.leftCN7_mild ? 0.72 : 1.12);
        setW('eyeSquint_R', p.rightCN7_LMN ? 0.0 : 1.05);
        setW('eyeSquint_L', p.leftCN7_LMN ? 0.0 : 1.05);
        setW('cheekSquint_R', p.rightCN7_LMN ? 0.0 : 0.85);
        setW('cheekSquint_L', p.leftCN7_LMN ? 0.0 : 0.85);
      }

      setW('eyeBlink_R', THREE.MathUtils.clamp(closeR, 0, 1.16));
      setW('eyeBlink_L', THREE.MathUtils.clamp(closeL, 0, 1.16));
      const wideR = this.liftRightLid ? 0.72 : Math.max(coganWide, (p.rightCN7_LMN && m.squeezeEyes < 0.1) ? 0.42 : 0);
      const wideL = this.liftLeftLid ? 0.72 : Math.max(coganWide * 0.75, (p.leftCN7_LMN && m.squeezeEyes < 0.1) ? 0.42 : 0);
      setW('eyeWide_R', wideR);
      setW('eyeWide_L', wideL);

      // Subtle natural eyelid gaze-tracking
      const upR = Math.max(0, -this.eyeAngles.right.pitch / 0.42) * (1 - closeR);
      const dnR = Math.max(0, this.eyeAngles.right.pitch / 0.42) * (1 - closeR);
      const upL = Math.max(0, -this.eyeAngles.left.pitch / 0.42) * (1 - closeL);
      const dnL = Math.max(0, this.eyeAngles.left.pitch / 0.42) * (1 - closeL);
      setW('eyeLookUp_R', upR * 0.65);
      setW('eyeLookDown_R', dnR * 0.65);
      setW('eyeLookUp_L', upL * 0.65);
      setW('eyeLookDown_L', dnL * 0.65);

      // 2) Eyebrows & Forehead (CN VII UMN Forehead Sparing vs LMN Paralysis!)
      const rBrowGain = p.rightCN7_LMN ? 0.0 : (p.rightCN7_mild ? 0.48 : 1.0);
      const lBrowGain = p.leftCN7_LMN ? 0.0 : (p.leftCN7_mild ? 0.48 : 1.0);
      const unilateralBrowPalsy = (p.rightCN7_LMN && !p.leftCN7_LMN) || (p.leftCN7_LMN && !p.rightCN7_LMN);
      setW('browOuterUp_R', m.raiseBrows * rBrowGain * 1.65);
      setW('browOuterUp_L', m.raiseBrows * lBrowGain * 1.65);
      // Avoid bilateral browInnerUp lifting the paralyzed brow in unilateral LMN VII!
      const innerUpVal = unilateralBrowPalsy ? 0.0 : (m.raiseBrows * ((rBrowGain + lBrowGain) * 0.5) * 0.95);
      setW('browInnerUp', Math.max(innerUpVal, smellConfused * 0.65));
      if (p.rightCN7_LMN || smellConfused > 0.1) setW('browDown_R', Math.max(p.rightCN7_LMN ? (0.78 + m.raiseBrows * 0.25) : 0, smellConfused * 0.6));
      if (p.leftCN7_LMN || smellConfused > 0.1) setW('browDown_L', Math.max(p.leftCN7_LMN ? (0.78 + m.raiseBrows * 0.25) : 0, smellConfused * 0.6));
      if (smellFlare > 0.02) { setW('noseSneer_R', smellFlare * 0.55); setW('noseSneer_L', smellFlare * 0.55); }

      this.rightWrinkles.userData.mat.opacity = THREE.MathUtils.lerp(this.rightWrinkles.userData.mat.opacity, m.raiseBrows * rBrowGain * 0.72, lerpF);
      this.leftWrinkles.userData.mat.opacity = THREE.MathUtils.lerp(this.leftWrinkles.userData.mat.opacity, m.raiseBrows * lBrowGain * 0.72, lerpF);

      // 3) Smile & Lower Facial Droop (CN VII LMN & UMN — unmistakable resting & active asymmetry!)
      const rFaceWeak = p.rightCN7_LMN ? 1.0 : (p.rightCN7_UMN ? 0.92 : (p.rightCN7_mild ? 0.45 : 0));
      const lFaceWeak = p.leftCN7_LMN ? 1.0 : (p.leftCN7_UMN ? 0.92 : (p.leftCN7_mild ? 0.45 : 0));

      setW('mouthSmile_R', m.smile * (1 - rFaceWeak) * 1.55);
      setW('mouthSmile_L', m.smile * (1 - lFaceWeak) * 1.55);
      if (m.smile > 0.1) {
        setW('mouthUpperUp_R', m.smile * (1 - rFaceWeak) * 0.85);
        setW('mouthUpperUp_L', m.smile * (1 - lFaceWeak) * 0.85);
        setW('cheekSquint_R', Math.max(tw.cheekSquint_R || 0, m.smile * (1 - rFaceWeak) * 0.95));
        setW('cheekSquint_L', Math.max(tw.cheekSquint_L || 0, m.smile * (1 - lFaceWeak) * 0.95));
      }
      // Distinct resting & active oral commissure droop + contralateral pull toward intact side
      if (rFaceWeak > 0.2) {
        setW('mouthFrown_R', rFaceWeak * (1.20 + m.smile * 0.45));
        setW('mouthLowerDown_R', rFaceWeak * (0.42 + m.smile * 0.28));
        if (lFaceWeak < 0.2) setW('mouthLeft', rFaceWeak * (0.38 + m.smile * 0.78));
      }
      if (lFaceWeak > 0.2) {
        setW('mouthFrown_L', lFaceWeak * (1.20 + m.smile * 0.45));
        setW('mouthLowerDown_L', lFaceWeak * (0.42 + m.smile * 0.28));
        if (rFaceWeak < 0.2) setW('mouthRight', lFaceWeak * (0.38 + m.smile * 0.78));
      }

      // 4) Jaw Opening, Clench, Jaw Jerk, Cheek Puff & Tongue-in-Cheek Push
      const effJawOpen = Math.max(m.jawOpen, jawJerkOpen);
      setW('jawOpen', effJawOpen);
      if (p.rightCN5_motor && effJawOpen > 0.1) setW('jawRight', effJawOpen * 1.15);
      if (p.leftCN5_motor && effJawOpen > 0.1) setW('jawLeft', effJawOpen * 1.15);

      if (m.jawClench > 0.1) {
        setW('cheekSquint_R', p.rightCN5_motor ? 0.05 : 0.85);
        setW('cheekSquint_L', p.leftCN5_motor ? 0.05 : 0.85);
        setW('mouthFrown_R', p.rightCN5_motor ? 0.05 : 0.35);
        setW('mouthFrown_L', p.leftCN5_motor ? 0.05 : 0.35);
      }

      if (m.cheekPuff > 0.1) {
        const anyWeak7 = (rFaceWeak > 0.5 || lFaceWeak > 0.5);
        setW('cheekPuff', anyWeak7 ? 0.52 : 1.25);
        if (rFaceWeak > 0.5) {
          setW('mouthFrown_R', 1.45);
          setW('mouthLowerDown_R', 0.65);
          setW('mouthLeft', 0.72);
        }
        if (lFaceWeak > 0.5) {
          setW('mouthFrown_L', 1.45);
          setW('mouthLowerDown_L', 0.65);
          setW('mouthRight', 0.72);
        }
      }

      if (m.tonguePushSide) {
        // Right CN XII palsy weakens pushing against the contralateral LEFT cheek (and vice versa)!
        const pushWeak = (m.tonguePushSide === 'left' && p.rightCN12) || (m.tonguePushSide === 'right' && p.leftCN12);
        setW('cheekPuff', pushWeak ? 0.18 : 0.75);
        if (m.tonguePushSide === 'right') setW('mouthRight', pushWeak ? 0.12 : 0.55);
        if (m.tonguePushSide === 'left') setW('mouthLeft', pushWeak ? 0.12 : 0.55);
      }

      // Interpolate weights & blend sparse morph deltas into sculpted head geometry
      let weightDeltaSum = 0;
      Object.keys(this.morphTargets).forEach((k) => {
        const targetVal = tw[k] || 0;
        const nextVal = THREE.MathUtils.lerp(this.weights[k], targetVal, Math.min(1, dt * 13));
        weightDeltaSum += Math.abs(nextVal - this.weights[k]);
        this.weights[k] = nextVal;
      });

      if (weightDeltaSum > 0.0004 || this._prevWeightHash < 0) {
        this._prevWeightHash = 1;
        this._applySculptedMorphs();
      }

      // 5) Illuminated Oropharynx: Deformable Soft Palate Curtain, Uvula (CN IX/X) & Tongue (CN XII)
      const curOpen = this.weights.jawOpen || 0;
      const isOpen = curOpen > 0.18;
      this.oralInterior.visible = isOpen;
      this.oralLight.intensity = THREE.MathUtils.lerp(this.oralLight.intensity, isOpen ? 2.6 : 0, lerpF);

      const ahh = Math.max(m.sayAhh, gagTrigger);
      const phonateVib = ahh > 0.4 ? Math.sin(elapsed * 42) * 0.0025 * ahh : 0;

      // Right (-X, screen left) & Left (+X, screen right) palatal arch heights:
      // Resting baseline = -0.542; Normal "Ahh!" elevates briskly to -0.474!
      // In unilateral CN X palsy ("Curtain Sign"), paralyzed side sags at -0.574 and FAILS to elevate!
      const targetArchR = p.rightCN9_10
        ? (-0.566 - ahh * 0.008)
        : (-0.542 + ahh * 0.068 + phonateVib);
      const targetArchL = p.leftCN9_10
        ? (-0.566 - ahh * 0.008)
        : (-0.542 + ahh * 0.068 + phonateVib);

      // Midline raphe & uvula pull AWAY from lesion toward the contracting intact levator veli palatini!
      let targetRapheShift = 0;
      let targetUvulaTilt = 0;
      if (p.rightCN9_10 && !p.leftCN9_10) {
        // Right palsy -> pulls to Patient's LEFT (+X, screen right)
        targetRapheShift = 0.014 + ahh * 0.040;
        targetUvulaTilt = 0.18 + ahh * 0.46;
      } else if (p.leftCN9_10 && !p.rightCN9_10) {
        // Left palsy -> pulls to Patient's RIGHT (-X, screen left)
        targetRapheShift = -0.014 - ahh * 0.040;
        targetUvulaTilt = -0.18 - ahh * 0.46;
      }

      const palLerp = Math.min(1, dt * 8.0);
      const prevPalHash = this._curArchR + this._curArchL + this._curRapheShift;
      this._curArchR = THREE.MathUtils.lerp(this._curArchR, targetArchR, palLerp);
      this._curArchL = THREE.MathUtils.lerp(this._curArchL, targetArchL, palLerp);
      this._curRapheShift = THREE.MathUtils.lerp(this._curRapheShift, targetRapheShift, palLerp);

      if (isOpen && (Math.abs((this._curArchR + this._curArchL + this._curRapheShift) - prevPalHash) > 0.0001 || ahh > 0.2)) {
        this._updatePalateGeometry(this._curArchR, this._curArchL, this._curRapheShift, false);
      }

      // Anchor Uvula directly to the midline notch of the deformable soft palate!
      const uvulaRootY = this._evalPalateBorderY(this._curRapheShift, this._curArchR, this._curArchL, this._curRapheShift) + 0.006;
      this.uvulaPivot.position.set(this._curRapheShift, uvulaRootY, 0.368);
      this.uvulaPivot.rotation.z = THREE.MathUtils.lerp(this.uvulaPivot.rotation.z, targetUvulaTilt, palLerp);
      // Musculus uvulae shortens & thickens the uvula slightly during active "Ahh!" phonation
      const uvShorten = 1 - ahh * ((p.rightCN9_10 && p.leftCN9_10) ? 0 : 0.16);
      this.uvulaDrop.scale.set(1 + (1 - uvShorten) * 0.25, uvShorten, 1);

      // Tongue: depresses low onto mouth floor during "Ahh!" so palate/uvula stay 100% unobstructed;
      // protrudes forward past lips & deviates TOWARD weak side ("licks the lesion") in CN XII palsy!
      const tOut = m.tongueOut;
      const tongueFloorY = -0.685 - ahh * 0.040 + tOut * 0.025;
      this.tonguePivot.position.z = THREE.MathUtils.lerp(this.tonguePivot.position.z, 0.27 + tOut * 0.34, lerpF);
      this.tonguePivot.position.y = THREE.MathUtils.lerp(this.tonguePivot.position.y, tongueFloorY, lerpF);
      let tongueYaw = 0;
      if (p.rightCN12 && !p.leftCN12) tongueYaw = -0.42 * tOut; // Toward Patient's RIGHT (-X)
      if (p.leftCN12 && !p.rightCN12) tongueYaw = 0.42 * tOut;  // Toward Patient's LEFT (+X)
      this.tonguePivot.rotation.y = THREE.MathUtils.lerp(this.tonguePivot.rotation.y, tongueYaw, lerpF);

      // Per-vertex ipsilateral tongue hemi-atrophy (furrowing) & random vermicular surface fasciculations!
      if ((p.rightCN12 || p.leftCN12) && isOpen) {
        const tAttr = this.tongueGeo.attributes.position;
        const base = this.baseTonguePos;
        for (let i = 0; i < tAttr.count; i++) {
          let bx = base[i * 3], by = base[i * 3 + 1], bz = base[i * 3 + 2];
          const onLesionSide = (p.rightCN12 && bx < -0.006) || (p.leftCN12 && bx > 0.006);
          if (onLesionSide) {
            // Ipsilateral hemi-atrophy (thinner/narrower + corrugated furrows)
            bx *= 0.84;
            by *= 0.80;
            const furrow = Math.sin(bz * 58) * 0.0045;
            const fasc = (tOut < 0.25)
              ? (Math.sin(elapsed * 24 + bx * 45 + bz * 32) * Math.sin(elapsed * 13 + i * 0.7) * 0.0055)
              : 0;
            by += furrow + fasc;
          }
          tAttr.setXYZ(i, bx, by, bz);
        }
        tAttr.needsUpdate = true;
        this.tongueGeo.computeVertexNormals();
      }

      // 6) CN XI SCM & Trapezius (including resting shoulder droop & subtle lateral scapular displacement!)
      const rightSCMEngaged = !this.hitAnim.active && this.targetHeadYawDeg > 4 && !p.rightCN11;
      const leftSCMEngaged = !this.hitAnim.active && this.targetHeadYawDeg < -4 && !p.leftCN11;
      this.rightSCM.scale.x = THREE.MathUtils.lerp(this.rightSCM.scale.x, rightSCMEngaged ? 1.45 : 1.0, lerpF);
      this.leftSCM.scale.x = THREE.MathUtils.lerp(this.leftSCM.scale.x, leftSCMEngaged ? 1.45 : 1.0, lerpF);
      this.rightSCMMat.emissive.setHex(rightSCMEngaged ? 0x0ea5e9 : (!this.hitAnim.active && this.targetHeadYawDeg > 4 && p.rightCN11 ? 0xef4444 : 0x000000));
      this.rightSCMMat.emissiveIntensity = rightSCMEngaged ? 0.32 : (!this.hitAnim.active && this.targetHeadYawDeg > 4 && p.rightCN11 ? 0.42 : 0);
      this.leftSCMMat.emissive.setHex(leftSCMEngaged ? 0x0ea5e9 : (!this.hitAnim.active && this.targetHeadYawDeg < -4 && p.leftCN11 ? 0xef4444 : 0x000000));
      this.leftSCMMat.emissiveIntensity = leftSCMEngaged ? 0.32 : (!this.hitAnim.active && this.targetHeadYawDeg < -4 && p.leftCN11 ? 0.42 : 0);

      const rShrugY = 0.14 + m.shrug * (p.rightCN11 ? 0.03 : 0.24) - (p.rightCN11 ? 0.09 : 0);
      const lShrugY = 0.14 + m.shrug * (p.leftCN11 ? 0.03 : 0.24) - (p.leftCN11 ? 0.09 : 0);
      this.rightShoulder.position.y = THREE.MathUtils.lerp(this.rightShoulder.position.y, rShrugY, lerpF);
      this.leftShoulder.position.y = THREE.MathUtils.lerp(this.leftShoulder.position.y, lShrugY, lerpF);
      this.rightShoulder.position.x = THREE.MathUtils.lerp(this.rightShoulder.position.x, p.rightCN11 ? -1.18 : -1.12, lerpF);
      this.leftShoulder.position.x = THREE.MathUtils.lerp(this.leftShoulder.position.x, p.leftCN11 ? 1.18 : 1.12, lerpF);

      // 7) Clean CT-Glass Hologram Opacity in 3D Orbital X-Ray Mode
      const targetOpacity = this.xrayMode ? 0.17 : 1.0;
      for (let i = 0; i < this.skinMaterials.length; i++) {
        const sm = this.skinMaterials[i];
        sm.opacity = THREE.MathUtils.lerp(sm.opacity, targetOpacity, Math.min(1, dt * 8));
        sm.depthWrite = sm.opacity > 0.65;
      }
    }

    _applySculptedMorphs() {
      const posArr = this.headGeo.attributes.position.array;
      posArr.set(this.baseHeadPos);

      const scale = this._invMorphScale;
      const keys = Object.keys(this.morphTargets);
      for (let k = 0; k < keys.length; k++) {
        const name = keys[k];
        const w = this.weights[name];
        if (w < 0.002) continue;
        const ws = w * scale;
        const sparse = this.morphTargets[name];
        for (let i = 0; i < sparse.length; i += 4) {
          const vi = sparse[i] * 3;
          posArr[vi] += sparse[i + 1] * ws;
          posArr[vi + 1] += sparse[i + 2] * ws;
          posArr[vi + 2] += sparse[i + 3] * ws;
        }
      }
      this.headGeo.attributes.position.needsUpdate = true;
      this.headGeo.computeVertexNormals();
      // Note: this.teethMesh (Mesh 3) is strictly static maxillary (upper) teeth;
      // mandibular (lower) teeth are part of headGeo and move natively with jawOpen/jawLeft/jawRight!
    }

    _updateCamera(dt) {
      const f = Math.min(1, dt * 6.5);
      this.camSpherical.theta = THREE.MathUtils.lerp(this.camSpherical.theta, this.desiredCam.theta, f);
      this.camSpherical.phi = THREE.MathUtils.lerp(this.camSpherical.phi, this.desiredCam.phi, f);
      this.camSpherical.radius = THREE.MathUtils.lerp(this.camSpherical.radius, this.desiredCam.radius, f);
      this.camTarget.lerp(this.desiredCam.target, f);

      const { theta, phi, radius } = this.camSpherical;
      this.camera.position.set(
        this.camTarget.x + radius * Math.sin(phi) * Math.sin(theta),
        this.camTarget.y + radius * Math.cos(phi),
        this.camTarget.z + radius * Math.sin(phi) * Math.cos(theta)
      );
      this.camera.lookAt(this.camTarget);
    }

    _animate() {
      requestAnimationFrame(() => this._animate());
      const dt = Math.min(0.05, this.clock.getDelta());
      const elapsed = this.clock.elapsedTime;

      this._solveEyePhysics(dt, elapsed);
      this._solvePupils(dt);
      this._solveFaceAndNeck(dt, elapsed);
      this._updateCamera(dt);

      this.renderer.render(this.scene, this.camera);

      if (!this._lastEmit || elapsed - this._lastEmit > 0.065) {
        this._lastEmit = elapsed;
        this.onTelemetry({
          pupilRightMm: this.pupilRightMm,
          pupilLeftMm: this.pupilLeftMm,
          headTiltDeg: this.headTiltDeg,
          gaze: this.targetGaze,
          eyeAngles: this.eyeAngles,
          alignment: this.alignment,
          eomActivity: this.eomActivity,
          penlightSide: this.penlightOn ? this.penlightSide : null,
          occludedSide: (this.activeTool === 'occluder') ? this.occludedSide : null,
          altCoverActive: this.altCoverActive,
          camPreset: this.activeCamPreset,
          upgazeFatigue: this.upgazeFatigueAmount
        });
      }
    }
  }

  return SimulatorScene;
})();
