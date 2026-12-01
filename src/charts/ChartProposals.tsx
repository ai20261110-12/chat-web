import { useId, useState } from 'react';
import { Button } from '../components/Button';
import { Icon } from '../components/Icon';
import { useElementWidth } from '../hooks/useElementWidth';
import { CHARTS } from './Charts';
import styles from './ChartProposals.module.css';

export type ChartView = 'grid' | 'rolling' | 'accordion';

type Chart = (typeof CHARTS)[number];

function ChartCard({ chart, fixedWidth }: { chart: Chart; fixedWidth?: number }) {
  const { Chart: Body } = chart;
  return (
    <article className={styles.card} style={fixedWidth ? { width: fixedWidth, flexShrink: 0 } : undefined}>
      <header className={styles.cardHeader}>
        <h3 className={`${styles.title} t-body-md`}>{chart.title}</h3>
        <p className={`${styles.subtitle} t-label-sm`}>{chart.subtitle}</p>
      </header>
      <Body />
    </article>
  );
}

/** ChatList-Credit-Report (1006:1077) — 2×2 그리드 */
function ChartGrid() {
  return (
    <div className={styles.grid}>
      {CHARTS.map((c) => (
        <ChartCard key={c.id} chart={c} />
      ))}
    </div>
  );
}

const CARD_WIDTH = 340;
const GAP = 10;

/** ChatList-Credit-Report-Rolling (1007:1157) — 한 장씩 넘기는 가로 캐러셀 */
function ChartCarousel() {
  const [index, setIndex] = useState(0);
  const [viewportRef, viewportWidth] = useElementWidth<HTMLDivElement>();
  // 화면에 다 보이는 카드 수 (데스크톱 756px → 2장, 모바일 → 1장)
  const VISIBLE = Math.max(1, Math.floor((viewportWidth + GAP) / (CARD_WIDTH + GAP)));
  const maxIndex = CHARTS.length - VISIBLE;
  const current = Math.min(index, maxIndex);
  const labelId = useId();

  return (
    <section className={styles.carousel} aria-roledescription="carousel" aria-labelledby={labelId}>
      <div className={styles.carouselHeader}>
        <h3 id={labelId} className={`${styles.sectionTitle} t-label-sm`}>
          이런 그래프로 볼 수 있어요
        </h3>
        <div className={styles.carouselNav}>
          <span className={`${styles.counter} t-label-sm`} aria-live="polite">
            {VISIBLE > 1 ? `${current + 1}–${current + VISIBLE}` : current + 1} / {CHARTS.length}
          </span>
          <Button
            variant="outlined"
            size="small"
            iconOnly="arrow-right"
            iconRotate={180}
            aria-label="이전 그래프"
            disabled={current === 0}
            onClick={() => setIndex(Math.max(0, current - 1))}
          />
          <Button
            variant="outlined"
            size="small"
            iconOnly="arrow-right"
            aria-label="다음 그래프"
            disabled={current === maxIndex}
            onClick={() => setIndex(Math.min(maxIndex, current + 1))}
          />
        </div>
      </div>
      <div className={styles.viewport} ref={viewportRef}>
        <div
          className={styles.track}
          style={{ transform: `translateX(-${current * (CARD_WIDTH + GAP)}px)` }}
        >
          {CHARTS.map((c, i) => (
            <div
              key={c.id}
              aria-hidden={i < current || i >= current + VISIBLE}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${CHARTS.length}`}
            >
              <ChartCard chart={c} fixedWidth={CARD_WIDTH} />
            </div>
          ))}
        </div>
      </div>
      <div className={styles.dots} role="tablist" aria-label="그래프 위치">
        {Array.from({ length: maxIndex + 1 }, (_, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            aria-selected={i === current}
            aria-label={VISIBLE > 1 ? `${i + 1}–${i + VISIBLE}번 그래프` : `${i + 1}번 그래프`}
            className={`${styles.dot} ${i === current ? styles.dotActive : ''}`}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </section>
  );
}

/** ChatList-Credit-Report-Accordion (1007:1378) — 한 번에 하나만 펼침 */
function ChartAccordion() {
  const [openId, setOpenId] = useState<string | null>(CHARTS[0].id);
  const baseId = useId();

  return (
    <section className={styles.accordion}>
      <h3 className={`${styles.sectionTitle} t-label-sm`}>이런 그래프로 볼 수 있어요</h3>
      {CHARTS.map((c) => {
        const open = openId === c.id;
        const panelId = `${baseId}-${c.id}`;
        const { Chart: Body } = c;
        return (
          <div key={c.id} className={`${styles.item} ${open ? styles.itemOpen : ''}`}>
            <button
              type="button"
              className={styles.itemHeader}
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpenId(open ? null : c.id)}
            >
              <span className={styles.itemTitles}>
                <span className={`${styles.title} t-body-md`}>{c.title}</span>
                <span className={`${styles.subtitle} t-label-sm`}>{c.subtitle}</span>
              </span>
              <Icon name="chevron-down" rotate={open ? 180 : 0} className={styles.chevron} />
            </button>
            {open && (
              <div id={panelId} className={styles.panel}>
                <Body />
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}

export function ChartProposals({ view }: { view: ChartView }) {
  if (view === 'rolling') return <ChartCarousel />;
  if (view === 'accordion') return <ChartAccordion />;
  return <ChartGrid />;
}
