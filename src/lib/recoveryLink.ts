// Enlaces del correo "recuperar contraseña". Supabase vuelve a la app con los datos en el hash de la URL y su cliente
// los borra al iniciar, así que se leen acá, antes de crearlo (este módulo lo importa lib/supabase.ts).
const STORAGE_KEY = 'recuperando-clave';
export const NEW_PASSWORD_PATH = '/nueva-clave';

const hash = new URLSearchParams(window.location.hash.slice(1));
const isRecoveryLink = hash.get('type') === 'recovery' && hash.has('access_token');

if (isRecoveryLink) {
  sessionStorage.setItem(STORAGE_KEY, '1'); // sobrevive a recargar la pantalla
  // Si Supabase no aceptó la dirección pedida, el enlace cae en el inicio: se lleva igual a la pantalla de la clave.
  if (window.location.pathname !== NEW_PASSWORD_PATH) {
    window.history.replaceState(null, '', NEW_PASSWORD_PATH + window.location.hash);
  }
}

/** El enlace llegó vencido, usado o inválido. */
export const recoveryLinkFailed = hash.has('error') || hash.has('error_code');
/** Se entró desde un enlace de recuperación en esta pestaña y todavía no se guardó la clave nueva. */
export const isRecovering = () => !recoveryLinkFailed && sessionStorage.getItem(STORAGE_KEY) === '1';
export const endRecovery = () => sessionStorage.removeItem(STORAGE_KEY);
