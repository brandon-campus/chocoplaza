import { useCallback, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from './AppState';

/**
 * Abre el chat con un negocio (por su slug), con un primer mensaje opcional, y navega a la conversación.
 * Sin sesión manda a ingresar y vuelve a la pantalla actual. Devuelve [startChat, opening].
 */
export function useStartChat() {
  const { openConversation, sendMessage, showToast } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [opening, setOpening] = useState(false);

  const startChat = useCallback(
    async (businessId, firstMessage) => {
      if (opening) return;
      setOpening(true);
      const r = await openConversation(businessId);
      if (r.needsLogin) {
        setOpening(false);
        navigate(`/ingresar?next=${encodeURIComponent(location.pathname + location.search)}`);
        return;
      }
      if (r.error) {
        setOpening(false);
        showToast({ text: r.error });
        return;
      }
      if (firstMessage) {
        const sent = await sendMessage(r.id, firstMessage);
        if (sent?.error) showToast({ text: sent.error });
      }
      setOpening(false);
      navigate(`/chat/${r.id}`);
    },
    [opening, openConversation, sendMessage, showToast, navigate, location],
  );

  return [startChat, opening];
}
