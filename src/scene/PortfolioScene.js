import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/**
 * Interactive 3D WebGL scene powered by Three.js.
 * Features a GPS telemetry globe, interactive orbiting tech nodes,
 * curved data arcs, and a switchable 3D project architecture pipeline.
 */
export class PortfolioScene {
  constructor(container, data, callbacks = {}) {
    this.container = container;
    this.data = data;
    this.callbacks = callbacks;

    this.width = container.clientWidth || window.innerWidth;
    this.height = container.clientHeight || window.innerHeight;

    this.mouse = new THREE.Vector2(-99, -99);
    this.normalizedPointer = new THREE.Vector2(0, 0);
    this.raycaster = new THREE.Raycaster();
    this.clock = new THREE.Clock();

    this.interactiveMeshes = [];
    this.hoveredObject = null;
    this.selectedTechId = null;

    this.freeOrbit = false;
    this.activeSection = 'hero';
    this.activeProjectIndex = 0;
    this.telemetryBoost = 0;

    // Camera choreography targets per section
    this.sectionPresets = {
      hero: { pos: new THREE.Vector3(0, 0.4, 8.8), look: new THREE.Vector3(-1.3, 0, 0), globeX: 2.2 },
      about: { pos: new THREE.Vector3(-1.8, 0.8, 8.4), look: new THREE.Vector3(0.4, 0.1, 0), globeX: -2.4 },
      experience: { pos: new THREE.Vector3(2.2, 1.4, 8.6), look: new THREE.Vector3(0, 0, 0), globeX: 2.5 },
      projects: { pos: new THREE.Vector3(0, 1.8, 9.6), look: new THREE.Vector3(0, -0.3, 0), globeX: 0 },
      skills: { pos: new THREE.Vector3(0, 2.2, 8.2), look: new THREE.Vector3(0, 0.1, 0), globeX: 0 },
      education: { pos: new THREE.Vector3(-1.5, -0.4, 8.6), look: new THREE.Vector3(0.6, 0, 0), globeX: -2.2 },
      contact: { pos: new THREE.Vector3(0, 0.6, 8.0), look: new THREE.Vector3(0, 0, 0), globeX: 0 },
    };

    this.targetCameraPos = this.sectionPresets.hero.pos.clone();
    this.targetLookAt = this.sectionPresets.hero.look.clone();
    this.currentLookAt = this.sectionPresets.hero.look.clone();
    this.targetGlobeX = this.sectionPresets.hero.globeX;

    this.satellites = [];
    this.arcPackets = [];
    this.pipelinePackets = [];
    this.shockwaves = [];

    this._initRenderer();
    this._initScene();
    this._initLights();
    this._initStarfield();
    this._initTelemetryGlobe();
    this._initTechNodes();
    this._initPipelineGroup();
    this._initControls();
    this._bindEvents();

    this.setProjectPipeline(0);
    this._animate();
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.container.appendChild(this.renderer.domElement);
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x060911, 0.032);

    this.camera = new THREE.PerspectiveCamera(46, this.width / this.height, 0.1, 120);
    this.camera.position.copy(this.sectionPresets.hero.pos);

    this.worldGroup = new THREE.Group();
    this.scene.add(this.worldGroup);
  }

  _initLights() {
    const ambient = new THREE.AmbientLight(0xdbeafe, 0.7);
    this.scene.add(ambient);

    // Warm studio amber key light matching Surya's portrait rim lighting
    this.amberLight = new THREE.PointLight(0xf59e0b, 16, 28);
    this.amberLight.position.set(-5, 4, 5);
    this.scene.add(this.amberLight);

    // Electric telemetry cyan fill light
    this.cyanLight = new THREE.PointLight(0x22d3ee, 14, 28);
    this.cyanLight.position.set(6, -3, 4);
    this.scene.add(this.cyanLight);

    const rimDir = new THREE.DirectionalLight(0xffffff, 0.9);
    rimDir.position.set(2, 6, 8);
    this.scene.add(rimDir);
  }

  _initStarfield() {
    const count = 1300;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const cAmber = new THREE.Color(0xf59e0b);
    const cCyan = new THREE.Color(0x22d3ee);
    const cSlate = new THREE.Color(0x94a3b8);

    for (let i = 0; i < count; i++) {
      const r = 10 + Math.random() * 28;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      const pick = Math.random();
      const col = pick < 0.2 ? cAmber : pick < 0.45 ? cCyan : cSlate;
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.065,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.starfield = new THREE.Points(geo, mat);
    this.scene.add(this.starfield);
  }

  _initTelemetryGlobe() {
    this.globeCluster = new THREE.Group();
    this.globeCluster.position.x = this.targetGlobeX;
    this.worldGroup.add(this.globeCluster);

    this.globeSpinGroup = new THREE.Group();
    this.globeCluster.add(this.globeSpinGroup);

    // Core dark obsidian sphere
    const coreGeo = new THREE.IcosahedronGeometry(1.58, 3);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x0b1220,
      metalness: 0.75,
      roughness: 0.35,
      emissive: 0x071426,
      emissiveIntensity: 0.6,
    });
    this.globeCore = new THREE.Mesh(coreGeo, coreMat);
    this.globeSpinGroup.add(this.globeCore);

    // Outer geodesic telemetry wireframe
    const wireGeo = new THREE.IcosahedronGeometry(1.66, 2);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      wireframe: true,
      transparent: true,
      opacity: 0.24,
    });
    this.globeWire = new THREE.Mesh(wireGeo, wireMat);
    this.globeSpinGroup.add(this.globeWire);

    // Surface lattice dots
    const dotPos = wireGeo.attributes.position.array;
    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute('position', new THREE.BufferAttribute(dotPos.slice(), 3));
    const dotMat = new THREE.PointsMaterial({
      color: 0xf59e0b,
      size: 0.055,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    });
    this.globeDots = new THREE.Points(dotGeo, dotMat);
    this.globeSpinGroup.add(this.globeDots);

    // Orbital GPS satellite rings
    const ringConfigs = [
      { radius: 2.35, tiltX: 0.48, tiltZ: 0.22, color: 0x22d3ee, speed: 0.55 },
      { radius: 2.68, tiltX: -0.62, tiltZ: 0.78, color: 0xf59e0b, speed: -0.42 },
      { radius: 3.02, tiltX: 1.05, tiltZ: -0.35, color: 0x38bdf8, speed: 0.33 },
    ];

    ringConfigs.forEach((cfg) => {
      const ringHolder = new THREE.Group();
      ringHolder.rotation.x = cfg.tiltX;
      ringHolder.rotation.z = cfg.tiltZ;

      const torusGeo = new THREE.TorusGeometry(cfg.radius, 0.008, 12, 96);
      const torusMat = new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: 0.32,
      });
      const ringMesh = new THREE.Mesh(torusGeo, torusMat);
      ringMesh.rotation.x = Math.PI / 2;
      ringHolder.add(ringMesh);

      // Satellite probe on ring
      const satGeo = new THREE.OctahedronGeometry(0.085, 0);
      const satMat = new THREE.MeshStandardMaterial({
        color: cfg.color,
        emissive: cfg.color,
        emissiveIntensity: 1.4,
        metalness: 0.5,
        roughness: 0.2,
      });
      const satMesh = new THREE.Mesh(satGeo, satMat);
      ringHolder.add(satMesh);

      this.globeCluster.add(ringHolder);
      this.satellites.push({
        mesh: satMesh,
        radius: cfg.radius,
        speed: cfg.speed,
        angle: Math.random() * Math.PI * 2,
      });
    });

    // Curved GPS Telemetry Arcs across the sphere
    const arcPairs = [
      [new THREE.Vector3(1.2, 0.9, 0.7), new THREE.Vector3(-0.9, -0.8, 1.15), 0xf59e0b],
      [new THREE.Vector3(-1.3, 0.6, 0.8), new THREE.Vector3(0.7, -1.1, 0.95), 0x22d3ee],
      [new THREE.Vector3(0.3, 1.45, -0.7), new THREE.Vector3(1.1, -0.4, 1.1), 0x34d399],
    ];

    arcPairs.forEach(([start, end, color], idx) => {
      const s = start.clone().normalize().multiplyScalar(1.66);
      const e = end.clone().normalize().multiplyScalar(1.66);
      const mid = s.clone().add(e).multiplyScalar(0.5).normalize().multiplyScalar(2.35);

      const curve = new THREE.QuadraticBezierCurve3(s, mid, e);
      const arcGeo = new THREE.TubeGeometry(curve, 36, 0.012, 8, false);
      const arcMat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.55,
      });
      const arcMesh = new THREE.Mesh(arcGeo, arcMat);
      this.globeSpinGroup.add(arcMesh);

      const packetGeo = new THREE.SphereGeometry(0.045, 10, 10);
      const packetMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const packet = new THREE.Mesh(packetGeo, packetMat);
      this.globeSpinGroup.add(packet);

      this.arcPackets.push({
        curve,
        mesh: packet,
        t: idx * 0.33,
        speed: 0.28 + idx * 0.06,
      });
    });
  }

  _createLabelSprite(text, accentHex = '#22d3ee') {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 512;
    canvas.height = 128;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Pill background
    const padX = 28;
    const w = 456;
    const h = 76;
    const x = padX;
    const y = 26;
    const r = 38;

    ctx.fillStyle = 'rgba(7, 11, 20, 0.84)';
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 4;

    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.font = '600 32px "Space Grotesk", "Inter", sans-serif';
    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 2);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    const spriteMat = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(spriteMat);
    sprite.scale.set(1.65, 0.41, 1);
    return sprite;
  }

  _initTechNodes() {
    this.techNodesGroup = new THREE.Group();
    this.globeCluster.add(this.techNodesGroup);

    const geometries = [
      new THREE.OctahedronGeometry(0.24, 0),
      new THREE.DodecahedronGeometry(0.22, 0),
      new THREE.IcosahedronGeometry(0.23, 0),
      new THREE.BoxGeometry(0.32, 0.32, 0.32),
      new THREE.TorusKnotGeometry(0.16, 0.055, 64, 12),
      new THREE.ConeGeometry(0.22, 0.38, 6),
    ];

    this.techNodeEntries = [];
    const total = this.data.techNodes.length;

    this.data.techNodes.forEach((node, idx) => {
      const angle = (idx / total) * Math.PI * 2;
      const radius = 3.15;
      const yOffset = Math.sin(idx * 1.4) * 0.95;

      const holder = new THREE.Group();
      holder.position.set(Math.cos(angle) * radius, yOffset, Math.sin(angle) * radius);

      const mat = new THREE.MeshStandardMaterial({
        color: node.color,
        emissive: node.color,
        emissiveIntensity: 0.45,
        metalness: 0.55,
        roughness: 0.25,
      });

      const mesh = new THREE.Mesh(geometries[idx % geometries.length], mat);
      mesh.userData = {
        kind: 'tech',
        payload: node,
        baseScale: 1,
      };
      holder.add(mesh);

      // Wireframe halo
      const haloGeo = new THREE.IcosahedronGeometry(0.35, 0);
      const haloMat = new THREE.MeshBasicMaterial({
        color: node.color,
        wireframe: true,
        transparent: true,
        opacity: 0.32,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      holder.add(halo);

      // Label sprite
      const hexStr = `#${node.color.toString(16).padStart(6, '0')}`;
      const sprite = this._createLabelSprite(node.label, hexStr);
      sprite.position.set(0, 0.52, 0);
      holder.add(sprite);

      this.techNodesGroup.add(holder);
      this.interactiveMeshes.push(mesh);
      this.techNodeEntries.push({
        id: node.id,
        holder,
        mesh,
        halo,
        sprite,
        baseAngle: angle,
        radius,
        yOffset,
      });
    });
  }

  _initPipelineGroup() {
    this.pipelineGroup = new THREE.Group();
    this.pipelineGroup.position.set(0, -0.4, 0);
    this.pipelineGroup.visible = false;
    this.worldGroup.add(this.pipelineGroup);
  }

  setProjectPipeline(projectIndex) {
    this.activeProjectIndex = projectIndex;
    const project = this.data.projects[projectIndex];
    if (!project) return;

    // Remove previous pipeline meshes from interactive list & group
    this.interactiveMeshes = this.interactiveMeshes.filter((m) => m.userData.kind !== 'pipeline');
    while (this.pipelineGroup.children.length > 0) {
      const child = this.pipelineGroup.children[0];
      this.pipelineGroup.remove(child);
    }
    this.pipelinePackets = [];

    const stages = project.pipeline;
    const points = [];
    const spacing = 2.35;
    const startX = -((stages.length - 1) * spacing) / 2;

    stages.forEach((stage, i) => {
      const x = startX + i * spacing;
      const z = Math.sin((i / (stages.length - 1)) * Math.PI) * 0.95;
      const y = (i % 2 === 0 ? 0.22 : -0.18);
      const pos = new THREE.Vector3(x, y, z);
      points.push(pos);

      const nodeGroup = new THREE.Group();
      nodeGroup.position.copy(pos);

      // Pedestal ring
      const baseGeo = new THREE.CylinderGeometry(0.46, 0.54, 0.14, 24);
      const baseMat = new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        metalness: 0.8,
        roughness: 0.25,
      });
      const base = new THREE.Mesh(baseGeo, baseMat);
      base.position.y = -0.45;
      nodeGroup.add(base);

      // Glowing core module
      const modGeo = new THREE.OctahedronGeometry(0.36, 1);
      const modMat = new THREE.MeshStandardMaterial({
        color: stage.color,
        emissive: stage.color,
        emissiveIntensity: 0.65,
        metalness: 0.45,
        roughness: 0.2,
      });
      const mod = new THREE.Mesh(modGeo, modMat);
      mod.userData = {
        kind: 'pipeline',
        payload: {
          ...stage,
          projectTitle: project.title,
        },
        baseScale: 1,
      };
      nodeGroup.add(mod);
      this.interactiveMeshes.push(mod);

      // Halo ring
      const ringGeo = new THREE.TorusGeometry(0.56, 0.015, 10, 48);
      const ringMat = new THREE.MeshBasicMaterial({
        color: stage.color,
        transparent: true,
        opacity: 0.65,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = -0.36;
      nodeGroup.add(ring);

      const hexStr = `#${stage.color.toString(16).padStart(6, '0')}`;
      const label = this._createLabelSprite(`${stage.step} · ${stage.name}`, hexStr);
      label.position.set(0, 0.72, 0);
      nodeGroup.add(label);

      this.pipelineGroup.add(nodeGroup);
    });

    // Connect pipeline stages with glowing curved conduit
    const curve = new THREE.CatmullRomCurve3(points);
    const tubeGeo = new THREE.TubeGeometry(curve, 72, 0.03, 10, false);
    const tubeMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.45,
    });
    const tube = new THREE.Mesh(tubeGeo, tubeMat);
    this.pipelineGroup.add(tube);

    // Animated telemetry packets traveling along pipeline
    for (let i = 0; i < 6; i++) {
      const pktGeo = new THREE.SphereGeometry(0.085, 12, 12);
      const pktMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xf59e0b : 0x22d3ee,
      });
      const pkt = new THREE.Mesh(pktGeo, pktMat);
      this.pipelineGroup.add(pkt);
      this.pipelinePackets.push({
        curve,
        mesh: pkt,
        t: i / 6,
        speed: 0.22,
      });
    }
  }

  _initControls() {
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = false;
    this.controls.minDistance = 4.2;
    this.controls.maxDistance = 15.0;
    this.controls.enabled = false;
  }

  _bindEvents() {
    this._onResize = () => {
      this.width = this.container.clientWidth || window.innerWidth;
      this.height = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = this.width / this.height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(this.width, this.height);
    };

    this._onPointerMove = (e) => {
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.normalizedPointer.set(this.mouse.x, this.mouse.y);

      if (this.callbacks.onPointerMove) {
        this.callbacks.onPointerMove(e.clientX, e.clientY);
      }
    };

    this._onClick = () => {
      if (this.hoveredObject) {
        const { kind, payload } = this.hoveredObject.userData;
        this.emitShockwave(this.hoveredObject.getWorldPosition(new THREE.Vector3()), payload.color || 0x22d3ee);
        if (this.callbacks.onNodeSelect) {
          this.callbacks.onNodeSelect(kind, payload);
        }
      }
    };

    window.addEventListener('resize', this._onResize);
    window.addEventListener('pointermove', this._onPointerMove);
    this.renderer.domElement.addEventListener('click', this._onClick);
  }

  emitShockwave(origin, color = 0x22d3ee) {
    const geo = new THREE.RingGeometry(0.18, 0.24, 36);
    const mat = new THREE.MeshBasicMaterial({
      color,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });
    const ring = new THREE.Mesh(geo, mat);
    ring.position.copy(origin);
    ring.lookAt(this.camera.position);
    this.scene.add(ring);
    this.shockwaves.push({ mesh: ring, age: 0 });
  }

  triggerTelemetryPulse() {
    this.telemetryBoost = 1.6;
    const center = this.pipelineGroup.visible
      ? new THREE.Vector3(0, 0, 0)
      : this.globeCluster.getWorldPosition(new THREE.Vector3());
    this.emitShockwave(center, 0xf59e0b);
  }

  setSection(sectionId) {
    this.activeSection = sectionId;
    const preset = this.sectionPresets[sectionId] || this.sectionPresets.hero;

    // On narrow viewports keep globe centered so it never clips off-screen
    const isNarrow = window.innerWidth < 960;
    this.targetGlobeX = isNarrow ? 0 : preset.globeX;

    if (!this.freeOrbit) {
      this.targetCameraPos.copy(preset.pos);
      this.targetLookAt.copy(isNarrow ? new THREE.Vector3(0, 0, 0) : preset.look);
    }

    const showPipeline = sectionId === 'projects';
    this.pipelineGroup.visible = showPipeline;
    this.globeCluster.visible = !showPipeline;
  }

  setFreeOrbit(enabled) {
    this.freeOrbit = enabled;
    this.controls.enabled = enabled;
    if (enabled) {
      this.controls.target.copy(
        this.pipelineGroup.visible
          ? new THREE.Vector3(0, 0, 0)
          : new THREE.Vector3(this.globeCluster.position.x, 0, 0)
      );
      this.controls.update();
    } else {
      this.setSection(this.activeSection);
    }
  }

  resetView() {
    this.setFreeOrbit(false);
    this.setSection(this.activeSection);
  }

  focusTechNode(techId) {
    this.selectedTechId = techId;
    const entry = this.techNodeEntries.find((e) => e.id === techId);
    if (entry) {
      const worldPos = entry.mesh.getWorldPosition(new THREE.Vector3());
      this.emitShockwave(worldPos, entry.mesh.material.color.getHex());
      this.triggerTelemetryPulse();
    }
  }

  _updateRaycast() {
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const activeTargets = this.interactiveMeshes.filter((m) => {
      let p = m;
      while (p) {
        if (!p.visible) return false;
        p = p.parent;
      }
      return true;
    });

    const hits = this.raycaster.intersectObjects(activeTargets, false);
    const hitObj = hits.length > 0 ? hits[0].object : null;

    if (hitObj !== this.hoveredObject) {
      this.hoveredObject = hitObj;
      this.renderer.domElement.style.cursor = hitObj ? 'pointer' : this.freeOrbit ? 'grab' : 'default';
      if (this.callbacks.onNodeHover) {
        this.callbacks.onNodeHover(hitObj ? hitObj.userData : null);
      }
    }
  }

  _animate() {
    this._rafId = requestAnimationFrame(() => this._animate());

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.getElapsedTime();

    if (this.telemetryBoost > 0) {
      this.telemetryBoost = Math.max(0, this.telemetryBoost - dt * 0.9);
    }
    const speedMult = 1 + this.telemetryBoost * 1.8;

    // Gentle starfield rotation
    this.starfield.rotation.y += dt * 0.018;
    this.starfield.rotation.x = Math.sin(elapsed * 0.08) * 0.04;

    // Smooth globe horizontal positioning across sections
    this.globeCluster.position.x += (this.targetGlobeX - this.globeCluster.position.x) * 0.06;

    // Spin globe
    this.globeSpinGroup.rotation.y += dt * 0.16 * speedMult;

    // Orbit satellites
    this.satellites.forEach((sat) => {
      sat.angle += dt * sat.speed * speedMult;
      sat.mesh.position.set(
        Math.cos(sat.angle) * sat.radius,
        0,
        Math.sin(sat.angle) * sat.radius
      );
      sat.mesh.rotation.y += dt * 2.2;
    });

    // Arc packets
    this.arcPackets.forEach((p) => {
      p.t = (p.t + dt * p.speed * speedMult) % 1;
      const pos = p.curve.getPointAt(p.t);
      p.mesh.position.copy(pos);
    });

    // Tech node constellation orbit & hover scaling
    this.techNodeEntries.forEach((entry, idx) => {
      const orbitAngle = entry.baseAngle + elapsed * 0.12 * (1 + this.telemetryBoost * 0.5);
      entry.holder.position.x = Math.cos(orbitAngle) * entry.radius;
      entry.holder.position.z = Math.sin(orbitAngle) * entry.radius;
      entry.holder.position.y = entry.yOffset + Math.sin(elapsed * 1.2 + idx) * 0.18;

      entry.mesh.rotation.x += dt * 0.7;
      entry.mesh.rotation.y += dt * 0.9;
      entry.halo.rotation.y -= dt * 0.5;

      const isHovered = this.hoveredObject === entry.mesh;
      const isSelected = this.selectedTechId === entry.id;
      const targetScale = isHovered ? 1.42 : isSelected ? 1.25 : 1.0;
      entry.mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.14);
      entry.mesh.material.emissiveIntensity = isHovered || isSelected ? 1.25 : 0.48;
    });

    // Pipeline packets
    if (this.pipelineGroup.visible) {
      this.pipelinePackets.forEach((p) => {
        p.t = (p.t + dt * p.speed * speedMult) % 1;
        p.mesh.position.copy(p.curve.getPointAt(p.t));
      });
      this.interactiveMeshes.forEach((m) => {
        if (m.userData.kind === 'pipeline') {
          m.rotation.y += dt * 0.9;
          const isHovered = this.hoveredObject === m;
          const s = isHovered ? 1.32 : 1.0;
          m.scale.lerp(new THREE.Vector3(s, s, s), 0.14);
        }
      });
    }

    // Shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.age += dt;
      const s = 1 + sw.age * 10;
      sw.mesh.scale.set(s, s, s);
      sw.mesh.material.opacity = Math.max(0, 0.9 - sw.age * 1.2);
      if (sw.age >= 0.75) {
        this.scene.remove(sw.mesh);
        sw.mesh.geometry.dispose();
        sw.mesh.material.dispose();
        this.shockwaves.splice(i, 1);
      }
    }

    // Camera choreography vs free orbit
    if (this.freeOrbit) {
      this.controls.update();
    } else {
      const parallaxX = this.normalizedPointer.x * 0.45;
      const parallaxY = this.normalizedPointer.y * 0.3;
      const desiredPos = new THREE.Vector3(
        this.targetCameraPos.x + parallaxX,
        this.targetCameraPos.y + parallaxY,
        this.targetCameraPos.z
      );
      this.camera.position.lerp(desiredPos, 0.055);
      this.currentLookAt.lerp(this.targetLookAt, 0.06);
      this.camera.lookAt(this.currentLookAt);
    }

    this._updateRaycast();
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    cancelAnimationFrame(this._rafId);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('pointermove', this._onPointerMove);
    this.renderer.domElement.removeEventListener('click', this._onClick);
    this.controls.dispose();
    this.renderer.dispose();
  }
}
