import * as THREE from 'three';

// 방 2: 룸투어 원룸 — 침대, 책상, 창문, 러그, 책장
export function buildRoom(ctx, b) {
  const cx = (b.x0 + b.x1) / 2;
  const cz = (b.z0 + b.z1) / 2;

  // 밝은 원목 바닥
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(b.x1 - b.x0 - 0.2, b.z1 - b.z0 - 0.2),
    ctx.mat(0xb99a76),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(cx, 0.01, cz);
  ctx.scene.add(floor);

  // 침대 (서북쪽 코너, 헤드보드가 북쪽 벽)
  const bx = b.x0 + 1.2;
  const bz = b.z0 + 1.5;
  ctx.box(1.7, 0.9, 0.12, 0x5c4530, bx, 0.45, b.z0 + 0.28);          // 헤드보드
  ctx.box(1.6, 0.32, 2.2, 0x8a6647, bx, 0.16, bz + 0.55, { solid: true }); // 프레임
  ctx.box(1.5, 0.18, 2.05, 0xf0ede6, bx, 0.41, bz + 0.55);            // 매트리스
  ctx.box(1.5, 0.1, 1.25, 0x6d8aa8, bx, 0.55, bz + 0.95);             // 이불
  ctx.box(0.6, 0.12, 0.35, 0xe8e2d6, bx, 0.56, b.z0 + 0.65);          // 베개

  // 협탁 + 스탠드
  ctx.box(0.45, 0.5, 0.45, 0x6b4d33, bx + 1.15, 0.25, b.z0 + 0.55, { solid: true });
  ctx.cyl(0.02, 0.02, 0.3, 0x2b2e36, bx + 1.15, 0.65, b.z0 + 0.55, { seg: 6 });
  ctx.cyl(0.09, 0.12, 0.14, 0xffdca0, bx + 1.15, 0.85, b.z0 + 0.55, {
    seg: 8, emissive: 0xffc87a, emissiveIntensity: 1.4,
  });

  // 창문 (북쪽 벽, 낮 풍경 느낌의 발광면)
  ctx.box(1.9, 1.5, 0.06, 0xaecbe8, cx + 0.6, 1.85, b.z0 + 0.18, {
    emissive: 0xaecbe8, emissiveIntensity: 0.95,
  });
  ctx.box(2.05, 0.09, 0.08, 0xe8e2d6, cx + 0.6, 2.64, b.z0 + 0.17);
  ctx.box(2.05, 0.09, 0.08, 0xe8e2d6, cx + 0.6, 1.06, b.z0 + 0.17);
  ctx.box(0.09, 1.6, 0.08, 0xe8e2d6, cx + 0.6 - 0.98, 1.85, b.z0 + 0.17);
  ctx.box(0.09, 1.6, 0.08, 0xe8e2d6, cx + 0.6 + 0.98, 1.85, b.z0 + 0.17);
  ctx.box(0.045, 1.5, 0.06, 0xe8e2d6, cx + 0.6, 1.85, b.z0 + 0.185);

  // 책상 + 모니터 + 의자 (동쪽 벽)
  const dx = b.x1 - 0.75;
  const dz = cz - 0.5;
  ctx.box(0.7, 0.06, 1.6, 0x9c7550, dx, 0.74, dz, { solid: true });
  for (const [lx, lz] of [[dx - 0.28, dz - 0.72], [dx - 0.28, dz + 0.72], [dx + 0.28, dz - 0.72], [dx + 0.28, dz + 0.72]]) {
    ctx.box(0.06, 0.72, 0.06, 0x3f2e1e, lx, 0.36, lz);
  }
  ctx.box(0.05, 0.4, 0.62, 0x1d1f26, dx + 0.12, 1.08, dz);            // 모니터
  ctx.box(0.02, 0.34, 0.56, 0x9fb8d8, dx + 0.09, 1.08, dz, {
    emissive: 0x9fb8d8, emissiveIntensity: 0.7,
  });
  ctx.box(0.05, 0.06, 0.4, 0xe8e2d6, dx - 0.15, 0.8, dz);             // 키보드
  ctx.cyl(0.24, 0.24, 0.07, 0x2b2e36, dx - 0.85, 0.46, dz, { seg: 14 }); // 의자 시트
  ctx.cyl(0.04, 0.04, 0.4, 0x1d1f26, dx - 0.85, 0.23, dz, { seg: 8 });
  ctx.box(0.06, 0.5, 0.44, 0x2b2e36, dx - 1.08, 0.75, dz);

  // 러그
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.25, 24), ctx.mat(0xc9b8a0));
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(cx - 0.4, 0.02, cz + 1.2);
  ctx.scene.add(rug);

  // 책장 (서쪽 벽 남측)
  const sx = b.x0 + 0.5;
  ctx.box(0.35, 1.8, 1.2, 0x6b4d33, sx, 0.9, cz + 2.2, { solid: true });
  const bookColors = [0xc96f4a, 0x6d8aa8, 0x4d8a42, 0xffd34d, 0x7a2f2f];
  for (let s = 0; s < 3; s++) {
    for (let i = 0; i < 4; i++) {
      ctx.box(0.22, 0.3, 0.12, bookColors[(s * 4 + i) % bookColors.length],
        sx, 0.35 + s * 0.55, cz + 1.75 + i * 0.17);
    }
  }

  // 벽 포스터
  const poster = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 1.2),
    new THREE.MeshBasicMaterial({
      map: ctx.textTexture('ROOM TOUR', { bg: '#2f4858', fg: '#f0ede6', w: 256, h: 340, font: 'bold 40px sans-serif' }),
    }),
  );
  poster.position.set(b.x1 - 0.18, 2.0, dz);
  poster.rotation.y = -Math.PI / 2;
  ctx.scene.add(poster);

  ctx.plant(b.x1 - 0.7, b.z0 + 0.7, 1.1);

  // 방 조명 (밝고 포근한 톤)
  const light = new THREE.PointLight(0xfff0d8, 24, 0, 1.9);
  light.position.set(cx, 2.7, cz);
  ctx.scene.add(light);
}
