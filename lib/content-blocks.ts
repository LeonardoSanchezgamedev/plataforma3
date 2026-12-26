/**
 * Bloques visuales de contenido (JSONB `content_items.blocks`).
 * Tipos compartidos entre el CRM (editor) y la web pública (renderer).
 */

export type VideoProvider = 'youtube' | 'vimeo' | 'direct';
export type ModelFormat = 'glb' | 'gltf';

export interface TextBlock {
  type: 'text';
  content: string;
}
export interface ImageBlock {
  type: 'image';
  url: string;
  alt: string;
  caption?: string;
}
export interface GifBlock {
  type: 'gif';
  url: string;
  alt: string;
  caption?: string;
}
export interface VideoBlock {
  type: 'video';
  url: string;
  provider: VideoProvider;
  caption?: string;
}
export interface LinkBlock {
  type: 'link';
  url: string;
  title: string;
  description?: string;
  thumbnail?: string;
}
export interface Model3DBlock {
  type: 'model3d';
  url: string;
  format: ModelFormat;
  caption?: string;
  poster?: string;
}

export type ContentBlock =
  | TextBlock
  | ImageBlock
  | GifBlock
  | VideoBlock
  | LinkBlock
  | Model3DBlock;

export type BlockType = ContentBlock['type'];

export const BLOCK_TYPE_LABELS: Record<BlockType, string> = {
  text: 'Texto',
  image: 'Imagen',
  gif: 'GIF',
  video: 'Vídeo',
  link: 'Enlace',
  model3d: 'Modelo 3D',
};

export const MAX_BLOCKS = 60;
export const MAX_VIDEO_UPLOAD_NOTE = 'Los vídeos se incrustan por URL; no se suben a Storage.';

const URL_PATTERN = /^(https?:\/\/|\/)/i;

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isHttpUrl(value: string): boolean {
  return /^https?:\/\//i.test(value.trim());
}

export function isValidMediaUrl(value: string): boolean {
  const v = value.trim();
  if (!URL_PATTERN.test(v)) return false;
  if (v.startsWith('/')) return true;
  try {
    const parsed = new URL(v);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function detectVideoProvider(url: string): VideoProvider {
  const value = url.trim();
  if (/youtube\.com|youtu\.be/i.test(value)) return 'youtube';
  if (/vimeo\.com/i.test(value)) return 'vimeo';
  return 'direct';
}

export function getYouTubeId(url: string): string | null {
  const value = url.trim();
  const patterns = [
    /youtu\.be\/([A-Za-z0-9_-]{6,})/i,
    /youtube\.com\/watch\?[^#]*v=([A-Za-z0-9_-]{6,})/i,
    /youtube\.com\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{6,})/i,
  ];
  for (const pattern of patterns) {
    const match = value.match(pattern);
    if (match?.[1]) return match[1];
  }
  return null;
}

export function getVimeoId(url: string): string | null {
  const match = url.trim().match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  return match?.[1] ?? null;
}

export type ResolvedVideo =
  | { kind: 'iframe'; src: string }
  | { kind: 'video'; src: string }
  | null;

export function resolveVideo(url: string, provider: VideoProvider): ResolvedVideo {
  const value = url.trim();
  if (!value) return null;

  if (provider === 'youtube') {
    const id = getYouTubeId(value);
    return id
      ? { kind: 'iframe', src: `https://www.youtube-nocookie.com/embed/${id}` }
      : null;
  }
  if (provider === 'vimeo') {
    const id = getVimeoId(value);
    return id ? { kind: 'iframe', src: `https://player.vimeo.com/video/${id}` } : null;
  }
  return isHttpUrl(value) || value.startsWith('/') ? { kind: 'video', src: value } : null;
}

export function detectModelFormat(urlOrName: string): ModelFormat {
  const clean = urlOrName.trim().split('?')[0].toLowerCase();
  return clean.endsWith('.gltf') ? 'gltf' : 'glb';
}

export function validateBlock(block: unknown, index: number): string | null {
  const prefix = `Bloque ${index + 1}`;
  if (!block || typeof block !== 'object') return `${prefix}: bloque inválido.`;
  const b = block as Record<string, unknown>;

  switch (b.type) {
    case 'text':
      if (!isNonEmptyString(b.content)) return `${prefix} (Texto): escribe algún contenido.`;
      return null;

    case 'image':
    case 'gif': {
      const label = b.type === 'image' ? 'Imagen' : 'GIF';
      if (!isNonEmptyString(b.url) || !isValidMediaUrl(String(b.url))) {
        return `${prefix} (${label}): falta la URL o el archivo subido.`;
      }
      if (!isNonEmptyString(b.alt)) return `${prefix} (${label}): el texto alternativo es obligatorio.`;
      return null;
    }

    case 'video': {
      if (!isNonEmptyString(b.url)) return `${prefix} (Vídeo): indica la URL del vídeo.`;
      const provider = b.provider;
      if (provider !== 'youtube' && provider !== 'vimeo' && provider !== 'direct') {
        return `${prefix} (Vídeo): proveedor no válido.`;
      }
      if (!resolveVideo(String(b.url), provider)) {
        return `${prefix} (Vídeo): la URL no es válida para el proveedor seleccionado.`;
      }
      return null;
    }

    case 'link':
      if (!isNonEmptyString(b.url) || !isHttpUrl(String(b.url))) {
        return `${prefix} (Enlace): indica una URL válida (https://...).`;
      }
      if (!isNonEmptyString(b.title)) return `${prefix} (Enlace): el título es obligatorio.`;
      return null;

    case 'model3d':
      if (!isNonEmptyString(b.url) || !isValidMediaUrl(String(b.url))) {
        return `${prefix} (Modelo 3D): falta la URL o el archivo del modelo.`;
      }
      if (b.format !== 'glb' && b.format !== 'gltf') {
        return `${prefix} (Modelo 3D): formato no válido (glb o gltf).`;
      }
      return null;

    default:
      return `${prefix}: tipo de bloque desconocido.`;
  }
}

export function validateBlocks(blocks: unknown): string | null {
  if (!Array.isArray(blocks)) return 'Los bloques deben ser una lista.';
  if (blocks.length > MAX_BLOCKS) return `Máximo ${MAX_BLOCKS} bloques por artículo.`;
  for (let i = 0; i < blocks.length; i += 1) {
    const error = validateBlock(blocks[i], i);
    if (error) return error;
  }
  return null;
}

/** Normaliza y limpia los bloques recibidos del cliente. */
export function normalizeBlocks(input: unknown): ContentBlock[] {
  const raw = parseBlocks(input);
  const clean: ContentBlock[] = [];

  for (const block of raw) {
    if (validateBlock(block, clean.length)) continue;
    switch (block.type) {
      case 'text':
        clean.push({ type: 'text', content: block.content.trim() });
        break;
      case 'image':
      case 'gif':
        clean.push({
          type: block.type,
          url: block.url.trim(),
          alt: block.alt.trim(),
          ...(block.caption?.trim() ? { caption: block.caption.trim() } : {}),
        });
        break;
      case 'video':
        clean.push({
          type: 'video',
          url: block.url.trim(),
          provider: block.provider,
          ...(block.caption?.trim() ? { caption: block.caption.trim() } : {}),
        });
        break;
      case 'link':
        clean.push({
          type: 'link',
          url: block.url.trim(),
          title: block.title.trim(),
          ...(block.description?.trim() ? { description: block.description.trim() } : {}),
          ...(block.thumbnail?.trim() ? { thumbnail: block.thumbnail.trim() } : {}),
        });
        break;
      case 'model3d':
        clean.push({
          type: 'model3d',
          url: block.url.trim(),
          format: block.format,
          ...(block.caption?.trim() ? { caption: block.caption.trim() } : {}),
          ...(block.poster?.trim() ? { poster: block.poster.trim() } : {}),
        });
        break;
    }
  }

  return clean;
}

/** Convierte el JSONB (array, string JSON o null) en bloques seguros. */
export function parseBlocks(raw: unknown): ContentBlock[] {
  let value = raw;
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(value)) return [];

  const result: ContentBlock[] = [];
  for (const item of value) {
    if (!item || typeof item !== 'object') continue;
    const b = item as Record<string, unknown>;
    const type = b.type;

    if (type === 'text' && typeof b.content === 'string') {
      result.push({ type: 'text', content: b.content });
    } else if ((type === 'image' || type === 'gif') && typeof b.url === 'string') {
      result.push({
        type,
        url: b.url,
        alt: typeof b.alt === 'string' ? b.alt : '',
        caption: typeof b.caption === 'string' ? b.caption : undefined,
      });
    } else if (type === 'video' && typeof b.url === 'string') {
      const provider =
        b.provider === 'youtube' || b.provider === 'vimeo' || b.provider === 'direct'
          ? b.provider
          : detectVideoProvider(b.url);
      result.push({
        type: 'video',
        url: b.url,
        provider,
        caption: typeof b.caption === 'string' ? b.caption : undefined,
      });
    } else if (type === 'link' && typeof b.url === 'string') {
      result.push({
        type: 'link',
        url: b.url,
        title: typeof b.title === 'string' ? b.title : '',
        description: typeof b.description === 'string' ? b.description : undefined,
        thumbnail: typeof b.thumbnail === 'string' ? b.thumbnail : undefined,
      });
    } else if (type === 'model3d' && typeof b.url === 'string') {
      const format =
        b.format === 'gltf' ? 'gltf' : b.format === 'glb' ? 'glb' : detectModelFormat(b.url);
      result.push({
        type: 'model3d',
        url: b.url,
        format,
        caption: typeof b.caption === 'string' ? b.caption : undefined,
        poster: typeof b.poster === 'string' ? b.poster : undefined,
      });
    }
  }
  return result;
}

/** Texto markdown derivado de los bloques de texto (para `content` legacy y extractos). */
export function blocksToMarkdown(blocks: ContentBlock[]): string {
  return blocks
    .filter((b): b is TextBlock => b.type === 'text')
    .map((b) => b.content.trim())
    .filter(Boolean)
    .join('\n\n');
}

export function blocksToPlainText(blocks: ContentBlock[]): string {
  const parts: string[] = [];
  for (const block of blocks) {
    if (block.type === 'text') parts.push(block.content);
    else if (block.type === 'link' && block.title) parts.push(block.title);
    else if (block.type === 'image' || block.type === 'gif') parts.push(block.alt);
  }
  return parts
    .join(' ')
    .replace(/[#*_>`~\-\[\]()!]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractExcerpt(content: string | null | undefined, blocks: ContentBlock[]): string {
  const fromBlocks = blocksToPlainText(blocks);
  const fromContent = (content ?? '')
    .replace(/[#*_>`~\-\[\]()!]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return (fromBlocks || fromContent).slice(0, 180);
}
