import dotConnected from '../assets/figma/dot-connected.svg';
import dotDisconnected from '../assets/figma/dot-disconnected.svg';
import toggleDark from '../assets/figma/toggle-dark-default.svg';
import toggleLight from '../assets/figma/toggle-light-default.svg';
import styles from './SystemControls.module.css';

export type ThemeMode = 'light' | 'dark';

type StatusEngineProps = { connected: boolean };

/** Figma Status/Engine (1003:284) */
export function StatusEngine({ connected }: StatusEngineProps) {
  return (
    <div className={styles.status} role="status">
      <img src={connected ? dotConnected : dotDisconnected} width={7} height={7} alt="" />
      <span className="t-label-sm">{connected ? '분석 엔진 연결됨' : '분석 엔진 연결 끊김'}</span>
    </div>
  );
}

type ThemeToggleProps = {
  mode: ThemeMode;
  onChange: (mode: ThemeMode) => void;
};

/**
 * Figma Toggle (1003:343). 다크 모드 색상 토큰이 디자인에 없어
 * 토글 UI 상태만 전환하고 화면 테마는 Light 로 유지한다(결정 사항).
 */
export function ThemeToggle({ mode, onChange }: ThemeToggleProps) {
  const isDark = mode === 'dark';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="다크 모드"
      className={styles.toggle}
      onClick={() => onChange(isDark ? 'light' : 'dark')}
    >
      <img src={isDark ? toggleDark : toggleLight} width={60} height={29} alt="" />
    </button>
  );
}

type SystemControlsProps = StatusEngineProps & ThemeToggleProps;

export function SystemControls({ connected, mode, onChange }: SystemControlsProps) {
  return (
    <div className={styles.controls}>
      <StatusEngine connected={connected} />
      <ThemeToggle mode={mode} onChange={onChange} />
    </div>
  );
}
