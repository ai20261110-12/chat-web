import { useRef, useState } from 'react';
import { Button } from '../components/Button';
import { Card, CardGrid } from '../components/Card';
import { Composer } from '../components/Composer';
import { ContentColumn, Disclaimer } from '../components/Layout';
import { PROMPT_SETS, USER_NAME } from '../data/mock';
import styles from './HomePage.module.css';

type HomePageProps = {
  onAsk: (question: string) => void;
};

/** Figma light/AImain (1003:78) */
export function HomePage({ onAsk }: HomePageProps) {
  const [draft, setDraft] = useState('');
  const [setIndex, setSetIndex] = useState(0);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const prompts = PROMPT_SETS[setIndex];

  const pickPrompt = (text: string) => {
    setDraft(text);
    inputRef.current?.focus();
  };

  return (
    <ContentColumn className={styles.page}>
      <h1 className={`${styles.heading} t-h1`}>
        <span className={styles.greeting}>
          <span>안녕하세요,</span>
          <span className={styles.highlight}>{USER_NAME}님</span>
        </span>
        <span className={styles.question}>무엇이 궁금하신가요?</span>
      </h1>

      <p className={`${styles.subtext} t-body-md`}>
        자주 쓰는 질문을 선택하거나
        <br />
        직접 질문을 입력해 보세요
      </p>

      <section className={styles.prompts} aria-label="추천 질문">
        <CardGrid gap={12}>
          {prompts.map((p) => (
            <Card
              key={p.lines.join(' ')}
              lines={p.lines}
              icon={p.icon}
              onClick={() => pickPrompt(p.lines.join(' '))}
            />
          ))}
        </CardGrid>
      </section>

      <div className={styles.refresh}>
        <Button
          variant="ghost"
          size="small"
          iconLeft="refresh-cw"
          onClick={() => setSetIndex((i) => (i + 1) % PROMPT_SETS.length)}
        >
          추천 질문 새로고침
        </Button>
      </div>

      <div className={styles.input}>
        <Composer value={draft} onValueChange={setDraft} onSubmit={onAsk} textareaRef={inputRef} />
      </div>

      <Disclaimer className={styles.disclaimer} />
    </ContentColumn>
  );
}
