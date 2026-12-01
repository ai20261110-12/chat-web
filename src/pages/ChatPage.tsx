import { useEffect, useRef, useState } from 'react';
import { Button } from '../components/Button';
import { Composer } from '../components/Composer';
import { ContentColumn, Disclaimer } from '../components/Layout';
import { ChartProposals, type ChartView } from '../charts/ChartProposals';
import dotConnected from '../assets/figma/dot-connected.svg';
import { CREDIT_ANSWER } from '../data/mock';
import { getQueryParam } from '../hooks/useHashRoute';
import styles from './ChatPage.module.css';

export type ChatMessage =
  | { id: string; role: 'user'; text: string }
  | { id: string; role: 'assistant'; time: string };

type ChatPageProps = {
  messages: ChatMessage[];
  onSend: (text: string) => void;
};

const parseView = (): ChartView => {
  const v = getQueryParam('view');
  return v === 'rolling' || v === 'accordion' ? v : 'grid';
};

/** Figma 섹션 "채팅 — 월별 크레딧 사용량 보고서" (1006:1076) */
export function ChatPage({ messages, onSend }: ChatPageProps) {
  const [draft, setDraft] = useState('');
  const [view] = useState<ChartView>(parseView);
  const lastUserRef = useRef<HTMLParagraphElement>(null);
  // 디자인 기본 대화(질문 1 + 답변 1)보다 많으면 진입 시에도 최신 질문으로 스크롤
  const prevCount = useRef(2);

  // 새 메시지가 오면 마지막 질문이 화면 위쪽에 오도록 스크롤 (첫 진입은 맨 위 유지)
  useEffect(() => {
    if (messages.length > prevCount.current) {
      lastUserRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
    prevCount.current = messages.length;
  }, [messages.length]);

  const lastUserId = [...messages].reverse().find((m) => m.role === 'user')?.id;

  return (
    <ContentColumn className={styles.page}>
      <div className={styles.conversation} aria-live="polite">
        {messages.map((m) =>
          m.role === 'user' ? (
            <p
              key={m.id}
              ref={m.id === lastUserId ? lastUserRef : undefined}
              className={`${styles.userBubble} t-body-md`}
            >
              {m.text}
            </p>
          ) : (
            <AssistantTurn key={m.id} time={m.time} view={view} />
          ),
        )}
      </div>

      <div className={styles.footer}>
        <Composer
          value={draft}
          onValueChange={setDraft}
          menuPlacement="top"
          onSubmit={(text) => {
            onSend(text);
            setDraft('');
          }}
        />
        <Disclaimer className={styles.disclaimer} />
      </div>
    </ContentColumn>
  );
}

function AssistantTurn({ time, view }: { time: string; view: ChartView }) {
  return (
    <article className={styles.assistant}>
      <header className={`${styles.assistantHeader} t-label-sm`}>
        <span className={styles.assistantName}>분석 어시스턴트</span>
        <span className={styles.meta}>답변 완료 · {time}</span>
      </header>
      <p className={`${styles.thinking} t-label-sm`}>
        <img src={dotConnected} width={7} height={7} alt="" />
        분석 완료 · 4단계 · 6초
      </p>
      <div className={`${styles.answer} t-body-md`}>
        {CREDIT_ANSWER.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      <ChartProposals view={view} />
      {/* 아래 3개 버튼의 이후 화면은 디자인에 없음 (조사 문서 M9) */}
      <div className={styles.actions}>
        <Button variant="outlined" size="small">
          4개 그래프로 보고서 만들기
        </Button>
        <Button variant="ghost" size="small" iconLeft="refresh-cw">
          다시 답변 받기
        </Button>
        <Button variant="ghost" size="small" iconLeft="file-text">
          데이터 표로 보기
        </Button>
      </div>
    </article>
  );
}
