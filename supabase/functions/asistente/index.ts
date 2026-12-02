// Intermediario entre la app y el flujo de n8n del asistente Choco.
// - Exige sesión: el user_id sale del token de Supabase, nunca del navegador.
// - La URL y la clave del webhook viven como secretos de la función, no en el código de la app.
// Secretos: N8N_WEBHOOK_URL, N8N_HEADER_NAME, N8N_HEADER_VALUE.
import { createClient } from 'npm:@supabase/supabase-js@2.49.1';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_LEN = 500;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405);

  const webhook = Deno.env.get('N8N_WEBHOOK_URL');
  const headerName = Deno.env.get('N8N_HEADER_NAME');
  const headerValue = Deno.env.get('N8N_HEADER_VALUE');
  if (!webhook || !headerName || !headerValue) return json({ error: 'El asistente no está configurado.' }, 503);

  // Quién escribe: se toma del token de la sesión.
  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
  });
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return json({ error: 'Inicia sesión para hablar con Choco.' }, 401);

  let body: { message?: unknown; conversation_id?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Mensaje inválido.' }, 400);
  }
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (!message) return json({ error: 'Escribe un mensaje.' }, 400);
  if (message.length > MAX_LEN) return json({ error: `El mensaje puede tener hasta ${MAX_LEN} caracteres.` }, 400);
  const conversationId = typeof body.conversation_id === 'string' && UUID.test(body.conversation_id) ? body.conversation_id : '';

  let res: Response;
  try {
    res = await fetch(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', [headerName]: headerValue },
      body: JSON.stringify({ message, user_id: data.user.id, conversation_id: conversationId }),
      signal: AbortSignal.timeout(45_000),
    });
  } catch {
    return json({ error: 'Choco tardó demasiado en responder. Intenta de nuevo.' }, 504);
  }
  if (!res.ok) return json({ error: 'Choco no pudo responder ahora. Intenta de nuevo en un momento.' }, 502);

  const out = await res.json().catch(() => null);
  if (!out || typeof out.reply !== 'string') return json({ error: 'Choco no pudo responder ahora.' }, 502);

  const ids = (v: unknown) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string' && UUID.test(x)).slice(0, 6) : []);
  return json({
    reply: out.reply,
    conversation_id: typeof out.conversation_id === 'string' ? out.conversation_id : conversationId,
    products: ids(out.products),
    businesses: ids(out.businesses),
  });
});
