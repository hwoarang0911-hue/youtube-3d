# 유튜브 장소 3D 갤러리

유튜브 영상에 나온 **실내 공간**을 로우폴리 3D로 재현해 브라우저에서 직접 걸어다니며
탐험할 수 있는 정적 웹사이트입니다. **API 키, 서버, 빌드 도구가 전혀 필요 없습니다.**

- 3D 렌더링: [Three.js](https://threejs.org/) (로컬 번들, `vendor/`)
- 유튜브 영상: 일반 `<iframe>` 임베드 (`youtube-nocookie.com`) — YouTube Data API 불필요
- 순수 HTML/CSS/JS — GitHub Pages 등 정적 호스팅에 그대로 배포 가능

## 구성

하나의 갤러리 건물 안에 3개의 방이 있습니다.

| 방 | 내용 |
|---|---|
| ☕ 감성 카페 | 우드톤 카운터, 원형 테이블, 펜던트 조명 |
| 🛏️ 룸투어 원룸 | 침대, 책상, 창문, 책장 |
| 🎥 유튜버 스튜디오 | 링라이트, 소프트박스, 카메라, LED 무드등 |

각 방의 **▶ 마커**에 다가가서 `E` 키(모바일: 버튼 탭)를 누르면 해당 유튜브 영상이
모달로 열립니다.

## 실행 방법

ES 모듈을 사용하므로 파일을 직접 열지 말고 간단한 정적 서버로 실행하세요.

```bash
# 저장소 루트에서
python3 -m http.server 8000
# 또는
npx serve .
```

브라우저에서 `http://localhost:8000` 접속.

### 조작법

| 입력 | 동작 |
|---|---|
| `W` `A` `S` `D` / 방향키 | 이동 |
| 마우스 | 시점 회전 (클릭으로 포인터 락) |
| `E` | 마커 근처에서 영상 열기 |
| `ESC` | 영상 닫기 / 메뉴 |
| 모바일 | 왼쪽 조이스틱 이동, 화면 드래그 시점, ▶ 버튼 탭 |

## 실제 영상으로 교체하기

`js/locations.js`의 `youtubeId`만 바꾸면 됩니다. 현재 값은 데모용 자리표시자입니다.

```js
// https://www.youtube.com/watch?v=XXXXXXXXXXX  →  youtubeId: 'XXXXXXXXXXX'
{
  id: 'cafe',
  name: '감성 카페',
  desc: '방 설명…',
  youtubeId: 'XXXXXXXXXXX',   // ← 여기만 교체
  ...
}
```

방 이름·설명도 같은 파일에서 수정할 수 있고, 방 인테리어는 `js/rooms/*.js`에서
코드로 만들어져 있어 자유롭게 고칠 수 있습니다.

## 폴더 구조

```
index.html            진입점 (importmap + UI 오버레이)
css/style.css         UI 스타일
vendor/               Three.js 로컬 번들 (r170)
js/main.js            렌더러·씬·루프 초기화
js/locations.js       장소 데이터 (영상 ID 교체 지점)
js/world.js           건물 골격·조명·마커
js/rooms/             방별 절차적 로우폴리 인테리어
js/player.js          1인칭 이동 + 충돌 + 모바일 조작
js/interact.js        마커 프롬프트 + 영상 모달
```
