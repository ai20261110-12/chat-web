import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';
import styles from './EmptyState.module.css';

type EmptyStateProps = {
  icon: IconName;
  title: string;
  description: ReactNode;
  action?: ReactNode;
  role?: 'status' | 'alert';
};

/** 검색 07/08/09 화면의 Empty State 블록 (디자인에서 컴포넌트화되지 않은 반복 패턴) */
export function EmptyState({ icon, title, description, action, role = 'status' }: EmptyStateProps) {
  return (
    <div className={styles.empty} role={role}>
      {/* Button Alternative / Medium / Icon only 모양의 장식 원 */}
      <span className={styles.iconCircle}>
        <Icon name={icon} />
      </span>
      <div className={styles.message}>
        <p className={`${styles.title} t-body-md`}>{title}</p>
        <p className={`${styles.description} t-body-sm`}>{description}</p>
      </div>
      {action}
    </div>
  );
}
