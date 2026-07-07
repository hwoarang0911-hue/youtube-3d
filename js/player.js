import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

const UP = new THREE.Vector3(0, 1, 0);
const RADIUS = 0.35;   // 플레이어 충돌 반경
const SPEED = 4.2;     // m/s
const EYE = 1.6;       // 눈높이

export class Player {
  constructor(camera, colliders, isTouch) {
    this.camera = camera;
    this.colliders = colliders;
    this.isTouch = isTouch;
    this.enabled = false;

    this.keys = new Set();
    this.joy = { x: 0, y: 0 };
    this.vel = new THREE.Vector3();
    this.yaw = 0;
    this.pitch = 0;

    this._fwd = new THREE.Vector3();
    this._right = new THREE.Vector3();
    this._target = new THREE.Vector3();
    this._euler = new THREE.Euler(0, 0, 0, 'YXZ');

    if (!isTouch) {
      this.controls = new PointerLockControls(camera, document.body);
    }

    addEventListener('keydown', (e) => this.keys.add(e.code));
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    addEventListener('blur', () => this.keys.clear());
  }

  update(dt) {
    if (!this.enabled) return;

    let ix = 0;
    let iz = 0;
    const k = this.keys;
    if (k.has('KeyW') || k.has('ArrowUp')) iz += 1;
    if (k.has('KeyS') || k.has('ArrowDown')) iz -= 1;
    if (k.has('KeyD') || k.has('ArrowRight')) ix += 1;
    if (k.has('KeyA') || k.has('ArrowLeft')) ix -= 1;
    ix += this.joy.x;
    iz -= this.joy.y;
    const len = Math.hypot(ix, iz);
    if (len > 1) { ix /= len; iz /= len; }

    this.camera.getWorldDirection(this._fwd);
    this._fwd.y = 0;
    this._fwd.normalize();
    this._right.crossVectors(this._fwd, UP);

    this._target.set(0, 0, 0)
      .addScaledVector(this._fwd, iz)
      .addScaledVector(this._right, ix)
      .multiplyScalar(SPEED);
    this.vel.lerp(this._target, 1 - Math.exp(-12 * dt));

    // 축별로 이동을 시도해 벽에 미끄러지듯 부딪히게 처리
    const p = this.camera.position;
    const nx = p.x + this.vel.x * dt;
    if (this.canStand(nx, p.z)) p.x = nx;
    const nz = p.z + this.vel.z * dt;
    if (this.canStand(p.x, nz)) p.z = nz;
    p.y = EYE;
  }

  canStand(x, z) {
    for (const c of this.colliders) {
      if (x > c.minX - RADIUS && x < c.maxX + RADIUS &&
          z > c.minZ - RADIUS && z < c.maxZ + RADIUS) {
        return false;
      }
    }
    return true;
  }

  // ---------- 모바일: 화면 드래그로 시점 회전 ----------
  initTouchLook(el) {
    let id = null;
    let lx = 0;
    let ly = 0;

    el.addEventListener('touchstart', (e) => {
      if (id === null && e.changedTouches.length) {
        const t = e.changedTouches[0];
        id = t.identifier;
        lx = t.clientX;
        ly = t.clientY;
      }
    }, { passive: true });

    el.addEventListener('touchmove', (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier !== id || !this.enabled) continue;
        this.yaw -= (t.clientX - lx) * 0.005;
        this.pitch = Math.max(-1.35, Math.min(1.35, this.pitch - (t.clientY - ly) * 0.005));
        lx = t.clientX;
        ly = t.clientY;
        this._euler.set(this.pitch, this.yaw, 0);
        this.camera.quaternion.setFromEuler(this._euler);
      }
    }, { passive: true });

    const release = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === id) id = null;
      }
    };
    el.addEventListener('touchend', release);
    el.addEventListener('touchcancel', release);
  }

  // ---------- 모바일: 가상 조이스틱 ----------
  initJoystick(base, stick) {
    const MAX = 40;
    let id = null;

    const move = (t) => {
      const rect = base.getBoundingClientRect();
      let dx = t.clientX - (rect.left + rect.width / 2);
      let dy = t.clientY - (rect.top + rect.height / 2);
      const d = Math.hypot(dx, dy);
      if (d > MAX) {
        dx = (dx / d) * MAX;
        dy = (dy / d) * MAX;
      }
      stick.style.transform = `translate(${dx}px, ${dy}px)`;
      this.joy.x = dx / MAX;
      this.joy.y = dy / MAX;
    };

    base.addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (id === null) {
        id = e.changedTouches[0].identifier;
        move(e.changedTouches[0]);
      }
    });
    base.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        if (t.identifier === id) move(t);
      }
    });
    const release = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === id) {
          id = null;
          this.joy.x = 0;
          this.joy.y = 0;
          stick.style.transform = '';
        }
      }
    };
    base.addEventListener('touchend', release);
    base.addEventListener('touchcancel', release);
  }
}
