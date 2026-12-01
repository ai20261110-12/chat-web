import logoMark from '../assets/figma/logo-mark.svg';
import type { Page } from '../hooks/useHashRoute';
import { Button } from './Button';
import styles from './Sidebar.module.css';

type SidebarProps = {
  active: Page;
  onNavigate: (page: Page) => void;
};

/** Figma Sidebar (1003:323) — Logo + Nav(가이드 / 채팅 목록 / 검색) */
export function Sidebar({ active, onNavigate }: SidebarProps) {
  return (
    <nav className={styles.sidebar} aria-label="주 메뉴">
      <button
        type="button"
        className={styles.logo}
        aria-label="홈으로 이동"
        onClick={() => onNavigate('home')}
      >
        <img src={logoMark} width={12.8479} height={16.8304} alt="" className={styles.logoMark} />
      </button>
      <ul className={styles.nav}>
        <li>
          {/* 가이드: 연결된 화면이 디자인에 없음 */}
          <Button variant="ghost" size="small" iconOnly="book-open" aria-label="가이드" title="가이드" />
        </li>
        <li>
          <Button
            variant="ghost"
            size="small"
            iconOnly="message-square"
            aria-label="채팅 목록"
            title="채팅 목록"
            aria-current={active === 'chat' ? 'page' : undefined}
            className={active === 'chat' ? styles.active : undefined}
            onClick={() => onNavigate('chat')}
          />
        </li>
        <li>
          <Button
            variant="ghost"
            size="small"
            iconOnly="search"
            aria-label="검색"
            title="검색"
            aria-current={active === 'search' ? 'page' : undefined}
            className={active === 'search' ? styles.active : undefined}
            onClick={() => onNavigate('search')}
          />
        </li>
      </ul>
    </nav>
  );
}
