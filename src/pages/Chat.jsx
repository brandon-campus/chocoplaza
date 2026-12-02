import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { MessageCircle, Send, UserRound } from 'lucide-react';
import { useCatalog } from '../state/Catalog';
import { useApp } from '../state/AppState';
import { EmptyState, Img, PageHeader, PageLoader, VerifiedBadge } from '../components/ui';
import { usePrivatePage } from '../lib/seo';

/** Datos del negocio de la conversación: del catálogo si está publicado, si no los copiados en la conversación. */
function useChatBusiness(conversation) {
  const { getBusiness } = useCatalog();
  if (!conversation) return null;
  return (
    getBusiness(conversation.businessId) ?? {
      name: conversation.businessName ?? 'Negocio',
      cover: conversation.businessCover ?? null,
      sub: '',
      verified: false,
    }
  );
}

function ChatRow({ conversation: c }) {
  const b = useChatBusiness(c);
  const last = c.messages[c.messages.length - 1];
  return (
    <Link to={`/chat/${c.id}`} className="chat-row">
      <Img src={b.cover} alt="" />
      <div className="chat-row-info">
        <div className="chat-row-top">
          <strong className="t-label-lg clamp-1">{b.name}</strong>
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
}

export function ChatList() {
  usePrivatePage('Mensajes');
  const { conversations, chatLoaded } = useApp();
  const withMessages = conversations.filter((c) => c.messages.length);

  return (
    <div className="page">
      <PageHeader title="Mensajes" back={false} />
      {!chatLoaded ? (
        <PageLoader />
      ) : !withMessages.length ? (
        <EmptyState icon={MessageCircle} title="No tienes conversaciones" text="Escríbele a un negocio desde su perfil." />
      ) : (
        <div className="card chat-list">
          {withMessages.map((c) => (
            <ChatRow key={c.id} conversation={c} />
          ))}
        </div>
      )}
    </div>
  );
}

export function Conversation() {
  usePrivatePage('Conversación');
  const { id } = useParams();
  const { conversations, chatLoaded, sendMessage, markRead, showToast } = useApp();
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const listRef = useRef(null);
  const conversation = conversations.find((c) => c.id === id);
  const business = useChatBusiness(conversation);

  useEffect(() => {
    if (conversation?.unread) markRead(conversation.id);
  }, [conversation, markRead]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [conversation?.messages.length]);

  if (!chatLoaded) return <PageLoader />;
  if (!conversation) return <Navigate to="/chat" replace />;

  const send = async (e) => {
    e.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    const r = await sendMessage(conversation.id, body);
    setSending(false);
    if (r?.error) showToast({ text: r.error });
    else setText('');
  };

  return (
    <div className="page conversation-page">
      <PageHeader title={business.name} subtitle={business.sub} action={business.verified ? <VerifiedBadge compact /> : null} />
      <p className="human-note t-body-sm">
        <UserRound size={14} /> Te responde una persona del negocio, no un bot.
      </p>
      <div className="messages" ref={listRef}>
        {conversation.messages.length === 0 && (
          <p className="t-body-sm muted center">Escribe tu primera pregunta a {business.name}.</p>
        )}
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
          placeholder="Escribe un mensaje"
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
