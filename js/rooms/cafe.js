import * as THREE from 'three';

// 방 1: 감성 카페 — 우드톤 바닥, 카운터, 원형 테이블, 펜던트 조명
export function buildCafe(ctx, b) {
  const cx = (b.x0 + b.x1) / 2;
  const cz = (b.z0 + b.z1) / 2;

  // 우드 바닥
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(b.x1 - b.x0 - 0.2, b.z1 - b.z0 - 0.2),
    ctx.mat(0x8a6647),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(cx, 0.01, cz);
  ctx.scene.add(floor);

  // 카운터 (북쪽 벽)
  ctx.box(5, 1.0, 1.0, 0x6b4d33, cx, 0.5, b.z0 + 1.0, { solid: true });
  ctx.box(5.3, 0.09, 1.25, 0x3f2e1e, cx, 1.05, b.z0 + 1.0);
  // 에스프레소 머신
  ctx.box(0.6, 0.42, 0.45, 0x2b2e36, cx - 1.4, 1.31, b.z0 + 1.0);
  ctx.box(0.18, 0.1, 0.3, 0xb8bcc8, cx - 1.4, 1.57, b.z0 + 1.0);
  // 계산대
  ctx.box(0.4, 0.3, 0.3, 0x1d1f26, cx + 1.6, 1.25, b.z0 + 1.0);

  // 뒷선반 + 컵
  ctx.box(4.4, 0.07, 0.35, 0x5c4530, cx, 1.95, b.z0 + 0.35);
  for (let i = 0; i < 6; i++) {
    ctx.cyl(0.07, 0.06, 0.14, i % 2 ? 0xe8e2d6 : 0xc96f4a, cx - 1.7 + i * 0.68, 2.06, b.z0 + 0.35, { seg: 10 });
  }

  // 메뉴판
  const menu = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.0), ctx.mat(0x1a1c22));
  menu.position.set(cx, 2.6, b.z0 + 0.17);
  ctx.scene.add(menu);
  const menuText = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 0.55),
    new THREE.MeshBasicMaterial({
      map: ctx.textTexture('☕ CAFE MENU', { bg: '#1a1c22', fg: '#ffd9a0', font: 'bold 58px sans-serif' }),
    }),
  );
  menuText.position.set(cx, 2.62, b.z0 + 0.18);
  ctx.scene.add(menuText);

  // 원형 테이블 + 스툴 + 펜던트 조명
  const tables = [
    [cx - 2.6, cz + 0.6],
    [cx + 0.4, cz - 0.6],
    [cx + 2.9, cz + 1.4],
  ];
  for (const [tx, tz] of tables) {
    ctx.cyl(0.55, 0.55, 0.06, 0x9c7550, tx, 0.75, tz);
    ctx.cyl(0.05, 0.05, 0.72, 0x3f2e1e, tx, 0.37, tz);
    ctx.cyl(0.25, 0.28, 0.05, 0x3f2e1e, tx, 0.03, tz);
    ctx.addCollider(tx, tz, 1.15, 1.15);
    // 스툴 2개
    for (const a of [0.5, Math.PI + 0.9]) {
      const sx = tx + Math.cos(a) * 0.95;
      const sz = tz + Math.sin(a) * 0.95;
      ctx.cyl(0.22, 0.2, 0.46, 0xc96f4a, sx, 0.23, sz, { seg: 12 });
    }
    // 펜던트: 코드 + 갓 + 발광 전구
    ctx.cyl(0.012, 0.012, 1.0, 0x111318, tx, 3.0, tz, { seg: 6 });
    ctx.cyl(0.05, 0.24, 0.26, 0x2b2e36, tx, 2.4, tz);
    ctx.cyl(0.07, 0.07, 0.1, 0xffdca0, tx, 2.28, tz, {
      seg: 8, emissive: 0xffc87a, emissiveIntensity: 1.6,
    });
  }

  // 창문 (서쪽 벽, 은은한 빛)
  for (const wz of [cz - 2.2, cz + 2.2]) {
    ctx.box(0.06, 1.5, 1.3, 0x9fb8d8, b.x0 + 0.18, 1.7, wz, {
      emissive: 0x9fb8d8, emissiveIntensity: 0.8,
    });
    ctx.box(0.08, 1.62, 0.09, 0x3f2e1e, b.x0 + 0.17, 1.7, wz - 0.66);
    ctx.box(0.08, 1.62, 0.09, 0x3f2e1e, b.x0 + 0.17, 1.7, wz + 0.66);
    ctx.box(0.08, 0.09, 1.4, 0x3f2e1e, b.x0 + 0.17, 2.51, wz);
    ctx.box(0.08, 0.09, 1.4, 0x3f2e1e, b.x0 + 0.17, 0.89, wz);
  }

  ctx.plant(b.x1 - 0.8, b.z1 - 0.9, 1.2);

  // 방 조명 (따뜻한 톤)
  const light = new THREE.PointLight(0xffc58a, 26, 0, 1.9);
  light.position.set(cx, 2.7, cz);
  ctx.scene.add(light);
}
