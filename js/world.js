import * as THREE from 'three';
import { LOCATIONS } from './locations.js';
import { buildCafe } from './rooms/cafe.js';
import { buildRoom } from './rooms/room.js';
import { buildStudio } from './rooms/studio.js';

// 건물 크기: x [-14, 14], z [-10, 8], 벽 높이 3.5
const WALL_H = 3.5;
const WALL_T = 0.3;
const DOOR_W = 1.8;
const DOOR_H = 2.3;

export function buildWorld(scene) {
  const colliders = [];
  const markers = [];
  const matCache = new Map();

  const ctx = {
    scene,
    colliders,

    mat(color, emissive = 0x000000, emissiveIntensity = 1) {
      const key = `${color}|${emissive}|${emissiveIntensity}`;
      if (!matCache.has(key)) {
        matCache.set(key, new THREE.MeshLambertMaterial({
          color, emissive, emissiveIntensity,
        }));
      }
      return matCache.get(key);
    },

    addCollider(cx, cz, w, d) {
      colliders.push({
        minX: cx - w / 2, maxX: cx + w / 2,
        minZ: cz - d / 2, maxZ: cz + d / 2,
      });
    },

    box(w, h, d, color, x, y, z, opts = {}) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        opts.emissive != null
          ? ctx.mat(color, opts.emissive, opts.emissiveIntensity ?? 1)
          : ctx.mat(color),
      );
      mesh.position.set(x, y, z);
      if (opts.rotY) mesh.rotation.y = opts.rotY;
      scene.add(mesh);
      if (opts.solid) ctx.addCollider(x, z, w + 0.15, d + 0.15);
      return mesh;
    },

    cyl(rTop, rBottom, h, color, x, y, z, opts = {}) {
      const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(rTop, rBottom, h, opts.seg ?? 14),
        opts.emissive != null
          ? ctx.mat(color, opts.emissive, opts.emissiveIntensity ?? 1)
          : ctx.mat(color),
      );
      mesh.position.set(x, y, z);
      scene.add(mesh);
      if (opts.solid) ctx.addCollider(x, z, rBottom * 2 + 0.2, rBottom * 2 + 0.2);
      return mesh;
    },

    // 캔버스로 텍스트 텍스처 생성 (폰트 로딩 불필요)
    textTexture(text, { bg = '#171a22', fg = '#f0ede6', w = 512, h = 160, font = 'bold 72px sans-serif' } = {}) {
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const g = canvas.getContext('2d');
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      g.fillStyle = fg;
      g.font = font;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(text, w / 2, h / 2 + 4);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    },

    plant(x, z, scale = 1) {
      ctx.cyl(0.16 * scale, 0.2 * scale, 0.34 * scale, 0xb0623c, x, 0.17 * scale, z);
      ctx.cyl(0.02, 0.02, 0.5 * scale, 0x3d6b35, x, 0.55 * scale, z);
      const leaves = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.34 * scale, 0),
        ctx.mat(0x4d8a42),
      );
      leaves.position.set(x, 0.95 * scale, z);
      scene.add(leaves);
    },
  };

  buildLights(ctx);
  buildShell(ctx);
  buildLobby(ctx);

  const [cafe, room, studio] = LOCATIONS;
  buildCafe(ctx, cafe.bounds);
  buildRoom(ctx, room.bounds);
  buildStudio(ctx, studio.bounds);

  for (const loc of LOCATIONS) {
    markers.push(buildMarker(ctx, loc));
  }

  return { colliders, markers };
}

function buildLights(ctx) {
  ctx.scene.add(new THREE.AmbientLight(0xaab2c8, 0.65));
  const hemi = new THREE.HemisphereLight(0xcfd6e8, 0x2a241d, 0.5);
  ctx.scene.add(hemi);

  const lobby = new THREE.PointLight(0xffe6c4, 30, 0, 1.9);
  lobby.position.set(0, 3, 4);
  ctx.scene.add(lobby);
}

function buildShell(ctx) {
  const wallColor = 0xd9d2c3;

  // 바닥 (로비 톤) — 방 바닥은 각 방에서 덧씌움
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(28.6, 18.6),
    ctx.mat(0x343a47),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, -1);
  ctx.scene.add(floor);

  // 천장
  const ceil = new THREE.Mesh(
    new THREE.PlaneGeometry(28.6, 18.6),
    ctx.mat(0x23262e),
  );
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(0, WALL_H, -1);
  ctx.scene.add(ceil);

  const wall = (w, h, d, x, y, z, solid = true) =>
    ctx.box(w, h, d, wallColor, x, y, z, { solid });

  // 외벽
  wall(28.6, WALL_H, WALL_T, 0, WALL_H / 2, -10);          // 북
  wall(28.6, WALL_H, WALL_T, 0, WALL_H / 2, 8);            // 남
  wall(WALL_T, WALL_H, 18.6, -14, WALL_H / 2, -1);         // 서
  wall(WALL_T, WALL_H, 18.6, 14, WALL_H / 2, -1);          // 동

  // 로비-방 사이 내벽 (z=0), 문 3개: x = -9, 0, 9
  const doors = [-9, 0, 9];
  let cursor = -14;
  for (const dx of doors) {
    const segW = (dx - DOOR_W / 2) - cursor;
    wall(segW, WALL_H, WALL_T, cursor + segW / 2, WALL_H / 2, 0);
    // 문 위 인방(머리 위라 충돌 없음)
    wall(DOOR_W, WALL_H - DOOR_H, WALL_T, dx, DOOR_H + (WALL_H - DOOR_H) / 2, 0, false);
    cursor = dx + DOOR_W / 2;
  }
  wall(14 - cursor, WALL_H, WALL_T, cursor + (14 - cursor) / 2, WALL_H / 2, 0);

  // 방 사이 칸막이벽 (x = -4, 4)
  wall(WALL_T, WALL_H, 10, -4, WALL_H / 2, -5);
  wall(WALL_T, WALL_H, 10, 4, WALL_H / 2, -5);

  // 문 위 방 이름 간판 (로비 쪽)
  LOCATIONS.forEach((loc, i) => {
    const tex = ctx.textTexture(loc.name, { fg: '#ffd9a0' });
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 0.8),
      new THREE.MeshBasicMaterial({ map: tex }),
    );
    sign.position.set(doors[i], 2.85, WALL_T / 2 + 0.02);
    ctx.scene.add(sign);
  });

  // 남쪽 벽 대형 간판
  const mainTex = ctx.textTexture('YOUTUBE 3D 갤러리', {
    bg: '#101319', fg: '#ff4d4d', w: 1024, h: 200, font: 'bold 100px sans-serif',
  });
  const mainSign = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 1.4),
    new THREE.MeshBasicMaterial({ map: mainTex }),
  );
  mainSign.position.set(0, 2.5, 8 - WALL_T / 2 - 0.02);
  mainSign.rotation.y = Math.PI;
  ctx.scene.add(mainSign);
}

function buildLobby(ctx) {
  // 벤치 2개
  for (const bx of [-6, 6]) {
    ctx.box(2.2, 0.1, 0.6, 0x8a6647, bx, 0.45, 5.5, { solid: true });
    ctx.box(0.12, 0.45, 0.5, 0x5c4530, bx - 0.9, 0.22, 5.5);
    ctx.box(0.12, 0.45, 0.5, 0x5c4530, bx + 0.9, 0.22, 5.5);
  }

  // 화분
  ctx.plant(-13, 6.8, 1.3);
  ctx.plant(13, 6.8, 1.3);
  ctx.plant(-13, 0.8, 1.1);
  ctx.plant(13, 0.8, 1.1);

  // 로비 러그
  const rug = new THREE.Mesh(new THREE.CircleGeometry(2.6, 28), ctx.mat(0x7a2f2f));
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, 0.012, 4);
  ctx.scene.add(rug);

  // 천장 라인 조명 (발광 박스)
  for (const lx of [-9, 0, 9]) {
    ctx.box(3.4, 0.06, 0.24, 0xffffff, lx, WALL_H - 0.05, 4, {
      emissive: 0xfff2dd, emissiveIntensity: 1.2,
    });
  }
}

// 유튜브 재생 버튼 스타일 마커
function buildMarker(ctx, loc) {
  const group = new THREE.Group();
  const { x, z } = loc.marker;

  // 받침대
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.44, 0.95, 20),
    ctx.mat(0x4a5060, 0x272c38, 0.9),
  );
  base.position.y = 0.475;
  group.add(base);
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.4, 0.05, 20),
    ctx.mat(0xff4d4d, 0xff4d4d, 0.5),
  );
  cap.position.y = 0.975;
  group.add(cap);
  ctx.addCollider(x, z, 0.95, 0.95);

  // 받침대 위 펄스 링
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.5, 0.03, 10, 40),
    ctx.mat(0xff4d4d, 0xff4d4d, 0.9),
  );
  ring.position.y = 1.1;
  ring.rotation.x = Math.PI / 2;
  group.add(ring);

  // 재생 버튼 스프라이트 (캔버스)
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const g = canvas.getContext('2d');
  g.fillStyle = '#ff3d3d';
  g.beginPath();
  const r = 26;
  g.roundRect(14, 34, 100, 60, r);
  g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.moveTo(54, 48);
  g.lineTo(54, 80);
  g.lineTo(82, 64);
  g.closePath();
  g.fill();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  sprite.scale.set(0.62, 0.62, 1);
  sprite.position.y = 1.7;
  group.add(sprite);

  group.position.set(x, 0, z);
  ctx.scene.add(group);

  return {
    loc,
    group,
    ring,
    sprite,
    baseY: 1.7,
    position: new THREE.Vector3(x, 0, z),
  };
}
