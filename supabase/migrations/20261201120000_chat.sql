-- =====================================================================
-- Fase 7: chat comprador ↔ negocio.
-- Las tablas y las políticas RLS ya existen (esquema inicial). Aquí:
-- * El nombre del comprador se copia desde su perfil (no lo manda el navegador).
-- * La fecha y la marca de leído de un mensaje nuevo las pone el servidor.
-- * Cada mensaje actualiza la última actividad de su conversación.
-- * Tiempo real en messages (respeta RLS: solo llegan a los participantes).
-- =====================================================================

create or replace function public.chat_prepare_conversation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.buyer_name := coalesce((select full_name from public.profiles where id = new.buyer_id), '');
  new.created_at := now();
  new.last_message_at := now();
  return new;
end;
$$;

create trigger conversations_prepare before insert on public.conversations
  for each row execute function public.chat_prepare_conversation();

create or replace function public.chat_prepare_message()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.body := trim(new.body);
  new.created_at := now();
  new.read_at := null;
  if new.body = '' and new.image_url is null then
    raise exception 'El mensaje está vacío';
  end if;
  return new;
end;
$$;

create trigger messages_prepare before insert on public.messages
  for each row execute function public.chat_prepare_message();

create or replace function public.chat_touch_conversation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.conversations set last_message_at = new.created_at where id = new.conversation_id;
  return new;
end;
$$;

create trigger messages_touch_conversation after insert on public.messages
  for each row execute function public.chat_touch_conversation();

revoke execute on function public.chat_prepare_conversation() from public, anon, authenticated;
revoke execute on function public.chat_prepare_message() from public, anon, authenticated;
revoke execute on function public.chat_touch_conversation() from public, anon, authenticated;

alter publication supabase_realtime add table public.messages;
