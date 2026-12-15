'use client';

import Link from 'next/link';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-background flex flex-col items-center justify-center px-6 text-center">
      <div className="max-w-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-8"
        >
          <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-400" />
          </div>
          <h1 className="font-heading font-bold text-4xl md:text-5xl text-text-primary mb-4">
            Página no encontrada
          </h1>
          <p className="text-text-secondary mb-8">
            La página que buscas no existe o ha sido movida.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-accent-drones text-black font-heading font-semibold rounded-button hover:bg-cyan-400 transition-colors"
          >
            Volver al inicio <ArrowLeft size={18} />
          </Link>
        </motion.div>
      </div>
    </main>
  );
}
