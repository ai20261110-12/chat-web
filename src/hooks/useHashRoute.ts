import { useCallback, useEffect, useState } from 'react';

export type Page = 'home' | 'search' | 'chat';

const parse = (): Page => {
  const h = window.location.hash.replace(/^#\/?/, '');
  return h === 'search' || h === 'chat' ? h : 'home';
};

/** 라우터 의존성 없이 #/search, #/chat 해시로 화면 전환 */
export function useHashRoute() {
  const [page, setPage] = useState<Page>(parse);

  useEffect(() => {
    const onHash = () => setPage(parse());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = useCallback((next: Page) => {
    window.location.hash = next === 'home' ? '/' : `/${next}`;
    window.scrollTo(0, 0);
  }, []);

  return [page, navigate] as const;
}

/** URL 쿼리 파라미터 읽기 (?view=rolling, ?history=empty 등 데모용) */
export function getQueryParam(name: string): string | null {
  return new URLSearchParams(window.location.search).get(name);
}
