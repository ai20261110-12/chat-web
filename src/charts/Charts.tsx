import { FEATURE_SHARE, MONTHLY_CREDITS, TEAM_CREDITS, TEAMS } from '../data/mock';
import { useElementWidth } from '../hooks/useElementWidth';
import styles from './Charts.module.css';

const fmt = (n: number) => n.toLocaleString('ko-KR');
const CHART_HEIGHT = 120;
/** 디자인의 막대 최대 높이(3,120 크레딧 = 66px) */
const BAR_MAX = 66;
/** 디자인의 누적 막대 최대 높이(11월 = 58px) */
const STACK_MAX = 58;

const describeMonthly = () =>
  MONTHLY_CREDITS.map((d) => `${d.month} ${fmt(d.value)} 크레딧`).join(', ');

/* ① 월별 크레딧 사용량 — 막대 그래프 */
export function BarChart() {
  const max = Math.max(...MONTHLY_CREDITS.map((d) => d.value));
  return (
    <div className={styles.bars} role="img" aria-label={`월별 크레딧 사용량: ${describeMonthly()}`}>
      {MONTHLY_CREDITS.map((d) => {
        const isMax = d.value === max;
        return (
          <div key={d.month} className={styles.barCol}>
            <span className={`${styles.value} ${isMax ? styles.valueStrong : ''} t-label-sm`}>
              {fmt(d.value)}
            </span>
            <span
              className={styles.bar}
              style={{
                height: Math.round((d.value / max) * BAR_MAX),
                background: isMax ? 'var(--chart-series-1)' : 'var(--chart-series-muted)',
              }}
            />
            <span className={`${styles.month} t-label-sm`}>{d.month}</span>
          </div>
        );
      })}
    </div>
  );
}

/* ② 월별 사용량 추이 — 선 그래프 (평균 점선 + 증감 주석) */
export function LineChart() {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const values = MONTHLY_CREDITS.map((d) => d.value);
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  const max = Math.max(...values);
  const min = Math.min(...values);
  // 디자인 좌표(Figma Line 1006:1229): 최대값 y=11, 최소값 y=81.25, 그리드 16/54/92
  const y = (v: number) => 11 + ((max - v) / (max - min)) * 70.25;
  const pad = 18;
  const x = (i: number) => pad + (i * (width - pad * 2)) / (values.length - 1);
  const minIdx = values.indexOf(min);
  const lastIdx = values.length - 1;
  const growth = Math.round(((values[lastIdx] - values[lastIdx - 1]) / values[lastIdx - 1]) * 100);
  const drop = Math.round(((min - values[minIdx - 1]) / values[minIdx - 1]) * 100);

  return (
    <div
      ref={ref}
      className={styles.line}
      role="img"
      aria-label={`월별 사용량 추이, 평균 ${fmt(avg)} 크레딧: ${describeMonthly()}`}
    >
      {width > 0 && (
        <svg width={width} height={CHART_HEIGHT} aria-hidden="true">
          {[16, 54, 92].map((gy) => (
            <line key={gy} x1={0} x2={width} y1={gy + 0.5} y2={gy + 0.5} stroke="var(--chart-grid)" />
          ))}
          <line
            x1={0}
            x2={width}
            y1={y(avg)}
            y2={y(avg)}
            stroke="var(--foreground-neutral-tertiary)"
            strokeWidth={1.5}
            strokeDasharray="4 4"
          />
          <polyline
            fill="none"
            stroke="var(--chart-series-1)"
            strokeWidth={1.5}
            strokeLinejoin="round"
            points={values.map((v, i) => `${x(i)},${y(v)}`).join(' ')}
          />
          {values.map((v, i) => (
            <circle
              key={i}
              cx={x(i)}
              cy={y(v)}
              r={3.5}
              fill={i === minIdx ? 'var(--chart-series-3)' : 'var(--chart-series-1)'}
            />
          ))}
          <text
            x={x(lastIdx - 1) + (x(lastIdx) - x(lastIdx - 1)) * 0.25}
            y={y(values[lastIdx - 1]) - 11}
            textAnchor="middle"
            className={styles.annotation}
            fill="var(--chart-series-1)"
          >
            +{growth}%
          </text>
          <text
            x={x(minIdx)}
            y={y(min) + 19}
            textAnchor="middle"
            className={styles.annotation}
            fill="var(--chart-series-3)"
          >
            {drop < 0 ? `−${Math.abs(drop)}` : drop}%
          </text>
          {MONTHLY_CREDITS.map((d, i) => (
            <text
              key={d.month}
              x={x(i)}
              y={CHART_HEIGHT - 5}
              textAnchor="middle"
              className={styles.axis}
            >
              {d.month}
            </text>
          ))}
        </svg>
      )}
    </div>
  );
}

/* ③ 기능별 크레딧 사용 비중 — 도넛 */
export function DonutChart() {
  const size = 110;
  const stroke = 22;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const total = MONTHLY_CREDITS.reduce((a, d) => a + d.value, 0);
  let offset = 0;

  return (
    <div
      className={styles.donutWrap}
      role="img"
      aria-label={`기능별 크레딧 사용 비중: ${FEATURE_SHARE.map((f) => `${f.label} ${f.percent}%`).join(', ')}`}
    >
      <div className={styles.donut}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
          <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
            {FEATURE_SHARE.map((f) => {
              const len = (f.percent / 100) * c;
              const el = (
                <circle
                  key={f.label}
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  fill="none"
                  stroke={f.color}
                  strokeWidth={stroke}
                  strokeDasharray={`${len} ${c - len}`}
                  strokeDashoffset={-offset}
                />
              );
              offset += len;
              return el;
            })}
          </g>
        </svg>
        <div className={styles.donutCenter} aria-hidden="true">
          <span className={`${styles.donutTotal} t-body-md`}>{fmt(total)}</span>
          <span className={`${styles.donutUnit} t-label-sm`}>크레딧</span>
        </div>
      </div>
      <ul className={styles.legendList} aria-hidden="true">
        {FEATURE_SHARE.map((f) => (
          <li key={f.label} className="t-label-sm">
            <span className={styles.dot} style={{ background: f.color }} />
            <span className={styles.legendLabel}>{f.label}</span>
            <span className={styles.legendValue}>{f.percent}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ④ 팀별 월간 크레딧 사용량 — 누적 막대 */
export function StackedBarChart() {
  const totals = TEAM_CREDITS.map((m) => Object.values(m.values).reduce((a, b) => a + b, 0));
  const max = Math.max(...totals);
  // 위에서부터 설비 → 품질 → 생산 (column-reverse 로 아래부터 쌓음)
  return (
    <div
      className={styles.stacked}
      role="img"
      aria-label={`팀별 월간 크레딧 사용량: ${TEAM_CREDITS.map(
        (m) => `${m.month} ${TEAMS.map((t) => `${t.label} ${fmt(m.values[t.key])}`).join(' ')}`,
      ).join(', ')}`}
    >
      <ul className={styles.legendRow} aria-hidden="true">
        {TEAMS.map((t) => (
          <li key={t.key} className="t-label-sm">
            <span className={styles.dot} style={{ background: t.color }} />
            {t.label}
          </li>
        ))}
      </ul>
      <div className={styles.stackBars} aria-hidden="true">
        {TEAM_CREDITS.map((m) => (
          <div key={m.month} className={styles.barCol}>
            <span className={styles.stack}>
              {TEAMS.map((t) => (
                <span
                  key={t.key}
                  style={{ height: Math.round((m.values[t.key] / max) * STACK_MAX), background: t.color }}
                />
              ))}
            </span>
            <span className={`${styles.month} t-label-sm`}>{m.month}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export const CHARTS = [
  {
    id: 'bar',
    title: '월별 크레딧 사용량',
    subtitle: '막대 그래프 · 달마다 얼마나 썼는지 비교',
    Chart: BarChart,
  },
  {
    id: 'line',
    title: '월별 사용량 추이',
    subtitle: '선 그래프 · 평균(2,080)과 비교한 흐름',
    Chart: LineChart,
  },
  {
    id: 'donut',
    title: '기능별 크레딧 사용 비중',
    subtitle: '파이 그래프 · 6개월 합계 12,480 크레딧 기준',
    Chart: DonutChart,
  },
  {
    id: 'stacked',
    title: '팀별 월간 크레딧 사용량',
    subtitle: '누적 막대 그래프 · 어느 팀이 많이 썼는지 비교',
    Chart: StackedBarChart,
  },
] as const;
