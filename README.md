# chat-web — 분석 어시스턴트 웹

Figma 디자인(AI 채팅 메인 · 검색 9개 상태 · 채팅 차트 3가지 방식)을 React + Vite + TypeScript 로 구현한 프로젝트입니다.

## 실행

```powershell
npm install
npm run dev      # http://localhost:5173
npm run build    # 타입 검사 + 프로덕션 빌드
```

| 화면 | 주소 |
|---|---|
| 메인 | `/#/` |
| 검색 | `/#/search` (`?history=empty`, `?engine=down` 데모) |
| 채팅 | `/#/chat` (`?view=rolling`, `?view=accordion`) |

## 문서

| 문서 | 내용 |
|---|---|
| [docs/00-prompt.md](docs/00-prompt.md) | 조사 요청 |
| [docs/01-design-investigation.md](docs/01-design-investigation.md) | Figma 조사 결과, 결정 사항 |
| [docs/02-implementation.md](docs/02-implementation.md) | 구현 기록, 폴더 구조 |
| [docs/03-verification-prompt.md](docs/03-verification-prompt.md) | 검증 요청 |
| [docs/04-verification-report.md](docs/04-verification-report.md) | 검증 보고서 (Pass/Fail/Warning/Not tested/N/A) |

검증 재현: `node scripts/verify/capture.mjs` → `node scripts/verify/diff.mjs docs/verification/figma docs/verification/browser docs/verification/diff`
