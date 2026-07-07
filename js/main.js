import * as THREE from 'three';
import { buildWorld } from './world.js';
import { Player } from './player.js';
import { Interactions } from './interact.js';

const isTouch = matchMedia('(pointer: coarse)').matches;

// ---------- 렌더러 / 씬 / 카메라 ----------
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0d12);

const camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.1, 80);
camera.position.set(0, 1.6, 5.5);
camera.lookAt(0, 1.6, -2);

const { colliders, markers } = buildWorld(scene);
const player = new Player(camera, colliders, isTouch);

// ---------- UI ----------
const overlay = document.getElementById('overlay');
const enterBtn = document.getElementById('enter');
const crosshair = document.getElementById('crosshair');
const joystick = document.getElementById('joystick');

function showOverlay(btnText) {
  if (btnText) enterBtn.textContent = btnText;
  overlay.classList.remove('hidden');
  crosshair.classList.add('hidden');
}

function hideOverlay() {
  overlay.classList.add('hidden');
  if (!isTouch) crosshair.classList.remove('hidden');
}

const interactions = new Interactions(camera, markers, player, {
  onModalClose() {
    if (isTouch) {
      player.enabled = true;
    } else {
      showOverlay('계속 탐험하기');
    }
  },
});

if (isTouch) {
  document.querySelector('.keys').innerHTML =
    '<span><b>조이스틱</b> 이동</span>' +
    '<span><b>화면 드래그</b> 시점</span>' +
    '<span><b>▶ 버튼</b> 영상 보기</span>';
  player.initTouchLook(canvas);
  player.initJoystick(joystick, document.getElementById('joystick-stick'));
}

enterBtn.addEventListener('click', () => {
  if (isTouch) {
    player.enabled = true;
    hideOverlay();
    joystick.classList.remove('hidden');
  } else {
    player.controls.lock();
  }
});

if (!isTouch) {
  player.controls.addEventListener('lock', () => {
    player.enabled = true;
    hideOverlay();
  });
  player.controls.addEventListener('unlock', () => {
    player.enabled = false;
    if (!interactions.modalOpen) showOverlay('계속 탐험하기');
  });
}

// ---------- 루프 ----------
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

// 개발/테스트용 훅
window.__dbg = { camera, player };

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.1);
  player.update(dt);
  interactions.update(clock.elapsedTime);
  renderer.render(scene, camera);
});
