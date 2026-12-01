import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';
import styles from './Card.module.css';

type CardProps = {
  lines: ReactNode[];
  icon: IconName;
  onClick?: () => void;
  /** Card/Prompt State=Disabled 와 같은 흐린 스타일 (로딩 카드) */
  muted?: boolean;
  ariaLabel?: string;
};

/**
 * Figma Card/Prompt (1003:277) — 텍스트(위) + 아이콘(아래), 높이 112.
 * 메인 추천 질문 카드와 검색 그래프 카드에 공통 사용.
 */
export function Card({ lines, icon, onClick, muted, ariaLabel }: CardProps) {
  const cls = [styles.card, muted ? styles.muted : '', onClick ? styles.clickable : '']
    .filter(Boolean)
    .join(' ');
  const content = (
    <>
      <span className={`${styles.text} t-label-sm`}>
        {lines.map((line, i) => (
          <span key={i} className={styles.line}>
            {line}
          </span>
        ))}
      </span>
      <Icon name={icon} />
    </>
  );

  if (onClick) {
    return (
      <button type="button" className={cls} onClick={onClick} aria-label={ariaLabel}>
        {content}
      </button>
    );
  }
  return (
    <div className={cls} aria-label={ariaLabel}>
      {content}
    </div>
  );
}

export function CardGrid({ children, gap = 10 }: { children: ReactNode; gap?: 10 | 12 }) {
  return (
    <div className={styles.grid} style={{ gap }}>
      {children}
    </div>
  );
}
