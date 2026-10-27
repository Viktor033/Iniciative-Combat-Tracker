/**
 * 3D Physics-Based Polyhedral Dice Roller Engine
 * Powered by Three.js and Web Audio API Synthesis
 * Inspired by Nivel20 & Dice-Box
 */

// Global THREE reference (from CDN or module)
declare const THREE: any;

export interface SingleDieSpec {
  id: string;
  diceType: number; // 4, 6, 8, 10, 12, 20, 100
  targetValue: number;
  label?: string;
}

export interface ActivePhysicsDie {
  id: string;
  diceType: number;
  targetValue: number;
  meshGroup: any; // THREE.Group
  pos: { x: number; y: number; z: number };
  vel: { x: number; y: number; z: number };
  angVel: { x: number; y: number; z: number };
  targetQuaternion: any; // THREE.Quaternion
  isSettled: boolean;
  settleProgress: number;
  bounces: number;
  mass: number;
  settleDelay: number;
}

export interface DiceEngineCallbacks {
  onAllSettled?: () => void;
  onDieBounce?: (die: ActivePhysicsDie, intensity: number) => void;
}

/**
 * Web Audio API Dice Sound Synthesizer (Zero external dependencies)
 */
export class DiceAudioSynthesizer {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /**
   * Synthesize realistic clattering wood/acrylic dice bounce
   */
  public playBounce(intensity: number = 1.0) {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      // Pitch variation based on dice material clatter
      const baseFreq = 180 + Math.random() * 220;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.4, now + 0.045);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(baseFreq * 1.5, now);
      filter.Q.setValueAtTime(3.0, now);

      const vol = Math.min(0.4, 0.08 + intensity * 0.25);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.055);
    } catch {
      // Audio fallback silent
    }
  }

  /**
   * Synthesize gentle chime when dice come to rest
   */
  public playSettled() {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      [880, 1320].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.06);

        gain.gain.setValueAtTime(0.08, now + idx * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.06 + 0.35);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + idx * 0.06);
        osc.stop(now + idx * 0.06 + 0.4);
      });
    } catch {}
  }

  /**
   * Triumphant golden fanfare for Natural 20
   */
  public playCriticalHit() {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);

        gain.gain.setValueAtTime(0.12, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.6);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.65);
      });
    } catch {}
  }

  /**
   * Dramatic low rumble thud for Natural 1
   */
  public playCriticalMiss() {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(95, now);
      osc.frequency.exponentialRampToValueAtTime(35, now + 0.45);

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.55);
    } catch {}
  }
}

/**
 * 3D Physics Simulation & WebGL Polyhedral Renderer
 */
export class Dice3DPhysicsEngine {
  private canvas: HTMLCanvasElement;
  private renderer: any; // THREE.WebGLRenderer
  private scene: any; // THREE.Scene
  private camera: any; // THREE.PerspectiveCamera
  private animFrameId: number | null = null;
  private audio: DiceAudioSynthesizer;
  private dice: ActivePhysicsDie[] = [];
  private callbacks: DiceEngineCallbacks;
  private isRunning: boolean = false;
  private allSettledTriggered: boolean = false;
  private elapsedSeconds: number = 0;
  private particles: any[] = []; // Spark & shockwave particles

  // Physics World Constants
  private readonly GRAVITY = -34.0;
  private readonly FLOOR_Y = -3.2;
  private readonly RESTITUTION = 0.54;
  private readonly FRICTION = 0.94;
  private readonly ANGULAR_DAMPING = 0.93;

  constructor(canvas: HTMLCanvasElement, callbacks: DiceEngineCallbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.audio = new DiceAudioSynthesizer();
    this.initThree();
  }

  private initThree() {
    if (typeof THREE === 'undefined') return;

    this.scene = new THREE.Scene();

    const aspect = this.canvas.clientWidth / (this.canvas.clientHeight || 1);
    this.camera = new THREE.PerspectiveCamera(42, aspect, 0.1, 100);
    this.camera.position.set(0, 9.5, 18.5);
    this.camera.lookAt(0, -0.5, 0);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setSize(this.canvas.clientWidth, this.canvas.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Dynamic Lighting System
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
    this.scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.9);
    dirLight1.position.set(12, 22, 16);
    this.scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x818cf8, 0.6); // Indigo accent rim
    dirLight2.position.set(-16, 12, -8);
    this.scene.add(dirLight2);

    const floorLight = new THREE.DirectionalLight(0x10b981, 0.25); // Subtle emerald floor bounce
    floorLight.position.set(0, -5, 5);
    this.scene.add(floorLight);

    this.handleResize = this.handleResize.bind(this);
    window.addEventListener('resize', this.handleResize);
  }

  public handleResize() {
    if (!this.renderer || !this.camera || !this.canvas) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  /**
   * Helper to generate a number texture on canvas
   */
  private createFaceTexture(
    text: string,
    isCrit20: boolean,
    isCrit1: boolean
  ): any {
    const cvs = document.createElement('canvas');
    cvs.width = 128;
    cvs.height = 128;
    const ctx = cvs.getContext('2d')!;

    ctx.clearRect(0, 0, 128, 128);

    ctx.save();
    ctx.beginPath();
    ctx.arc(64, 64, 48, 0, Math.PI * 2);

    if (isCrit20) {
      ctx.fillStyle = 'rgba(6, 95, 70, 0.95)';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 6;
    } else if (isCrit1) {
      ctx.fillStyle = 'rgba(136, 19, 55, 0.95)';
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 6;
    } else {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = '#818cf8';
      ctx.lineWidth = 4;
    }
    ctx.fill();
    ctx.stroke();

    ctx.font = 'bold 44px "JetBrains Mono", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isCrit20 ? '#fef08a' : isCrit1 ? '#ffe4e6' : '#ffffff';
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 6;
    ctx.fillText(text, 64, 64);

    // Indicator dot under 6 and 9
    if (text === '6' || text === '9') {
      ctx.beginPath();
      ctx.arc(64, 92, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = ctx.fillStyle;
      ctx.fill();
    }
    ctx.restore();

    const texture = new THREE.CanvasTexture(cvs);
    texture.needsUpdate = true;
    return texture;
  }

  /**
   * Generate Polyhedral Geometry & Face Normal Badges
   */
  private createPolyhedralMesh(
    diceType: number,
    targetValue: number
  ): {
    group: any;
    normals: { value: number; normal: any; center: any }[];
  } {
    let geometry: any;
    let baseRadius = 1.7;

    switch (diceType) {
      case 4:
        geometry = new THREE.TetrahedronGeometry(1.9, 0);
        break;
      case 6:
        geometry = new THREE.BoxGeometry(2.0, 2.0, 2.0);
        break;
      case 8:
        geometry = new THREE.OctahedronGeometry(1.8, 0);
        break;
      case 10:
      case 100:
        geometry = new THREE.CylinderGeometry(0, 1.8, 2.6, 10, 1);
        break;
      case 12:
        geometry = new THREE.DodecahedronGeometry(1.7, 0);
        break;
      case 20:
      default:
        geometry = new THREE.IcosahedronGeometry(1.8, 0);
        break;
    }

    geometry = geometry.toNonIndexed();
    geometry.computeVertexNormals();

    // Material with metallic/resin specular reflection
    const isCritHit = diceType === 20 && targetValue === 20;
    const isCritMiss = diceType === 20 && targetValue === 1;

    const baseColor = isCritHit ? 0x064e3b : isCritMiss ? 0x4c0519 : 0x1e1b4b;
    const edgeColor = isCritHit ? 0xfbbf24 : isCritMiss ? 0xf43f5e : 0x818cf8;

    const material = new THREE.MeshStandardMaterial({
      color: baseColor,
      roughness: 0.28,
      metalness: 0.72
    });

    const baseMesh = new THREE.Mesh(geometry, material);

    // Gold/silver metallic beveled edges
    const wireframeGeo = new THREE.WireframeGeometry(geometry);
    const wireframeMat = new THREE.LineBasicMaterial({
      color: edgeColor,
      linewidth: 2,
      transparent: true,
      opacity: 0.75
    });
    const wireframeMesh = new THREE.LineSegments(wireframeGeo, wireframeMat);

    const group = new THREE.Group();
    group.add(baseMesh);
    group.add(wireframeMesh);

    // Extract unique faces and assign normals
    const pos = geometry.attributes.position.array;
    const faceCount = pos.length / 9;
    const rawFaces: { center: any; normal: any }[] = [];

    for (let f = 0; f < faceCount; f++) {
      const ax = pos[f * 9], ay = pos[f * 9 + 1], az = pos[f * 9 + 2];
      const bx = pos[f * 9 + 3], by = pos[f * 9 + 4], bz = pos[f * 9 + 5];
      const cx = pos[f * 9 + 6], cy = pos[f * 9 + 7], cz = pos[f * 9 + 8];

      const center = new THREE.Vector3(
        (ax + bx + cx) / 3,
        (ay + by + cy) / 3,
        (az + bz + cz) / 3
      );
      const normal = center.clone().normalize();
      rawFaces.push({ center, normal });
    }

    // Cluster raw faces that share approximately the same normal
    const uniqueFaces: { center: any; normal: any }[] = [];
    rawFaces.forEach(rf => {
      const exists = uniqueFaces.some(uf => uf.normal.angleTo(rf.normal) < 0.18);
      if (!exists) {
        uniqueFaces.push(rf);
      }
    });

    // Map face values
    const facesWithValues: { value: number; normal: any; center: any }[] = [];
    const totalFaces = Math.min(diceType, uniqueFaces.length);

    uniqueFaces.slice(0, totalFaces).forEach((uf, idx) => {
      let faceValue = idx + 1;
      if (diceType === 10) {
        faceValue = idx; // 0 to 9
      } else if (diceType === 100) {
        faceValue = idx * 10; // 00, 10... 90
      }

      facesWithValues.push({
        value: faceValue,
        normal: uf.normal,
        center: uf.center
      });

      // Attach crisp 3D badge
      const is20 = diceType === 20 && faceValue === 20;
      const is1 = diceType === 20 && faceValue === 1;
      const texture = this.createFaceTexture(`${faceValue}`, is20, is1);

      const badgeGeo = new THREE.PlaneGeometry(1.05, 1.05);
      const badgeMat = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const badgeMesh = new THREE.Mesh(badgeGeo, badgeMat);
      badgeMesh.position.copy(uf.center.clone().multiplyScalar(1.025));
      badgeMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), uf.normal);
      group.add(badgeMesh);
    });

    return { group, normals: facesWithValues };
  }

  /**
   * Throw single or multiple dice across the canvas with physics
   */
  public throwDice(diceSpecs: SingleDieSpec[]) {
    if (typeof THREE === 'undefined') return;

    // Reset current active dice
    this.clear();
    this.elapsedSeconds = 0;
    this.allSettledTriggered = false;

    const count = diceSpecs.length;

    diceSpecs.forEach((spec, index) => {
      const { group, normals } = this.createPolyhedralMesh(spec.diceType, spec.targetValue);

      // Find the normal corresponding to the target roll value
      let targetFace = normals.find(n => n.value === spec.targetValue);
      if (!targetFace && normals.length > 0) {
        targetFace = normals[0];
      }

      // Camera view direction vector (looking slightly tilted up)
      const cameraViewVector = new THREE.Vector3(0, 0.42, 0.91).normalize();
      const targetQuat = new THREE.Quaternion();
      if (targetFace) {
        targetQuat.setFromUnitVectors(targetFace.normal, cameraViewVector);
      }

      // Calculate throwing origin: disperse along screen corners
      const side = index % 2 === 0 ? -1 : 1;
      const startX = side * (7.5 + Math.random() * 3.5);
      const startY = 4.0 + Math.random() * 4.0;
      const startZ = -4.0 - Math.random() * 4.0;

      // Initial linear velocity towards center
      const targetCenterX = (index - (count - 1) / 2) * 2.8;
      const vx = (targetCenterX - startX) * (1.6 + Math.random() * 0.4);
      const vy = 12.0 + Math.random() * 8.0;
      const vz = 2.0 + Math.random() * 6.0;

      // Wild initial tumble angular velocity
      const angVel = {
        x: (Math.random() - 0.5) * 28.0,
        y: (Math.random() - 0.5) * 32.0,
        z: (Math.random() - 0.5) * 28.0
      };

      group.position.set(startX, startY, startZ);
      group.rotation.set(
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2
      );
      this.scene.add(group);

      const die: ActivePhysicsDie = {
        id: spec.id,
        diceType: spec.diceType,
        targetValue: spec.targetValue,
        meshGroup: group,
        pos: { x: startX, y: startY, z: startZ },
        vel: { x: vx, y: vy, z: vz },
        angVel,
        targetQuaternion: targetQuat,
        isSettled: false,
        settleProgress: 0,
        bounces: 0,
        mass: 1.0,
        settleDelay: 0.92 + index * 0.08
      };

      this.dice.push(die);
    });

    this.startLoop();
  }

  private startLoop() {
    if (this.isRunning) return;
    this.isRunning = true;
    let lastTime = performance.now();

    const loop = (currentTime: number) => {
      const dt = Math.min((currentTime - lastTime) / 1000, 0.05);
      lastTime = currentTime;

      this.updatePhysics(dt);
      this.renderer.render(this.scene, this.camera);

      if (this.isRunning) {
        this.animFrameId = requestAnimationFrame(loop);
      }
    };

    this.animFrameId = requestAnimationFrame(loop);
  }

  private updatePhysics(dt: number) {
    this.elapsedSeconds += dt;
    let allSettled = true;

    for (const die of this.dice) {
      if (die.isSettled) continue;
      allSettled = false;

      // 1. Gravity & Position Update
      die.vel.y += this.GRAVITY * dt;
      die.pos.x += die.vel.x * dt;
      die.pos.y += die.vel.y * dt;
      die.pos.z += die.vel.z * dt;

      // 2. Floor Collision
      if (die.pos.y <= this.FLOOR_Y) {
        die.pos.y = this.FLOOR_Y;
        const impactSpeed = Math.abs(die.vel.y);

        if (impactSpeed > 1.2) {
          die.vel.y = -die.vel.y * this.RESTITUTION;
          die.vel.x *= this.FRICTION;
          die.vel.z *= this.FRICTION;

          // Angular spin transfer on bounce
          die.angVel.x = die.angVel.x * this.ANGULAR_DAMPING + (Math.random() - 0.5) * 4;
          die.angVel.z = die.angVel.z * this.ANGULAR_DAMPING + (Math.random() - 0.5) * 4;

          die.bounces++;
          this.audio.playBounce(Math.min(1.0, impactSpeed / 18.0));
          if (this.callbacks.onDieBounce) {
            this.callbacks.onDieBounce(die, impactSpeed);
          }
        } else {
          // Zero vertical speed when velocity drops
          die.vel.y = 0;
          die.vel.x *= 0.88;
          die.vel.z *= 0.88;
        }
      }

      // 3. Screen Boundary Bouncing
      if (die.pos.x < -8.5) { die.pos.x = -8.5; die.vel.x = -die.vel.x * 0.6; }
      if (die.pos.x > 8.5) { die.pos.x = 8.5; die.vel.x = -die.vel.x * 0.6; }
      if (die.pos.z < -10) { die.pos.z = -10; die.vel.z = -die.vel.z * 0.6; }
      if (die.pos.z > 5) { die.pos.z = 5; die.vel.z = -die.vel.z * 0.6; }

      // 4. Progressive Deceleration & Face Snapping
      if (this.elapsedSeconds >= 0.8) {
        die.vel.x *= 0.92;
        die.vel.z *= 0.92;
        die.angVel.x *= 0.92;
        die.angVel.y *= 0.92;
        die.angVel.z *= 0.92;
      }

      if (this.elapsedSeconds >= die.settleDelay) {
        die.vel.x *= 0.82;
        die.vel.y *= 0.82;
        die.vel.z *= 0.82;
        die.settleProgress += dt * 3.5;
        if (die.settleProgress >= 1.0) {
          die.settleProgress = 1.0;
          die.isSettled = true;
          die.vel.x = 0;
          die.vel.y = 0;
          die.vel.z = 0;
          die.meshGroup.quaternion.copy(die.targetQuaternion);
        } else {
          die.meshGroup.quaternion.slerp(die.targetQuaternion, die.settleProgress);
        }
      } else {
        // Vigorous 3D tumbling rotation
        const deltaEuler = new THREE.Euler(
          die.angVel.x * dt,
          die.angVel.y * dt,
          die.angVel.z * dt
        );
        const deltaQuat = new THREE.Quaternion().setFromEuler(deltaEuler);
        die.meshGroup.quaternion.multiply(deltaQuat);
      }

      die.meshGroup.position.set(die.pos.x, die.pos.y, die.pos.z);
    }

    // When all dice complete settling
    if (allSettled && this.dice.length > 0 && !this.allSettledTriggered) {
      this.allSettledTriggered = true;
      this.handleSettledComplete();
    }
  }

  private handleSettledComplete() {
    this.audio.playSettled();

    // Check critical hits or misses
    const hasNat20 = this.dice.some(d => d.diceType === 20 && d.targetValue === 20);
    const hasNat1 = this.dice.some(d => d.diceType === 20 && d.targetValue === 1);

    if (hasNat20) {
      this.audio.playCriticalHit();
    } else if (hasNat1) {
      this.audio.playCriticalMiss();
    }

    if (this.callbacks.onAllSettled) {
      this.callbacks.onAllSettled();
    }
  }

  /**
   * Clear active dice from scene
   */
  public clear() {
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    this.isRunning = false;

    this.dice.forEach(d => {
      this.scene.remove(d.meshGroup);
    });
    this.dice = [];

    if (this.renderer && this.scene && this.camera) {
      this.renderer.setClearColor(0x000000, 0);
      this.renderer.clear();
    }
  }

  public destroy() {
    this.clear();
    window.removeEventListener('resize', this.handleResize);
  }
}
