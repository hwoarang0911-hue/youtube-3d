// ============================================================
// 장소 데이터
// 실제 유튜브 영상으로 바꾸려면 youtubeId 값만 교체하면 됩니다.
// 예: https://www.youtube.com/watch?v=XXXXXXXXXXX → youtubeId: 'XXXXXXXXXXX'
// 아래 ID들은 구조를 보여주기 위한 데모용 자리표시자입니다.
// ============================================================

export const LOCATIONS = [
  {
    id: 'cafe',
    name: '감성 카페',
    desc: '영상 속 우드톤 인테리어와 펜던트 조명이 있는 아늑한 카페를 재현한 공간입니다.',
    youtubeId: 'dQw4w9WgXcQ',
    // 방 영역 (x0~x1, z0~z1)
    bounds: { x0: -14, x1: -4, z0: -10, z1: 0 },
    marker: { x: -9, z: -3.4 },
  },
  {
    id: 'room',
    name: '룸투어 원룸',
    desc: '룸투어 영상에 나온 침대·책상·창가 풍경이 있는 원룸을 재현한 공간입니다.',
    youtubeId: 'jNQXAC9IVRw',
    bounds: { x0: -4, x1: 4, z0: -10, z1: 0 },
    marker: { x: 0, z: -3.4 },
  },
  {
    id: 'studio',
    name: '유튜버 스튜디오',
    desc: '촬영 조명과 데스크 셋업, LED 무드등이 있는 유튜버 스튜디오를 재현한 공간입니다.',
    youtubeId: '9bZkp7q19f0',
    bounds: { x0: 4, x1: 14, z0: -10, z1: 0 },
    marker: { x: 9, z: -3.4 },
  },
];
