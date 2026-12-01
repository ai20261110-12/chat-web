/**
 * 목(mock) 데이터. 실제 API 가 정의되지 않아(조사 문서 M7) 디자인 화면의 문구를 그대로 사용한다.
 * 디자인에 없는 항목은 "[추가]" 주석으로 표시.
 */
import type { IconName } from '../components/Icon';

export type DomainValue = 'all' | 'equipment' | 'material';
export type PeriodValue = 'all' | '7d' | '30d';
export type SortValue = 'latest' | 'name';

export const DOMAIN_OPTIONS: { value: DomainValue; label: string }[] = [
  { value: 'all', label: '전체 도메인' },
  { value: 'equipment', label: '설비 데이터' },
  { value: 'material', label: '자재 데이터' },
];

export const PERIOD_OPTIONS: { value: PeriodValue; label: string }[] = [
  { value: 'all', label: '전체 기간' },
  { value: '7d', label: '최근 7일' },
  { value: '30d', label: '최근 30일' },
];

// [추가] 정렬 메뉴 옵션은 디자인에 없음
export const SORT_OPTIONS: { value: SortValue; label: string }[] = [
  { value: 'latest', label: '최신순' },
  { value: 'name', label: '이름순' },
];

export const USER_NAME = '이승연';

/* ───────── 메인: 추천 질문 ───────── */
export type Prompt = { lines: [string, string]; icon: IconName };

export const PROMPT_SETS: Prompt[][] = [
  [
    { lines: ['설비 이상 징후 원인과', '조치 이력 찾아줘'], icon: 'activity' },
    { lines: ['이번 주 현장 작업일지', '요약해줘'], icon: 'file-text' },
    { lines: ['자재 입출고 데이터에서', '이상 패턴 분석해줘'], icon: 'trending-up' },
    { lines: ['안전 점검 체크리스트', '초안 작성해줘'], icon: 'shield-check' },
  ],
  // [추가] "추천 질문 새로고침" 시 보여줄 두 번째 세트
  [
    { lines: ['라인별 불량률 추이를', '비교해줘'], icon: 'trending-up' },
    { lines: ['지난 6개월 크레딧 사용량', '보고서로 정리해줘'], icon: 'file-text' },
    { lines: ['설비 정지 시간이 긴', '라인 찾아줘'], icon: 'activity' },
    { lines: ['이번 달 안전 점검', '이행률 알려줘'], icon: 'shield-check' },
  ],
];

/* ───────── 검색 ───────── */
export const POPULAR_KEYWORDS = [
  '설비 가동률',
  '불량률 추이',
  '자재 입고량',
  '에너지 사용량',
  '라인별 생산량',
  '안전 점검 이행률',
];

export type Graph = {
  id: string;
  lines: [string, string];
  icon: IconName;
  domain: Exclude<DomainValue, 'all'>;
  /** ISO 날짜 */
  date: string;
  chartType: '선 그래프' | '막대 그래프';
};

/** 검색 기준일 (목 데이터의 "오늘") */
export const TODAY = '2026-12-01';

export const RECENT_GRAPHS: Graph[] = [
  { id: 'r1', lines: ['설비별 월간 가동률 추이', '11월 28일 · 선 그래프'], icon: 'trending-up', domain: 'equipment', date: '2026-11-28', chartType: '선 그래프' },
  { id: 'r2', lines: ['라인별 불량률 비교', '11월 26일 · 막대 그래프'], icon: 'activity', domain: 'equipment', date: '2026-11-26', chartType: '막대 그래프' },
  { id: 'r3', lines: ['자재 입고량 주간 변화', '11월 24일 · 선 그래프'], icon: 'file-text', domain: 'material', date: '2026-11-24', chartType: '선 그래프' },
  { id: 'r4', lines: ['안전 점검 이행률 현황', '11월 20일 · 막대 그래프'], icon: 'shield-check', domain: 'equipment', date: '2026-11-20', chartType: '막대 그래프' },
];

/** 검색 대상 그래프. '가동률' 결과 8건은 검색 06 화면 순서 그대로 */
export const GRAPH_INDEX: Graph[] = [
  { id: 'g1', lines: ['설비별 월간', '가동률 추이'], icon: 'trending-up', domain: 'equipment', date: '2026-11-28', chartType: '선 그래프' },
  { id: 'g2', lines: ['라인별 가동률', '비교 그래프'], icon: 'activity', domain: 'equipment', date: '2026-11-27', chartType: '막대 그래프' },
  { id: 'g3', lines: ['주간 설비', '가동률 변화'], icon: 'trending-up', domain: 'equipment', date: '2026-11-25', chartType: '선 그래프' },
  { id: 'g4', lines: ['가동률 하락', '원인 분석'], icon: 'activity', domain: 'equipment', date: '2026-11-22', chartType: '막대 그래프' },
  { id: 'g5', lines: ['교대조별', '가동률 현황'], icon: 'file-text', domain: 'equipment', date: '2026-11-19', chartType: '막대 그래프' },
  { id: 'g6', lines: ['설비 정지 시간과', '가동률 관계'], icon: 'activity', domain: 'equipment', date: '2026-11-15', chartType: '선 그래프' },
  { id: 'g7', lines: ['가동률 목표', '달성 현황'], icon: 'shield-check', domain: 'equipment', date: '2026-11-10', chartType: '막대 그래프' },
  { id: 'g8', lines: ['분기별 가동률', '요약 그래프'], icon: 'file-text', domain: 'equipment', date: '2026-11-04', chartType: '막대 그래프' },
  // [추가] 다른 키워드 검색용
  { id: 'g9', lines: ['라인별 불량률', '비교 그래프'], icon: 'activity', domain: 'equipment', date: '2026-11-26', chartType: '막대 그래프' },
  { id: 'g10', lines: ['월별 불량률', '추이'], icon: 'trending-up', domain: 'equipment', date: '2026-10-30', chartType: '선 그래프' },
  { id: 'g11', lines: ['자재 입고량', '주간 변화'], icon: 'file-text', domain: 'material', date: '2026-11-24', chartType: '선 그래프' },
  { id: 'g12', lines: ['자재별 재고', '회전율'], icon: 'trending-up', domain: 'material', date: '2026-09-12', chartType: '막대 그래프' },
  { id: 'g13', lines: ['안전 점검', '이행률 현황'], icon: 'shield-check', domain: 'equipment', date: '2026-11-20', chartType: '막대 그래프' },
  { id: 'g14', lines: ['월별 에너지', '사용량 추이'], icon: 'trending-up', domain: 'equipment', date: '2026-11-18', chartType: '선 그래프' },
  { id: 'g15', lines: ['라인별 생산량', '비교'], icon: 'activity', domain: 'equipment', date: '2026-11-21', chartType: '막대 그래프' },
];

/* ───────── 채팅: 월별 크레딧 사용량 보고서 ───────── */
export const CREDIT_QUESTION = '지난 6개월 월별 크레딧 사용량을 보고서로 정리해줘. 그래프도 같이 넣어줘';

export const CREDIT_ANSWER = [
  '2026년 6월부터 11월까지 사용한 크레딧은 총 12,480 크레딧이에요.',
  '11월이 3,120 크레딧으로 가장 많았고, 10월보다 18% 늘었어요.',
  '보고서에 넣을 그래프를 4가지 형태로 제안드려요. 원하는 그래프를 골라 주세요.',
];

export type MonthValue = { month: string; value: number };

export const MONTHLY_CREDITS: MonthValue[] = [
  { month: '6월', value: 1580 },
  { month: '7월', value: 1820 },
  { month: '8월', value: 2040 },
  { month: '9월', value: 1280 },
  { month: '10월', value: 2640 },
  { month: '11월', value: 3120 },
];

export const FEATURE_SHARE = [
  { label: '채팅 분석', percent: 45, color: 'var(--chart-series-1)' },
  { label: '그래프 생성', percent: 30, color: 'var(--chart-series-2)' },
  { label: '보고서 작성', percent: 15, color: 'var(--chart-series-3)' },
  { label: '기타', percent: 10, color: 'var(--chart-series-muted)' },
];

export const TEAMS = [
  { key: 'production', label: '생산팀', color: 'var(--chart-series-1)' },
  { key: 'quality', label: '품질팀', color: 'var(--chart-series-2)' },
  { key: 'facility', label: '설비팀', color: 'var(--chart-series-muted)' },
] as const;

export type TeamKey = (typeof TEAMS)[number]['key'];

/**
 * 팀별 월간 크레딧 (월 합계 = MONTHLY_CREDITS).
 * Figma 누적 막대 세그먼트 높이(1006:1290~1323)에서 역산한 추정치 — 58px = 3,120 크레딧.
 */
export const TEAM_CREDITS: { month: string; values: Record<TeamKey, number> }[] = [
  { month: '6월', values: { production: 820, quality: 490, facility: 270 } },
  { month: '7월', values: { production: 940, quality: 550, facility: 330 } },
  { month: '8월', values: { production: 990, quality: 610, facility: 440 } },
  { month: '9월', values: { production: 720, quality: 340, facility: 220 } },
  { month: '10월', values: { production: 1293, quality: 862, facility: 485 } },
  { month: '11월', values: { production: 1453, quality: 968, facility: 699 } },
];
