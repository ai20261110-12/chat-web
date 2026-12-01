import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Button } from '../components/Button';
import { Card, CardGrid } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { Icon } from '../components/Icon';
import { ContentColumn, Disclaimer } from '../components/Layout';
import { Select } from '../components/Select';
import {
  DOMAIN_OPTIONS,
  GRAPH_INDEX,
  PERIOD_OPTIONS,
  POPULAR_KEYWORDS,
  RECENT_GRAPHS,
  SORT_OPTIONS,
  TODAY,
  type DomainValue,
  type Graph,
  type PeriodValue,
  type SortValue,
} from '../data/mock';
import { getQueryParam } from '../hooks/useHashRoute';
import styles from './SearchPage.module.css';

/** 검색 01~09 화면에 대응하는 상태 */
type Status = 'idle' | 'loading' | 'results' | 'empty' | 'error';

const LOADING_MS = 1200;
const PAGE_SIZE = 8;
/** 목 API: 검색어에 이 단어가 들어가거나 ?engine=down 이면 엔진 연결 끊김 에러(검색 08)를 재현 */
const ERROR_TRIGGER = '오류';

type SearchPageProps = {
  onEngineChange: (connected: boolean) => void;
  onGoChat: () => void;
};

const normalize = (s: string) => s.replace(/\s+/g, '');

const daysBetween = (a: string, b: string) =>
  Math.round((new Date(a).getTime() - new Date(b).getTime()) / 86_400_000);

function runMockSearch(keyword: string, domain: DomainValue, period: PeriodValue): Graph[] {
  const k = normalize(keyword);
  return GRAPH_INDEX.filter((g) => {
    if (!normalize(g.lines.join('')).includes(k)) return false;
    if (domain !== 'all' && g.domain !== domain) return false;
    const age = daysBetween(TODAY, g.date);
    if (period === '7d' && age > 7) return false;
    if (period === '30d' && age > 30) return false;
    return true;
  });
}

/** Figma 섹션 "검색 페이지 (Search) — 단계별 화면" (1005:292) */
export function SearchPage({ onEngineChange, onGoChat }: SearchPageProps) {
  const [keyword, setKeyword] = useState('');
  const [domain, setDomain] = useState<DomainValue>('all');
  const [period, setPeriod] = useState<PeriodValue>('all');
  const [sort, setSort] = useState<SortValue>('latest');
  const [status, setStatus] = useState<Status>('idle');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Graph[]>([]);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const timer = useRef<number>();
  const inputRef = useRef<HTMLInputElement>(null);

  // 데모: ?history=empty 이면 검색 09 (최근 그래프 없음)
  const recent = getQueryParam('history') === 'empty' ? [] : RECENT_GRAPHS;

  // 화면을 떠나면 타이머 정리 + 목 엔진 상태 복구
  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      onEngineChange(true);
    },
    [onEngineChange],
  );

  const search = (
    text = keyword,
    opts: { domain?: DomainValue; period?: PeriodValue; forceSuccess?: boolean } = {},
  ) => {
    const q = text.trim();
    if (!q) return;
    const d = opts.domain ?? domain;
    const p = opts.period ?? period;
    window.clearTimeout(timer.current);
    setQuery(q);
    setStatus('loading');
    setVisible(PAGE_SIZE);
    timer.current = window.setTimeout(() => {
      const engineDown = getQueryParam('engine') === 'down';
      if (!opts.forceSuccess && (engineDown || q.includes(ERROR_TRIGGER))) {
        onEngineChange(false);
        setStatus('error');
        return;
      }
      onEngineChange(true);
      const found = runMockSearch(q, d, p);
      setResults(found);
      setStatus(found.length ? 'results' : 'empty');
    }, LOADING_MS);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    search();
  };

  const searchKeyword = (k: string) => {
    setKeyword(k);
    search(k);
  };

  const resetFilters = () => {
    setDomain('all');
    setPeriod('all');
    search(keyword, { domain: 'all', period: 'all' });
  };

  const sorted = useMemo(() => {
    const list = [...results];
    if (sort === 'latest') list.sort((a, b) => b.date.localeCompare(a.date));
    else list.sort((a, b) => a.lines.join('').localeCompare(b.lines.join(''), 'ko'));
    return list;
  }, [results, sort]);

  const canSearch = keyword.trim().length > 0 && status !== 'loading';

  return (
    <ContentColumn className={styles.page}>
      <header className={styles.heading}>
        <h1 className="t-h1">무엇을 찾고 계신가요?</h1>
        <p className={`${styles.subtext} t-body-md`}>
          그래프 이름이나 데이터 항목, 키워드로 검색해 보세요
        </p>
      </header>

      {/* Search Bar */}
      <form className={styles.searchBar} role="search" onSubmit={onSubmit}>
        <Icon name="search" className={styles.searchIcon} />
        <label htmlFor="search-input" className="sr-only">
          검색어
        </label>
        <input
          id="search-input"
          ref={inputRef}
          className={`${styles.input} t-body-md`}
          placeholder="검색어를 입력하세요"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          autoComplete="off"
        />
        <div className={styles.filters}>
          <Select
            ariaLabel="데이터 도메인"
            options={DOMAIN_OPTIONS}
            value={domain}
            onChange={setDomain}
            placeholderValue="all"
            leadingIcon="layers"
          />
          <Select
            ariaLabel="기간"
            options={PERIOD_OPTIONS}
            value={period}
            onChange={setPeriod}
            placeholderValue="all"
          />
        </div>
        <Button type="submit" variant="main" size="medium" disabled={!canSearch}>
          검색
        </Button>
      </form>

      {/* 05 Loading */}
      {status === 'loading' && (
        <section className={styles.section} aria-busy="true">
          <div className={styles.titleRow}>
            <h2 className={`${styles.sectionTitle} t-label-sm`} role="status">
              ‘{query}’ 검색 중…
            </h2>
          </div>
          <CardGrid>
            {Array.from({ length: 8 }, (_, i) => (
              <Card key={i} muted lines={['그래프를 찾고', '있어요…']} icon="trending-up" />
            ))}
          </CardGrid>
        </section>
      )}

      {/* 06 Results */}
      {status === 'results' && (
        <section className={styles.section}>
          <div className={styles.titleRow}>
            <h2 className={`${styles.sectionTitle} t-label-sm`} role="status">
              ‘{query}’ 검색 결과 {results.length}건
            </h2>
            <Select
              ariaLabel="정렬"
              size="small"
              options={SORT_OPTIONS}
              value={sort}
              onChange={setSort}
              placeholderValue={sort}
              alignMenu="end"
            />
          </div>
          <CardGrid>
            {sorted.slice(0, visible).map((g) => (
              <Card key={g.id} lines={g.lines} icon={g.icon} ariaLabel={g.lines.join(' ')} />
            ))}
          </CardGrid>
          {/* 결과가 남아 있을 때만 노출 (디자인은 8건에서도 노출 — 조사 문서 R10) */}
          {visible < sorted.length && (
            <div className={styles.more}>
              <Button variant="outlined" size="small" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                결과 더 보기
              </Button>
            </div>
          )}
        </section>
      )}

      {/* 07 No Results */}
      {status === 'empty' && (
        <>
          <EmptyState
            icon="search"
            title={`‘${query}’에 대한 검색 결과가 없어요`}
            description="검색어의 철자를 확인하거나 필터를 바꿔서 다시 검색해 보세요"
            action={
              <Button variant="outlined" size="small" iconLeft="refresh-cw" onClick={resetFilters}>
                필터 초기화
              </Button>
            }
          />
          <KeywordSection title="이런 키워드로 검색해 보세요" onPick={searchKeyword} />
        </>
      )}

      {/* 08 Error */}
      {status === 'error' && (
        <>
          <EmptyState
            role="alert"
            icon="activity"
            title="검색 결과를 불러오지 못했어요"
            description={
              <>
                분석 엔진 연결이 끊겨 일시적으로 검색할 수 없어요
                <br />
                잠시 후 다시 시도해 주세요
              </>
            }
            action={
              <Button
                variant="outlined"
                size="small"
                iconLeft="refresh-cw"
                onClick={() => search(query, { forceSuccess: true })}
              >
                다시 시도
              </Button>
            }
          />
          <RecentSection graphs={recent} onGoChat={onGoChat} />
        </>
      )}

      {/* 01 Default / 02 Typing / 09 Empty History */}
      {status === 'idle' && (
        <>
          <KeywordSection title="인기 키워드" onPick={searchKeyword} />
          <RecentSection graphs={recent} onGoChat={onGoChat} />
        </>
      )}

      <Disclaimer className={styles.disclaimer} />
    </ContentColumn>
  );
}

function KeywordSection({ title, onPick }: { title: string; onPick: (k: string) => void }) {
  return (
    <section className={styles.section}>
      <div className={styles.titleRow}>
        <h2 className={`${styles.sectionTitle} t-label-sm`}>{title}</h2>
      </div>
      <ul className={styles.chips}>
        {POPULAR_KEYWORDS.map((k) => (
          <li key={k}>
            <Button variant="outlined" size="small" onClick={() => onPick(k)}>
              {k}
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function RecentSection({ graphs, onGoChat }: { graphs: Graph[]; onGoChat: () => void }) {
  const empty = graphs.length === 0;
  return (
    <section className={styles.section}>
      <div className={styles.titleRow}>
        <h2 className={`${styles.sectionTitle} t-label-sm`}>최근에 만든 그래프</h2>
        {/* "전체 보기" 목적지 화면은 디자인에 없음 */}
        {!empty && (
          <Button variant="ghost" size="small">
            전체 보기
          </Button>
        )}
      </div>
      {empty ? (
        <EmptyState
          icon="trending-up"
          title="아직 만든 그래프가 없어요"
          description="채팅에서 데이터를 물어보면 만든 그래프가 여기에 모여요"
          action={
            <Button variant="outlined" size="small" onClick={onGoChat}>
              그래프 만들러 가기
            </Button>
          }
        />
      ) : (
        <CardGrid>
          {graphs.map((g) => (
            <Card key={g.id} lines={g.lines} icon={g.icon} ariaLabel={g.lines.join(', ')} />
          ))}
        </CardGrid>
      )}
    </section>
  );
}
