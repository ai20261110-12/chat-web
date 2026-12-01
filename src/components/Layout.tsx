import type { ReactNode } from 'react';
import styles from './Layout.module.css';

/** 사이드바 오른쪽 영역 (76px 이후). 콘텐츠 열은 이 영역의 가운데 */
export function MainArea({ children }: { children: ReactNode }) {
  return <main className={styles.main}>{children}</main>;
}

/** 756px 콘텐츠 열 */
export function ContentColumn({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={[styles.column, className].filter(Boolean).join(' ')}>{children}</div>;
}

export function Disclaimer({ className }: { className?: string }) {
  return (
    <p className={[styles.disclaimer, 't-label-sm', className].filter(Boolean).join(' ')}>
      AI가 부정확한 정보를 제공할 수 있습니다.
    </p>
  );
}
