# Figma 디자인 조사 결과

- 조사일: 2026-12-01
- 대상: Figma `WW4sppG5H59Qlz6SuAEFn7` (파일명 "정윤미"), Page 1 (`0:1`)
- 범위: 읽기 전용 조사. Figma와 구현 코드는 수정하지 않았음.
- 원본 요청: [00-prompt.md](00-prompt.md)

---

## 0. 파일 구성 요약

| 구분 | 노드 | 내용 |
|---|---|---|
| 메인 화면 | `1003:78` light/AImain | AI 채팅 시작(홈) 화면 1440×1024 |
| 검색 화면 9종 | 섹션 `1005:292` | Search-01 Default ~ 09 Empty-History |
| 채팅 화면 3종 | 섹션 `1006:1076` | ChatList-Credit-Report / -Rolling / -Accordion |
| 컴포넌트 | `1003:107`~`1003:401` | Button, Card/Prompt, Status/Engine, Field/Composer, Logo, Sidebar, Menu/List, Toggle, Field/Select, Icon 15종 |
| 코멘트 | - | 없음 (0건) |
| 모션(키프레임) | - | 없음 (`get_motion_context` 결과 빈 배열) |
| 프로토타입 연결 | - | 도구로 확인 불가. 화면 전이는 프레임 순서로만 추정 |

전체 프레임이 `light/` 접두사이며 **다크 모드 화면과 모바일/태블릿 화면은 없음**.

---

## 1. 레이아웃 · 그리드 · 컬러 · 폰트 · 간격 · 컴포넌트

### 1-1. 레이아웃

- 데스크톱 단일 기준 프레임 **1440 × 1024**.
- **Sidebar** 좌측 고정 76px (흰 배경, 우측 1px `border-neutral-secondary`, 상단 패딩 25, gap 15). 구성: Logo(34) + Nav 3개(가이드 / 채팅 목록 / 검색, 28px 원형 Ghost icon-only).
- **콘텐츠 열** 폭 **756px**, x=380. 사이드바를 제외한 영역(76~1440)의 정중앙(중심 x=758).
  - 메인: top 245 (세로 중앙 배치 느낌)
  - 검색: top 170, 섹션 간 gap 25
  - 채팅: top 70, 높이 891, Conversation(flex-1) + Composer(하단)
- **System Controls** 우측 상단 (x=1265, y=20): 엔진 상태 + 테마 토글, 내부 gap 8 (토큰 외 값).
- **고지 문구** "AI가 부정확한 정보를 제공할 수 있습니다." 가운데 정렬, 콘텐츠 하단 약 55px 아래 (absolute 배치).
- 모든 화면이 absolute 좌표로 그려져 있어 구현 시 flex/grid 흐름 레이아웃으로 변환 필요.

### 1-2. 그리드

- Figma Layout Grid(열 그리드) 정의는 **확인되지 않음**.
- 실질 그리드: 756px 콘텐츠 안에서 **4열 카드 (gap 10~12)**, 채팅 차트 **2×2 (gap 10)**.
  - 메인 프롬프트 카드 4열 gap **12**, 검색 카드 4열 gap **10** → 화면 간 불일치.

### 1-3. 컬러 토큰 (Figma Variables, Light 값만 존재)

| 토큰 | 값 | 용도 |
|---|---|---|
| `--surface-neutral-primary` | #f4f6f9 | 페이지 배경, Disabled 배경, 사용자 말풍선 |
| `--surface-neutral-secondary` | #ffffff | 카드, 사이드바, Composer |
| `--surface-neutral-tertiary` | #f1f4f8 | Alternative 버튼, Select, 선택된 메뉴 항목, 활성 Nav |
| `--surface-neutral-strong` | #6a6e72 | (토글 관련 추정) |
| `--surface-neutral-inverse` | #1a1a1a | 로고 배경 |
| `--surface-brand-primary` | #5b3fe8 | Main 버튼, 보내기, 강조 데이터 |
| `--surface-success-primary` | #2e7d51 | 연결 상태 점(추정) |
| `--foreground-neutral-primary` | #1c1c1c | 제목, 입력값 |
| `--foreground-neutral-secondary` | #6a6e72 | 본문, 라벨 |
| `--foreground-neutral-tertiary` | #a2a4a7 | placeholder, 보조, Disabled |
| `--foreground-neutral-inverse` | #ffffff | Main 버튼 라벨 |
| `--foreground-primary-gradation-highlight-from/to` | #a13d99 → #7042db | 인사말 이름 그라데이션 |
| `--foreground-primary-gradation-heading-from/via/to` | #121212 → #241c52 → #5733eb | 메인 제목 그라데이션 |
| `--border-neutral-primary` | #dae3ef | 기본 테두리 |
| `--border-neutral-secondary` | #eaeaea | 사이드바 구분선, Disabled/로딩 카드 |
| `--border-neutral-strong` | #c2cddd | 포커스/Open 테두리, 차트 기본 막대 |
| `--icon-neutral-secondary` | #6a6e72 | 아이콘 기본 |
| `--icon-neutral-tertiary` | #a2a4a7 | 아이콘 Disabled |
| `--icon-neutral-inverse` | #ffffff | 아이콘 반전 |
| `--icon-neutral-on-strong` | #f1f4f8 | 토글 아이콘(추정) |

- **에러/경고 색 토큰 없음**. Error 화면도 중립색만 사용.
- **차트 전용 팔레트 없음**. 차트가 border-strong, gradation 토큰을 데이터 색으로 전용 중.

### 1-4. 폰트

- 패밀리: **Asta Sans** (단일 패밀리, Regular 400 / Medium 500 / Bold 700)

| 스타일 | 크기 | 굵기 | 행간 | 자간 |
|---|---|---|---|---|
| Heading/H1 | 28 | Bold 700 | 1.0 | 0 |
| Body/Medium | 14 | Regular 400 | 1.5 | -0.28px (-2%) |
| Body/Small | 13 | Regular 400 | 1.4 | 0 |
| Label/Small | 12 | Medium 500 | 1.5 | 0 |

- 일부 차트 수치에 10px 등 스타일 외 크기 존재 가능 (차트 주석).

### 1-5. 간격 · 반경 · 그림자

| 분류 | 토큰 | 값 |
|---|---|---|
| Spacing | `--spacing-scale-05/10/15/20/25` | 5 / 10 / 15 / 20 / 25 |
| Radius | `--radius-container-medium` | 12 (카드, Composer, 메뉴) |
| Radius | `--radius-control-large` | 14 (Select, 메뉴 항목) |
| Radius | `--radius-control-full` | 9999 (버튼, pill) |
| Shadow | `Elevation/Raised/Small` | drop-shadow 0 1px 3px #00000038 (토글 노브에만 사용) |

- 토큰 외 간격 값: 8 (System Controls), 12 (메인 카드 gap), 16 / 18 / 26 / 34 (메인 화면 섹션 상단 패딩), 약 55 (고지문).

### 1-6. 컴포넌트

| 컴포넌트 | Variant / Props | 핵심 스펙 | 빠진 상태 |
|---|---|---|---|
| Button `1003:148` | Type: Main/Alternative/Outlined/**Ghost** × Size: Medium 32/Small 28 × State: Default/Disabled × Icon only (32종) | radius full, 패딩 좌우 10, gap 5, 아이콘 14, Medium=Body/Medium, Small=Body/Small | Hover, Focus, Pressed, Loading, Selected |
| Card/Prompt `1003:277` | Default / Disabled | 180×112(화면에선 flex-1), 패딩 15, radius 12, 텍스트 위·아이콘 아래 | Hover, Focus |
| Status/Engine `1003:284` | Connected / Disconnected | 점 7px + Label/Small, gap 10 | 연결 중(진행) 상태 |
| Field/Composer `1003:291` | Default / Disabled | 756×158, 패딩 L25 R20 Y20, Scope pill + 첨부 2종 + 글자수 0/1000 + 보내기 | Focus, Typing, Filled, Error, Sending, 멀티라인 높이 |
| Logo `1003:314` | - | 34×34, #1a1a1a, radius 12, 흰 "S" SVG | - |
| Sidebar `1003:323` | - | 76×1024 | 활성 Nav variant(오버라이드로만 처리), 툴팁, 하단 프로필 |
| Menu/List `1003:329` | Medium(항목 32) / Small(28) | 폭 176, 패딩 5, radius 12, 항목 radius 14 | 그림자, 항목 Hover/Selected/Disabled, 체크 |
| Toggle `1003:343` | Light/Dark × Default/Disabled | 60×28, 노브 22, sun/moon 16 | Hover, Focus, 전환 모션 / 트랙 색이 SVG로 평탄화 |
| Field/Select `1003:356` | Medium/Small × Default/Open/Disabled × Placeholder/Selected (12종) | radius 14, 패딩 10, gap 5, Open 시 border-strong | Hover, Focus, Open 시 chevron 회전, Menu/List 결합 규칙 |

화면 전용(컴포넌트화 안 됨): 검색 바, 키워드 칩(Outlined Small 사용), 그래프 카드, Empty State, 채팅 말풍선, AI 턴 헤더, 차트 카드 4종, 캐러셀, 아코디언 항목.

---

## 2. 이미지 · 아이콘 · 인터랙션 · 반응형

### 2-1. 이미지

- 래스터 이미지(사진, 일러스트) **없음**. 모든 그래픽은 SVG.
- 숨김 레이어: `icon (숨김)`, `Avatar (숨김)` (사이드바 하단 프로필 영역 예정으로 추정).
- 로고: 벡터 "S" 그룹 (SVG).
- 차트 일부(선, 평균 점선, 도넛 조각)는 개별 SVG 에셋.
- Figma MCP 에셋 URL은 **7일 후 만료되는 임시 주소**. 구현 단계에서 로컬로 다운로드 필요 (이번 조사에서는 다운로드하지 않음).

### 2-2. 아이콘

- 14×14, stroke 1 정규화 (컴포넌트 설명에 명시): arrow-right, chevron-down, refresh-cw, circle-plus, image, layers, search, book-open, message-square, activity, file-text, trending-up, shield-check (13종)
- 16×16 (설명 없음): sun, moon
- Lucide 아이콘 세트와 이름이 일치함 → Lucide 사용 가능성 높으나 **원본 출처 확인 필요**.
- 아이콘 색이 SVG 내부에 고정된 것이 있어 `currentColor` 처리 필요.

### 2-3. 인터랙션 (프레임으로 정의된 것)

| 화면 | 정의된 상태 전이 |
|---|---|
| 메인 | 프롬프트 카드 4개, "추천 질문 새로고침", Composer(Scope 선택, 파일/이미지 첨부, 0/1000 글자수, 보내기), 테마 토글 |
| 검색 01→02 | 입력 포커스 시 테두리 border-strong, 검색 버튼 Disabled → 활성 |
| 검색 03 / 04 | 도메인(전체/설비/자재), 기간(전체/7일/30일) 드롭다운 열림 |
| 검색 05 | 로딩: "'가동률' 검색 중…" + 텍스트 플레이스홀더 카드 8장 (스피너/스켈레톤 없음) |
| 검색 06 | 결과 8건 + 정렬 "최신순" + "결과 더 보기" |
| 검색 07 | 결과 없음 Empty State + "필터 초기화" + 추천 키워드 |
| 검색 08 | 엔진 연결 끊김 에러 + "다시 시도" |
| 검색 09 | 최근 그래프 없음 + "그래프 만들러 가기" |
| 채팅 기본 | 사용자 질문 → AI 답변(분석 완료 4단계·6초) + 차트 4종 2×2 + 액션 3개 |
| 채팅 Rolling | 가로 캐러셀, 카드 340 고정, 2장 + 일부 노출, 1장씩 이동(1–2/4), 이전/다음 버튼, 점 3개 페이지네이션 |
| 채팅 Accordion | 4개 항목, 첫 항목만 펼침(차트 표시), 한 번에 하나만 열림으로 추정 |

정의 안 된 인터랙션: Hover/Focus/Pressed 전반, 드롭다운 닫힘(바깥 클릭·Esc)·키보드 탐색, Sort 열린 상태, 칩/카드 클릭 목적지, "전체 보기"·"결과 더 보기" 방식, 차트 툴팁, 캐러셀 끝 상태·전환 시간, 아코디언 애니메이션, AI 응답 스트리밍·생각 중 상태, "데이터 표로 보기"·"보고서 만들기" 이후 화면, 차트 선택 상태.

### 2-4. 반응형

- **요구사항 없음**. 1440 데스크톱 프레임만 존재, 브레이크포인트·모바일 프레임·리플로우 규칙 미정의.
- 콘텐츠 756 고정, 4열 카드, 캐러셀 카드 340 고정 등 좁은 화면 대응 규칙 결정 필요.
- 다크 모드: Toggle에 Dark variant는 있으나 **다크 토큰 값과 다크 화면 없음**.

---

## 3. 기술 스택 · 폴더 구조 · 기존 MD 규칙 · 재사용 코드

| 항목 | 확인 결과 |
|---|---|
| 작업 폴더 | `C:\Users\YUHAN\Downloads\chat web` — 조사 시점에 **완전히 비어 있음** (숨김 파일 포함 0개) |
| Git | 저장소 아님 |
| 기술 스택 | **미정**. package.json 등 설정 파일 없음 |
| 폴더 구조 | 없음 (이번에 `docs/` 만 생성) |
| 기존 MD 규칙 | 로컬 CLAUDE.md / README / 규칙 MD **없음**. Figma 안의 규칙은 컴포넌트 설명(아이콘 14×14 stroke 1, Button 설명)뿐 |
| 재사용 코드 | 없음. Figma Code Connect 매핑도 확인되지 않음 |
| Figma가 생성하는 참고 코드 | React + Tailwind 형식 (프로젝트 스택에 맞게 변환 필요, Tailwind 강제 아님) |

---

## 4. 확인된 사실 · 누락 정보 · 위험 요소

### 4-1. 확인된 사실

| # | 항목 | 내용 | 근거 |
|---|---|---|---|
| F1 | 화면 수 | 메인 1 + 검색 9 + 채팅 3 = 13개, 모두 1440×1024 Light | 메타데이터 |
| F2 | 토큰 | 색 21개, 간격 5단계, 반경 3종, 그림자 1종이 Figma Variables로 정의 | get_variable_defs |
| F3 | 폰트 | Asta Sans 단일, 텍스트 스타일 4종 | 텍스트 스타일 |
| F4 | 레이아웃 | 사이드바 76 + 중앙 756 콘텐츠 열 | 디자인 컨텍스트 |
| F5 | 컴포넌트 | 9개 컴포넌트 세트, Button 32 variant | 메타데이터 |
| F6 | 아이콘 | 15종 SVG (14px 13종, 16px 2종) | 컴포넌트 설명 |
| F7 | 이미지 | 래스터 없음, 전부 SVG | 디자인 컨텍스트 |
| F8 | 모션 | 키프레임 애니메이션 없음 | get_motion_context |
| F9 | 로컬 프로젝트 | 빈 폴더, 스택·규칙·재사용 코드 없음 | 파일 조회 |
| F10 | 코멘트 | Figma 코멘트 0건 | get_comments |

### 4-2. 누락 정보 (결정 필요)

| # | 누락 항목 | 영향 | 제안 기본값 |
|---|---|---|---|
| M1 | 기술 스택 | 전체 구현 방식 | 결정 필요 (예: React + Vite + TS + CSS 변수) |
| M2 | 반응형 브레이크포인트·모바일 화면 | 레이아웃 전체 | 1440 기준, 좁은 화면은 4열→2열→1열 제안 |
| M3 | 다크 모드 토큰 값 | 토글 기능 | 토글 UI만 두고 Light만 구현, 또는 다크 값 제공 요청 |
| M4 | Hover/Focus/Pressed 상태 | 접근성·사용성 | 토큰 기반 공통 규칙 임의 정의 후 확인 |
| M5 | 에러/경고 색 토큰 | Error 화면 구분 | 디자인대로 중립색 유지 |
| M6 | 차트 팔레트·차트 라이브러리 | 채팅 차트 4종 | 차트 전용 토큰 신설, 라이브러리 결정 필요 |
| M7 | 실제 데이터/API (검색, 채팅, 엔진 상태) | 동작 범위 | 목(mock) 데이터로 정적 구현 |
| M8 | 화면 간 내비게이션·라우팅 | 사이드바 동작 | 메인 / 검색 / 채팅 3개 라우트 |
| M9 | 미정의 후속 화면 (표 보기, 보고서 결과, Sort 열림, 캐러셀 끝, 아코디언 나머지 펼침) | 일부 기능 | 범위 제외 또는 기존 스타일로 추정 구현 |
| M10 | 로딩·스트리밍 표현 | 검색·채팅 대기 | 디자인대로 텍스트 카드, 애니메이션 없음 |
| M11 | 폰트 공급 방식 (Asta Sans 웹폰트·라이선스) | 렌더링 | 웹폰트 제공처 확인 필요 |
| M12 | 아이콘 원본 출처 (Lucide 여부) | 에셋 관리 | Figma SVG 다운로드 사용 |
| M13 | 사용자 이름("이승연님") 등 동적 값 | 인사말 | prop/목 데이터 처리 |
| M14 | Rolling vs Accordion vs 2×2 중 최종안 | 채팅 차트 표시 | 3가지 모두 구현 또는 1안 선택 |

### 4-3. 위험 요소

| # | 위험 | 상세 | 대응 |
|---|---|---|---|
| R1 | 컴포넌트 설명 불일치 | Button 설명은 "3종"이지만 Ghost 포함 4종. 모든 variant 설명이 Main 설명 복사본(반경 XLarge, 흰색 raw 등 실제와 다름) | 설명이 아닌 실제 속성 기준으로 구현 |
| R2 | absolute 좌표 디자인 | 화면이 고정 좌표라 그대로 옮기면 반응형 불가 | flex/grid 흐름 레이아웃으로 변환 |
| R3 | 토큰 외 raw 값 | gap 8/12, 패딩 16/18/26/34, 차트 높이 px 등 | 근접 토큰으로 정리할지 그대로 둘지 결정 |
| R4 | 화면 간 불일치 | 검색바 요소 순서(01만 다름), 카드 gap 10 vs 12, radius 14 vs 9999 혼용, Filter 메뉴 레이어명이 도메인 이름 | 대표 패턴 1개로 통일 제안 |
| R5 | 토큰 의미 오용 | 차트 색에 border/gradation 토큰 사용, AI 이름 글자색에 surface 토큰 | 차트·텍스트용 별도 토큰 정의 |
| R6 | 대비 부족 | Disabled 버튼 배경 = 페이지 배경, 말풍선·Empty State 배경 = 페이지 배경, Selected 값이 secondary 색, tertiary(#a2a4a7) 텍스트 대비 낮음(WCAG AA 미달 가능) | 접근성 검토 필요 |
| R7 | SVG 평탄화 | Toggle 트랙, 상태 점 색이 SVG에 고정되어 토큰·다크 모드 적용 불가 | CSS로 재구성 또는 currentColor 처리 |
| R8 | 임시 에셋 URL | Figma 에셋 URL 7일 후 만료 | 구현 시작 시 즉시 로컬 다운로드 |
| R9 | 폰트 가용성 | Asta Sans 미로딩 시 레이아웃 폭(nowrap 텍스트) 깨짐 | 웹폰트 확보 + fallback 지정 |
| R10 | 문구 오타·혼동 | placeholder "물어보세요...." (마침표 4개), "파이 그래프"인데 실제 도넛, "ChatList"인데 목록 UI 없음, "결과 더 보기"가 8건 전부 보이는데 노출 | 디자이너 확인 |
| R11 | Error/No-Results/Empty 시각 구분 약함 | 세 상태가 거의 동일한 모양 | 디자인대로 구현하되 피드백 공유 |
| R12 | 범위 확대 | 차트 4종 + 캐러셀 + 아코디언 + 검색 9상태는 구현량이 큼 | 단계별 구현 승인 |

---

## 5. 다음 단계 (승인 대기)

구현 코드는 작성하지 않았습니다. 진행 전 아래 결정이 필요합니다.

1. ~~기술 스택 (M1)~~ → **결정됨 (2026-12-01): React + Vite + TypeScript**
2. ~~구현 범위 (M14, R12)~~ → **결정됨: 전체 구현** (메인 + 검색 9상태 + 채팅 3안, 목 데이터)
3. ~~반응형·다크 모드 (M2, M3)~~ → **결정됨: 데스크톱 1440 기준 + 기본 반응형** (카드 4열→2열→1열). 다크 모드는 토글 UI만, 테마는 Light만 적용
4. ~~차트 구현 방식 (M6)~~ → **결정됨: SVG/CSS 직접 구현** (차트 라이브러리 없음)

남은 단계: 구현 착수 최종 승인.
