import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { MessageCircle, Send } from 'lucide-react';
import { EmptyState, PageHeader, PageLoader } from '../../components/ui';
import { useApp } from '../../state/AppState';
import { useProvider } from './ProviderRoot';

export function ProviderChatList() {
  const { conversations, chatLoaded, viewing } = useProvider();
  // Una conversación abierta por el cliente sin escribir todavía no se muestra
  const withMessages = conversations.filter((c) => c.messages.length);

  return (
    <div className="page">
      <PageHeader title="Mensajes" subtitle="Consultas de tus clientes" back={false} />
      {viewing ? (
        <EmptyState
          icon={MessageCircle}
          title="Los mensajes son privados"
          text="Las conversaciones entre el negocio y sus clientes no se muestran al administrador."
        />
      ) : !chatLoaded ? (
        <PageLoader />
      ) : withMessages.length === 0 ? (
        <EmptyState icon={MessageCircle} title="Aún no tienes mensajes" text="Cuando un cliente te escriba desde tu perfil, la conversación aparece aquí." />
      ) : (
        <div className="card chat-list">
          {withMessages.map((c) => {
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
      )}
    </div>
  );
}

export function ProviderConversation() {
  const { id } = useParams();
  const { conversations, chatLoaded, sendMessage, markRead } = useProvider();
  const { showToast } = useApp();
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const listRef = useRef(null);
  const conversation = conversations.find((c) => c.id === id);

  useEffect(() => {
    if (conversation?.unread) markRead(id);
  }, [conversation?.unread, id, markRead]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [conversation?.messages.length]);

  if (!chatLoaded) return <PageLoader />;
  if (!conversation) return <Navigate to="/proveedor/chat" replace />;

  const send = async (e) => {
    e.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    const r = await sendMessage(id, body);
    setSending(false);
    if (r?.error) showToast({ text: r.error });
    else setText('');
  };

  return (
    <div className="page conversation-page">
      <PageHeader title={conversation.customer} subtitle="Cliente" />
      <div className="messages" ref={listRef}>
        {conversation.messages.map((m, i) => (
          <div key={m.id ?? i} className={`bubble-row ${m.from === 'me' ? 'mine' : ''}`}>
            <div className={`bubble ${m.from === 'me' ? 'bubble-me' : 'bubble-them'}`}>
              <p className="t-body-md">{m.text}</p>
              <span className="bubble-time">{m.time}</span>
            </div>
          </div>
        ))}
      </div>
      <form className="composer conversation-composer" onSubmit={send}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Responde a tu cliente"
          aria-label="Mensaje"
          maxLength={2000}
        />
        <button type="submit" className="send-btn" disabled={!text.trim() || sending} aria-label="Enviar">
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
