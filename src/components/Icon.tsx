import activity from '../assets/figma/icon-activity.svg';
import arrowRight from '../assets/figma/icon-arrow-right.svg';
import bookOpen from '../assets/figma/icon-book-open.svg';
import chevronDown from '../assets/figma/icon-chevron-down.svg';
import circlePlus from '../assets/figma/icon-circle-plus.svg';
import fileText from '../assets/figma/icon-file-text.svg';
import image from '../assets/figma/icon-image.svg';
import layers from '../assets/figma/icon-layers.svg';
import messageSquare from '../assets/figma/icon-message-square.svg';
import refreshCw from '../assets/figma/icon-refresh-cw.svg';
import search from '../assets/figma/icon-search.svg';
import shieldCheck from '../assets/figma/icon-shield-check.svg';
import trendingUp from '../assets/figma/icon-trending-up.svg';
import styles from './Icon.module.css';

const ICONS = {
  activity,
  'arrow-right': arrowRight,
  'book-open': bookOpen,
  'chevron-down': chevronDown,
  'circle-plus': circlePlus,
  'file-text': fileText,
  image,
  layers,
  'message-square': messageSquare,
  'refresh-cw': refreshCw,
  search,
  'shield-check': shieldCheck,
  'trending-up': trendingUp,
} as const;

export type IconName = keyof typeof ICONS;

type IconProps = {
  name: IconName;
  className?: string;
  /** 회전 각도(deg). 이전 버튼 등에 사용 */
  rotate?: number;
};

/**
 * Figma 에서 받은 14×14 SVG 를 그대로 마스크로 사용하고 색은 currentColor 로 칠한다.
 * (원본 SVG 의 고정 stroke 색을 상태별 토큰 색으로 바꾸기 위함)
 */
export function Icon({ name, className, rotate }: IconProps) {
  const src = ICONS[name];
  return (
    <span
      aria-hidden="true"
      className={[styles.icon, className].filter(Boolean).join(' ')}
      style={{
        WebkitMaskImage: `url("${src}")`,
        maskImage: `url("${src}")`,
        transform: rotate ? `rotate(${rotate}deg)` : undefined,
      }}
    />
  );
}
