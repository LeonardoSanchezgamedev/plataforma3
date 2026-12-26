'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Search, BookOpen, ArrowRight } from 'lucide-react';

export interface LibraryItem {
  id: string;
  slug?: string;
  title: string;
  excerpt: string;
  area: string;
  areaColor: string;
  tags: string[];
}

export function LibraryExplorer({ items }: { items: LibraryItem[] }) {
  const [query, setQuery] = useState('');
  const [area, setArea] = useState('Todas');

  const areaNames = useMemo(
    () => ['Todas', ...Array.from(new Set(items.map((i) => i.area)))],
    [items]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesArea = area === 'Todas' || item.area === area;
      const matchesQuery =
        q.length === 0 ||
        item.title.toLowerCase().includes(q) ||
        item.excerpt.toLowerCase().includes(q) ||
        item.tags.some((tag) => tag.toLowerCase().includes(q));
      return matchesArea && matchesQuery;
    });
  }, [items, query, area]);

  return (
    <main className="min-h-screen bg-background relative">
      <section className="pt-32 pb-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="glass-panel rounded-3xl p-8 md:p-12 mb-12">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 mb-8">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <BookOpen className="w-6 h-6 text-accent-drones" aria-hidden="true" />
                  <h1 className="text-4xl md:text-5xl font-bold text-text-primary tracking-tighter">
                    Biblioteca
                  </h1>
                </div>
                <p className="text-text-secondary font-light">
                  Recursos y artículos publicados desde el CRM.
                </p>
              </div>

              <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm w-full md:w-80">
                <Search className="w-5 h-5 text-text-muted" aria-hidden="true" />
                <label htmlFor="biblioteca-buscar" className="sr-only">
                  Buscar artículos
                </label>
                <input
                  id="biblioteca-buscar"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar artículos..."
                  className="bg-transparent border-none text-text-primary outline-none w-full font-light"
                />
              </div>
            </div>

            <div className="flex gap-3 overflow-x-auto pb-2" role="tablist" aria-label="Filtrar por área">
              {areaNames.map((name) => {
                const active = area === name;
                return (
                  <button
                    key={name}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setArea(name)}
                    className={`whitespace-nowrap px-6 py-2.5 rounded-full border text-sm font-bold transition-all duration-300 ${
                      active
                        ? 'bg-accent-drones text-black border-transparent'
                        : 'border-white/10 text-text-secondary hover:text-text-primary hover:bg-white/5'
                    }`}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="glass-panel rounded-3xl p-12 text-center">
              <p className="text-text-secondary font-light">
                No hay artículos que coincidan con tu búsqueda.
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {filtered.map((item) => (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -8 }}
                  className="area-card group border-white/10 hover:border-white/20 flex flex-col"
                >
                  <div className="flex items-center gap-2 mb-6">
                    <span
                      className="px-3 py-1.5 rounded-full text-xs font-bold text-black"
                      style={{ backgroundColor: item.areaColor }}
                    >
                      {item.area}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-text-primary mb-4 tracking-tight">
                    {item.slug ? (
                      <Link href={`/biblioteca/${item.slug}`} className="hover:underline underline-offset-4">
                        {item.title}
                      </Link>
                    ) : (
                      item.title
                    )}
                  </h2>
                  <p className="text-text-secondary text-sm font-light leading-relaxed mb-8 flex-1">
                    {item.excerpt}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-6">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1.5 rounded-full text-[10px] font-bold text-text-muted border border-white/5 bg-white/5"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                  {item.slug ? (
                    <Link
                      href={`/biblioteca/${item.slug}`}
                      className="inline-flex items-center gap-2 text-sm font-bold text-[var(--accent)] hover:underline underline-offset-4"
                    >
                      Leer artículo <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  ) : null}
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
