import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { MessageCircle, Send } from 'lucide-react';
import { EmptyState, PageHeader } from '../../components/ui';
import { useProvider } from './ProviderRoot';

export function ProviderChatList() {
  const { conversations } = useProvider();
  return (
    <div className="page">
      <PageHeader title="Mensajes" subtitle="Consultas de tus clientes" back={false} />
      {conversations.length === 0 && (
        <EmptyState icon={MessageCircle} title="Aún no tienes mensajes" text="Cuando un cliente te escriba desde tu perfil, la conversación aparece aquí." />
      )}
      <div className={conversations.length ? 'card chat-list' : 'sr-only'}>
        {conversations.map((c) => {
          const last = c.messages[c.messages.length - 1];
          return (
            <Link key={c.id} to={`/proveedor/chat/${c.id}`} className="chat-row">
              <span className="avatar-initials">{c.customer.slice(0, 1)}</span>
              <div className="chat-row-info">
                <div className="chat-row-top">
                  <strong className="t-label-lg clamp-1">{c.customer}</strong>
                  <span className="t-body-sm muted">{last.time}</span>
                </div>
                <p className={`t-body-sm clamp-1 ${c.unread ? 'unread' : 'muted'}`}>
                  {last.from === 'me' ? 'Tú: ' : ''}
                  {last.text}
                </p>
              </div>
              {c.unread > 0 && <span className="count">{c.unread}</span>}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function ProviderConversation() {
  const { id } = useParams();
  const { conversations, sendMessage, markRead } = useProvider();
  const [text, setText] = useState('');
  const listRef = useRef(null);
  const conversation = conversations.find((c) => c.id === id);

  useEffect(() => {
    if (conversation?.unread) markRead(id);
  }, [conversation?.unread, id, markRead]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [conversation?.messages.length]);

  if (!conversation) return <Navigate to="/proveedor/chat" replace />;

  const send = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    sendMessage(id, text.trim());
    setText('');
  };

  return (
    <div className="page conversation-page">
      <PageHeader title={conversation.customer} subtitle="Cliente" />
      <div className="messages" ref={listRef}>
        {conversation.messages.map((m, i) => (
          <div key={i} className={`bubble-row ${m.from === 'me' ? 'mine' : ''}`}>
            <div className={`bubble ${m.from === 'me' ? 'bubble-me' : 'bubble-them'}`}>
              <p className="t-body-md">{m.text}</p>
              <span className="bubble-time">{m.time}</span>
            </div>
          </div>
        ))}
      </div>
      <form className="composer conversation-composer" onSubmit={send}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Responde a tu cliente" aria-label="Mensaje" />
        <button type="submit" className="send-btn" disabled={!text.trim()} aria-label="Enviar">
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
