import { supabase } from './supabase';

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/**
 * Sube una foto al bucket público "media", en la carpeta del negocio
 * (la política de Storage solo deja escribir en la carpeta del negocio propio).
 * Devuelve { url } o { error }.
 */
export async function uploadBusinessImage(businessId, file, folder) {
  if (!TYPES.includes(file.type)) return { error: 'La foto debe ser JPG, PNG o WebP.' };
  if (file.size > MAX_BYTES) return { error: 'La foto pesa más de 5 MB. Prueba con una más liviana.' };
  const ext = file.type.split('/')[1].replace('jpeg', 'jpg');
  const path = `${businessId}/${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from('media').upload(path, file, { contentType: file.type, upsert: false });
  if (error) return { error: 'No pudimos subir la foto. Intenta de nuevo.' };
  const { data } = supabase.storage.from('media').getPublicUrl(path);
  return { url: data.publicUrl };
}
