import * as THREE from 'three';

// 방 3: 유튜버 스튜디오 — 데스크 셋업, 링라이트, 소프트박스, 카메라, LED 무드등
export function buildStudio(ctx, b) {
  const cx = (b.x0 + b.x1) / 2;
  const cz = (b.z0 + b.z1) / 2;

  // 어두운 바닥
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(b.x1 - b.x0 - 0.2, b.z1 - b.z0 - 0.2),
    ctx.mat(0x2a2d36),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(cx, 0.01, cz);
  ctx.scene.add(floor);

  // 데스크 (북쪽 벽) + 듀얼 모니터
  ctx.box(3.0, 0.06, 0.9, 0x1d1f26, cx, 0.74, b.z0 + 0.85, { solid: true });
  for (const lx of [cx - 1.35, cx + 1.35]) {
    ctx.box(0.08, 0.72, 0.7, 0x14161c, lx, 0.36, b.z0 + 0.85);
  }
  for (const [mx, rot] of [[cx - 0.55, 0.25], [cx + 0.55, -0.25]]) {
    const mon = ctx.box(0.62, 0.38, 0.045, 0x14161c, mx, 1.1, b.z0 + 0.7, { rotY: rot });
    const scr = ctx.box(0.56, 0.32, 0.02, 0x8fd0ff, mx, 1.1, b.z0 + 0.73, {
      rotY: rot, emissive: 0x8fd0ff, emissiveIntensity: 0.9,
    });
    scr.position.x += Math.sin(rot) * 0.02;
    mon.position.z -= 0.01;
  }
  ctx.box(0.5, 0.05, 0.2, 0x2b2e36, cx, 0.8, b.z0 + 1.05);             // 키보드
  // PC 본체 + RGB 스트립
  ctx.box(0.28, 0.6, 0.55, 0x14161c, cx + 1.15, 0.3, b.z0 + 0.85);
  ctx.box(0.02, 0.5, 0.04, 0xc06bff, cx + 1.0, 0.32, b.z0 + 0.65, {
    emissive: 0xc06bff, emissiveIntensity: 1.6,
  });
  // 의자
  ctx.cyl(0.27, 0.27, 0.09, 0x2b2e36, cx, 0.5, b.z0 + 1.8, { seg: 14, solid: true });
  ctx.cyl(0.05, 0.05, 0.42, 0x14161c, cx, 0.25, b.z0 + 1.8, { seg: 8 });
  ctx.box(0.5, 0.62, 0.09, 0x2b2e36, cx, 0.95, b.z0 + 2.05);

  // 흡음 패널 (북쪽 벽 그리드)
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 2; j++) {
      ctx.box(0.55, 0.55, 0.06, j % 2 === i % 2 ? 0x1a1c22 : 0x23262e,
        cx - 1.1 + i * 0.74, 1.9 + j * 0.74, b.z0 + 0.18);
    }
  }

  // 링라이트 (삼각대 + 발광 토러스)
  const rx = cx - 2.2;
  const rz = cz + 0.8;
  ctx.cyl(0.03, 0.03, 1.5, 0x14161c, rx, 0.75, rz, { seg: 8 });
  for (const a of [0, 2.1, 4.2]) {
    const leg = ctx.box(0.04, 0.6, 0.04, 0x14161c, rx + Math.cos(a) * 0.2, 0.28, rz + Math.sin(a) * 0.2);
    leg.rotation.z = Math.cos(a) * 0.5;
    leg.rotation.x = -Math.sin(a) * 0.5;
  }
  ctx.addCollider(rx, rz, 0.7, 0.7);
  const ringLight = new THREE.Mesh(
    new THREE.TorusGeometry(0.36, 0.05, 10, 36),
    ctx.mat(0xffffff, 0xfff4e0, 1.8),
  );
  ringLight.position.set(rx, 1.6, rz);
  ringLight.rotation.y = Math.PI / 4;
  ctx.scene.add(ringLight);

  // 소프트박스 조명
  const sx = cx + 2.4;
  const sz = cz + 0.8;
  ctx.cyl(0.03, 0.03, 1.9, 0x14161c, sx, 0.95, sz, { seg: 8 });
  ctx.addCollider(sx, sz, 0.6, 0.6);
  const soft = ctx.box(0.75, 0.75, 0.18, 0x14161c, sx, 2.05, sz, { rotY: -Math.PI / 4 });
  soft.rotation.x = 0.35;
  const softFace = ctx.box(0.62, 0.62, 0.02, 0xffffff, sx, 2.0, sz, {
    rotY: -Math.PI / 4, emissive: 0xfff4e0, emissiveIntensity: 1.5,
  });
  softFace.rotation.x = 0.35;
  softFace.position.x -= 0.07;
  softFace.position.z += 0.07;

  // 카메라 + 삼각대
  const kx = cx;
  const kz = cz + 1.6;
  ctx.cyl(0.03, 0.03, 1.3, 0x14161c, kx, 0.65, kz, { seg: 8 });
  for (const a of [0.6, 2.7, 4.8]) {
    const leg = ctx.box(0.04, 0.55, 0.04, 0x14161c, kx + Math.cos(a) * 0.18, 0.26, kz + Math.sin(a) * 0.18);
    leg.rotation.z = Math.cos(a) * 0.5;
    leg.rotation.x = -Math.sin(a) * 0.5;
  }
  ctx.addCollider(kx, kz, 0.65, 0.65);
  ctx.box(0.3, 0.2, 0.24, 0x1d1f26, kx, 1.4, kz);
  ctx.cyl(0.06, 0.07, 0.14, 0x0c0d11, kx, 1.4, kz - 0.18, { seg: 12 }).rotation.x = Math.PI / 2;
  ctx.box(0.05, 0.05, 0.05, 0xff3d3d, kx + 0.1, 1.52, kz, {
    emissive: 0xff3d3d, emissiveIntensity: 2.0,
  });

  // 소파 (동쪽 벽)
  const fx = b.x1 - 0.85;
  ctx.box(0.9, 0.42, 2.0, 0x2f4858, fx, 0.21, cz + 2.0, { solid: true });
  ctx.box(0.9, 0.16, 2.0, 0x3d5a6e, fx, 0.5, cz + 2.0);
  ctx.box(0.24, 0.55, 2.0, 0x2f4858, fx + 0.35, 0.7, cz + 2.0);
  ctx.box(0.9, 0.3, 0.2, 0x2f4858, fx, 0.55, cz + 1.05);
  ctx.box(0.9, 0.3, 0.2, 0x2f4858, fx, 0.55, cz + 2.95);

  // LED 무드 스트립 (벽 세로 라인)
  for (const [lx, lz, color] of [
    [b.x1 - 0.18, b.z0 + 1.5, 0xc06bff],
    [b.x1 - 0.18, b.z0 + 3.5, 0x4dd8ff],
    [b.x0 + 0.6, b.z0 + 0.18, 0xff4d88],
  ]) {
    ctx.box(0.05, 2.4, 0.05, color, lx, 1.5, lz, { emissive: color, emissiveIntensity: 1.8 });
  }

  // 스튜디오 간판
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 0.7),
    new THREE.MeshBasicMaterial({
      map: ctx.textTexture('● ON AIR', { bg: '#141018', fg: '#ff4d4d', font: 'bold 76px sans-serif' }),
    }),
  );
  sign.position.set(cx, 3.1, b.z0 + 0.22);
  ctx.scene.add(sign);

  // 방 조명 (차가운 톤 + 보라 포인트)
  const key = new THREE.PointLight(0xdfe8ff, 20, 0, 1.9);
  key.position.set(cx, 2.7, cz);
  ctx.scene.add(key);
  const accent = new THREE.PointLight(0xb060ff, 10, 0, 1.9);
  accent.position.set(b.x1 - 1, 2.2, b.z0 + 2.5);
  ctx.scene.add(accent);
}
