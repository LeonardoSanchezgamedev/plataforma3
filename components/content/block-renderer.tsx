'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ExternalLink, X } from 'lucide-react';
import {
  resolveVideo,
  type ContentBlock,
  type ImageBlock,
  type GifBlock,
  type VideoBlock,
  type LinkBlock,
  type Model3DBlock,
} from '@/lib/content-blocks';

const Model3DViewer = dynamic(() => import('@/components/content/model-3d-viewer'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[320px] items-center justify-center rounded-2xl border border-white/10 bg-black/30 text-sm font-light text-text-secondary">
      Cargando modelo 3D…
    </div>
  ),
});

interface LightboxState {
  url: string;
  alt: string;
  caption?: string;
}

function Lightbox({ state, onClose }: { state: LightboxState; onClose: () => void }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button, [href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previous?.focus?.();
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Imagen ampliada: ${state.alt}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div ref={dialogRef} className="relative max-h-[92vh] w-full max-w-6xl">
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Cerrar imagen ampliada"
          className="absolute right-3 top-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white transition-colors hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
        <figure className="flex flex-col items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={state.url}
            alt={state.alt}
            className="max-h-[80vh] w-auto max-w-full rounded-2xl object-contain"
          />
          {state.caption ? (
            <figcaption className="mt-4 max-w-2xl text-center text-sm font-light text-zinc-200">
              {state.caption}
            </figcaption>
          ) : null}
        </figure>
      </div>
    </div>
  );
}

function MarkdownText({ content }: { content: string }) {
  return (
    <div className="prose-p3">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer">
              {children}
            </a>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

function Caption({ children }: { children?: string }) {
  if (!children?.trim()) return null;
  return <figcaption className="mt-3 text-sm font-light text-text-muted">{children}</figcaption>;
}

function ImageBlockView({
  block,
  onZoom,
}: {
  block: ImageBlock;
  onZoom: (state: LightboxState) => void;
}) {
  return (
    <figure>
      <button
        type="button"
        onClick={() => onZoom({ url: block.url, alt: block.alt, caption: block.caption })}
        className="group block w-full overflow-hidden rounded-2xl border border-white/10 bg-black/20 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        aria-label={`Ampliar imagen: ${block.alt}`}
      >
        <Image
          src={block.url}
          alt={block.alt}
          width={1600}
          height={900}
          sizes="(max-width: 768px) 100vw, 768px"
          quality={80}
          className="h-auto w-full rounded-2xl object-cover transition-transform duration-500 group-hover:scale-[1.01]"
        />
      </button>
      <Caption>{block.caption}</Caption>
    </figure>
  );
}

function GifBlockView({ block }: { block: GifBlock }) {
  return (
    <figure>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={block.url}
        alt={block.alt}
        loading="lazy"
        decoding="async"
        className="h-auto w-full rounded-2xl border border-white/10 bg-black/20"
      />
      <Caption>{block.caption}</Caption>
    </figure>
  );
}

function VideoBlockView({ block }: { block: VideoBlock }) {
  const resolved = resolveVideo(block.url, block.provider);
  if (!resolved) {
    return (
      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6 text-sm font-light text-amber-200">
        No se pudo cargar el vídeo: la URL no es válida.
      </div>
    );
  }

  const title = block.caption?.trim() || 'Vídeo';

  return (
    <figure>
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-black/40">
        {resolved.kind === 'iframe' ? (
          <iframe
            src={resolved.src}
            title={title}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="aspect-video w-full border-0"
          />
        ) : (
          <video
            controls
            preload="metadata"
            aria-label={title}
            className="aspect-video w-full bg-black"
            src={resolved.src}
          >
            Tu navegador no soporta la reproducción de vídeo HTML5.
          </video>
        )}
      </div>
      <Caption>{block.caption}</Caption>
    </figure>
  );
}

function LinkBlockView({ block }: { block: LinkBlock }) {
  return (
    <a
      href={block.url}
      target="_blank"
      rel="noopener noreferrer"
      className="glass-panel group flex flex-col gap-5 rounded-2xl p-5 no-underline transition-all duration-300 hover:-translate-y-1 sm:flex-row sm:items-center"
    >
      {block.thumbnail ? (
        <div className="relative h-40 w-full shrink-0 overflow-hidden rounded-xl border border-white/10 bg-black/30 sm:h-28 sm:w-44">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={block.thumbnail}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      ) : null}
      <div className="min-w-0 flex-1">
        <p className="mb-1.5 flex items-center gap-2 text-lg font-bold text-text-primary">
          <span className="break-words">{block.title}</span>
          <ExternalLink
            className="h-4 w-4 shrink-0 text-[var(--accent)] transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </p>
        {block.description ? (
          <p className="text-sm font-light leading-relaxed text-text-secondary">
            {block.description}
          </p>
        ) : null}
        <span className="mt-2 block truncate text-xs text-text-muted">{block.url}</span>
      </div>
      <span className="sr-only">(se abre en una pestaña nueva)</span>
    </a>
  );
}

function Model3DBlockView({ block }: { block: Model3DBlock }) {
  return (
    <figure>
      <Model3DViewer
        url={block.url}
        format={block.format}
        label={block.caption?.trim() || 'Modelo 3D'}
        poster={block.poster}
      />
      <Caption>{block.caption}</Caption>
    </figure>
  );
}

/**
 * Renderiza los bloques visuales de un artículo. Si no hay bloques,
 * usa el contenido Markdown legacy (`content`) como respaldo.
 */
export function BlockRenderer({
  blocks,
  content,
}: {
  blocks: ContentBlock[];
  content?: string | null;
}) {
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);
  const closeLightbox = useCallback(() => setLightbox(null), []);

  const hasBlocks = Array.isArray(blocks) && blocks.length > 0;
  const hasLegacy = Boolean(content && content.trim().length > 0);

  if (!hasBlocks && !hasLegacy) {
    return (
      <p className="text-sm font-light text-text-muted">
        Este artículo todavía no tiene contenido.
      </p>
    );
  }

  return (
    <>
      <div className="space-y-8">
        {hasBlocks ? (
          blocks.map((block, index) => {
            switch (block.type) {
              case 'text':
                return <MarkdownText key={index} content={block.content} />;
              case 'image':
                return <ImageBlockView key={index} block={block} onZoom={setLightbox} />;
              case 'gif':
                return <GifBlockView key={index} block={block} />;
              case 'video':
                return <VideoBlockView key={index} block={block} />;
              case 'link':
                return <LinkBlockView key={index} block={block} />;
              case 'model3d':
                return <Model3DBlockView key={index} block={block} />;
              default:
                return null;
            }
          })
        ) : (
          <MarkdownText content={content ?? ''} />
        )}
      </div>

      {lightbox ? <Lightbox state={lightbox} onClose={closeLightbox} /> : null}
    </>
  );
}
