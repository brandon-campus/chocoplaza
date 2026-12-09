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

/** Achica una foto a `maxWidth` px de ancho (WebP) para que la portada cargue rápido. Si no hace falta, la deja igual. */
async function shrinkImage(file, maxWidth) {
  try {
    const bitmap = await createImageBitmap(file);
    if (bitmap.width <= maxWidth && file.size <= 1.5 * 1024 * 1024) return file;
    const scale = Math.min(1, maxWidth / bitmap.width);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.85));
    return blob ? new File([blob], 'foto.webp', { type: 'image/webp' }) : file;
  } catch {
    return file;
  }
}

/**
 * Sube una imagen de la plataforma (logo o portada) a media/site/<carpeta>/. Solo el admin puede.
 * Las fotos de portada se achican antes de subir; el logo se sube tal cual para no perder la transparencia.
 */
export async function uploadSiteImage(file, folder, { shrink = false } = {}) {
  if (!TYPES.includes(file.type)) return { error: 'La imagen debe ser JPG, PNG o WebP.' };
  const ready = shrink ? await shrinkImage(file, 1920) : file;
  if (ready.size > MAX_BYTES) return { error: 'La imagen pesa más de 5 MB. Prueba con una más liviana.' };
  const ext = ready.type.split('/')[1].replace('jpeg', 'jpg');
  const path = `site/${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from('media').upload(path, ready, { contentType: ready.type, upsert: false });
  if (error) return { error: 'No pudimos subir la imagen. Intenta de nuevo.' };
  const { data } = supabase.storage.from('media').getPublicUrl(path);
  return { url: data.publicUrl };
}
