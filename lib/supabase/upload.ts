'use client';

import { createClient } from '@/lib/supabase/client';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_GIF_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_MODEL_BYTES = 30 * 1024 * 1024; // 30 MB (límite del bucket media)

export type UploadKind = 'image' | 'gif' | 'model' | 'popup';

const IMAGE_MIME = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'];
const GIF_MIME = ['image/gif'];
const MODEL_MIME = [
  'model/gltf-binary',
  'model/gltf+json',
  'application/octet-stream',
  'application/json',
  'text/plain',
  '',
];

function extensionOf(name: string): string {
  const parts = name.toLowerCase().split('.');
  return parts.length > 1 ? parts[parts.length - 1] : '';
}

function formatBytes(bytes: number): string {
  return `${Math.round((bytes / (1024 * 1024)) * 10) / 10} MB`;
}

export function validateMediaFile(file: File, kind: UploadKind): string | null {
  const ext = extensionOf(file.name);
  const mime = (file.type || '').toLowerCase();

  if (kind === 'image') {
    if (file.size > MAX_IMAGE_BYTES) return `La imagen supera el máximo de 5 MB (${formatBytes(file.size)}).`;
    if (!IMAGE_MIME.includes(mime) && !['jpg', 'jpeg', 'png', 'webp', 'avif', 'gif'].includes(ext)) {
      return 'Formato de imagen no permitido. Usa JPG, PNG, WebP, AVIF o GIF.';
    }
    return null;
  }

  if (kind === 'gif' || kind === 'popup') {
    if (file.size > MAX_IMAGE_BYTES) return `El archivo supera el máximo de 5 MB (${formatBytes(file.size)}).`;
    if (kind === 'gif') {
      if (!GIF_MIME.includes(mime) && ext !== 'gif') return 'Selecciona un archivo .gif válido.';
      return null;
    }
    if (!IMAGE_MIME.includes(mime) && !['jpg', 'jpeg', 'png', 'webp', 'avif', 'gif'].includes(ext)) {
      return 'Formato no permitido. Usa JPG, PNG, WebP, AVIF o GIF.';
    }
    return null;
  }

  if (kind === 'model') {
    if (file.size > MAX_MODEL_BYTES) return `El modelo supera el máximo de 30 MB (${formatBytes(file.size)}).`;
    if (!['glb', 'gltf'].includes(ext)) return 'Formato de modelo no permitido. Usa .glb o .gltf.';
    if (mime && !MODEL_MIME.includes(mime)) {
      return 'Tipo de archivo no permitido para modelos 3D. Usa .glb o .gltf.';
    }
    return null;
  }

  return 'Tipo de subida no soportado.';
}

export type UploadResult = { data: { url: string; path: string } } | { error: string };

/**
 * Sube un archivo al bucket público `media` de Supabase Storage usando la
 * sesión del navegador (las políticas RLS de Storage exigen rol staff).
 */
export async function uploadMedia(
  file: File,
  folder: 'content' | 'backgrounds' | 'popups' | 'posters' | 'thumbnails',
  kind: UploadKind = 'image'
): Promise<UploadResult> {
  const validationError = validateMediaFile(file, kind);
  if (validationError) return { error: validationError };

  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { error: 'Debes iniciar sesión para subir archivos.' };

    const ext = extensionOf(file.name) || (kind === 'model' ? 'glb' : 'png');
    const safeName = file.name
      .replace(/\.[^.]+$/, '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'archivo';
    const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const path = `${folder}/${unique}-${safeName}.${ext}`;

    // Los modelos siempre se suben con un MIME permitido por el bucket `media`
    // (los navegadores suelen reportar .gltf como application/json o text/plain).
    const contentType =
      kind === 'model'
        ? ext === 'gltf'
          ? 'model/gltf+json'
          : 'model/gltf-binary'
        : file.type ||
          (ext === 'gif'
            ? 'image/gif'
            : ext === 'webp'
              ? 'image/webp'
              : ext === 'avif'
                ? 'image/avif'
                : ext === 'jpg' || ext === 'jpeg'
                  ? 'image/jpeg'
                  : 'image/png');

    const { error } = await supabase.storage.from('media').upload(path, file, {
      cacheControl: '31536000',
      upsert: false,
      contentType,
    });

    if (error) {
      const msg = error.message.toLowerCase();
      if (msg.includes('bucket not found') || msg.includes('does not exist')) {
        return {
          error:
            'El bucket "media" no existe. Ejecuta la migración 998_visual_blocks_theme_banners.sql en Supabase.',
        };
      }
      if (msg.includes('row-level security') || msg.includes('unauthorized') || msg.includes('403')) {
        return { error: 'No tienes permisos para subir a Storage. Revisa las políticas del bucket media.' };
      }
      return { error: `No se pudo subir el archivo: ${error.message}` };
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from('media').getPublicUrl(path);

    return { data: { url: publicUrl, path } };
  } catch {
    return { error: 'No se pudo conectar con Storage. Revisa la configuración de Supabase.' };
  }
}
