# 두드림(DoDream) 랜딩 페이지

Fake Door 테스트용 사전예약 랜딩페이지.
"안 보이던 길이 한 걸음마다 밝아진다" — 스크롤이 곧 한 걸음이 되는 3D 배경 위에,
사전예약 전환에 필요한 정보만 텍스트로 명확히 전달합니다.

## 실행

```bash
npm install
npm run dev      # 개발 서버
npm run build    # 프로덕션 빌드
npm run lint
```

## 구조

```
src/
  app/
    layout.tsx          루트 레이아웃, 폰트 preload, 메타데이터
    page.tsx            섹션 조립
    actions.ts          사전예약 서버 액션 ("use server")
    globals.css         디자인 토큰(@theme), 접근성 기본값, 스크롤 리빌
    fonts.css           자체 호스팅 서브셋 폰트 @font-face
  components/
    scene/              3D 배경 (배경/분위기 전용)
    sections/           히어로 → 문제 → 브릿지 → 기능 → 신뢰 → CTA
    ui/                 섹션 공통 primitive
  lib/
    scroll.ts           스크롤 진행도 스토어, useInView
    sceneProfile.ts     기기 성능 / 모션 선호 판별
    tokens.ts           브랜드 컬러(3D용), 에셋 경로 설정
    preorder.ts         폼 액션 상태 타입
scripts/
  build-fonts.mjs       페이지 전용 폰트 서브셋 생성
```

## 환경 변수

모두 선택 사항입니다. 지정하지 않으면 해당 기능이 대체 UI로 표시됩니다.

| 변수 | 용도 |
|---|---|
| `PREORDER_WEBHOOK_URL` | 사전예약 이메일을 전달할 엔드포인트. 없으면 서버 로그에만 기록합니다. |
| `NEXT_PUBLIC_CANE_MODEL_URL` | 지팡이 GLB 경로. 없으면 절차적 지팡이를 렌더링합니다. |
| `NEXT_PUBLIC_BRIDGE_VIDEO_URL` | 설명 영상 경로. 없으면 자리표시자를 표시합니다. |
| `NEXT_PUBLIC_BRIDGE_VIDEO_POSTER_URL` | 영상 포스터 이미지. |
| `NEXT_PUBLIC_BRIDGE_VIDEO_CAPTIONS_URL` | 한국어 WebVTT 자막. |

## 폰트

Pretendard(본문)와 Gowun Batang(헤드라인)은 **이 페이지에 실제로 등장하는 글자만**
남긴 서브셋으로 `public/fonts/` 에 자체 호스팅합니다. 구글이 제공하는
unicode-range 동적 서브셋을 그대로 쓰면 이 페이지에서 35개 파일 · 약 740KB가
내려오는데, 전용 서브셋은 3개 파일 · 약 170KB입니다.

**문구를 수정한 뒤에는 반드시 다시 생성하세요.**

```bash
npm run build:fonts
```

서브셋에 없는 글자는 CSS 폰트 스택의 다음 폰트로 대체되므로, 재생성을 잊어도
페이지가 깨지지는 않고 해당 글자만 시스템 폰트로 보입니다.

## 3D 배경

3D는 **분위기 전용**입니다. 문제·기능·CTA 등 핵심 정보는 모두 일반 DOM 텍스트로
전달하며, 캔버스는 `aria-hidden` 이고 포인터 이벤트를 받지 않습니다.
WebGL이 없거나 꺼져도 페이지 기능은 그대로입니다.

방문자 환경에 따라 4단계로 나뉩니다 (`src/lib/sceneProfile.ts`).

| 단계 | 조건 | 동작 |
|---|---|---|
| `full` | 일반 데스크톱/모바일 | 파티클 7,000개, DPR 최대 2 |
| `reduced` | 코어·메모리 부족, 느린 네트워크 | 파티클 2,200개, DPR 최대 1.25 |
| `frozen` | `prefers-reduced-motion: reduce` | 단 한 프레임만 렌더링 후 정지 |
| `none` | WebGL 불가, 데이터 절약 모드 | 캔버스 미탑재, CSS 배경만 |

캔버스는 `next/dynamic` 의 `ssr: false` 로 불러오고, 브라우저가 유휴 상태가 된
뒤에 마운트해 히어로 텍스트의 첫 페인트와 경쟁하지 않게 했습니다.

## 접근성

- 본문 최소 17px, 행간 1.75
- `word-break: keep-all` — 한글이 어절 중간에서 끊기지 않도록
- 본문 텍스트 명도 대비 10:1 이상 (보조 라벨은 4.5:1 이상)
- 건너뛰기 링크, 눈에 띄는 단일 포커스 스타일
- 폼: 라벨 연결, `aria-invalid` / `aria-describedby`, `role="alert"` 오류 안내,
  신청 완료 시 확인 패널로 포커스 이동
- 영상: 자동재생 없음, 재생 버튼을 눌러야만 로드·재생
