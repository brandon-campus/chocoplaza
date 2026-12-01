// Chat comprador ↔ negocio sobre Supabase (fase 7). Lo usan el comprador (AppState) y el negocio (ProviderRoot).
// RLS decide qué conversaciones ve cada cuenta: el comprador las suyas, el negocio las de su local.
import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const CONVERSATION_SELECT =
  'id, buyer_id, buyer_name, business_id, last_message_at, businesses(slug, name, cover_url), messages(id, sender_id, body, read_at, created_at)';

/** "9:20 a. m." si es de hoy; "24 nov." si es de otro día. */
export function chatTime(iso) {
  const d = new Date(iso);
  if (d.toDateString() === new Date().toDateString()) {
    return d.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' });
  }
  return d.toLocaleDateString('es-CO', { day: 'numeric', month: 'short' });
}

/** Fila de Supabase → forma que usan las pantallas de chat (la misma que las conversaciones de la demo). */
function toConversation(row, myId) {
  const messages = row.messages ?? [];
  return {
    id: row.id,
    businessId: row.businesses?.slug,
    businessName: row.businesses?.name ?? 'Negocio',
    businessCover: row.businesses?.cover_url ?? null,
    customer: row.buyer_name || 'Cliente',
    unread: messages.filter((m) => m.sender_id !== myId && !m.read_at).length,
    messages: messages.map((m) => ({
      id: m.id,
      from: m.sender_id === myId ? 'me' : 'them',
      text: m.body,
      time: chatTime(m.created_at),
    })),
  };
}

async function loadConversations(myId) {
  const { data, error } = await supabase
    .from('conversations')
    .select(CONVERSATION_SELECT)
    .order('last_message_at', { ascending: false })
    .order('created_at', { referencedTable: 'messages', ascending: true });
  if (error) return { error };
  return { list: data.map((row) => toConversation(row, myId)) };
}

/**
 * Conversaciones de la cuenta con tiempo real: cualquier mensaje nuevo o leído vuelve a cargar la lista.
 * Con `enabled` en false (demo o sin sesión) no consulta nada.
 */
export function useConversations(myId, enabled) {
  const [state, setState] = useState({ loaded: false, list: [] });

  const reload = useCallback(async () => {
    if (!enabled) return;
    const r = await loadConversations(myId);
    setState((s) => (r.error ? { ...s, loaded: true } : { loaded: true, list: r.list }));
  }, [myId, enabled]);

  useEffect(() => {
    if (!enabled) return undefined;
    // El estado se actualiza después de consultar a Supabase, no de forma síncrona.
    // eslint-disable-next-line react/set-state-in-effect
    reload();
    const channel = supabase
      .channel(`chat-${myId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, () => reload())
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [enabled, myId, reload]);

  /** Envía un mensaje. Devuelve {} o { error }. */
  const send = useCallback(
    async (conversationId, text) => {
      // Sin .select(): el mensaje recién creado no siempre es legible en la misma consulta (RLS).
      const { error } = await supabase.from('messages').insert({ conversation_id: conversationId, sender_id: myId, body: text });
      if (error) return { error: 'No pudimos enviar el mensaje. Revisa tu conexión.' };
      await reload();
      return {};
    },
    [myId, reload],
  );

  /** Marca como leídos los mensajes recibidos en la conversación. */
  const markRead = useCallback(
    async (conversationId) => {
      setState((s) => ({ ...s, list: s.list.map((c) => (c.id === conversationId ? { ...c, unread: 0 } : c)) }));
      await supabase
        .from('messages')
        .update({ read_at: new Date().toISOString() })
        .eq('conversation_id', conversationId)
        .neq('sender_id', myId)
        .is('read_at', null);
    },
    [myId],
  );

  /**
   * Devuelve la conversación del comprador con un negocio, creándola si no existe.
   * `businessDbId` es el uuid del negocio. Devuelve { id } o { error }.
   */
  const open = useCallback(
    async (businessDbId) => {
      const find = () =>
        supabase.from('conversations').select('id').eq('buyer_id', myId).eq('business_id', businessDbId).maybeSingle();
      const found = await find();
      if (found.data) return { id: found.data.id };
      const { error } = await supabase.from('conversations').insert({ buyer_id: myId, business_id: businessDbId });
      // 23505: otra pestaña la creó al mismo tiempo; se usa esa.
      if (error && error.code !== '23505') {
        return { error: 'No pudimos abrir el chat con este negocio. Intenta de nuevo.' };
      }
      const created = await find();
      if (!created.data) return { error: 'No pudimos abrir el chat con este negocio. Intenta de nuevo.' };
      await reload();
      return { id: created.data.id };
    },
    [myId, reload],
  );

  return { conversations: state.list, loaded: state.loaded, reload, send, markRead, open };
}
