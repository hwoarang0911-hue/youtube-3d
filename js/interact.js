// 마커 애니메이션 + 근접 프롬프트 + 유튜브 iframe 모달 (API 불필요)

const NEAR_DIST = 2.8;

export class Interactions {
  constructor(camera, markers, player, { onModalClose } = {}) {
    this.camera = camera;
    this.markers = markers;
    this.player = player;
    this.onModalClose = onModalClose;

    this.modalOpen = false;
    this.active = null;

    this.promptEl = document.getElementById('prompt');
    this.modalEl = document.getElementById('modal');
    this.titleEl = document.getElementById('modal-title');
    this.descEl = document.getElementById('modal-desc');
    this.videoEl = document.getElementById('modal-video');

    document.getElementById('modal-close').addEventListener('click', () => this.close());
    document.getElementById('modal-backdrop').addEventListener('click', () => this.close());
    this.promptEl.addEventListener('click', () => {
      if (this.active && !this.modalOpen) this.open(this.active.loc);
    });

    addEventListener('keydown', (e) => {
      if (e.code === 'KeyE' && this.active && !this.modalOpen && this.player.enabled) {
        this.open(this.active.loc);
      } else if (e.code === 'Escape' && this.modalOpen) {
        this.close();
      }
    });
  }

  update(t) {
    // 마커 애니메이션: 스프라이트 둥실거림 + 링 펄스
    for (const m of this.markers) {
      m.sprite.position.y = m.baseY + Math.sin(t * 2 + m.position.x) * 0.07;
      const s = 1 + Math.sin(t * 3 + m.position.x) * 0.08;
      m.ring.scale.set(s, s, 1);
    }

    if (this.modalOpen || !this.player.enabled) {
      this.setPrompt(null);
      return;
    }

    // 가장 가까운 마커 탐색
    const p = this.camera.position;
    let best = null;
    let bestD = NEAR_DIST;
    for (const m of this.markers) {
      const d = Math.hypot(p.x - m.position.x, p.z - m.position.z);
      if (d < bestD) {
        bestD = d;
        best = m;
      }
    }
    this.setPrompt(best);
  }

  setPrompt(marker) {
    if (marker === this.active) return;
    this.active = marker;
    if (marker) {
      this.promptEl.innerHTML = this.player.isTouch
        ? `▶ <span>${marker.loc.name} 영상 보기</span>`
        : `<b>E</b><span>${marker.loc.name} 영상 보기</span>`;
      this.promptEl.classList.remove('hidden');
    } else {
      this.promptEl.classList.add('hidden');
    }
  }

  open(loc) {
    this.modalOpen = true;
    this.setPrompt(null);
    this.player.enabled = false;

    this.titleEl.textContent = loc.name;
    this.descEl.textContent = loc.desc;
    // 일반 iframe 임베드 — YouTube API 키 불필요
    this.videoEl.innerHTML =
      `<iframe src="https://www.youtube-nocookie.com/embed/${loc.youtubeId}?autoplay=1&rel=0"` +
      ` title="${loc.name}"` +
      ' allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"' +
      ' allowfullscreen></iframe>';
    this.modalEl.classList.remove('hidden');

    // 데스크톱: 포인터 락 해제 후 모달 조작
    this.player.controls?.unlock();
  }

  close() {
    if (!this.modalOpen) return;
    this.videoEl.innerHTML = '';
    this.modalEl.classList.add('hidden');
    this.modalOpen = false;
    this.onModalClose?.();
  }
}
