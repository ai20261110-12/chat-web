import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Icon, type IconName } from './Icon';
import styles from './Select.module.css';

export type SelectOption<T extends string> = { value: T; label: string };

type SelectProps<T extends string> = {
  options: SelectOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** 이 값이 선택되어 있으면 Placeholder 스타일(Value=Placeholder)로 표시 */
  placeholderValue?: T;
  size?: 'medium' | 'small';
  leadingIcon?: IconName;
  /** Composer 의 Scope 처럼 radius full + 항상 secondary 색 */
  pill?: boolean;
  /** 메뉴를 트리거 오른쪽 끝에 맞춤 */
  alignMenu?: 'start' | 'end';
  /** 메뉴를 트리거 위쪽으로 띄움 (Composer 하단 등) */
  menuPlacement?: 'bottom' | 'top';
  disabled?: boolean;
  ariaLabel: string;
};

/** Figma Field/Select (1003:356) + Menu/List (1003:329) 조합 */
export function Select<T extends string>({
  options,
  value,
  onChange,
  placeholderValue,
  size = 'medium',
  leadingIcon,
  pill,
  alignMenu = 'start',
  menuPlacement = 'bottom',
  disabled,
  ariaLabel,
}: SelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();

  const selected = options.find((o) => o.value === value) ?? options[0];
  const isPlaceholder = !pill && placeholderValue !== undefined && value === placeholderValue;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  useEffect(() => {
    if (open) listRef.current?.focus();
  }, [open]);

  const openMenu = () => {
    setActiveIndex(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };

  const choose = (v: T) => {
    onChange(v);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const onTriggerKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      openMenu();
    }
  };

  const onListKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' || e.key === 'Tab') {
      e.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % options.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + options.length) % options.length);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      choose(options[activeIndex].value);
    }
  };

  const triggerCls = [
    styles.trigger,
    styles[size],
    size === 'medium' ? 't-body-md' : 't-body-sm',
    pill ? styles.pill : '',
    isPlaceholder ? styles.placeholder : '',
    open ? styles.open : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={styles.root} ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className={triggerCls}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={`${ariaLabel}: ${selected.label}`}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={onTriggerKey}
      >
        {leadingIcon && <Icon name={leadingIcon} />}
        <span className={styles.label}>{selected.label}</span>
        <Icon name="chevron-down" />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          tabIndex={-1}
          aria-label={ariaLabel}
          aria-activedescendant={`${listId}-${activeIndex}`}
          className={[
            styles.menu,
            alignMenu === 'end' ? styles.alignEnd : '',
            menuPlacement === 'top' ? styles.placeTop : '',
          ]
            .filter(Boolean)
            .join(' ')}
          onKeyDown={onListKey}
        >
          {options.map((o, i) => (
            <li
              key={o.value}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={o.value === value}
              className={[
                styles.item,
                styles[`item_${size}`],
                size === 'medium' ? 't-body-md' : 't-body-sm',
                o.value === value ? styles.selected : '',
                i === activeIndex ? styles.active : '',
              ]
                .filter(Boolean)
                .join(' ')}
              onMouseEnter={() => setActiveIndex(i)}
              onClick={() => choose(o.value)}
            >
              <span className={styles.itemLabel}>{o.label}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
