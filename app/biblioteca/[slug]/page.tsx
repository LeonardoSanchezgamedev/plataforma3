import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, BookOpen, CalendarDays } from 'lucide-react';
import { fetchContentBySlug } from '@/lib/data';
import { extractExcerpt, parseBlocks } from '@/lib/content-blocks';
import { BlockRenderer } from '@/components/content/block-renderer';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = await fetchContentBySlug(slug);

  if (!item) {
    return {
      title: 'Artículo no encontrado | PLATAFORMA3',
      robots: { index: false, follow: false },
    };
  }

  const blocks = parseBlocks(item.blocks);
  const description = extractExcerpt(item.content, blocks) || `Artículo de ${item.title} en la biblioteca de PLATAFORMA3.`;
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://plataforma3-theta.vercel.app';
  const canonical = `${baseUrl}/biblioteca/${item.slug}`;
  const cover = blocks.find(
    (block): block is Extract<typeof block, { type: 'image' }> => block.type === 'image'
  );
  const image = cover?.url || item.media_url || undefined;

  return {
    title: `${item.title} | Biblioteca | PLATAFORMA3`,
    description,
    alternates: { canonical },
    openGraph: {
      title: item.title,
      description,
      type: 'article',
      url: canonical,
      locale: 'es_ES',
      siteName: 'PLATAFORMA3',
      publishedTime: item.created_at,
      modifiedTime: item.updated_at || item.created_at,
      ...(image ? { images: [{ url: image, alt: item.title }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: item.title,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

function formatDate(value?: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}

export default async function BibliotecaArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const item = await fetchContentBySlug(slug);

  if (!item) notFound();

  const blocks = parseBlocks(item.blocks);
  const areaColor = item.areas?.color_accent || '#22d3ee';
  const published = formatDate(item.created_at);

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://plataforma3-theta.vercel.app';
  const cover = blocks.find(
    (block): block is Extract<typeof block, { type: 'image' }> => block.type === 'image'
  );
  const description =
    extractExcerpt(item.content, blocks) ||
    `Artículo de ${item.title} en la biblioteca de PLATAFORMA3.`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: item.title,
    description,
    inLanguage: 'es',
    datePublished: item.created_at,
    dateModified: item.updated_at || item.created_at,
    articleSection: item.areas?.name ?? 'General',
    author: { '@type': 'Organization', name: 'PLATAFORMA3', url: baseUrl },
    publisher: { '@type': 'Organization', name: 'PLATAFORMA3', url: baseUrl },
    mainEntityOfPage: `${baseUrl}/biblioteca/${item.slug}`,
    ...(cover?.url || item.media_url ? { image: cover?.url || item.media_url } : {}),
  };

  return (
    <main className="relative min-h-screen bg-background">
      <script
        type="application/ld+json"
        // JSON-LD seguro: se escapa '<' para no poder cerrar la etiqueta script.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <article className="mx-auto max-w-4xl px-6 pb-24 pt-32">
        <Link
          href="/biblioteca"
          className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-text-secondary transition-colors hover:text-text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Volver a la biblioteca
        </Link>

        <header className="glass-panel mb-10 rounded-3xl p-8 md:p-12">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <span
              className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold text-black"
              style={{ backgroundColor: areaColor }}
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              {item.areas?.name ?? 'General'}
            </span>
            {published ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-light text-text-muted">
                <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                <time dateTime={item.created_at}>{published}</time>
              </span>
            ) : null}
          </div>

          <h1 className="mb-4 text-4xl font-bold tracking-tighter text-text-primary md:text-5xl">
            {item.title}
          </h1>

          {item.tags && item.tags.length > 0 ? (
            <div className="mt-6 flex flex-wrap gap-2">
              {item.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-white/5 bg-white/5 px-3 py-1.5 text-[10px] font-bold text-text-muted"
                >
                  #{tag}
                </span>
              ))}
            </div>
          ) : null}
        </header>

        <div className="glass-panel rounded-3xl p-6 md:p-10">
          <BlockRenderer blocks={blocks} content={item.content} />
        </div>
      </article>
    </main>
  );
}
