import { useState } from 'react';
import { MainArea } from './components/Layout';
import { Sidebar } from './components/Sidebar';
import { SystemControls, type ThemeMode } from './components/SystemControls';
import { CREDIT_QUESTION } from './data/mock';
import { useHashRoute } from './hooks/useHashRoute';
import { ChatPage, type ChatMessage } from './pages/ChatPage';
import { HomePage } from './pages/HomePage';
import { SearchPage } from './pages/SearchPage';

const formatTime = (d: Date) => {
  const h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${m}`;
};

let seq = 0;
const nextId = () => `m${++seq}`;

/** 디자인의 채팅 화면과 같은 초기 대화 */
const INITIAL_MESSAGES: ChatMessage[] = [
  { id: nextId(), role: 'user', text: CREDIT_QUESTION },
  { id: nextId(), role: 'assistant', time: '오후 6:42' },
];

export default function App() {
  const [page, navigate] = useHashRoute();
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [engineConnected, setEngineConnected] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);

  // 목 응답: 질문마다 디자인의 크레딧 보고서 답변을 그대로 돌려줌 (실제 API 미정의)
  const send = (text: string) => {
    setMessages((prev) => [
      ...prev,
      { id: nextId(), role: 'user', text },
      { id: nextId(), role: 'assistant', time: formatTime(new Date()) },
    ]);
  };

  const askFromHome = (text: string) => {
    send(text);
    navigate('chat');
  };

  return (
    <>
      <Sidebar active={page} onNavigate={navigate} />
      <MainArea>
        <SystemControls connected={engineConnected} mode={theme} onChange={setTheme} />
        {page === 'home' && <HomePage onAsk={askFromHome} />}
        {page === 'search' && (
          <SearchPage onEngineChange={setEngineConnected} onGoChat={() => navigate('home')} />
        )}
        {page === 'chat' && <ChatPage messages={messages} onSend={send} />}
      </MainArea>
    </>
  );
}
