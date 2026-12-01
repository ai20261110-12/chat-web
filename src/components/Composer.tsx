import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { DOMAIN_OPTIONS, type DomainValue } from '../data/mock';
import { Button } from './Button';
import { Select } from './Select';
import styles from './Composer.module.css';

const MAX_LENGTH = 1000;

type ComposerProps = {
  value: string;
  onValueChange: (value: string) => void;
  onSubmit: (text: string, domain: DomainValue) => void;
  disabled?: boolean;
  menuPlacement?: 'bottom' | 'top';
  textareaRef?: React.RefObject<HTMLTextAreaElement>;
};

/** Figma Field/Composer (1003:291) */
export function Composer({
  value,
  onValueChange,
  onSubmit,
  disabled,
  menuPlacement = 'bottom',
  textareaRef,
}: ComposerProps) {
  const [domain, setDomain] = useState<DomainValue>('all');
  const fileRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLInputElement>(null);
  const canSend = !disabled && value.trim().length > 0;

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (!canSend) return;
    onSubmit(value.trim(), domain);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <form className={[styles.composer, disabled ? styles.disabled : ''].join(' ')} onSubmit={submit}>
      <div className={styles.topRow}>
        <label className="sr-only" htmlFor="composer-input">
          질문 입력
        </label>
        <textarea
          id="composer-input"
          ref={textareaRef}
          className={`${styles.input} t-body-md`}
          placeholder="무엇이든 물어보세요...."
          maxLength={MAX_LENGTH}
          value={value}
          disabled={disabled}
          onChange={(e) => onValueChange(e.target.value)}
          onKeyDown={onKeyDown}
          rows={1}
        />
        <Select
          ariaLabel="검색 범위"
          options={DOMAIN_OPTIONS}
          value={domain}
          onChange={setDomain}
          leadingIcon="layers"
          pill
          alignMenu="end"
          menuPlacement={menuPlacement}
          disabled={disabled}
        />
      </div>

      <div className={styles.bottomRow}>
        <div className={styles.actions}>
          <Button
            variant="ghost"
            size="small"
            iconLeft="circle-plus"
            disabled={disabled}
            onClick={() => fileRef.current?.click()}
          >
            파일 첨부
          </Button>
          <Button
            variant="ghost"
            size="small"
            iconLeft="image"
            disabled={disabled}
            onClick={() => imageRef.current?.click()}
          >
            이미지 첨부
          </Button>
          <input ref={fileRef} type="file" hidden tabIndex={-1} />
          <input ref={imageRef} type="file" accept="image/*" hidden tabIndex={-1} />
        </div>
        <div className={styles.send}>
          <span className={`${styles.count} t-body-md`} aria-live="polite">
            {value.length}/{MAX_LENGTH}
          </span>
          <Button
            type="submit"
            variant="main"
            size="medium"
            iconOnly="arrow-right"
            aria-label="보내기"
            aria-disabled={!canSend}
            disabled={disabled}
          />
        </div>
      </div>
    </form>
  );
}
