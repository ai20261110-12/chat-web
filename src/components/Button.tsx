import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Icon, type IconName } from './Icon';
import styles from './Button.module.css';

export type ButtonVariant = 'main' | 'alternative' | 'outlined' | 'ghost';
export type ButtonSize = 'medium' | 'small';

type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconLeft?: IconName;
  iconRight?: IconName;
  /** 아이콘만 있는 정사각 버튼. 이 경우 aria-label 필수 */
  iconOnly?: IconName;
  iconRotate?: number;
  children?: ReactNode;
};

/** Figma Button (1003:148): Type × Size × State × Icon only */
export function Button({
  variant = 'main',
  size = 'medium',
  iconLeft,
  iconRight,
  iconOnly,
  iconRotate,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const cls = [
    styles.button,
    styles[variant],
    styles[size],
    iconOnly ? styles.iconOnly : '',
    size === 'medium' ? 't-body-md' : 't-body-sm',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={cls} {...rest}>
      {iconOnly ? (
        <Icon name={iconOnly} rotate={iconRotate} />
      ) : (
        <>
          {iconLeft && <Icon name={iconLeft} />}
          {children}
          {iconRight && <Icon name={iconRight} />}
        </>
      )}
    </button>
  );
}
